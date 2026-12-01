import { useKiosk, litDevices } from '../../store';
import { payGuide } from '../../lib/payGuide';
import { HwMap } from '../../components/KioskGraphic';
import * as I from '../../components/icons';
import { CashProgress, FlowSteps } from './PaymentPanel';

/**
 * v4.1 W4 결제 진행 — W4-A(카드·휴대폰) / W4-B(현금)는 같은 틀이고, 바뀌는 것은 HW map의 불빛 칸(v4.4 초록)과 왼쪽 안내 줄뿐이다.
 *   위: 질문 하나(44 Black, '초록 불'에 초록 밑줄(v4.4))
 *   왼쪽: 금액·진행 + 방법 줄(h72) — 줄의 초록 번호 = 오른쪽 기계 그림의 칸 번호
 *   오른쪽: HW map(w560) — 칸 순서는 현장 확인 속성 hwOrder, 동전 칸은 coin
 *   아래: 불빛 위치 안내 — 장치가 화면의 어느 쪽에 있는지(bandDir)
 * 카드 화면에도 [현금으로 바꾸기]를 둔다 — 해외 카드가 안 될 때 처음으로 돌아가지 않고 바로 현금으로(foreignCard=fail이면 강조).
 */
export default function PhysicalGuide() {
  const { state, t, dispatch } = useKiosk();
  const { pay, config } = state;
  const lit = litDevices(state);
  const cash = pay.method === 'cash';
  const waiting = pay.phase === 'waiting';
  // v4.3: 질문·방법 줄·칸 번호·배출구·불빛 방향은 음성 안내와 같은 함수(lib/payGuide.ts)에서 받는다
  const { question, rows, nums, band, bandDir } = payGuide(state, t);
  const busy = pay.phase === 'reading' || pay.phase === 'issuing';
  const z = state.zoom;
  // v4.4.2 (layout:fit 전수 점검): 카드 결제가 끝나 '카드를 뽑아 주세요' 단계에서 진행 단계(FlowSteps)가 방법 줄 아래로 밀려
  // 불빛 안내 띠 밑으로 62px 들어갔고, 확대 모드에서는 [현금으로 바꾸기]가 130~210px 가려졌다.
  // → 불빛 안내를 기계 그림 바로 밑(오른쪽 열)으로 옮겨 왼쪽 열 높이를 돌려주고, 카드가 끝난 뒤에는 방법 줄 대신 진행 단계만,
  //   확대 모드에서는 금액 칸·방법 줄을 줄인다.
  const showRows = cash || waiting;

  return (
    <div className={`flex h-full flex-col ${z ? 'gap-5 pb-5 pt-6' : 'gap-7 pb-7 pt-8'} px-10 ${state.lowReach ? 'justify-end' : ''}`}>
      <h1 className={`shrink-0 whitespace-pre-line ${z ? 'text-[36px]' : 'text-[44px]'} font-black leading-[1.2] tracking-tight text-ink`} aria-live="assertive">
        <Highlight text={question} word={t.lightWord} />
      </h1>
      <div className={`flex min-h-0 flex-1 ${z ? 'gap-6' : 'gap-8'}`}>
        <div className={`flex min-w-0 flex-1 flex-col ${z ? 'gap-3' : 'gap-4'}`}>
          {cash ? <CashProgress /> : <CardAmount />}
          {showRows && rows.map((r) => <Row key={r.id} n={r.n} text={r.text} />)}
          {!cash && (
            <>
              {!waiting && <FlowSteps />}
              {waiting && <SwitchToCash strong={config.foreignCard === 'fail'} />}
            </>
          )}
          {state.mode === 'charge' && <p className="shrink-0 rounded-xl bg-cta/20 px-4 py-2 text-k-sub-sm font-bold text-ink">ⓘ {t.keepCard}</p>}
        </div>
        <div className="relative flex shrink-0 flex-col gap-3">
          <HwMap lit={lit} nums={lit.length ? nums : {}} width={z ? 480 : 560} compact={z} />
          {lit.length > 0 && <YellowBand text={band} dir={bandDir} />}
          {cash && pay.phase === 'waiting' && pay.inserted > 0 && (
            <button type="button" onClick={() => dispatch({ type: 'PAY', event: { type: 'CASH_CANCEL' } })}
              className="k-card min-h-touch shrink-0 rounded-[18px] px-6 text-[20px] font-extrabold text-ink ring-2 ring-line active:scale-95">
              {t.cashCancel}
            </button>
          )}
          {busy && (
            <span className="absolute inset-0 flex items-center justify-center rounded-[24px] bg-black/50" aria-hidden>
              <span className="h-20 w-20 animate-spin rounded-full border-[8px] border-white/30 border-t-[#34D399] motion-reduce:animate-none" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * v4.3 불빛 위치 안내(v4.4부터 초록) — 화면 폭 전체를 칠하던 노란 띠(h56) 대신, 흰 면 위에 노란 점 하나와 방향 화살표.
 * 멘토 피드백 "노란불을 쓰더라도 투박하지 않게": 노랑은 '실제 불빛'을 뜻하는 작은 점과 기계 그림의 칸에만 남긴다.
 */
function YellowBand({ text, dir }: { text: string; dir: 'down' | 'right' | 'left' }) {
  const rot = dir === 'right' ? '-rotate-90' : dir === 'left' ? 'rotate-90' : '';
  return (
    <div className="k-card flex min-h-16 shrink-0 items-center justify-center gap-4 rounded-[20px] px-6 py-3 ring-1 ring-line" data-band={dir}>
      <span className="relative flex h-5 w-5 shrink-0" aria-hidden>
        <span className="absolute inset-0 animate-ping rounded-full bg-[#10B981]/50 [animation-duration:1.6s] motion-reduce:hidden" />
        <span className="relative h-5 w-5 rounded-full bg-[#10B981] ring-2 ring-[#047857]" />
      </span>
      <span className="text-center text-[22px] font-extrabold leading-tight text-ink">{text}</span>
      <span className={`text-muted ${rot}`} aria-hidden><I.ArrowDown size={26} stroke={2.6} /></span>
    </div>
  );
}

/** 문장 속 '초록 불'에만 초록 밑줄 — 말로 된 신호와 그림의 노랑을 잇는다 */
function Highlight({ text, word }: { text: string; word: string }) {
  const i = text.indexOf(word);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className="underline decoration-cta decoration-[6px] underline-offset-[10px]">{word}</span>
      {text.slice(i + word.length)}
    </>
  );
}

function Row({ n, text }: { n: number | undefined; text: string }) {
  const { state } = useKiosk();
  return (
    <div className={`flex ${state.zoom ? 'min-h-[60px] gap-4 px-5 py-2' : 'min-h-[72px] gap-5 px-6 py-3'} shrink-0 items-center rounded-[18px] bg-sunken`}>
      {/* v4.4.2: 노랑 시절의 테두리(#E0A800)가 남아 있었다 → 테두리 없이 초록 원만 */}
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cta text-[19px] font-black text-cta-ink">{n ?? '•'}</span>
      <span className={`min-w-0 ${state.zoom ? 'text-[20px]' : 'text-[22px]'} font-extrabold leading-tight text-ink`}>{text}</span>
    </div>
  );
}

function CardAmount() {
  const { state, t, total } = useKiosk();
  const fc = state.config.foreignCard;
  return (
    <div className={`flex ${state.zoom ? 'min-h-[96px] py-3' : 'min-h-[120px] py-4'} shrink-0 items-center gap-6 rounded-[22px] bg-tint px-7`}>
      {!state.zoom && <span className="flex gap-2 text-tint-ink"><I.Card size={52} stroke={1.8} /><I.Phone size={52} /></span>}
      <span className="flex min-w-0 flex-col gap-1.5">
        <span className="text-[18px] font-bold text-muted">{t.total}</span>
        <b className={`${state.zoom ? 'text-[40px]' : 'text-[48px]'} font-black leading-none tabular-nums text-ink`}>{t.won(total)}</b>
        {fc !== 'unknown' && (
          <span className={`self-start rounded-full px-3.5 py-1 text-[16px] font-extrabold ${fc === 'ok' ? 'bg-ok text-ok-ink' : 'bg-warn text-warn-ink'}`}>
            {fc === 'ok' ? t.cardForeignOk : t.cardForeignFail}
          </span>
        )}
      </span>
    </div>
  );
}

function SwitchToCash({ strong }: { strong: boolean }) {
  const { t, dispatch } = useKiosk();
  return (
    <button type="button" onClick={() => dispatch({ type: 'SWITCH_TO_CASH' })}
      className={`flex min-h-touch shrink-0 items-center justify-center gap-3 rounded-[18px] px-6 text-[21px] font-extrabold transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow
        ${strong ? 'bg-brand text-brand-ink shadow-md' : 'k-card text-ink ring-2 ring-line'}`}>
      <I.Cash size={28} /> {t.switchToCash}
      {strong && <span className="ml-1 border-l-2 border-current pl-3 text-[17px] font-bold">{t.cardFailNote}</span>}
    </button>
  );
}
