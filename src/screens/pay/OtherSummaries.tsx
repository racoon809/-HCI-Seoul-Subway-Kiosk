import { useKiosk } from '../../store';
import { canEditOrder } from '../../lib/payment';
import { EditButton } from '../../components/Buttons';

/* ── 교통카드 구매 요약 ── */
export function BuyCardSummary() {
  const { t, product } = useKiosk();
  if (!product) return null;
  return (
    <div className="flex h-full flex-col justify-center gap-4">
      <div className="flex items-center gap-5">
        <div className={`h-[120px] w-[190px] shrink-0 rounded-2xl bg-gradient-to-br ${product.color} shadow-lg ring-1 ring-black/20`} />
        <div>
          <div className="text-k-sub-sm font-bold text-muted">{t.buyTitle}</div>
          <div className="text-k-title text-ink">{t[product.key]}</div>
          <div className="mt-1 text-k-sub-sm font-semibold text-muted">{t.menuBuySub}</div>
        </div>
      </div>
    </div>
  );
}

/* ── 충전 거래 요약 ── */
export function ChargeSummary() {
  const { state, dispatch, t } = useKiosk();
  const locked = !canEditOrder(state.pay); // 돈·카드가 기계 안에 있으면 수정 잠금
  const amount = state.charge.amount ?? 0;
  const row = 'flex min-h-[58px] items-center justify-between gap-3 border-b border-line py-1';
  const lbl = 'text-k-sub-sm font-bold text-muted';
  return (
    <div className="flex flex-col">
      <div className={row}><span className={lbl}>{t.cardKind}</span><span className="text-k-main-sm text-ink">{t.tmoney}</span></div>
      <div className={row}><span className={lbl}>{t.balance}</span><span className="text-k-main-sm tabular-nums text-ink">{t.won(state.charge.balance)}</span></div>
      <div className={`${row} -mx-2 rounded-xl bg-cta/10 px-2`}>
        <span className={lbl}>{t.chargeAmount}</span>
        <div className="flex items-center gap-3">
          <span className="text-k-main tabular-nums text-ink">+ {t.won(amount)}</span>
          <EditButton disabled={locked} onClick={() => dispatch({ type: 'EDIT', field: 'amount' })} label={t.edit} />
        </div>
      </div>
      <div className={row}><span className={lbl}>{t.afterBalance}</span><span className="text-k-main tabular-nums text-ok">{t.won(state.charge.balance + amount)}</span></div>
    </div>
  );
}
