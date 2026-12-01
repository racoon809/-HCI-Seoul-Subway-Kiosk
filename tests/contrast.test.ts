/**
 * [회귀 테스트 ④] 테마 색 대비 — src/index.css의 토큰 값을 직접 읽어 WCAG 대비율을 계산한다.
 * 라이트·다크는 AA(4.5:1), 고대비는 AAA(7:1) 이상이어야 한다. 토큰을 바꾸다 기준을 깨면 실패한다.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
type RGB = [number, number, number];
const tokens = (sel: string): Record<string, RGB> => {
  const i = css.indexOf(sel);
  const body = css.slice(css.indexOf('{', i) + 1, css.indexOf('}', i));
  return Object.fromEntries([...body.matchAll(/--c-([\w-]+):\s*(\d+) (\d+) (\d+)/g)].map((m) => [m[1], [Number(m[2]), Number(m[3]), Number(m[4])]]));
};
const W = [0.2126, 0.7152, 0.0722] as const;
const lum = (rgb: RGB) => rgb.map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; })
  .reduce((a, v, i) => a + v * (W[i] ?? 0), 0);
export const contrast = (a: RGB, b: RGB) => { const hi = Math.max(lum(a), lum(b)); const lo = Math.min(lum(a), lum(b)); return (hi + 0.05) / (lo + 0.05); };

const THEMES = {
  light: { sel: ".kiosk-screen[data-theme='light']", min: 4.5 },
  dark: { sel: ".kiosk-screen[data-theme='dark']", min: 4.5 },
  contrast: { sel: ".kiosk-screen[data-theme='contrast']", min: 7 },
};
const PAIRS: [string, string][] = [
  ['ink', 'bg'], ['ink', 'surface'], ['ink', 'sunken'], ['muted', 'surface'], ['muted', 'bg'], ['muted', 'sunken'],
  // v2.7: ['ok', 'sunken'] 추가 — 결제 금액 줄(sunken) 위 보증금 안내. 실제 Chrome 감사로 찾은 조합(다크 4.38:1)
  ['ok', 'surface'], ['ok', 'sunken'], ['warn', 'surface'], ['ok-ink', 'ok'], ['warn-ink', 'warn'],
  ['cta-ink', 'cta'], ['brand-ink', 'brand'], ['hero-ink', 'hero'], ['hero-accent', 'hero'],
  // v4.1: 아이콘 칸(tint) 위 강조 글자 · 카드 면 위 강조 숫자(넣은 돈)
  ['tint-ink', 'tint'], ['tint-ink', 'surface'],
];

describe.each(Object.entries(THEMES))('%s 테마', (_name, { sel, min }) => {
  const t = tokens(sel);
  it.each(PAIRS)(`%s 글자 / %s 배경 ≥ ${min}:1`, (fg, bg) => {
    expect(t[fg], `--c-${fg} 토큰 없음`).toBeDefined();
    expect(t[bg], `--c-${bg} 토큰 없음`).toBeDefined();
    expect(contrast(t[fg]!, t[bg]!)).toBeGreaterThanOrEqual(min);
  });
});

/**
 * v2.3 — 투명도로 흐리게 만든 글자 금지
 * v2.2에서는 완료 버튼 보조 문구가 `opacity-80` 때문에 3.81:1로 AA에 미달했지만, 위의 토큰 쌍 검사는 투명도를 보지 못했다.
 * 키오스크 화면(screens·components)의 글자는 투명도 대신 대비가 검증된 색 토큰(text-muted 등)만 쓴다.
 * 예외: 비활성 요소(disabled:opacity, 품절·미인식 영역의 grayscale) — WCAG 1.4.3은 비활성 UI를 대비 기준에서 제외한다.
 */
const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.tsx') ? [p] : [];
});

describe('키오스크 화면 글자에 투명도를 쓰지 않고, 배경 전용 토큰을 글자색으로 쓰지 않는다', () => {
  const files = [...walk('src/screens'), ...walk('src/components')];
  it.each(files)('%s', (file) => {
    const bad = readFileSync(file, 'utf8').split('\n')
      .map((line, i): [number, string] => [i + 1, line])
      .filter(([, line]) => (/(?<![\w:-])opacity-\d+/.test(line) && !/grayscale|soldOut/.test(line))
        // brand는 헤더·버튼 '배경' 토큰 — 다크 테마에서 표면색과 1.13:1이라 글자색으로 쓰면 안 된다(v2.2 교통카드 구매 가격 결함)
        || (/(?<![\w-])text-brand(?![\w-])/.test(line) && !/bg-brand-ink text-brand/.test(line))); // 반전 쌍(brand-ink 바탕 위 brand 글자)은 허용
    expect(bad.map(([n, l]) => `${n}: ${l.trim().slice(0, 80)}`)).toEqual([]);
  });
});
