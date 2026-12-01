import { useState, type RefObject } from 'react';
import * as I from './icons';
import type { Dict } from '../data/i18n';
import type { Lang } from '../types';

type Layout = 'ko' | 'en' | 'num';

const KO = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const EN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const NUM = '1234567890'.split('');

interface KeypadPanelProps {
  lang: Lang;
  /** v4.4.2: 확대 모드 — 화면이 1.15배라 ABC 4줄이 패널 아래로 잘렸다 → 키 56(실제 약 64px)·입력칸 60 */
  compact?: boolean;
  value: string;
  onChange: (v: string) => void;
  /** ABC 자판이면 true — 화면이 패널을 넓히고(w600) 역 카드를 3열로 줄인다 */
  onWide: (wide: boolean) => void;
  t: Dict;
  placeholder: string;
  inputRef: RefObject<HTMLInputElement>;
  onFocus: () => void;
}

/**
 * v4.1 W2 자판 패널 — 오른쪽에 항상 보인다(v2.7.1은 검색창을 눌러야 아래에서 올라왔다).
 * 어르신이 '검색창을 누르면 자판이 나온다'를 알지 못해도 자판이 먼저 보이고, 역 카드와 자판이 한 화면에 같이 있다.
 * 한국어 화면은 초성, 그 밖의 언어는 ABC로 시작. 키는 72×72 (초성 5열 · ABC 7열 · 역 번호 5열), 맨 끝 칸은 지우기.
 * Figma: w440(ABC w600) · pad 20/24 · r24 · 입력칸 h72 테두리 3 #0B4FB3 · 토글 h56 · 키 72 gap 8 · 30 ExtraBold
 */
export function KeypadPanel({ lang, compact = false, value, onChange, onWide, t, placeholder, inputRef, onFocus }: KeypadPanelProps) {
  const [layout, setLayoutRaw] = useState<Layout>(lang === 'ko' ? 'ko' : 'en');
  const setLayout = (l: Layout) => { setLayoutRaw(l); onWide(l === 'en'); };
  const keys = layout === 'ko' ? KO : layout === 'en' ? EN : NUM;
  const cols = layout === 'en' ? 7 : 5;
  const key = `kp-key flex ${compact ? 'h-14 text-[26px]' : 'h-[72px] text-[30px]'} items-center justify-center rounded-2xl bg-sunken font-extrabold text-ink transition active:scale-95 active:bg-cta active:text-cta-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow`;
  return (
    <section aria-label="keypad" className={`k-card flex shrink-0 flex-col ${compact ? 'gap-2 py-4' : 'gap-3 py-5'} rounded-[24px] px-6 ${layout === 'en' ? 'w-[600px]' : 'w-[440px]'}`}>
      <label className={`hc-edge flex ${compact ? 'h-[60px]' : 'h-[72px]'} shrink-0 cursor-text items-center gap-3 rounded-2xl px-4 ring-[3px] ring-brand`}>
        <span className="text-tint-ink"><I.Search size={30} /></span>
        <input
          ref={inputRef}
          value={value}
          inputMode="none"
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          placeholder={placeholder}
          aria-label={`${t.searchPlaceholder} ${t.searchPlaceholderSub}`}
          className="min-w-0 flex-1 bg-transparent text-[26px] font-extrabold text-ink outline-none placeholder:font-bold placeholder:text-ink/55"
        />
        {value && (
          <button type="button" onClick={() => onChange('')} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sunken text-ink" aria-label={t.keypadClear}>
            <I.Close size={22} />
          </button>
        )}
      </label>
      <div role="group" aria-label="keypad layout" className="grid shrink-0 grid-cols-3 gap-1.5 rounded-[18px] bg-sunken p-1.5">
        {([['ko', t.keypadKo], ['en', t.keypadEn], ['num', t.keypadNum]] as const).map(([id, label]) => (
          <button key={id} type="button" lang={id === 'ko' ? 'ko' : undefined} aria-pressed={layout === id} onClick={() => setLayout(id)}
            className={`h-12 whitespace-nowrap rounded-[13px] text-[19px] font-extrabold transition ${layout === id ? 'hc-edge bg-ink text-surface' : 'text-ink'}`}>
            {label}
          </button>
        ))}
      </div>
      <div className={`grid ${compact ? 'gap-1.5' : 'gap-2'}`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {keys.map((k) => (
          <button key={k} type="button" className={key} onClick={() => onChange(value + (layout === 'en' ? k.toLowerCase() : k))}>
            {k}
          </button>
        ))}
        <button type="button" className={`${key} ring-2 ring-line`} onClick={() => onChange(value.slice(0, -1))} aria-label={t.keypadBack}>
          <I.Backspace />
        </button>
      </div>
    </section>
  );
}
