import { useKiosk } from '../store';
import { LANG_START } from '../data/i18n';
import * as I from '../components/icons';
import type { Lang, Mode } from '../types';
import { LanguageChip } from '../components/Chrome';

/**
 * [STEP 0] 첫 화면 — v4.1 "한 화면에 질문 하나"
 *
 * 안 B (기본, config.homeFlow = 'B')
 *   W1-B  언어를 누르면 바로 시작합니다  → 4개 언어 타일(그 언어의 글자로). 누르는 순간 그 언어로 다음 화면.
 *   W1.5  무엇을 할까요?               → 승차권 사기 · 교통카드 충전(큰 타일 2개) + 다른 일 한 줄(우대권 · 카드 구매 · 환불)
 * 안 A (config.homeFlow = 'A')
 *   W1    할 일 토글(기본값 승차권) + 언어 타일 → 언어를 누르면 토글에서 고른 일로 바로 시작
 *
 * 왜: v2.7.1 첫 화면은 서비스 5 + 언어 4 + 하단 7 = 16개를 한 번에 보여 줬다. v4.1은 첫 결정을 '언어 4개 중 하나'로 줄이고,
 *     한국어를 모르는 관광객이 한국어 화면을 한 번도 거치지 않게 한다. 국기는 쓰지 않는다(국기 = 나라, 언어와 1:1이 아님).
 * Figma: Main pad 28·40·24 · gap 22 · Question 44 Black + 보조 22 · 언어 타일 4열 gap 24 r24 · 이름 52 Black · 화살표 원 64
 *
 * 안 C (v4.2 기본, config.homeFlow = 'C')
 *   W1-C  오른쪽 위 언어 pill(헤더) → 고르기 전: 4개 언어로 "오른쪽 위에서 언어를 고르세요" + ↗
 *                                   → 고른 뒤: [시작하기] 한 개 + 다른 일 한 줄 → 시작하기 = 1회권 STEP 1(① 출발역 → ② 도착역)
 *   왜: 언어 선택을 '전 화면에서 같은 자리(오른쪽 위)'에 두면 첫 화면에서 배운 위치를 결제 중에도 그대로 쓴다.
 *       [시작하기]를 언어 선택 뒤에 보여 주므로, 관광객이 한국어 화면으로 다음 단계에 들어가는 일이 없다.
 *   위험: 오른쪽 위는 휠체어 이용자 손이 덜 닿는다 → 낮은 화면 모드에서는 같은 pill을 본문 아래에도 둔다.
 */
export default function ServiceMenu() {
  const { state } = useKiosk();
  if (state.entry === 'task') return <TaskMenu />;
  if (state.config.homeFlow === 'C') return <PillStart />;
  return <LanguageStart withToggle={state.config.homeFlow === 'A'} />;
}

/** 언어 pill을 가리키는 짧은 말(그 언어로) */
const LANG_WORD: readonly { id: Lang; word: string }[] = [
  { id: 'ko', word: '언어' }, { id: 'en', word: 'Language' }, { id: 'ja', word: '言語' }, { id: 'zh', word: '语言' },
];

/* W1-C — 오른쪽 위 언어 pill → [시작하기] (v4.4.4: 기본 한국어로 [시작하기]가 바로 보임) */
function PillStart() {
  const { state, dispatch, t } = useKiosk();
  const go = (mode: Mode) => dispatch({ type: 'MODE', mode });
  const keep = state.lang === 'ko' ? 'break-keep' : '';
  const flat = (s: string) => { const parts = s.split('\n'); return parts.join(parts.length > 2 ? '·' : ' '); };
  const small = (mode: Mode, Icon: I.Icon, label: string) => (
    <button type="button" onClick={() => go(mode)} data-task={mode}
      className={`hc-edge k-card flex h-20 min-w-0 flex-1 items-center justify-center gap-3 rounded-[20px] px-4 ${state.lang === 'ko' ? 'text-[22px]' : 'text-[19px]'} font-extrabold text-ink transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow ${keep}`}>
      <Icon size={30} /> <span className="line-clamp-2 min-w-0 text-left leading-tight">{flat(label)}</span>
    </button>
  );
  if (!state.langPicked) {
    return (
      <div className={`relative flex h-full flex-col items-center justify-center gap-5 px-10 pb-6 pt-7 ${state.lowReach ? 'justify-end' : ''}`}>
        {/* ↗ 헤더 오른쪽 위 언어 pill을 가리킨다 */}
        <span className="absolute right-[120px] top-4 text-ink" aria-hidden style={{ transform: 'rotate(-45deg)' }}><I.ArrowRight size={84} /></span>
        <h1 className="sr-only">{t.langPickTitle}</h1>
        <ul className="flex flex-col items-center gap-3 text-center">
          {LANG_START.map((l, i) => (
            <li key={l.id} lang={l.id} className={i === 0 ? 'text-[48px] font-black leading-tight text-ink' : 'text-[32px] font-extrabold leading-tight text-ink'}>{l.pickHere}</li>
          ))}
        </ul>
        {state.lowReach && <LanguageChip pick />}
      </div>
    );
  }
  return (
    <div className={`flex h-full flex-col gap-[22px] px-10 pb-6 pt-7 ${state.lowReach ? 'justify-end' : ''}`}>
      <div className="flex shrink-0 flex-col gap-1">
        <h1 className="text-[44px] font-black leading-[1.2] tracking-tight text-ink">{t.startTitle}</h1>
        <p className="text-[22px] font-semibold text-muted">{t.startSub}</p>
      </div>
      <button type="button" data-start onClick={() => dispatch({ type: 'START', lang: state.lang })}
        className={`hc-edge flex min-h-[200px] flex-1 items-center justify-between rounded-[28px] bg-brand px-14 text-brand-ink shadow-lg transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow ${state.lowReach ? 'max-h-[240px]' : 'max-h-[300px]'}`}>
        <span className="flex items-center gap-6">
          <I.Ticket size={76} stroke={1.6} />
          <span className="text-[72px] font-black leading-none">{t.startBtn}</span>
        </span>
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-brand-ink text-brand"><I.ArrowRight size={48} /></span>
      </button>
      <div className="flex shrink-0 items-center gap-4">
        <span className="whitespace-nowrap text-[19px] font-extrabold text-muted">{t.otherTasks}</span>
        {small('charge', I.Topup, t.taskCharge)}
        {small('senior', I.Senior, t.menuSenior)}
        {small('buycard', I.CardBuy, t.menuBuy)}
        {small('refund', I.Refund, t.menuRefund)}
      </div>
      {state.lowReach ? <div className="flex justify-center"><LanguageChip pick /></div> : (
        // v4.4.4: 기본 한국어로 시작하므로, 외국어 사용자가 오른쪽 위 언어 pill을 찾도록 다른 언어 이름을 함께 적는다
        <p className="shrink-0 text-right text-[19px] font-semibold text-muted">
          ↗ {t.langChangeHint}
          {LANG_WORD.filter((l) => l.id !== state.lang).map((l) => (
            <span key={l.id} lang={l.id} className="font-extrabold text-ink"> · {l.word}</span>
          ))}
        </p>
      )}
    </div>
  );
}

function LanguageStart({ withToggle }: { withToggle: boolean }) {
  const { state, dispatch, t } = useKiosk();
  const others = LANG_START.filter((l) => l.id !== state.lang);
  return (
    <div className={`flex h-full flex-col gap-[22px] px-10 pb-6 pt-7 ${state.lowReach ? 'justify-end' : ''}`}>
      {withToggle && (
        <div className="flex shrink-0 items-center gap-4">
          <span className="text-[20px] font-extrabold text-muted">{t.taskLabel}</span>
          <div role="radiogroup" aria-label={t.taskLabel} className="k-soft flex gap-1.5 rounded-[22px] p-1.5">
            {([['ticket', t.taskTicket, I.Ticket], ['charge', t.taskCharge, I.Topup]] as const).map(([id, label, Icon]) => {
              const on = state.entryTask === id;
              return (
                <button key={id} type="button" role="radio" aria-checked={on} onClick={() => dispatch({ type: 'ENTRY_TASK', task: id })}
                  className={`flex h-16 items-center gap-2.5 whitespace-nowrap rounded-2xl px-6 text-[22px] font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow
                    ${on ? 'hc-edge bg-brand text-brand-ink shadow-md' : 'text-ink'}`}>
                  <Icon size={28} /> {label}
                </button>
              );
            })}
          </div>
          <span className="text-[17px] font-semibold text-muted">{t.taskDefault}</span>
        </div>
      )}
      <div className="flex shrink-0 flex-col gap-1">
        <h1 className="text-[44px] font-black leading-[1.2] tracking-tight text-ink">{t.menuTitle}</h1>
        <p className="text-[22px] font-medium text-muted">
          {others.map((l, i) => (
            <span key={l.id}>{i > 0 && ' · '}<span lang={l.id}>{l.prompt}</span></span>
          ))}
        </p>
      </div>
      <div className={`grid min-h-0 flex-1 grid-cols-4 gap-6 ${state.lowReach ? 'max-h-[320px]' : ''}`}>
        {LANG_START.map((l) => (
          <button key={l.id} type="button" lang={l.id} onClick={() => dispatch({ type: 'START', lang: l.id })}
            className="hc-edge k-card flex min-h-0 flex-col justify-between rounded-[24px] px-7 pb-7 pt-8 text-left text-ink ring-2 ring-line transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow">
            <span className="text-[52px] font-black leading-[1.1]">{l.name}</span>
            <span className="flex items-center justify-between gap-3">
              <span className="text-[22px] font-bold text-muted">{l.start}</span>
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand text-brand-ink"><I.ArrowRight size={30} /></span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* W1.5 — 무엇을 할까요? (안 B). 주 과업 2개는 같은 크기, 다른 일은 한 줄로 한 단계 아래에 */
function TaskMenu() {
  const { state, dispatch, t } = useKiosk();
  const go = (mode: Mode) => dispatch({ type: 'MODE', mode });
  const keep = state.lang === 'ko' ? 'break-keep' : '';
  // '환불\n권종변경\n재사용'처럼 세 줄짜리 메뉴 이름은 가운뎃점으로, 두 줄은 띄어쓰기로 한 줄에
  const flat = (s: string) => { const parts = s.split('\n'); return parts.join(parts.length > 2 ? '·' : ' '); };
  const tile = (mode: Mode, Icon: I.Icon, title: string, sub: string) => (
    <button type="button" onClick={() => go(mode)}
      className="hc-edge k-card flex min-h-0 flex-col justify-between rounded-[28px] px-8 py-7 text-left text-ink ring-2 ring-line transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow">
      <span className="flex items-center justify-between">
        <span className="flex h-28 w-28 items-center justify-center rounded-[26px] bg-tint text-tint-ink"><Icon size={68} stroke={1.6} /></span>
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand text-brand-ink"><I.ArrowRight size={30} /></span>
      </span>
      <span className="flex flex-col gap-1.5">
        <span className={`text-[46px] font-black leading-[1.1] ${keep}`}>{title}</span>
        <span className="text-[21px] font-bold text-muted">{sub}</span>
      </span>
    </button>
  );
  const small = (mode: Mode, Icon: I.Icon, label: string) => (
    <button type="button" onClick={() => go(mode)} data-task={mode}
      className={`hc-edge k-card flex h-20 min-w-0 flex-1 items-center justify-center gap-3 rounded-[20px] px-4 text-[22px] font-extrabold text-ink transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow ${keep}`}>
      <Icon size={30} /> <span className="truncate">{flat(label)}</span>
    </button>
  );
  return (
    <div className={`flex h-full flex-col gap-[22px] px-10 pb-6 pt-7 ${state.lowReach ? 'justify-end' : ''}`}>
      <h1 className="shrink-0 text-[44px] font-black leading-[1.2] tracking-tight text-ink">{t.taskTitle}</h1>
      <div className={`grid min-h-0 flex-1 grid-cols-2 gap-6 ${state.lowReach ? 'max-h-[300px]' : ''}`}>
        {tile('ticket', I.Ticket, t.taskTicket, t.taskTicketSub)}
        {tile('charge', I.Topup, t.taskCharge, t.taskChargeSub)}
      </div>
      <div className="flex shrink-0 items-center gap-4">
        <span className="whitespace-nowrap text-[19px] font-extrabold text-muted">{t.otherTasks}</span>
        {small('senior', I.Senior, t.menuSenior)}
        {small('buycard', I.CardBuy, t.menuBuy)}
        {small('refund', I.Refund, t.menuRefund)}
      </div>
    </div>
  );
}
