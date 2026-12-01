import { useEffect, useState } from 'react';
import { useKiosk } from '../store';
import { ORIGIN } from '../data/stations';
import { LANGS, stepsFor } from '../data/i18n';
import { CodeChip, LineDot } from './Line';
import * as I from './icons';
import useVoiceGuide from '../hooks/useVoiceGuide';
import { isPayBusy } from '../lib/payment';
import type { TextKey } from '../data/i18n';
import type { Lang, Theme } from '../types';

/* ── 전역 언어 전환 칩 (우측 상단 상시 노출) ── */
/* v4.2 안 C: 첫 화면에서는 pick 모드 — 누르면 PICK_LANG(언어만 바꾸고 [시작하기]를 보여 줌).
 * 아직 고르지 않았으면 어느 언어도 '눌림'으로 표시하지 않고, 테두리(파랑 = 누를 것)로 이 자리를 가리킨다. */
export function LanguageChip({ compact = false, pick = false }: { compact?: boolean; pick?: boolean }) {
  const { state, dispatch } = useKiosk();
  const waiting = pick && !state.langPicked;
  const opt = (lang: Lang, label: string) => {
    const on = state.lang === lang && !waiting;
    return (
      <button
        key={lang}
        type="button"
        onClick={() => dispatch(pick ? { type: 'PICK_LANG', lang } : { type: 'LANG', lang })}
        aria-pressed={on}
        lang={lang}
        className={`min-h-touch whitespace-nowrap rounded-full font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow
          ${pick ? 'px-5 text-[21px]' : 'px-3 text-k-sub-sm'}
          ${on ? 'bg-brand text-brand-ink shadow-md' : 'text-ink hover:bg-surface'}`}
      >
        {label}
      </button>
    );
  };
  return (
    <div role="group" aria-label="Language / 언어" data-lang-pill={pick ? (waiting ? 'waiting' : 'picked') : undefined}
      className={`k-soft flex items-center gap-1 rounded-full p-1 ${compact ? '' : 'pl-3'} ${waiting ? 'ring-4 ring-brand' : ''}`}>
      {!compact && <span className="text-muted"><I.Globe size={26} /></span>}
      {LANGS.map((l) => opt(l.id, l.label))}
    </div>
  );
}

/* ── 3단계 진행 표시 ── */
export function StepIndicator() {
  const { state, t } = useKiosk();
  const labels = stepsFor(t, state.mode);
  return (
    <ol className="flex shrink-0 items-center gap-1" aria-label="progress">
      {labels.map((label, i) => {
        const n = i + 1;
        const done = state.step > n;
        const cur = state.step === n;
        return (
          <li key={n} className="flex items-center gap-1.5">
            <span
              aria-current={cur ? 'step' : undefined}
              className={`flex items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-1.5 pr-3.5 text-[18px] transition
                ${cur ? 'bg-brand font-extrabold text-brand-ink shadow-md' : done ? 'font-bold text-ink' : 'font-semibold text-muted'}`}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-full text-[18px] font-black
                ${cur ? 'bg-cta text-cta-ink' : done ? 'bg-ok text-ok-ink' : 'k-soft text-muted'}`}>
                {done ? <I.Check size={20} /> : n}
              </span>
              {/* v4.4.2: 영어·일·중은 단계 이름이 길어 헤더의 현재 역 이름이 'Seoul St…'로 잘렸다 → 지금 단계 이름만 보이고, 나머지는 화면 낭독기용으로 */}
              <span className={!cur && state.lang !== 'ko' ? 'sr-only' : undefined}>{label}</span>
            </span>
            {n < 3 && <span className={`h-1 w-3 rounded-full ${done ? 'bg-ok' : 'bg-line'}`} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

/* ── 서울교통공사 로고(SVG 재현) ── */
function MetroLogo({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden className="shrink-0">
      <circle cx="24" cy="24" r="22" fill="#0052A4" />
      <path d="M10 30 L24 12 L38 30" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 36 L24 23 L34 36" fill="none" stroke="#FFC72C" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* 현재 시각(실제 발매기 상단 우측 날짜·시각) */
function Clock() {
  const { state } = useKiosk();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  const loc = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN' }[state.lang] ?? 'ko-KR';
  return (
    <span className="flex flex-col items-end leading-tight tabular-nums">
      <span className="text-k-sub-sm font-semibold text-muted">{now.toLocaleDateString(loc, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' })}</span>
      <span className="text-[22px] font-black"><I.Clock size={18} /> {now.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })}</span>
    </span>
  );
}

/* ── 화면 상단 헤더 ── */
export function Header() {
  const { t, state, name } = useKiosk();
  const origin = name(ORIGIN);
  const menu = state.step === 0;
  const pill = menu && state.entry === 'lang' && state.config.homeFlow === 'C';
  return (
    <header className="k-card relative z-10 flex h-[88px] shrink-0 items-center justify-between gap-4 px-10 text-ink">
      <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
        <MetroLogo size={52} />
        <div className="min-w-0">
          <div className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="text-[20px] font-black tracking-tight">{t.operator}</span>
            {/* 학술용 프로토타입: 운영기관 로고·명칭은 비공식 재현임을 명시(서비스 메뉴 헤더 + 키오스크 상단 명판에 상시 표기) */}
            {menu && <span className="k-soft self-center rounded-md px-1.5 text-k-sub-sm font-bold leading-6 text-muted" title="Academic prototype — not affiliated with Seoul Metro">{t.unofficial}</span>}
            {menu && <span className="truncate text-k-sub-sm font-bold">{t.appName}</span>}
          </div>
          <div className="flex items-center gap-1.5 whitespace-nowrap text-k-sub-sm font-semibold text-muted">
            <span>{t.currentStation}</span>
            {/* v4.4.7: 설치역의 노선을 데이터에서 읽는다(잠실 = 2 · 8호선) — 설치역을 바꿔도 아이콘이 따라간다 */}
            {ORIGIN.lines.map((l) => <LineDot key={l.line} line={l.line} size={20} />)}
            <span className="truncate font-extrabold text-ink">{origin}</span>
          </div>
        </div>
      </div>
      {pill ? <div className="shrink-0"><LanguageChip pick /></div> : menu ? <Clock /> : (<><StepIndicator /><div className="shrink-0"><LanguageChip compact /></div></>)}
    </header>
  );
}

/* ── 하단 공통 조작 바 (v4.1) ──
 * 왼쪽 = 되돌아가기(이전 · 처음으로), 오른쪽 끝 = 도움(직원 호출). 모든 화면에서 같은 자리.
 * v4.1: 확대·라이트/다크/고대비·낮은 화면 7개를 한 줄에 늘어놓던 것을 [보기 설정] 하나로 묶었다 —
 *       한 화면에서 고를 것을 줄이는 '구조적 접근성'. 기능은 그대로 있고, 한 번 열면 패널에서 모두 바꾼다.
 * 높이 104 · 버튼 72 (Figma 스펙 Footer h104 · btn h72 · r18) */
export function BottomBar() {
  const { t, state, dispatch } = useKiosk();
  const btn = 'flex min-h-touch shrink-0 items-center gap-2.5 whitespace-nowrap rounded-[18px] px-6 text-[21px] font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow active:scale-[0.97]';
  const tog = (on: boolean) => `${btn} ${on ? 'bg-glow text-black shadow-md' : 'k-soft text-ink'}`;
  // 처리 중이거나 기계 안에 돈·카드가 있으면 [이전]·[처음으로]를 막는다 — v2.2는 현금을 넣은 뒤 [처음으로]를 누르면 돈이 사라졌다
  const busy = state.step === 2 && (isPayBusy(state.pay) || state.pay.inserted > 0);
  const canBack = (state.step === 1 || state.step === 2) && !busy;
  const menu = state.step === 0;
  useVoiceGuide();
  return (
    <>
      {state.lowReach && !menu && (
        <div className="k-card relative z-10 flex h-[76px] shrink-0 items-center justify-end gap-3 px-10">
          <span className="whitespace-nowrap text-k-sub-sm font-bold text-muted">{t.languageLabel}</span>
          <LanguageChipLight />
        </div>
      )}
      {state.settingsOpen && <SettingsPanel />}
      <footer className="k-card relative z-10 flex h-[104px] shrink-0 items-center justify-between gap-3 px-10">
        <div className="flex min-w-0 items-center gap-3">
          {!menu && canBack && (
            <button type="button" onClick={() => dispatch({ type: 'BACK' })} className={`${btn} k-soft text-ink`}>
              <I.Back /> {t.back}
            </button>
          )}
          {!menu && (
            <button type="button" data-home disabled={busy} onClick={() => dispatch({ type: 'HOME' })} className={`${btn} k-soft text-ink disabled:opacity-40`}>
              <I.Home /> {t.home}
            </button>
          )}
          {menu && state.entry === 'task' && (
            <button type="button" onClick={() => dispatch({ type: 'BACK' })} className={`${btn} k-soft text-ink`}>
              <I.Back /> {t.langAgain}
            </button>
          )}
          {menu && state.entry === 'lang' && <span className="whitespace-nowrap text-k-sub-sm font-semibold text-muted">{t.menuTouchHint}</span>}
        </div>
        <div className="flex items-center gap-3">
          <button type="button" aria-expanded={state.settingsOpen} aria-controls="kiosk-settings" onClick={() => dispatch({ type: 'SETTINGS' })} className={tog(state.settingsOpen || state.zoom || state.lowReach || state.theme === 'contrast')}>
            <span className="text-[24px] font-black leading-none" aria-hidden>Aa</span> {t.settings}
          </button>
          <button type="button" aria-pressed={state.voice} onClick={() => dispatch({ type: 'VOICE' })} className={tog(state.voice)}>
            <I.Volume /> {t.voice}
          </button>
          <button type="button" onClick={() => dispatch({ type: 'HELP' })} className={`${btn} bg-warn text-warn-ink shadow-md`}>
            <I.Help /> {t.help}
          </button>
        </div>
      </footer>
    </>
  );
}

/* v4.1 보기 설정 — 확대 · 테마 · 낮은 화면을 한곳에서. 푸터 바로 위 오른쪽에 붙어 열린다 */
function SettingsPanel() {
  const { t, state, dispatch } = useKiosk();
  const btn = 'flex min-h-touch items-center gap-2 whitespace-nowrap rounded-[18px] px-5 text-[20px] font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow';
  const tog = (on: boolean) => `${btn} ${on ? 'bg-glow text-black shadow-md' : 'k-soft text-ink'}`;
  return (
    <div id="kiosk-settings" role="group" aria-label={t.settings} className="k-raised absolute bottom-[116px] right-10 z-30 flex items-center gap-3 rounded-[24px] p-4">
      <button type="button" aria-pressed={state.zoom} onClick={() => dispatch({ type: 'ZOOM' })} className={tog(state.zoom)}>
        <I.ZoomIn /> {t.zoom}
      </button>
      <ThemeSwitch />
      <button type="button" aria-pressed={state.lowReach} onClick={() => dispatch({ type: 'LOW_REACH' })} className={tog(state.lowReach)}>
        <I.Wheelchair /> {t.lowReach}
      </button>
      <button type="button" aria-label={t.detailClose} onClick={() => dispatch({ type: 'SETTINGS', open: false })} className={`${btn} k-soft text-ink`}>
        <I.Close />
      </button>
    </div>
  );
}

/* 화면 테마 선택: 라이트 · 다크 · 고대비 3칸 세그먼트(radiogroup). 지금 테마가 항상 눈에 보이고, 한 번에 원하는 테마로 간다 */
const THEMES: readonly { id: Theme; icon: I.Icon; key: TextKey }[] = [
  { id: 'light', icon: I.Sun, key: 'themeLight' },
  { id: 'dark', icon: I.Moon, key: 'themeDark' },
  { id: 'contrast', icon: I.Contrast, key: 'themeContrast' },
];
function ThemeSwitch() {
  const { state, dispatch, t } = useKiosk();
  return (
    <div role="radiogroup" aria-label={t.themeLabel} className="k-soft flex shrink-0 rounded-2xl p-1">
      {THEMES.map(({ id, icon: Icon, key }) => {
        const on = state.theme === id;
        return (
          <button key={id} type="button" role="radio" aria-checked={on} onClick={() => dispatch({ type: 'THEME', theme: id })}
            className={`flex min-h-touch items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-[19px] font-bold transition active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow
              ${on ? 'bg-glow text-black shadow' : 'text-ink'}`}>
            <Icon size={22} /> {t[key]}
          </button>
        );
      })}
    </div>
  );
}

/* 낮은 화면 모드: 언어 칩(4개 언어)을 화면 하단에 배치 (휠체어 이용자 도달 범위) */
function LanguageChipLight() {
  const { state, dispatch, t } = useKiosk();
  return (
    <div role="group" aria-label={t.languageLabel} className="k-soft flex rounded-full p-1">
      {LANGS.map((l) => (
        <button key={l.id} type="button" lang={l.id} onClick={() => dispatch({ type: 'LANG', lang: l.id })} aria-pressed={state.lang === l.id}
          className={`min-h-touch whitespace-nowrap rounded-full px-5 text-[19px] font-extrabold ${state.lang === l.id ? 'bg-brand text-brand-ink' : 'text-ink'}`}>
          {l.label}
        </button>
      ))}
    </div>
  );
}

/* ── 화면 위 토스트 (도움 요청 / 잘못된 장치) ── */
export function Toast() {
  const { state, dispatch, t } = useKiosk();
  const toast = state.toast;
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => dispatch({ type: 'TOAST', toast: null }), 3200);
    return () => clearTimeout(id);
  }, [toast, dispatch]);
  if (!toast) return null;
  const msg = toast.kind === 'help' ? t.helpMsg : t.wrongDevice;
  return (
    <div role="status" aria-live="assertive" className="pointer-events-none absolute inset-x-0 top-[116px] z-50 flex justify-center">
      <div className={`animate-fade-up rounded-2xl px-8 py-5 text-[24px] font-extrabold shadow-2xl ${toast.kind === 'help' ? 'bg-warn text-warn-ink' : 'bg-ink text-surface'}`}>
        {toast.kind === 'help' ? '🔔 ' : '⚠ '}{msg}
      </div>
    </div>
  );
}

export { CodeChip };
