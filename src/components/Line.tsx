import { LINES, lineName } from '../data/stations';
import type { Lang, LineId } from '../types';

/** 노선 원형 마크 — 색상 + 숫자를 함께 표기하여 색상에만 의존하지 않음 */
export function LineDot({ line, size = 32, className = '' }: { line: LineId; size?: number; className?: string }) {
  const L = LINES[line];
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-extrabold ring-2 ring-white/70 ${className}`}
      style={{ width: size, height: size, background: L.color, color: L.text, fontSize: size * 0.56 }}
      aria-hidden
    >
      {line}
    </span>
  );
}

/** "● 1호선 Line 1" 형태의 노선 배지 */
export function LineBadge({ line, lang = 'ko', both = true, size = 'md' }: { line: LineId; lang?: Lang; both?: boolean; size?: 'md' | 'lg' }) {
  const L = LINES[line];
  const big = size === 'lg';
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border-2 bg-surface pr-3 font-bold text-ink ${big ? 'text-[20px] py-1 pl-1' : 'text-[18px] py-0.5 pl-0.5'}`}
      style={{ borderColor: L.color }}
    >
      <LineDot line={line} size={big ? 32 : 28} />
      <span>{lineName(line, lang)}</span>
      {both && <span lang={lang === 'en' ? 'ko' : 'en'} className="font-medium text-muted">{lang === 'en' ? L.ko : L.en}</span>}
    </span>
  );
}

/** 역 번호 칩 "[132]" — 노선 색 테두리 */
export function CodeChip({ line, code, size = 'md' }: { line: LineId; code: string; size?: 'md' | 'lg' }) {
  const L = LINES[line];
  return (
    <span
      className={`inline-flex items-center rounded-lg border-[2.5px] bg-surface font-black tabular-nums tracking-tight text-ink ${size === 'lg' ? 'px-2.5 text-[24px] leading-[34px]' : 'px-2 text-[20px] leading-[28px]'}`}
      style={{ borderColor: L.color }}
    >
      {code}
    </span>
  );
}
