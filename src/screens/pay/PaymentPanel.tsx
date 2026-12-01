import { useKiosk } from '../../store';
import { payErrorText } from '../../lib/guide';
import type { PayEvent, PayPhase } from '../../types';
import * as I from '../../components/icons';

/**
 * v4.1 W3 "어떻게 내시겠어요?" — [카드·휴대폰]과 [현금(지폐·동전)]을 같은 크기·색·위치로 나란히.
 * 왜: 해외 카드가 거절되는 관광객, 환전한 원화를 쓰려는 관광객, 현금이 익숙한 어르신에게 현금을 작은 링크로 숨기면 막힌 길이 된다.
 *     두 칸에 기본값(미리 강조)을 두지 않는다 — 고르는 것은 이용자.
 * 현장 확인 속성: foreignCard(해외 카드 문구) · coin(동전 문구·아이콘). v4.4: 모든 서비스(충전 포함)에서 두 칸 모두 활성.
 * Figma: 2열 · gap 24 · r28 · 테두리 2 #DCE1E8 · pad 28/30 · 아이콘 칸 84 r22 #E8F0FC · 제목 42 Black · 설명 20 · 화살표 원 64
 */
export default function PaymentPanel() {
  const { state, dispatch, t } = useKiosk();
  const { foreignCard, coin } = state.config;
  const send = (event: PayEvent) => dispatch({ type: 'PAY', event });
  const cardSub = foreignCard === 'ok' ? `${t.payCardPhoneSub}` : foreignCard === 'fail' ? `${t.cardForeignFail} · ${t.payCardPhoneSub}` : t.payCardPhoneSub;
  // v4.4: 모든 서비스(승차권·충전·카드 구매)에서 카드·휴대폰과 현금을 모두 받는다 — 충전 카드 잠금 삭제
  const cardNote = foreignCard === 'fail' ? t.cardFailNote : foreignCard === 'ok' ? t.cardForeignOk : t.cardRecoverNote;
  return (
    <div className="grid min-h-0 flex-1 grid-cols-2 gap-6">
      <MethodTile icons={[I.Card, I.Phone]} title={t.payCardPhone} sub={cardSub} note={cardNote}
        onClick={() => send({ type: 'CHOOSE', method: 'card' })} />
      <MethodTile icons={coin ? [I.Cash, I.Coin] : [I.Cash]} title={t.cash} sub={coin ? t.cashSubCoin : t.cashSubBill} note={t.cashChangeNote}
        onClick={() => send({ type: 'CHOOSE', method: 'cash' })} />
    </div>
  );
}

function MethodTile({ icons, title, sub, note, onClick, disabled = false }: { icons: I.Icon[]; title: string; sub: string; note: string; onClick: () => void; disabled?: boolean }) {
  const { state } = useKiosk();
  const keep = state.lang === 'ko' ? 'break-keep' : '';
  // 확대(1.15배)에서는 칸이 낮아지므로 아이콘을 줄인다(일본어 부제가 두 줄이 되는 경우까지 칸 안에 들게 — scripts/layout-fit.ts)
  const box = state.zoom ? 'h-14 w-14 rounded-[16px]' : 'h-[72px] w-[72px] rounded-[20px]';
  return (
    // v4.4.1 (멘토 피드백 "UI 오류처럼 보임"): v4.3에서 키운 아이콘 96·간격 20·→ 원 64를 justify-center로 쌓아
    // 내용(약 430px)이 칸 높이(약 330px)보다 커져, 아이콘이 칸 위로·→ 원이 칸 아래로 튀어나왔다.
    // → 칸 전체가 버튼이므로 → 원을 없애고 아이콘 72, 보조 문구는 두 줄 자리를 고정해 칸 아래에 두어 두 칸의 높이·정렬을 맞춘다.
    <button type="button" onClick={onClick} disabled={disabled} data-method-tile
      className="hc-edge k-card flex min-h-0 flex-col items-center overflow-hidden rounded-[28px] px-8 pb-6 pt-7 text-center text-ink ring-2 ring-line transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow disabled:opacity-45">
      <span className={`flex min-h-0 flex-1 flex-col items-center justify-center ${state.zoom ? 'gap-2' : 'gap-3'}`}>
        <span className="flex shrink-0 gap-3" aria-hidden>
          {icons.map((Icon, i) => (
            <span key={i} className={`flex ${box} items-center justify-center bg-tint text-tint-ink`}><Icon size={state.zoom ? 34 : 44} /></span>
          ))}
        </span>
        <span className="flex flex-col items-center gap-1">
          <span className={`${state.zoom ? 'text-[40px]' : 'text-[48px]'} font-black leading-[1.1] ${keep}`}>{title}</span>
          <span className={`${state.zoom ? 'text-[20px]' : 'text-[22px]'} font-bold leading-snug text-muted ${keep}`}>{sub}</span>
        </span>
      </span>
      <span className={`flex min-h-[2.8em] shrink-0 items-center text-[18px] font-semibold leading-snug text-muted ${keep}`}>{note}</span>
    </button>
  );
}

/** 실패·반환 안내 — role="alert"로 화면 낭독기에 즉시 알린다. W3 위에 뜨고, 아래 두 칸 중 하나를 다시 고르게 한다 */
export function PayError() {
  const { state, t } = useKiosk();
  const { error } = state.pay;
  const text = payErrorText(state.pay, t); // 음성 안내(voiceScript)와 같은 함수 — 보이는 말과 들리는 말이 같다
  const cash = error === 'cashReturned';
  return (
    <div role="alert" className={`flex shrink-0 items-center gap-3 rounded-2xl px-5 py-3 ${cash ? 'k-soft' : 'border-2 border-warn bg-warn/10'}`}>
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[22px] font-black ${cash ? 'bg-ink text-surface' : 'bg-warn text-warn-ink'}`} aria-hidden>!</span>
      <span className="min-w-0 flex-1 text-k-main-sm text-ink">{text}</span>
      <span className="flex shrink-0 items-center gap-1.5 text-k-sub font-extrabold text-ink"><I.ArrowDown size={24} stroke={3} />{cash ? t.payErrRetryCash : t.payErrRetry}</span>
    </div>
  );
}

/* W4-B 현금 진행 — 낼 돈 · 넣은 돈 · 남은 돈 + 막대 */
export function CashProgress() {
  const { state, t, total } = useKiosk();
  const { pay } = state;
  const pct = total > 0 ? Math.min(100, (pay.inserted / total) * 100) : 0;
  const box = 'flex flex-col';
  const lbl = 'text-[17px] font-bold text-muted';
  return (
    <div className={`k-card flex shrink-0 flex-col ${state.zoom ? 'gap-2 py-3' : 'gap-3 py-5'} rounded-[22px] px-7`} aria-live="polite">
      {/* v4.3: 지금 가장 중요한 '남은 돈'을 가장 크게 — 낼 돈·넣은 돈은 작게 */}
      {/* v4.4.2: 확대 모드(영어)에서 낼 돈·넣은 돈이 옆으로 넘쳤다 → 모자라면 다음 줄로 */}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 tabular-nums">
        <span className={box}><span className={lbl}>{t.cashRemain}</span><span className={`${state.zoom ? 'text-[40px]' : 'text-[48px]'} font-black leading-none text-ink`}>{t.won(Math.max(0, total - pay.inserted))}</span></span>
        <span className="flex gap-6 pb-1">
          <span className={box}><span className={lbl}>{t.toPay}</span><span className="text-[24px] font-extrabold text-ink">{t.won(total)}</span></span>
          <span className={box}><span className={lbl}>{t.cashInserted}</span><span className="text-[24px] font-extrabold text-tint-ink">{t.won(pay.inserted)}</span></span>
        </span>
      </div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={pay.inserted} aria-label={t.cashInserted} className="h-3.5 overflow-hidden rounded-full bg-sunken ring-1 ring-line">
        <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* W4-A 카드 진행 3단계 (대기 → 읽는 중 → 승인) */
export function FlowSteps() {
  const { state, t } = useKiosk();
  const failed = state.pay.phase === 'returnCard';
  const FLOW_INDEX: Partial<Record<PayPhase, number>> = { waiting: 0, reading: 1, approved: 2, takeCard: 2, returnCard: 1 };
  const idx = FLOW_INDEX[state.pay.phase] ?? 0;
  return (
    <ol className="grid shrink-0 grid-cols-3 gap-2" aria-live="polite">
      {t.flow.map((f, i) => {
        const done = i < idx || (i === idx && idx === 2);
        const bad = failed && i === idx;
        return (
          <li key={f} className={`flex min-h-[60px] items-center justify-center gap-2 rounded-xl text-[20px] font-extrabold
            ${bad ? 'bg-warn text-warn-ink' : done ? 'bg-ok text-ok-ink' : i === idx ? 'bg-ink text-surface' : 'k-soft text-muted'}`}>
            {bad ? <span aria-hidden>✕</span> : done ? <I.Check size={22} /> : <span>{i + 1}</span>}
            {bad ? t.statusFailed : f}
          </li>
        );
      })}
    </ol>
  );
}
