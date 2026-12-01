import { useEffect, useState } from 'react';
import { useKiosk } from '../store';
import { STATION_BY_ID } from '../data/stations';
import { CARD_RESULTS } from '../lib/payment';
import type { CardResult, Mode } from '../types';

const CARD_RESULT_KO: Record<CardResult, string> = { approve: '승인', declined: '승인 거절', insufficient: '잔액(한도) 부족', readError: '카드 읽기 오류' };

const sec = (a: number | null | undefined, b: number | null | undefined) => (a && b ? ((b - a) / 1000).toFixed(1) : '—');

/**
 * 연구자 패널 (UT 관찰용, 키오스크 화면 밖)
 * 워크북 지표: TTFC · Task Time · 조작부 발견 시간 · Edit · Back · Cancel · 도움 요청 · 잘못된 장치 조작
 * ※ 브라우저 이벤트 기반 자동 기록값이며, 실제 UT에서는 관찰 기록과 함께 해석해야 함
 * v2.3: 모의 장치 시나리오 — 다음 카드 결제 결과(1회), 교통카드 잔액(한도 근접)을 정해 오류 복구 과업(H03)을 시험한다
 */
/** 역 id → 국문 역명. 비어 있거나 모르는 id면 대체 문자 (v2.2 STATION_BY_ID[null].ko 크래시를 타입으로 차단) */
const koName = (id: string | null | undefined, empty = '—') => (id ? STATION_BY_ID[id]?.ko ?? id : empty);
const MODE_KO: Record<Mode, string> = { ticket: '1회권 발매', senior: '우대권 발매', charge: '교통카드 충전', buycard: '교통카드 구매', refund: '환불·권종변경·재사용' };

export default function ResearcherPanel({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useKiosk();
  const [, tick] = useState(0);
  useEffect(() => { const id = setInterval(() => tick((v) => v + 1), 500); return () => clearInterval(id); }, []);
  const s = state.session;
  const now = Date.now();

  const rows: [string, string | number][] = [
    ['세션 ID', s.id],
    ['과업', MODE_KO[s.mode]],
    ['출발 → 환승 → 도착', (s.mode === 'ticket' || s.mode === 'senior') ? `${koName(state.ticket.originId)} → ${koName(state.ticket.viaId)} → ${koName(state.ticket.destId)}` : '—'],
    ['현재 단계', `STEP ${state.step}`],
    ['TTFC (첫 유효 조작)', `${sec(s.start, s.firstClickAt)} s`],
    ['경과 시간', `${sec(s.start, s.end ?? now)} s`],
    ['45초 목표 (Task Time)', s.payDoneAt ? ((s.payDoneAt - s.start) / 1000 <= 45 ? '✅ 달성' : '❌ 초과') : '측정 중'],
    ['조작부 발견 시간', `${sec(s.guideAt, s.slotFoundAt)} s`],
    ['Edit(수정) 횟수', s.edits],
    ['Back(이전) 횟수', s.backs],
    ['도움 요청', s.helps],
    ['잘못된 장치 조작', s.wrongDevice],
    ['언어 전환', s.langSwitch],
    ['결제 실패(오류 복구)', s.payErrors],
  ];

  const [copied, setCopied] = useState<false | 'ok' | 'fail'>(false);
  /** CSV 문자열 생성 (다운로드·클립보드 복사 공용) — 값에 쉼표·따옴표가 있으면 RFC 4180 방식으로 감싼다 */
  const csvCell = (v: unknown) => {
    const str = String(v ?? '');
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const csvText = () => {
    const head = ['session', 'task', 'origin', 'via', 'dest', 'count', 'amount', 'method', 'ttfc_s', 'task_time_s', 'slot_discovery_s', 'edits', 'backs', 'cancel', 'helps', 'wrong_device', 'lang_switch', 'pay_errors', 'idle_timeout', 'within_45s', 'result'];
    const lines = state.history.map((h) => [
      h.id, h.mode, koName(h.origin, ''), koName(h.via, ''), koName(h.dest, ''), h.count ?? '', h.amount ?? '', h.method ?? '',
      sec(h.start, h.firstClickAt), sec(h.start, h.payDoneAt ?? h.end), sec(h.guideAt, h.slotFoundAt),
      h.edits, h.backs, h.abandoned ? 1 : 0, h.helps, h.wrongDevice, h.langSwitch, h.payErrors ?? 0, h.timedOut ? 1 : 0,
      h.payDoneAt ? ((h.payDoneAt - h.start) / 1000 <= 45 ? 1 : 0) : '', h.timedOut ? 'timeout' : h.abandoned ? 'cancel' : 'success',
    ].map(csvCell).join(','));
    return '\uFEFF' + [head.join(','), ...lines].join('\n'); // BOM: 엑셀에서 한글이 깨지지 않도록
  };
  /** CSV 파일 저장 */
  const downloadCsv = () => {
    const url = URL.createObjectURL(new Blob([csvText()], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `kiosk-ut-log-${new Date().toISOString().slice(0, 10)}.csv` });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  /** 클립보드 복사 — 호스팅 페이지 등 다운로드가 막힌 환경용. 실패하면 안내 */
  const copyCsv = async () => {
    try {
      await navigator.clipboard.writeText(csvText());
      setCopied('ok');
    } catch {
      setCopied('fail');
    }
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <aside lang="ko" className="fixed right-4 top-4 z-[60] flex max-h-[calc(100vh-2rem)] w-[380px] flex-col overflow-hidden rounded-2xl border border-zinc-300 bg-white text-zinc-900 shadow-2xl">
      <div className="flex items-center justify-between bg-zinc-900 px-4 py-3 text-white">
        <div>
          <div className="text-[15px] font-bold">연구자 패널 · UT Observer</div>
          <div className="text-[12px] text-zinc-300">자동 기록 · 가상/실측 구분하여 해석</div>
        </div>
        <button type="button" onClick={onClose} className="rounded-lg px-3 py-1 text-[14px] hover:bg-white/10">닫기 ✕</button>
      </div>
      <div className="overflow-y-auto p-4 text-[14px]">
        <table className="w-full">
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k} className="border-b border-zinc-100">
                <td className="py-1.5 text-zinc-500">{k}</td>
                <td className="py-1.5 text-right font-semibold tabular-nums">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => dispatch({ type: 'HOME', force: true })} className="flex-1 rounded-lg bg-zinc-900 px-3 py-2 font-semibold text-white">▶ 새 과업 시작</button>
          <button type="button" onClick={downloadCsv} disabled={!state.history.length} className="rounded-lg border border-zinc-300 px-3 py-2 font-semibold disabled:opacity-40">CSV 저장</button>
          <button type="button" disabled={!state.history.length} onClick={copyCsv} className="rounded-lg border border-zinc-300 px-3 py-2 font-semibold disabled:opacity-40">{copied === 'ok' ? '복사됨 ✓' : copied === 'fail' ? '복사 실패' : 'CSV 복사'}</button>
        </div>
        <fieldset className="mt-4 rounded-xl border border-zinc-200 p-3">
          <legend className="px-1 font-bold">모의 장치 시나리오</legend>
          <label className="flex items-center justify-between gap-2 py-1">
            <span className="text-zinc-600">다음 카드 결제 (1회)</span>
            <select value={state.sim.cardResult} onChange={(e) => dispatch({ type: 'SIM', key: 'cardResult', value: e.target.value })} className="rounded border border-zinc-300 px-2 py-1">
              {CARD_RESULTS.map((r) => <option key={r} value={r}>{CARD_RESULT_KO[r]}</option>)}
            </select>
          </label>
          <label className="flex items-center justify-between gap-2 py-1">
            <span className="text-zinc-600">교통카드 잔액</span>
            <select value={state.sim.balance} onChange={(e) => dispatch({ type: 'SIM', key: 'balance', value: e.target.value })} className="rounded border border-zinc-300 px-2 py-1">
              <option value="random">무작위 (1,000~4,000원)</option>
              <option value="nearLimit">한도 근접 (495,000원)</option>
            </select>
          </label>
          <p className="mt-1 text-[12px] leading-relaxed text-zinc-500">실패 결과는 한 번만 적용된다. 참여자가 카드를 빼고 다른 수단으로 다시 결제하는 오류 복구 과정을 관찰한다.</p>
        </fieldset>
        <fieldset className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3">
          <legend className="px-1 font-bold">v4.2 현장 확인 속성 (Figma 속성과 같은 이름)</legend>
          <label className="flex items-center justify-between gap-2 py-1">
            <span className="text-zinc-600">첫 화면 흐름 homeFlow</span>
            <select value={state.config.homeFlow} onChange={(e) => dispatch({ type: 'CONFIG', patch: { homeFlow: e.target.value === 'A' ? 'A' : e.target.value === 'B' ? 'B' : 'C' } })} className="rounded border border-zinc-300 px-2 py-1">
              <option value="C">안 C (기본) — 오른쪽 위 언어 → 시작하기</option>
              <option value="B">안 B — 언어 → 무엇을 할까요?</option>
              <option value="A">안 A — 할 일 토글 + 언어</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-2 py-1">
            <span className="text-zinc-600">해외 카드 foreignCard</span>
            <select value={state.config.foreignCard} onChange={(e) => dispatch({ type: 'CONFIG', patch: { foreignCard: e.target.value === 'ok' ? 'ok' : e.target.value === 'fail' ? 'fail' : 'unknown' } })} className="rounded border border-zinc-300 px-2 py-1">
              <option value="unknown">unknown (확인 전)</option>
              <option value="ok">ok (된다)</option>
              <option value="fail">fail (안 된다)</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-2 py-1">
            <span className="text-zinc-600">동전 투입구 coin</span>
            <input type="checkbox" checked={state.config.coin} onChange={(e) => dispatch({ type: 'CONFIG', patch: { coin: e.target.checked } })} className="h-5 w-5" />
          </label>
          <label className="flex items-center justify-between gap-2 py-1">
            <span className="text-zinc-600">칸 순서 hwOrder</span>
            <input value={state.config.hwOrder} onChange={(e) => dispatch({ type: 'CONFIG', patch: { hwOrder: e.target.value } })} className="w-[220px] rounded border border-zinc-300 px-2 py-1 font-mono text-[12.5px]" />
          </label>
          <label className="flex items-center justify-between gap-2 py-1">
            <span className="text-zinc-600">장치 방향 bandDir</span>
            <select value={state.config.bandDir} onChange={(e) => dispatch({ type: 'CONFIG', patch: { bandDir: e.target.value === 'right' ? 'right' : e.target.value === 'left' ? 'left' : 'down' } })} className="rounded border border-zinc-300 px-2 py-1">
              <option value="down">down (화면 아래)</option>
              <option value="right">right (화면 오른쪽)</option>
              <option value="left">left (화면 왼쪽)</option>
            </select>
          </label>
          <p className="mt-1 text-[12px] leading-relaxed text-zinc-500">주소창으로도 정할 수 있다: <code>?flow=A&amp;coin=0&amp;order=bill,coin,card,out&amp;band=right&amp;foreign=fail</code>. 칸 순서는 현장 사진의 왼쪽→오른쪽 순서(reader·card·bill·coin·out).</p>
        </fieldset>
        <h4 className="mb-1 mt-4 font-bold">완료·중단된 세션 ({state.history.length})</h4>
        {state.history.length === 0 ? <p className="text-zinc-500">아직 기록이 없습니다.</p> : (
          <table className="w-full text-[12.5px]">
            <thead className="text-zinc-500"><tr><th className="text-left">ID</th><th>결과</th><th>TTFC</th><th>Time</th><th>≤45s</th><th>발견</th><th>Edit</th><th>오조작</th></tr></thead>
            <tbody>
              {state.history.map((h) => (
                <tr key={h.id + h.start} className="border-t border-zinc-100 text-center tabular-nums">
                  <td className="py-1 text-left">{h.id}</td>
                  <td className={h.abandoned ? 'text-rose-600' : 'text-emerald-700'}>{h.timedOut ? '시간 초과' : h.abandoned ? '중단' : '성공'}</td>
                  <td>{sec(h.start, h.firstClickAt)}</td>
                  <td>{sec(h.start, h.payDoneAt ?? h.end)}</td>
                  <td>{h.payDoneAt ? ((h.payDoneAt - h.start) / 1000 <= 45 ? '✅' : '❌') : '—'}</td>
                  <td>{sec(h.guideAt, h.slotFoundAt)}</td>
                  <td>{h.edits}</td>
                  <td>{h.wrongDevice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {state.history.length > 0 && <button type="button" onClick={() => dispatch({ type: 'CLEAR_HISTORY' })} className="mt-2 text-[12px] text-zinc-500 underline">기록 지우기</button>}
        <p className="mt-3 text-[12px] leading-relaxed text-zinc-500">
          Task Time = 세션 시작 → 발권/충전 완료 화면 도달(Chapter 05 정의). 조작부 발견 시간 = 결제 수단 선택(안내 제시) → 올바른 투입구 첫 조작. 수령 행동은 Task Time에 포함하지 않음.
        </p>
      </div>
    </aside>
  );
}
