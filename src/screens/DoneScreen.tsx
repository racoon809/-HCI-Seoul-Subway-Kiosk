import { useEffect, useState } from 'react';
import { useKiosk } from '../store';
import { LINES, STATION_BY_ID } from '../data/stations';
import { LineDot } from '../components/Line';
import KioskGraphic from '../components/KioskGraphic';
import { BigButton } from '../components/Buttons';
import * as I from '../components/icons';
import type { ReactNode } from 'react';
import type { Dict } from '../data/i18n';
import type { Route, RouteLeg } from '../types';

/**
 * [STEP 3] 완료 및 피드백 (승차권·충전 공용)
 * - 고대비 완료 카드 + 체크 아이콘으로 처리 결과를 명확히 제시
 * - 승차권(또는 교통카드)을 가져갈 때까지 안내가 사라지지 않음 (WCAG 2.2.1 준용)
 * - 수령 후에만 카운트다운이 시작되며, 시간 연장 가능
 */
export default function DoneScreen() {
  const { state, dispatch, t, quote } = useKiosk();
  const isTicket = state.mode === 'ticket' || state.mode === 'senior';
  const { collected, change } = state.done;
  const isCharge = state.mode === 'charge';
  const isRefund = state.mode === 'refund';
  // 과업별 문구: 1회권/우대권 → 승차권, 충전 → 카드 리더, 구매/환불 → 배출구
  const chargedBalance = state.charge.balance + (state.charge.amount ?? 0);
  const titleOf = (d: Dict) => isTicket ? d.doneTitle : isCharge ? d.chargeDoneTitle : isRefund ? d.refundTitle : d.buyTitle;
  const subOf = (d: Dict) => isTicket ? d.doneTicket(state.ticket.count) : isCharge ? d.chargeDoneSub(chargedBalance) : isRefund ? d.refundDone : d.buyCardDone;
  const takeOf = (d: Dict) => isCharge ? d.chargeTake : isTicket ? d.doneTake : isRefund ? d.refundDone : d.buyCardDone;
  const gotOf = (d: Dict) => isTicket ? d.gotIt : d.gotCard;

  return (
    <div className="grid h-full grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] [grid-template-rows:minmax(0,1fr)] gap-5 p-5">
      <section className="flex min-h-0 flex-col gap-4">
        {/* 고대비 완료 카드 */}
        <div className="hero-card flex items-center gap-5 rounded-[28px] bg-hero p-6 text-hero-ink shadow-[0_20px_40px_-16px_rgba(15,23,42,.7)]" role="status" aria-live="polite">
          <span className="flex h-[96px] w-[96px] shrink-0 animate-pop items-center justify-center rounded-full bg-ok text-ok-ink ring-8 ring-ok/30">
            <I.Check size={60} stroke={3.6} />
          </span>
          <div className="min-w-0">
            <h2 className="text-k-title">{titleOf(t)}</h2>
            <p className="mt-1 text-k-main-sm text-hero-accent">
              {subOf(t)}
            </p>
            {change > 0 && <p className="text-k-sub font-bold text-hero-accent">{t.change(change)}</p>}
            {state.pay.method === 'card' && <p className="text-k-sub font-bold">💳 {t.takeCardToo}</p>}
          </div>
        </div>

        {/* 다음 이동 방향 안내 */}
        <div className="k-card min-h-0 flex-1 overflow-y-auto rounded-[28px] px-5 py-4">
          <h3 className="mb-2 text-k-title-sm text-ink">{t.nextTitle}</h3>
          {isTicket && quote?.route ? <NextSteps route={quote.route} /> : (
            <ol className="flex flex-col gap-3">
              <NextItem icon={isCharge ? <I.Wave /> : <I.ArrowDown />} n={1}>{takeOf(t)}</NextItem>
              {!isRefund && <NextItem icon={<I.Gate />} n={2}>{t.chargeNext}</NextItem>}
            </ol>
          )}
        </div>
      </section>

      {/* 수령 위치 안내 / 수령 후 감사 + 카운트다운 */}
      <section className={`hc-edge flex min-h-0 flex-col gap-3 rounded-[28px] p-5 ${collected ? 'bg-ok/10 shadow-[0_0_0_4px_rgb(var(--c-ok))]' : 'bg-glow/10 shadow-[0_0_0_4px_rgb(var(--c-glow)),0_18px_40px_-14px_rgb(var(--c-glow)/0.6)]'}`}>
        {!collected ? (
          <>
            <h2 className="flex items-center gap-2 text-k-title-sm text-ink"><I.ArrowDown size={30} /> {t.guideTitle}</h2>
            <p className="text-k-main-sm text-ink">{takeOf(t)}</p>
            <div className="guide-graphic flex min-h-0 flex-1 items-center justify-center overflow-hidden"><KioskGraphic highlight={isCharge ? 'reader' : 'outlet'} width={400} /></div>
            <BigButton variant="ok" icon={<I.Check />} onClick={() => dispatch({ type: 'COLLECTED' })}>
              {gotOf(t)}
            </BigButton>
            <p className="text-center text-k-sub-sm font-semibold text-muted">⏸ {isTicket ? t.waitHold : t.waitHoldCard}</p>
          </>
        ) : (
          <ThanksCountdown />
        )}
      </section>
    </div>
  );
}

function NextItem({ icon, n, children, sub }: { icon: ReactNode; n: number; children: ReactNode; sub?: ReactNode }) {
  return (
    <li className="k-soft flex items-center gap-3 rounded-2xl px-3 py-1.5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-brand-ink">{icon}</span>
      <div className="min-w-0">
        <div className="text-[20px] font-bold leading-snug text-ink"><span className="mr-2 text-muted">{n}.</span>{children}</div>
        {sub && <div className="text-k-sub-sm font-semibold text-muted">{sub}</div>}
      </div>
    </li>
  );
}

/** 개찰구 → 승강장(노선·방면) → 환승 → 하차 → 보증금 환급 */
function NextSteps({ route }: { route: Route }) {
  const { t, name, line: lineName, pick } = useKiosk();
  const nm = (id: string) => { const st = STATION_BY_ID[id]; return st ? name(st) : id; };
  const dirName = (leg: RouteLeg) => {
    const d = LINES[leg.line][leg.dir];
    const base = pick(d);
    return LINES[leg.line].circular ? `${base} · ${t.toward(nm(leg.to))}` : base;
  };
  const [first, ...rest] = route.legs;
  const last = route.legs[route.legs.length - 1];
  if (!first || !last) return null; // 경로가 있으면 구간은 1개 이상(planTrip 보장) — 타입상 방어
  let n = 1;
  return (
    <ol className="flex flex-col gap-1.5">
      <NextItem icon={<I.Gate />} n={n++}>{t.nextGate}</NextItem>
      <NextItem icon={<LineDot line={first.line} size={34} />} n={n++}>{t.nextBoard(lineName(first.line), dirName(first))}</NextItem>
      {rest.map((leg, i) => (
        <NextItem key={i} icon={<LineDot line={leg.line} size={34} />} n={n++}>{t.nextTransfer(nm(leg.from), lineName(leg.line), dirName(leg))}</NextItem>
      ))}
      <NextItem icon={<I.Train />} n={n++}>{t.nextAlight(nm(last.to))}</NextItem>
      <NextItem icon={<I.Refund />} n={n++}>{t.nextRefund}</NextItem>
    </ol>
  );
}

function ThanksCountdown() {
  const { t, dispatch } = useKiosk();
  const [left, setLeft] = useState(15);
  useEffect(() => {
    if (left <= 0) { dispatch({ type: 'HOME' }); return undefined; }
    const id = setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => clearTimeout(id);
  }, [left, dispatch]);
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
      <span className="flex h-28 w-28 animate-pop items-center justify-center rounded-full bg-ok text-ok-ink"><I.Check size={68} stroke={3.6} /></span>
      <h2 className="text-k-title text-ink">{t.thanks}</h2>
      <p className="text-k-main-sm tabular-nums text-ink" aria-live="polite">{t.returning(left)}</p>
      <div className="grid w-full grid-cols-2 gap-3">
        <BigButton variant="secondary" onClick={() => setLeft((v) => v + 30)}>{t.extend}</BigButton>
        <BigButton variant="brand" icon={<I.Home />} onClick={() => dispatch({ type: 'HOME' })}>{t.home}</BigButton>
      </div>
    </div>
  );
}
