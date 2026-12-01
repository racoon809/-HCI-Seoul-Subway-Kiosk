import { useEffect, useState } from 'react';
import { useKiosk } from '../store';
import { IDLE_MS, IDLE_WARN_MS, idleTimeoutApplies } from '../lib/session';
import { BigButton } from './Buttons';

/**
 * 무조작 시간 초과 안내 (WCAG 2.2.1 Timing Adjustable) — v2.3
 * STEP 1·2에서 IDLE_MS 동안 아무 조작이 없으면 남은 시간을 보여 주고, 한 번의 터치로 연장하게 한다.
 * 연장하지 않으면 IDLE_WARN_MS 뒤 처음 화면으로 돌아가 다음 사람이 앞사람의 선택을 이어받지 않게 한다.
 * 돈·카드가 기계 안에 있거나 처리 중이면 적용하지 않는다(lib/session.js).
 */
export default function IdleGuard() {
  const { state, dispatch, t } = useKiosk();
  const applies = idleTimeoutApplies(state);
  const [activity, setActivity] = useState(0); // 마지막 조작이 바뀔 때마다 증가
  const [left, setLeft] = useState<number | null>(null);      // null = 경고 없음, 숫자 = 남은 초

  // 화면·물리 장치·키보드 어디든 조작하면 타이머를 새로 시작
  useEffect(() => {
    const on = () => { setActivity((n) => n + 1); setLeft(null); };
    window.addEventListener('pointerdown', on, true);
    window.addEventListener('keydown', on, true);
    return () => {
      window.removeEventListener('pointerdown', on, true);
      window.removeEventListener('keydown', on, true);
    };
  }, []);

  useEffect(() => {
    if (!applies) return undefined;
    const id = setTimeout(() => setLeft(Math.round(IDLE_WARN_MS / 1000)), IDLE_MS);
    return () => clearTimeout(id);
  }, [applies, activity, state.step, state.mode]);

  useEffect(() => {
    if (left == null) return undefined;
    if (left <= 0) { dispatch({ type: 'IDLE_TIMEOUT' }); return undefined; }
    const id = setTimeout(() => setLeft((v) => (v == null ? v : v - 1)), 1000);
    return () => clearTimeout(id);
  }, [left, dispatch]);

  if (left == null || !applies) return null;
  return (
    <div className="absolute inset-0 z-[70] flex items-center justify-center bg-black/60">
      <div role="alertdialog" aria-modal="true" aria-labelledby="idle-title" aria-describedby="idle-body"
        className="k-raised flex w-[640px] flex-col items-center gap-5 rounded-[32px] p-8 text-center shadow-[0_0_0_4px_rgb(var(--c-glow)),0_30px_60px_-20px_rgba(0,0,0,.6)]">
        <h2 id="idle-title" className="text-k-title text-ink">{t.idleTitle}</h2>
        {/* v2.7.1 원형 카운트다운 — 남은 시간을 숫자와 줄어드는 고리로 함께(색이 아닌 길이로도 전달) */}
        <div className="relative flex h-[132px] w-[132px] items-center justify-center" aria-hidden>
          <svg width="132" height="132" viewBox="0 0 132 132" className="absolute inset-0 -rotate-90">
            <circle cx="66" cy="66" r="56" fill="none" stroke="rgb(var(--c-sunken))" strokeWidth="12" />
            <circle cx="66" cy="66" r="56" fill="none" stroke="rgb(var(--c-glow))" strokeWidth="12" strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 56} strokeDashoffset={2 * Math.PI * 56 * (1 - left / Math.max(1, Math.round(IDLE_WARN_MS / 1000)))}
              className="transition-[stroke-dashoffset] duration-1000 ease-linear" />
          </svg>
          <span className="text-[56px] font-black leading-none tabular-nums text-ink">{left}</span>
        </div>
        <p id="idle-body" className="text-k-main-sm text-ink">{t.idleBody(left)}</p>
        <BigButton variant="primary" autoFocus onClick={() => { setActivity((n) => n + 1); setLeft(null); }} className="min-h-[88px] w-full">
          {t.idleContinue}
        </BigButton>
      </div>
    </div>
  );
}
