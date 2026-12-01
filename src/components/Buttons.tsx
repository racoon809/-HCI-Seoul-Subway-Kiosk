/**
 * 공용 버튼 — 모든 버튼은 60px 이상(터치 타깃), 보조 문구도 본문과 같은 색(투명도 미사용)으로 WCAG 1.4.3 대비를 지킨다.
 * v2.3: Chrome.jsx · PayScreen.jsx에 흩어져 있던 버튼을 한 파일로 모음
 */
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import * as I from './icons';

/* ── 큰 터치 버튼 (주 라벨 + 보조 언어 라벨) ── */
type Variant = 'primary' | 'secondary' | 'brand' | 'ok';
interface BigButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** 보조 언어 라벨(작은 글자) */
  sub?: ReactNode;
  /** 보조 라벨의 언어(화면 언어와 다를 때, WCAG 3.1.2) */
  subLang?: string;
  variant?: Variant;
  icon?: ReactNode;
}

export function BigButton({ children, sub, subLang, onClick, variant = 'primary', className = '', icon, disabled, ...rest }: BigButtonProps) {
  const styles = ({
    primary: 'hc-edge bg-cta text-cta-ink shadow-[0_10px_22px_-10px_rgba(180,120,0,.7)]',
    secondary: 'k-card text-ink',
    brand: 'hc-edge bg-brand text-brand-ink shadow-md',
    ok: 'hc-edge bg-ok text-ok-ink shadow-[0_10px_22px_-10px_rgba(0,100,50,.7)]',
  } satisfies Record<Variant, string>)[variant];
  return (
    <button
      type="button" onClick={onClick} disabled={disabled}
      className={`flex min-h-[72px] items-center justify-center gap-3 rounded-[20px] px-6 text-k-main-sm font-extrabold transition
        active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow disabled:opacity-40 ${styles} ${className}`}
      {...rest}
    >
      {icon}
      <span className="flex flex-col items-start leading-tight">
        <span>{children}</span>
        {sub && <span lang={subLang} className="text-k-sub-sm font-semibold">{sub}</span>}
      </span>
    </button>
  );
}

interface SmallButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function ChipButton({ children, onClick, disabled, highlight }: SmallButtonProps & { children: ReactNode; highlight?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className={`flex min-h-[60px] items-center gap-1.5 whitespace-nowrap rounded-2xl px-3.5 text-[19px] font-bold transition active:scale-95 disabled:opacity-40
        ${highlight ? 'hc-edge bg-cta/25 text-ink ring-2 ring-cta' : 'k-soft text-ink'}`}>
      {children}
    </button>
  );
}

export function EditButton({ onClick, label, disabled }: SmallButtonProps & { label: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className="hc-edge flex min-h-touch shrink-0 items-center gap-2 rounded-2xl bg-brand px-4 text-[20px] font-extrabold text-brand-ink shadow-md transition active:scale-95 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow">
      <I.Pencil /> {label}
    </button>
  );
}

export function Stepper({ children, onClick, disabled, aria }: SmallButtonProps & { children: ReactNode; aria: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={aria}
      className="k-card flex h-[64px] w-[64px] items-center justify-center rounded-2xl text-[36px] font-black text-ink transition active:scale-95 disabled:opacity-30">
      {children}
    </button>
  );
}
