import { useState, type ReactNode } from 'react';
import { useKiosk } from '../../store';
import { canEditOrder } from '../../lib/payment';
import { LineDot } from '../../components/Line';
import { Stepper } from '../../components/Buttons';
import * as I from '../../components/icons';
import TicketSummary from './TicketSummary';
import { BuyCardSummary, ChargeSummary } from './OtherSummaries';

/**
 * v4.1 W3 요약 띠 — 결제 직전에 사람이 확인하는 것은 '어디로 · 몇 장 · 얼마' 셋뿐이다.
 * v2.7.1은 출발·환승역·경로·인원·운임 산정 내역·요금 막대·환급 흐름 등 10종을 한 화면에 보였다 → 3종만 남기고
 * 나머지는 [경로·운임 자세히]로 한 단계 아래에 둔다(점진적 공개). 자세히 화면은 v2.7.1의 요약을 그대로 재사용한다.
 * Figma: h112 · r24 · pad 0/32 · gap 28 · 구분선 1×64 · 라벨 17 Bold · 값 32 Black · 금액 48 Black tabular
 */
export default function SummaryStrip() {
  const { state, dispatch, t, total, dest, name, sub, isTicket, product } = useKiosk();
  const [open, setOpen] = useState(false);
  const n = state.ticket.count;
  const locked = !canEditOrder(state.pay);
  const cell = (label: string, children: ReactNode, grow = false) => (
    <div className={`flex min-w-0 flex-col gap-0.5 ${grow ? 'flex-1 items-end text-right' : ''}`}>
      <span className="text-[17px] font-bold text-muted">{label}</span>
      {children}
    </div>
  );
  const div = <span className="h-16 w-px shrink-0 bg-line" aria-hidden />;
  return (
    <>
      <section className={`k-card flex h-[112px] shrink-0 items-center ${state.zoom ? 'gap-5 px-6' : 'gap-7 px-8'} rounded-[24px]`}>
        {isTicket ? (
          <>
            {cell(t.summaryDest, (
              <span className="flex min-w-0 items-center gap-2.5">
                {dest && <LineDot line={dest.lines[0].line} size={28} />}
                <span className="truncate text-[32px] font-black leading-tight text-ink">{dest ? name(dest) : '—'}</span>
                {dest && <span lang={state.lang === 'ko' ? 'en' : 'ko'} className="truncate text-[19px] font-semibold text-muted">{sub(dest)}</span>}
              </span>
            ))}
            {div}
            {cell(t.summaryCount, (
              <span className="flex items-center gap-2.5">
                <Stepper disabled={locked || n <= 1} onClick={() => dispatch({ type: 'EDIT', field: 'count', delta: -1 })} aria={`${t.people} -`}>−</Stepper>
                <span className="min-w-[110px] text-center text-[28px] font-black tabular-nums text-ink">{state.mode === 'senior' ? t.seniorTicketsLabel(n) : t.ticketsLabel(n)}</span>
                <Stepper disabled={locked || n >= 5} onClick={() => dispatch({ type: 'EDIT', field: 'count', delta: 1 })} aria={`${t.people} +`}>+</Stepper>
              </span>
            ))}
          </>
        ) : state.mode === 'charge' ? (
          <>
            {cell(t.balance, <span className="text-[32px] font-black tabular-nums text-ink">{t.won(state.charge.balance)}</span>)}
            {div}
            {cell(t.chargeAmount, <span className="text-[32px] font-black tabular-nums text-ink">+ {t.won(state.charge.amount ?? 0)}</span>)}
          </>
        ) : (
          cell(t.buyTitle, <span className="truncate text-[32px] font-black text-ink">{product ? t[product.key] : '—'}</span>)
        )}
        {div}
        {cell(t.total, (
          // v4.4.2: 확대 모드(영어·일·중)에서 '₩2,350 KRW'가 칸보다 길어 왼쪽 인원 [+] 버튼 위로 40~93px 겹쳤다 → 확대 모드는 40, KRW는 모자라면 다음 줄
          <span className="flex flex-wrap items-baseline justify-end gap-x-2">
            <span className={`${state.zoom ? 'text-[40px]' : 'text-[48px]'} whitespace-nowrap font-black leading-none tabular-nums tracking-tight text-ink`} aria-live="polite">{t.won(total)}</span>
            {state.lang !== 'ko' && <span lang="en" className="text-[19px] font-bold text-muted">KRW</span>}
          </span>
        ), true)}
        <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog"
          className="k-soft flex min-h-touch shrink-0 items-center gap-2 whitespace-nowrap rounded-[16px] px-4 text-[18px] font-bold text-ink">
          {t.detailOpen}
        </button>
      </section>
      {open && (
        <div role="dialog" aria-modal="true" aria-label={t.detailOpen} className="absolute inset-0 z-40 flex items-start justify-center bg-black/40 p-8">
          <div className="k-raised flex max-h-full w-[820px] flex-col gap-3 overflow-hidden rounded-[28px] p-6">
            <div className="flex shrink-0 items-center justify-between">
              <h2 className="text-[28px] font-black text-ink">{t.detailOpen}</h2>
              <button type="button" onClick={() => setOpen(false)} className="k-soft flex min-h-touch items-center gap-2 rounded-[16px] px-5 text-[20px] font-bold text-ink">
                <I.Close /> {t.detailClose}
              </button>
            </div>
            <div className="min-h-0 overflow-y-auto">
              {isTicket ? <TicketSummary /> : state.mode === 'buycard' ? <BuyCardSummary /> : <ChargeSummary />}
              {isTicket && <p className="mt-2 text-k-sub-sm font-semibold text-ok">{t.depositNote} <span className="text-muted">※ {t.mockNote}</span></p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
