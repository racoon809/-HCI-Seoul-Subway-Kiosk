import { useKiosk } from '../store';
import KioskGraphic from '../components/KioskGraphic';
import * as I from '../components/icons';
import { chargeAllowed, CHARGE_MAX_BALANCE } from '../lib/payment';

const AMOUNTS = [1000, 5000, 10000, 20000, 30000, 50000];

/** [STEP 1 · 보조 과업] 교통카드 인식 + 충전 금액 선택(큰 버튼) */
export default function ChargeStart() {
  const { state, dispatch, t } = useKiosk();
  const placed = state.charge.cardPlaced;

  return (
    <div className="grid h-full grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] [grid-template-rows:minmax(0,1fr)] gap-4">
      {/* 좌: 카드 인식 상태 */}
      <section className={`flex min-h-0 flex-col gap-3 rounded-[28px] p-5 ${placed ? 'hc-edge bg-ok/10 shadow-[0_0_0_4px_rgb(var(--c-ok))]' : 'hc-edge bg-surface shadow-[0_0_0_4px_rgb(var(--c-glow)),0_18px_40px_-14px_rgb(var(--c-glow)/0.6)]'}`}>
        {/* v4.4.1 (멘토 피드백 "왜 카드 인식만 왼쪽 정렬?"): flex-col은 기본이 왼쪽 맞춤(text-align: start)이라
            제목·카드 종류·잔액이 왼쪽에 붙었다. 오른쪽 금액 버튼(가운데 맞춤)·결제 화면과 같게 가운데로 맞춘다 */}
        <div className="flex items-center justify-center gap-3">
          <span className={`flex h-12 w-12 items-center justify-center rounded-full ${placed ? 'bg-ok text-ok-ink' : 'bg-glow text-black'}`}>
            {placed ? <I.Check /> : <I.Wave />}
          </span>
          <h2 className="text-k-title-sm text-ink">{placed ? t.chargeTitleOk : t.chargeTitle}</h2>
        </div>
        {placed ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl bg-surface p-5 text-center" data-charge-card>
            <div className="text-k-sub text-muted">{t.cardKind}</div>
            <div className="text-k-main-sm text-ink">{t.tmoney}</div>
            <div className="mt-3 text-k-sub text-muted">{t.balance}</div>
            <div className="text-[44px] font-black tabular-nums text-ink">{t.won(state.charge.balance)}</div>
            <p className="mt-3 rounded-xl bg-cta/15 px-4 py-2 text-[18px] font-bold text-ink">ⓘ {t.keepCard}</p>
          </div>
        ) : (
          <>
            <p className="whitespace-pre-line text-center text-k-sub font-semibold text-ink">{t.chargeHint}</p>
            <div className="guide-graphic flex min-h-0 flex-1 items-center justify-center overflow-hidden"><KioskGraphic highlight="reader" width={400} /></div>
          </>
        )}
      </section>

      {/* 우: 충전 금액 선택 — 카드 인식 후에만 활성화(점진적 공개) */}
      <section className="flex flex-col gap-3">
        <h2 className="text-center text-k-title-sm text-ink">
          {t.chooseAmount}
        </h2>
        <div className={`grid flex-1 grid-cols-2 gap-3 transition ${placed ? '' : 'pointer-events-none opacity-35 grayscale'}`} aria-disabled={!placed}>
          {AMOUNTS.map((a) => {
            // 충전 후 잔액이 한도(50만 원)를 넘는 금액은 누르기 전에 막고 이유를 버튼에 표시
            const over = placed && !chargeAllowed(state.charge.balance, a);
            return (
              <button key={a} type="button" disabled={!placed || over} onClick={() => dispatch({ type: 'SELECT_AMOUNT', amount: a })}
                className={`flex min-h-[96px] flex-col items-center justify-center rounded-[22px] text-ink transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow disabled:cursor-not-allowed
                  ${over ? 'border-2 border-dashed border-line bg-sunken' : state.charge.amount === a ? 'k-raised ring-4 ring-cta' : 'k-card hover:shadow-lg'}`}>
                <span className={`text-[34px] font-black tabular-nums ${over ? 'line-through' : ''}`}>{a.toLocaleString()}<span className="ml-1 text-[22px]">{t.wonUnit}</span></span>
                {placed && <span className="text-k-sub-sm font-semibold text-muted">{over ? `🔒 ${t.chargeLimit}` : `→ ${t.won(state.charge.balance + a)}`}</span>}
              </button>
            );
          })}
        </div>
        {placed && AMOUNTS.some((a) => !chargeAllowed(state.charge.balance, a)) && (
          <p role="status" className="k-soft rounded-2xl px-3 py-2 text-k-sub-sm font-bold text-ink">ⓘ {t.chargeLimitNote(CHARGE_MAX_BALANCE)}</p>
        )}
        {state.editing === 'amount' && (
          <button type="button" onClick={() => dispatch({ type: 'CANCEL_EDIT' })} className="k-card min-h-touch rounded-2xl text-[20px] font-bold text-ink">
            {t.cancelAmountEdit}
          </button>
        )}
      </section>
    </div>
  );
}
