import { useKiosk } from '../store';
import { CARD_PRODUCTS } from '../data/i18n';
import * as I from '../components/icons';

/** [STEP 1 · 교통카드 구매] 상품 4종 선택 — 실제 발매기의 '교통카드 구매' 화면 레이아웃 */
export default function BuyCardScreen() {
  const { state, dispatch, t } = useKiosk();
  return (
    <div className={`flex h-full flex-col gap-4 px-7 py-5 ${state.lowReach ? 'justify-end' : ''}`}>
      <div className="shrink-0">
        <h1 className="text-[32px] font-black text-ink">{t.buyTitle}</h1>
        <p className="text-[19px] font-semibold text-muted">{t.buyPrompt}</p>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-4 gap-5">
        {CARD_PRODUCTS.map((c) => (
          <button key={c.id} type="button" disabled={c.soldOut} aria-disabled={c.soldOut}
            onClick={() => dispatch({ type: 'SELECT_CARD', productId: c.id, price: c.price })}
            className="group relative flex min-h-0 flex-col items-center justify-start gap-4 overflow-hidden k-card rounded-[28px] p-5 transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow active:scale-[0.98] disabled:cursor-not-allowed">
            {/* 카드 이미지 */}
            {/* 카드 그림은 공간이 모자라면(확대·낮은 화면) 줄어들고, 상품명·가격은 항상 보이게 */}
            <div className={`relative mt-2 h-[150px] min-h-[56px] w-full shrink rounded-2xl bg-gradient-to-br ${c.color} shadow-lg ring-1 ring-black/20 ${c.soldOut ? 'opacity-40 grayscale' : ''}`}>
              <span className="absolute left-4 top-4 h-8 w-11 rounded-md bg-amber-200/90 ring-1 ring-black/20" />
              <span className="absolute bottom-3 right-4 text-k-sub-sm font-black tracking-widest text-white/90 drop-shadow">{c.id.includes('climate') ? 'CLIMATE' : c.id === 'tmoney' ? 'T-money' : 'METRO PASS'}</span>
            </div>
            <div className={`flex flex-col items-center gap-1 text-center ${c.soldOut ? 'opacity-50' : ''}`}>
              <span className="text-[24px] font-black leading-tight text-ink">{t[c.key]}</span>
              <span className="text-[26px] font-black tabular-nums text-ink">{t.won(c.price)}</span>
            </div>
            {c.soldOut && (
              <span className="absolute inset-x-5 top-[45%] rounded-xl bg-warn px-3 py-2 text-center text-[22px] font-black text-warn-ink shadow-lg">{t.soldOut}</span>
            )}
          </button>
        ))}
      </div>
      <p className="shrink-0 rounded-xl bg-sunken px-4 py-2 text-k-sub-sm font-semibold text-muted"><I.Card size={16} /> {t.menuBuySub}</p>
    </div>
  );
}
