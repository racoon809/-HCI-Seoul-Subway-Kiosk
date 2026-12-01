// @vitest-environment jsdom
/**
 * [회귀 테스트 ⑫] 화면 낭독기 시뮬레이션 (v2.4 신규)
 * ─────────────────────────────────────────────
 * 실제 화면 낭독기(NVDA·VoiceOver)를 대신하지는 못한다. 대신 화면 낭독기가 읽는 재료 — 접근성 트리의
 * 역할(role)과 접근 가능한 이름(accessible name), 각 글자의 언어(lang) — 를 W3C 계산 규칙(accname 1.2,
 * dom-accessibility-api)으로 구해, 4개 언어 × 주요 화면에서 다음을 검사한다.
 *
 *   ① 조작 요소(버튼·라디오·탭·입력창·선택 상자)에 이름이 비어 있지 않다           — WCAG 4.1.2 Name, Role, Value
 *   ② 글자가 보이는 조작 요소는 보이는 글자를 이름에 포함한다                      — WCAG 2.5.3 Label in Name
 *   ③ 화면 언어와 다른 언어로 쓴 글자(이중 표기 보조 라벨 등)에 lang이 붙어 있다     — WCAG 3.1.2 Language of Parts
 *   ④ 단계가 바뀌면 포커스가 새 화면으로 가고, 그 이름이 단계를 알린다             — WCAG 2.4.3 (ui.test.tsx와 별개로 4개 언어)
 *
 * 화면 낭독기가 읽을 순서대로 펼친 "낭독 대본"은 실제 Chrome에서 scripts/a11y-audit.ts가 docs/a11y/에 기록한다.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { computeAccessibleName, getRole, isInaccessible } from 'dom-accessibility-api';
import { KioskProvider, HTML_LANG } from '../src/store';
import App from '../src/App';
import { DICT } from '../src/data/i18n';
import { PAY_TIMING } from '../src/lib/payment';
import type { Lang } from '../src/types';

HTMLCanvasElement.prototype.getContext = () => null;

const INTERACTIVE = new Set(['button', 'radio', 'tab', 'textbox', 'combobox', 'checkbox', 'link', 'switch', 'menuitem']);
const HANGUL = /[가-힣ㄱ-ㅎ]/;

const click = (el: Element | undefined) => {
  if (!el) throw new Error('누를 요소가 없습니다');
  act(() => { fireEvent.pointerDown(el); fireEvent.click(el); });
};
const hw = (id: string) => document.querySelector<HTMLButtonElement>(`[data-device="${id}"]`) ?? undefined;
const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

/** 조작 요소 목록 — 화면 낭독기가 Tab·스와이프로 만나는 것들 */
function controls(root: Element = document.body) {
  return [...root.querySelectorAll<HTMLElement>('*')]
    .filter((el) => !isInaccessible(el))
    .map((el) => ({ el, role: getRole(el) ?? '' }))
    .filter(({ role }) => INTERACTIVE.has(role))
    .map(({ el, role }) => ({ el, role, name: computeAccessibleName(el).trim() }));
}

/** 요소 안에 사람 눈에 보이는 글자(aria-hidden·sr-only 제외) */
function visibleText(el: Element): string {
  let out = '';
  el.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) out += n.textContent ?? '';
    else if (n instanceof Element && n.getAttribute('aria-hidden') !== 'true' && !n.classList.contains('sr-only')) out += ` ${visibleText(n)}`;
  });
  return out;
}
const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

/** 글자 노드가 실제로 읽힐 언어 = 가장 가까운 조상의 lang (없으면 <html lang>) */
function langOf(node: Node): string {
  for (let el = node.parentElement; el; el = el.parentElement) {
    const l = el.getAttribute('lang');
    if (l) return l;
  }
  return document.documentElement.lang;
}
/** 화면 언어가 한국어가 아닐 때, 한국어 발음으로 읽혀야 하는데 lang이 한국어가 아닌 글자 */
function hangulWithoutKoLang(): string[] {
  const out: string[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent ?? '';
    if (!HANGUL.test(text)) continue;
    const parent = n.parentElement;
    if (!parent || isInaccessible(parent) || parent.closest('[aria-hidden="true"]')) continue;
    if (!langOf(n).startsWith('ko')) out.push(`${text.trim().slice(0, 30)} (lang=${langOf(n)})`);
  }
  return out;
}

/** 시나리오: 서비스 메뉴 → 1회권 STEP 1(출발역 기본값 서울역) → 강남 STEP 2 → 카드 결제 STEP 3 */
const SCREENS = ['STEP 0 서비스 메뉴', 'STEP 1 도착역 선택', 'STEP 2 결제 수단', 'STEP 3 완료'] as const;
type ScreenName = (typeof SCREENS)[number];

function goTo(lang: Lang, target: ScreenName) {
  render(<KioskProvider><App /></KioskProvider>);
  // v4.2 안 C: 오른쪽 위 언어 pill → 그 언어로 [시작하기]가 나타난 첫 화면
  click(document.querySelector<HTMLButtonElement>(`[data-lang-pill] button[lang="${lang}"]`) ?? undefined);
  if (target === 'STEP 0 서비스 메뉴') return;
  const t = DICT[lang];
  click(document.querySelector<HTMLButtonElement>('[data-start]') ?? undefined);
  if (target === 'STEP 1 도착역 선택') return; // v2.6: 출발역은 기본값(서울역) — 바로 도착역을 고른다
  const input = screen.getByRole('textbox');
  act(() => { fireEvent.focus(input); fireEvent.change(input, { target: { value: '222' } }); });
  click([...document.querySelectorAll('.station-card')].find((c) => c.textContent?.includes('222')));
  if (target === 'STEP 2 결제 수단') return;
  click(screen.getAllByRole('button').find((b) => b.textContent?.includes(t.payCardPhone)));
  click(hw('card'));
  tick(PAY_TIMING.cardReadMs);
  tick(PAY_TIMING.ejectMs);
  click(hw('card'));
}

beforeEach(() => { vi.useFakeTimers(); document.documentElement.lang = 'ko'; });
afterEach(() => { cleanup(); vi.useRealTimers(); });

const CASES = (['ko', 'en', 'ja', 'zh'] as const).flatMap((lang) => SCREENS.map((s) => [lang, s] as const));

describe.each(CASES)('%s · %s', (lang, target) => {
  it('조작 요소마다 이름이 있다 (4.1.2) · 보이는 글자를 이름에 포함한다 (2.5.3)', () => {
    goTo(lang, target);
    const list = controls();
    expect(list.length).toBeGreaterThan(5);
    expect(list.filter((c) => !c.name).map((c) => `${c.role} <${c.el.tagName.toLowerCase()} class="${c.el.className.slice(0, 40)}">`)).toEqual([]);
    const mismatch = list.filter((c) => {
      const seen = norm(visibleText(c.el));
      // 글자 없는 아이콘·기호 버튼(⇄, −, ✕)은 2.5.3 대상이 아니다
      if (!/[\p{L}\p{N}]{2,}/u.test(seen)) return false;
      return !norm(c.name).includes(seen);
    });
    expect(mismatch.map((c) => `${c.role} "${c.name}" ← 보이는 글자 "${norm(visibleText(c.el))}"`)).toEqual([]);
  });

  it('문서 언어가 화면 언어이고, 다른 언어로 쓴 한국어 글자에는 lang="ko"가 있다 (3.1.1 · 3.1.2)', () => {
    goTo(lang, target);
    expect(document.documentElement.lang).toBe(HTML_LANG[lang]);
    if (lang !== 'ko') expect([...new Set(hangulWithoutKoLang())]).toEqual([]);
  });

  if (target !== 'STEP 0 서비스 메뉴') {
    it('포커스가 새 화면(main)에 있고, 그 이름이 단계 번호를 알린다 (2.4.3)', () => {
      goTo(lang, target);
      const main = document.activeElement;
      expect(main?.tagName).toBe('MAIN');
      const step = SCREENS.indexOf(target);
      expect(computeAccessibleName(main as Element)).toBe(DICT[lang].stepAnnounce(step, (DICT[lang].steps[step - 1] ?? '')));
    });
  }
});
