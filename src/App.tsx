import { useEffect, useRef, useState } from 'react';
import { useKiosk, HTML_LANG } from './store';
import { stepsFor } from './data/i18n';
import IdleGuard from './components/IdleGuard';
import { Header, BottomBar, Toast } from './components/Chrome';
import ServiceMenu from './screens/ServiceMenu';
import HomeScreen from './screens/HomeScreen';
import PayScreen from './screens/PayScreen';
import DoneScreen from './screens/DoneScreen';
import Hardware from './components/Hardware';
import ResearcherPanel from './components/ResearcherPanel';
import ErrorBoundary from './components/ErrorBoundary';
import { LINES, LINE_IDS } from './data/stations';

const SCREEN_W = 1280;
const SCREEN_H = 800;
const KIOSK_W = SCREEN_W + 80 + 24;
const KIOSK_H = 1175;
const TOPBAR = 56;

/** 키오스크 화면 버튼의 기본 크기(px) — 실제로 보이는 크기 = 이 값 × 축소 비율 */
const DESIGN_TARGET = 60;
/** 이보다 작게 보이면(손가락 터치로 누르기 어려움) 작은 화면 안내를 띄운다 — scripts/device-check.ts와 같은 값 */
export const SMALL_TARGET = 30;
const HINT_H = 64;

/** 화면 맞춤 방식 — all: 키오스크 전체(화면+기계)가 한 화면에 · width: 너비에 맞추고 세로로 스크롤(높이가 낮은 노트북·가로 스마트폰에서 버튼이 커짐) */
export type FitMode = 'all' | 'width';
export function fitScale(w: number, h: number, mode: FitMode, reserve = 0) {
  const byW = (w - 24) / KIOSK_W;
  const byH = (h - TOPBAR - reserve - 16) / KIOSK_H;
  return Math.max(0.05, Math.min(1, mode === 'width' ? byW : Math.min(byW, byH)));
}
const initialFit = (): FitMode => (typeof location !== 'undefined' && new URLSearchParams(location.search).get('fit') === 'width' ? 'width' : 'all');

/** 브라우저 창에 맞춰 키오스크 전체(화면+하드웨어)를 비율 유지 축소. 창 크기·기기 방향이 바뀌면 다시 계산 */
function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [vp, setVp] = useState(read);
  useEffect(() => {
    const on = () => setVp(read());
    window.addEventListener('resize', on);
    window.addEventListener('orientationchange', on);
    return () => { window.removeEventListener('resize', on); window.removeEventListener('orientationchange', on); };
  }, []);
  return vp;
}

export default function App() {
  const { state, t } = useKiosk();
  const vp = useViewport();
  const [fit, setFit] = useState<FitMode>(initialFit);
  const [hintClosed, setHintClosed] = useState(false);
  // v4.4.3: 버튼이 손가락으로 누르기 어려울 만큼 작게 보이면(스마트폰 등) 키오스크 밖에 안내를 띄운다
  const small = DESIGN_TARGET * fitScale(vp.w, vp.h, fit) < SMALL_TARGET;
  const showHint = small && !hintClosed;
  const scale = fitScale(vp.w, vp.h, fit, showHint ? HINT_H : 0);
  // 단계가 바뀌면 포커스를 새 화면으로 옮기고 단계 이름을 알린다 — 화면 낭독기·키보드 사용자가 이전 화면에 남지 않게(WCAG 2.4.3)
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  const stepLabel = state.step === 0 ? (state.entry === 'task' ? t.taskTitle : state.config.homeFlow === 'C' ? (state.langPicked ? t.startTitle : t.langPickTitle) : t.menuTitle) : t.stepAnnounce(state.step, stepsFor(t, state.mode)[state.step - 1] ?? '');
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    mainRef.current?.focus({ preventScroll: true });
  }, [state.mode, state.step, state.entry, state.langPicked]);
  const [panel, setPanel] = useState(false);
  const [help, setHelp] = useState(false);
  useEffect(() => { document.body.dataset.pageTheme = state.theme; }, [state.theme]);

  return (
    <div className="flex h-full flex-col">
      {/* 프로토타입 컨트롤 바 (키오스크 밖) */}
      {/* 연구자용 제어 바는 화면 언어와 무관하게 한국어 — lang="ko"로 고정(WCAG 3.1.2) */}
      <div lang="ko" className="flex h-[56px] shrink-0 items-center justify-between gap-3 bg-zinc-900 px-4 text-white">
        <div className="min-w-0 truncate text-[14px]">
          <b>서울 지하철 1~9호선 유니버설 키오스크 v4.4.7 (신형 키오스크 기준 · 설치역 잠실 · 기본 한국어로 시작하기 · 언어는 오른쪽 위 · 도착역 하나만 · 초록 불 · 395개 역 경로·운임 · 4개 언어)</b>
          <span className="ml-2 opacity-60">Interactive Prototype · HCD + Lean UX · 3-Step Task Flow</span>
        </div>
        <div className="flex shrink-0 gap-2 text-[13px]">
          <button type="button" onClick={() => setHelp((v) => !v)} className="rounded-lg border border-white/30 px-3 py-1.5 hover:bg-white/10">사용 방법</button>
          <button type="button" data-fit-toggle aria-pressed={fit === 'width'} onClick={() => setFit((f) => (f === 'width' ? 'all' : 'width'))}
            className={`rounded-lg border px-3 py-1.5 ${fit === 'width' ? 'border-emerald-300 bg-emerald-300 font-semibold text-black' : 'border-white/30 hover:bg-white/10'}`}>크게 보기</button>
          <button type="button" onClick={() => setPanel((v) => !v)} className={`rounded-lg px-3 py-1.5 font-semibold ${panel ? 'bg-amber-300 text-black' : 'bg-white text-zinc-900'}`}>연구자 패널 (UT 지표)</button>
        </div>
      </div>

      {showHint && (
        <div lang="ko" data-small-screen-hint role="note" className="flex shrink-0 items-center gap-2 bg-amber-100 px-3 text-[13px] leading-snug text-zinc-900" style={{ height: HINT_H }}>
          <p className="min-w-0 flex-1">
            <b>화면이 작아 버튼이 작게 보입니다.</b> {vp.w < vp.h ? '기기를 가로로 돌리거나' : '[크게 보기]를 켜거나'} 두 손가락으로 벌려 확대하세요.
            <span lang="en" className="ml-1 text-zinc-600">Small screen: {vp.w < vp.h ? 'rotate your device' : 'tap “크게 보기”'} or pinch to zoom.</span>
          </p>
          <button type="button" onClick={() => setHintClosed(true)} className="min-h-[44px] shrink-0 rounded-lg px-3 font-semibold hover:bg-amber-200" aria-label="안내 닫기">닫기</button>
        </div>
      )}

      <div className={`relative flex min-h-0 flex-1 items-start justify-center pt-2 ${fit === 'width' ? 'overflow-y-auto overflow-x-hidden pb-4' : 'overflow-hidden'}`}>
        <div data-fit-scale={scale.toFixed(4)} data-fit-mode={fit} style={{ width: KIOSK_W * scale, height: KIOSK_H * scale, flexShrink: 0 }}>
          <div style={{ width: KIOSK_W, height: KIOSK_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            {/* 키오스크 본체 */}
            <div className="flex h-full flex-col rounded-[44px] bg-gradient-to-b from-zinc-700 via-zinc-800 to-zinc-900 p-10 pt-4 shadow-[0_30px_60px_rgba(0,0,0,.35)] ring-1 ring-black/40">
              <div className="mb-3 flex h-[48px] items-center justify-between rounded-xl bg-[#0B1F4B] px-5 text-white">
                <span className="text-[19px] font-extrabold tracking-tight"><span lang="ko">1회용 발매 · 교통카드 충전기</span> <span lang="en" className="font-medium opacity-70">Single Journey Ticket &amp; Card Top-up</span></span>
                <span className="flex items-center gap-1 text-[15px] font-bold opacity-90">
                  {LINE_IDS.map((n) => <span key={n} className="h-3 w-3 rounded-full" style={{ background: LINES[n].color }} />)}
                  <span lang="en" className="ml-2">Seoul Metro</span>
                  <span className="ml-2 rounded border border-white/40 px-1.5 text-[14px] font-semibold opacity-80"><span lang="ko">비공식 재현</span> · <span lang="en">Unofficial replica</span></span>
                </span>
              </div>
              {/* 터치스크린 */}
              <div className="rounded-2xl bg-black p-3 shadow-inner">
                <div
                  className={`kiosk-screen relative flex flex-col overflow-hidden rounded-lg bg-bg font-sans text-ink ${state.zoom ? 'kiosk-zoom' : ''}`}
                  data-theme={state.theme}
                  data-zoom={state.zoom ? '1' : '0'}
                  lang={HTML_LANG[state.lang]}
                  style={{ width: SCREEN_W, height: SCREEN_H }}
                >
                  <Header />
                  <p className="sr-only" aria-live="polite">{stepLabel}</p>
                  <main ref={mainRef} tabIndex={-1} aria-label={stepLabel} className="min-h-0 flex-1 outline-none" key={`${state.mode}-${state.step}-${state.entry}`}>
                    {state.step === 0 && <ServiceMenu />}
                    {state.step === 1 && <HomeScreen />}
                    {state.step === 2 && <PayScreen />}
                    {state.step === 3 && <DoneScreen />}
                  </main>
                  <BottomBar />
                  <Toast />
                  <IdleGuard />
                </div>
              </div>
              {/* 물리 조작부 */}
              <div className="mt-5 flex-1 rounded-3xl bg-gradient-to-b from-zinc-800 to-zinc-900 ring-2 ring-black/50">
                <Hardware />
              </div>
            </div>
          </div>
        </div>

        {help && <HowTo onClose={() => setHelp(false)} />}
      </div>
      {panel && (
        <ErrorBoundary name="연구자 패널" compact onClose={() => setPanel(false)}>
          <ResearcherPanel onClose={() => setPanel(false)} />
        </ErrorBoundary>
      )}
    </div>
  );
}

function HowTo({ onClose }: { onClose: () => void }) {
  return (
    <div lang="ko" className="fixed left-4 top-[68px] z-[60] max-h-[calc(100vh-84px)] w-[min(400px,calc(100vw-32px))] overflow-y-auto rounded-2xl bg-white p-5 text-[14px] leading-relaxed text-zinc-800 shadow-2xl">
      <div className="mb-2 flex items-center justify-between">
        <b className="text-[16px]">시뮬레이션 사용 방법</b>
        <button type="button" onClick={onClose} className="rounded px-2 hover:bg-zinc-100">✕</button>
      </div>
      <ol className="list-decimal space-y-1.5 pl-5">
        <li><b>화면</b>은 키오스크 터치스크린, 그 아래 <b>회색 패널</b>은 실제 기계의 물리 조작부입니다.</li>
        <li><b>조작</b>: 노트북·PC는 마우스로 클릭, 태블릿·스마트폰은 손가락으로 누릅니다. 화면이 작으면 위의 <b>[크게 보기]</b>(너비에 맞추고 세로로 스크롤)를 켜거나, 기기를 가로로 돌리거나, 두 손가락으로 확대하세요.</li>
        <li>STEP 0: 오른쪽 위 언어를 고르고 [시작하기]를 누릅니다(안 B: 언어 타일 → 승차권·충전·다른 일). 연구자 패널에서 안 A/B와 현장 확인 속성(해외 카드·동전·칸 순서·띠 방향)을 바꿀 수 있습니다.</li>
        <li>STEP 1: 검색창(초성·영문·역 번호) 또는 노선 탭·Station Card로 목적지를 고릅니다.</li>
        <li>STEP 2: [카드·휴대폰] 또는 [현금]을 고르면 화면의 기계 그림과 <b>아래 패널의 해당 장치가 함께 초록으로 켜집니다</b>. 켜진 장치를 직접 눌러 카드를 대거나 지폐·동전을 넣으세요.</li>
        <li>STEP 3: 아래 <b>배출구</b>를 눌러 승차권을 가져가면 완료됩니다.</li>
        <li>교통카드 충전: STEP 0에서 '교통카드 충전' → 아래 <b>교통카드 리더</b>를 눌러 카드를 올린 뒤 금액을 고릅니다.</li>
        <li>화면 하단 바: 이전 · 처음으로 | 보기 설정(확대 · 라이트/다크/고대비 · 낮은 화면) · 음성 · 도움 요청. 언어는 우측 상단에서 바꿀 수 있습니다.</li>
        <li>불이 켜지지 않은 장치를 누르면 '잘못된 장치 조작'으로 기록됩니다(연구자 패널).</li>
      </ol>
    </div>
  );
}
