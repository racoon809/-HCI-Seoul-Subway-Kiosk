import { useEffect, useRef, useState } from 'react';
import { useKiosk } from '../../store';
import { ORIGIN_ID } from '../../data/stations';
import { canEditOrder } from '../../lib/payment';
import RouteChain from '../../components/RouteChain';
import { CodeChip, LineDot } from '../../components/Line';
import { ChipButton, EditButton, Stepper } from '../../components/Buttons';
import * as I from '../../components/icons';
import { RouteTimeline } from '../../components/Infographics';
import type { FareBreakdown as Breakdown, TripPlan } from '../../types';

/* ── 승차권 거래 요약 ── */
export default function TicketSummary() {
  const { state, dispatch, t, dest, origin, via, viaAvail, plan, quote, name, sub } = useKiosk();
  const subLang = state.lang === 'ko' ? 'en' : 'ko';
  const [fareOpen, setFareOpen] = useState(false);
  // STEP 2는 planTrip이 통과해야 들어온다. 그래도 리듀서 밖 경로(테스트·향후 변경)로 빈 값이 오면 화면을 깨지 않고 비운다
  if (!dest || !origin || !quote) return null;
  const locked = !canEditOrder(state.pay); // 돈·카드가 기계 안에 있으면 수정 잠금
  const n = state.ticket.count;
  const primary = dest.lines[0];
  const row = 'flex min-h-[48px] items-center justify-between gap-3 border-b border-line py-0.5';
  const lbl = 'w-[96px] shrink-0 text-k-sub-sm font-bold text-muted';
  return (
    <div className="flex flex-col">
      {/* 도착 — 가장 중요한 정보, 항목별 [수정] */}
      <div className={`${row} -mx-2 rounded-2xl border-b-0 bg-cta/15 px-2`}>
        <span className={lbl}>{t.to}</span>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <CodeChip line={primary.line} code={primary.code} size="lg" />
          <div className="min-w-0">
            <div className="truncate text-k-main text-ink">{name(dest)}</div>
            <div className="flex items-center gap-1.5 truncate text-k-sub-sm font-semibold text-muted">
              {dest.lines.map((l) => <LineDot key={l.line} line={l.line} size={20} />)}
              <span lang={subLang}>{sub(dest)}</span>
            </div>
          </div>
        </div>
        <EditButton disabled={locked} onClick={() => dispatch({ type: 'EDIT', field: 'dest' })} label={t.edit} />
      </div>
      {/* 출발 · 환승 — 각각 눌러서 해당 항목만 수정 */}
      <div className={row}>
        <span className={lbl}>{t.from}</span>
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <ChipButton disabled={locked} onClick={() => dispatch({ type: 'EDIT', field: 'origin' })}>
            {name(origin)}
            {state.ticket.originId === ORIGIN_ID && <span className="text-k-sub-sm font-bold text-muted">({t.hereBadge})</span>}
            <I.Pencil size={18} />
          </ChipButton>
          <span className="text-k-sub-sm font-bold text-muted">{t.slotVia}</span>
          {/* 직통 구간(환승 불필요)이면 환승역 추가 칩 대신 안내만 표시 */}
          {viaAvail.ok || via ? (
            <ChipButton disabled={locked} highlight={!!via} onClick={() => dispatch({ type: 'EDIT', field: 'via' })}>
              {via ? name(via) : t.slotNone}
              {via ? <I.Pencil size={18} /> : <span className="text-[20px] leading-none">＋</span>}
            </ChipButton>
          ) : (
            <span className="rounded-xl bg-sunken px-3 py-1 text-k-sub-sm font-bold text-muted">{t.viaLockedDirect}</span>
          )}
        </div>
      </div>
      {/* 경로 + 실시간 검증 경고 */}
      <div className={row}>
        {/* v2.7.1: 이름표 아래에 '환승 없음 / n회 환승' — 고령층의 첫 질문("갈아타야 하나?")에 바로 답한다 */}
        <span className={`${lbl} flex flex-col`}>
          {t.route}
          {quote.route && <span className="text-k-sub-sm font-extrabold text-ink">{quote.route.transferStations.length === 0 ? t.noTransfer : t.transferCount(quote.route.transferStations.length)}</span>}
        </span>
        <div className="flex flex-1 flex-col items-start gap-0.5">
          {/* v2.7: 노선도 타임라인(그림) — 같은 내용을 화면 낭독기용 문장(RouteChain)으로도 둔다 */}
          {quote?.route && <div className="w-full"><RouteTimeline route={quote.route} viaId={state.ticket.viaId} /></div>}
          {quote?.route && <div className="sr-only"><RouteChain route={quote.route} viaId={state.ticket.viaId} /></div>}
          {/* v2.7.1: 거리·소요·환승 칩은 뺐다 — 구간별 소요 시간·환승은 타임라인에, 거리는 운임 산정 내역에 있다(요금 블록 자리 확보) */}
          {plan.warnings.length > 0 && <RoutePreviewWarnings plan={plan} />}
        </div>
      </div>
      {/* 인원(즉시 수정) + 운임 — 한 줄 */}
      <div className={row}>
        <span className={lbl}>{t.people}</span>
        <div className="flex items-center gap-2">
          <Stepper disabled={locked || n <= 1} onClick={() => dispatch({ type: 'EDIT', field: 'count', delta: -1 })} aria={`${t.people} -`}>−</Stepper>
          <span className="min-w-[96px] text-center text-k-main tabular-nums text-ink">{t.peopleUnit(n)}</span>
          <Stepper disabled={locked || n >= 5} onClick={() => dispatch({ type: 'EDIT', field: 'count', delta: 1 })} aria={`${t.people} +`}>+</Stepper>
        </div>
        {/* 운임을 누르면 산정 내역이 펼쳐진다(기본은 접어 두어 결제 화면이 한눈에 들어오게) */}
        <button type="button" aria-expanded={fareOpen} onClick={() => setFareOpen((v) => !v)}
          className="ml-auto flex min-h-touch items-center gap-2 rounded-2xl p-1 text-right text-[20px] font-bold tabular-nums text-ink transition hover:bg-sunken active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow">
          {/* 운임 구성은 아래 요금 블록(막대)이 보여 주므로, 여기서는 '산정 내역 펼치기'만 */}
          <span className="text-k-sub-sm font-bold">{t.fareDetail}<span className="sr-only"> · {t.fare} {t.won(quote.fare)} + {t.deposit} {t.won(quote.deposit)}</span></span>
          <span aria-hidden className={`text-[18px] text-muted transition ${fareOpen ? 'rotate-90' : ''}`}>▸</span>
        </button>
      </div>
      {/* 운임 산정 내역(거리 비례제) — 펼치면 스크롤 영역 안에서 보이도록 이동 */}
      {fareOpen && <FareBreakdown breakdown={quote.breakdown} km={quote.shortest.km} minutes={quote.route?.minutes ?? null} senior={state.mode === 'senior'} />}
    </div>
  );
}

/* 운임 산정 내역 — 기본운임 · 10~50km · 50km 초과 · 보증금 (거래 요약의 [운임]을 누르면 펼쳐짐) */
function FareBreakdown({ breakdown, km, minutes, senior }: { breakdown: Breakdown; km: number; minutes: number | null; senior: boolean }) {
  const { t } = useKiosk();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, []);
  const label: Record<Breakdown['steps'][number]['code'], string> = { BASE: t.fareBase, MID: t.fareMid, LONG: t.fareLong };
  return (
    <div ref={ref} className="k-soft mt-2 animate-fade-up rounded-2xl px-3 py-2 text-k-sub-sm text-ink">
      <div className="mb-1 font-bold">{t.fareDetail} · {t.kmUnit(km)}{minutes != null ? ` · ${t.travelTime} ${t.minutes(Math.round(minutes))}` : ''} {senior ? `· ${t.seniorTicket}` : ''}</div>
      <ul className="space-y-0.5 tabular-nums">
        {breakdown.steps.map((st) => (
          <li key={st.code} className="flex justify-between gap-3"><span>{label[st.code]} <span className="text-muted">({t.kmUnit(Math.max(0, st.km))})</span></span><b>{t.won(st.amount)}</b></li>
        ))}
        <li className="flex justify-between gap-3 text-muted"><span>{t.fareDeposit}</span><b>{t.won(breakdown.deposit)}</b></li>
      </ul>
      <p className="mt-1 text-k-sub-sm font-medium leading-snug text-muted">{senior ? t.seniorNotice : t.fareNote}</p>
    </div>
  );
}

function RoutePreviewWarnings({ plan }: { plan: TripPlan }) {
  const { pick } = useKiosk();
  return (
    <div className="flex flex-wrap gap-1.5">
      {plan.warnings.map((w) => (
        <span key={w.code} className="rounded-lg bg-cta/25 px-2 text-k-sub-sm font-bold leading-snug text-ink">⚠ {pick(w)}</span>
      ))}
    </div>
  );
}
