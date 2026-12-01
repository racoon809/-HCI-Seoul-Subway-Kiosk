import { useKiosk } from '../store';
import KioskGraphic from '../components/KioskGraphic';
import * as I from '../components/icons';
import type { RefundOption } from '../types';

/** [STEP 1 · 환불/권종변경/재사용] 업무 선택 → 승차권 투입 안내(아래 배출구를 눌러 투입) */
export default function RefundScreen() {
  const { state, dispatch, t } = useKiosk();
  const opts: { id: RefundOption; icon: I.Icon; label: string; sub: string }[] = [
    { id: 'deposit', icon: I.Refund, label: t.refundDeposit, sub: t.refundDepositSub },
    { id: 'change', icon: I.Transfer, label: t.refundChange, sub: t.refundChangeSub },
    { id: 'reuse', icon: I.Ticket, label: t.refundReuse, sub: t.refundReuseSub },
  ];
  const sel = state.refund.option;
  return (
    <div className="grid h-full grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] [grid-template-rows:minmax(0,1fr)] gap-5 px-7 py-5">
      <section className="flex flex-col gap-4">
        <div>
          <h1 className="text-[32px] font-black text-ink">{t.refundTitle}</h1>
          <p className="text-[19px] font-semibold text-muted">{t.refundPrompt}</p>
        </div>
        <div className="flex flex-col gap-3">
          {opts.map((o) => {
            const on = sel === o.id;
            const Icon = o.icon;
            return (
              <button key={o.id} type="button" aria-pressed={on} onClick={() => dispatch({ type: 'REFUND_OPTION', option: o.id })}
                className={`flex min-h-[96px] items-center gap-4 rounded-[22px] px-5 text-left transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow
                  ${on ? 'hc-edge bg-brand text-brand-ink shadow-lg ring-4 ring-cta' : 'k-card text-ink hover:shadow-lg'}`}>
                <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${on ? 'bg-white/15' : 'bg-sunken'}`}><Icon size={36} /></span>
                <span className="flex flex-col">
                  <span className="text-[24px] font-black">{o.label}</span>
                  <span className={`text-k-sub-sm font-semibold ${on ? '' : 'text-muted'}`}>{o.sub}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
      <section className={`flex min-h-0 flex-col gap-3 rounded-[28px] p-5 transition ${sel ? 'hc-edge bg-glow/10 shadow-[0_0_0_4px_rgb(var(--c-glow)),0_18px_40px_-14px_rgb(var(--c-glow)/0.6)]' : 'k-card'}`}>
        <h2 className="flex items-center gap-2 text-k-title-sm text-ink"><I.ArrowDown size={30} /> {t.guideTitle}</h2>
        <p className="text-k-main-sm text-ink" aria-live="assertive">{sel ? t.insertTicket : t.refundPrompt}</p>
        <div className="guide-graphic flex min-h-0 flex-1 items-center justify-center overflow-hidden"><KioskGraphic highlight={sel ? 'outlet' : null} width={400} /></div>
        {sel && <div className="rounded-xl bg-ink px-4 py-2 text-center text-[18px] font-extrabold text-surface">▼ {t.guideBelow} ▼</div>}
      </section>
    </div>
  );
}
