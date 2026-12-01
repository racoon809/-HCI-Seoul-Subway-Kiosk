/**
 * v4.4.2 레이아웃 전수 점검 (실제 Chrome) — 잘림 · 칸 넘침 · 겹침 0px
 *   npm run build:single && npm run layout:fit
 *
 * 화면 19종 × 4개 언어(ko·en·ja·zh) × 확대(끔/켬) = 152개 조합을 열고, 각 화면에서
 *   ① 칸 넘침 — 버튼·칸 안의 글자·아이콘이 그 버튼(칸) 테두리 밖으로 나가는가
 *   ② 글자 잘림 — 말줄임(…)·overflow:hidden·line-clamp로 글자가 잘렸는가
 *   ③ 화면 밖 — 가로 스크롤 영역(노선 탭 등)이 아닌데 화면(main) 밖으로 나갔는가
 * 를 잰다. 그리고 멘토 피드백 두 건을 따로 잰다.
 *   ④ 결제 방식 칸(W3): 위 묶음(아이콘·제목·부제)이 아래 보조 문구 자리를 침범하지 않는가 — 3개 테마 포함
 *   ⑤ 충전 "카드가 인식되었습니다" 카드: text-align이 center이고 각 줄 가운데가 카드 가운데와 맞는가
 * 하나라도 어긋나면 종료 코드 1. 일부러 칸 밖에 두는 요소는 data-fit-ignore로 표시한다.
 */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, type Page } from 'playwright-core';
import { findChrome } from './chrome';

const chrome = findChrome();
const FILE = pathToFileURL(resolve('kiosk-standalone.html')).href;
const LANGS = ['ko', 'en', 'ja', 'zh'] as const;
const TOL = 1.5;

const wait = (p: Page, ms = 300) => p.waitForTimeout(ms);
const tap = async (p: Page, sel: string) => { await p.locator(sel).first().evaluate((e) => (e as HTMLElement).click()); await wait(p); };
const pill = (p: Page, l: string) => tap(p, `[data-lang-pill] button[lang="${l}"]`);
const start = async (p: Page, l: string) => { await pill(p, l); await tap(p, '[data-start]'); };
const task = async (p: Page, l: string, mode: string) => { await pill(p, l); await tap(p, `main [data-task="${mode}"]`); };
const toPay = async (p: Page, l: string) => {
  await start(p, l); await p.locator('main input').fill('강남'); await wait(p);
  await p.locator('.station-card', { hasText: '222' }).first().evaluate((e) => (e as HTMLElement).click()); await wait(p, 500);
};
const method = async (p: Page, n: 0 | 1) => { await p.locator('main [data-method-tile]').nth(n).evaluate((e) => (e as HTMLElement).click()); await wait(p); };

type Screen = { id: string; q?: string; go: (p: Page, l: string) => Promise<void> };
const SCREENS: Screen[] = [
  { id: 'STEP0 언어 고르기 전(?start=pick 비교용)', q: '?start=pick', go: async () => {} },
  { id: 'STEP0 [시작하기]', go: async (p, l) => { await pill(p, l); } },
  { id: '안 A 토글+언어', q: '?flow=A', go: async () => {} },
  { id: '안 B 언어 타일', q: '?flow=B', go: async () => {} },
  { id: '안 B W1.5', q: '?flow=B', go: async (p, l) => { await tap(p, `main button[lang="${l}"]`); } },
  { id: 'STEP1 도착역', go: start },
  { id: 'STEP1 다른 역에서 출발', go: async (p, l) => { await start(p, l); await tap(p, 'main button:has(svg) >> nth=0'); } },
  { id: 'STEP1 우대권', go: async (p, l) => { await task(p, l, 'senior'); } },
  { id: 'W3 결제 방식', go: toPay },
  { id: 'W4-A 카드', go: async (p, l) => { await toPay(p, l); await method(p, 0); } },
  { id: 'W4-A 해외 카드 안 됨', q: '?foreign=fail', go: async (p, l) => { await toPay(p, l); await method(p, 0); } },
  { id: 'W4-B 현금', go: async (p, l) => { await toPay(p, l); await method(p, 1); await tap(p, '[data-device="bill"]'); await tap(p, 'button:has-text("₩1,000")'); } },
  { id: 'W4-B 동전 없음·칸 순서·오른쪽', q: '?coin=0&order=bill,card,reader,out&band=right', go: async (p, l) => { await toPay(p, l); await method(p, 1); } },
  { id: '충전 카드 올리기 전', go: async (p, l) => { await task(p, l, 'charge'); } },
  { id: '충전 금액 고르기', go: async (p, l) => { await task(p, l, 'charge'); await tap(p, '[data-device="reader"]'); } },
  { id: '충전 결제 방식', go: async (p, l) => { await task(p, l, 'charge'); await tap(p, '[data-device="reader"]'); await tap(p, 'main button:has-text("5,000")'); } },
  { id: '카드 구매', go: async (p, l) => { await task(p, l, 'buycard'); } },
  { id: '환불·변경', go: async (p, l) => { await task(p, l, 'refund'); } },
  { id: '완료·수령', go: async (p, l) => { await toPay(p, l); await method(p, 0); await tap(p, '[data-device="card"]'); await wait(p, 3200); } },
];

/** ①②③ — 넘친 곳 목록 */
const scan = (p: Page, tol: number) => p.evaluate((tol) => {
  const out: string[] = [];
  const label = (el: Element) => (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 28);
  // 화면 낭독기 전용(.sr-only — 일부러 1px로 잘라 숨김)과 data-fit-ignore는 빼고 잰다
  const ignored = (el: Element) => !!el.closest('[data-fit-ignore], .sr-only');
  const main = document.querySelector('main');
  if (!main) return ['main 없음'];
  const scroller = (el: Element) => {
    for (let a = el.parentElement; a && a !== main.parentElement; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (/(auto|scroll)/.test(s.overflowX + s.overflowY)) return a;
    }
    return null;
  };
  // ① 칸 넘침
  main.querySelectorAll('button, [role="button"], [data-method-tile], [data-charge-card]').forEach((box) => {
    if (ignored(box)) return;
    const r = box.getBoundingClientRect(); if (!r.width || !r.height) return;
    let w = 0;
    box.querySelectorAll('*').forEach((el) => {
      if (ignored(el)) return;
      const c = el.getBoundingClientRect(); if (!c.width || !c.height) return;
      w = Math.max(w, r.top - c.top, c.bottom - r.bottom, r.left - c.left, c.right - r.right);
    });
    if (w > tol) out.push(`칸 넘침 ${Math.round(w)}px «${label(box)}»`);
  });
  const m = main.getBoundingClientRect();
  // ④' 부모 밖 — 헤더·본문·하단 바 전체에서, 흐름 안의 요소가 부모 상자 밖으로 나가는가(옆 칸을 덮거나 잘림)
  const screen = main.parentElement!;
  screen.querySelectorAll('header *, main *, footer *').forEach((el) => {
    if (ignored(el) || scroller(el)) return;
    const st = getComputedStyle(el);
    // 글줄 안의 inline 상자(밑줄 단어 등)는 글꼴 높이만큼 줄 높이를 살짝 넘는 것이 정상이라 뺀다
    if (st.position === 'absolute' || st.position === 'fixed' || st.display === 'contents' || st.display === 'inline') return;
    if (el.closest('[style*="position: absolute"], .absolute, .fixed')) return;
    const par = el.parentElement; if (!par) return;
    const c = el.getBoundingClientRect(); const pr = par.getBoundingClientRect();
    if (!c.width || !c.height || !pr.width) return;
    const w = Math.max(pr.left - c.left, c.right - pr.right, pr.top - c.top, c.bottom - pr.bottom);
    if (w > tol + 1) out.push(`부모 밖 ${Math.round(w)}px «${label(el)}»`);
  });
  // ② 글자 잘림은 헤더·하단 바까지
  screen.querySelectorAll('header *, footer *').forEach((el) => {
    if (ignored(el)) return;
    const s = getComputedStyle(el);
    const own = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent || '').trim());
    if (own && (s.overflowX !== 'visible' || s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none') && (el.scrollWidth > el.clientWidth + tol)) out.push(`글자 잘림(헤더·하단) «${label(el)}»`);
  });
  main.querySelectorAll('*').forEach((el) => {
    if (ignored(el)) return;
    const c = el.getBoundingClientRect(); if (!c.width || !c.height) return;
    const s = getComputedStyle(el);
    // ② 글자 잘림 (글자를 직접 가진 요소)
    const own = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent || '').trim());
    if (own && (s.overflowX !== 'visible' || s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none')) {
      if (el.scrollWidth > el.clientWidth + tol || el.scrollHeight > el.clientHeight + tol + 2) out.push(`글자 잘림 «${label(el)}»`);
    }
    // ③ 화면 밖 (가로 스크롤 영역 안은 제외)
    if (!scroller(el) && (c.right > m.right + tol || c.left < m.left - tol)) out.push(`화면 밖 ${Math.round(Math.max(c.right - m.right, m.left - c.left))}px «${label(el)}»`);
  });
  return [...new Set(out)];
}, tol);

/** ④ 결제 방식 칸 안의 겹침 */
const tileOverlap = (p: Page) => p.$$eval('[data-method-tile]', (tiles) => tiles.map((tile) => {
  const g = tile.firstElementChild!.getBoundingClientRect(); let w = 0;
  tile.firstElementChild!.querySelectorAll('*').forEach((el) => { const c = el.getBoundingClientRect(); if (c.width && c.height) w = Math.max(w, g.top - c.top, c.bottom - g.bottom); });
  return Math.round(w);
}));
/** ⑤ 충전 카드 가운데 정렬 */
const chargeCenter = (p: Page) => p.$eval('[data-charge-card]', (card) => {
  const r = card.getBoundingClientRect(); const mid = r.left + r.width / 2; let off = 0;
  Array.from(card.children).forEach((el) => { const c = el.getBoundingClientRect(); off = Math.max(off, Math.abs(c.left + c.width / 2 - mid)); });
  return { align: getComputedStyle(card).textAlign, off: Math.round(off) };
});

async function open(browser: Awaited<ReturnType<typeof chromium.launch>>, q = '', zoom = false, theme = '') {
  const page = await browser.newPage({ viewport: { width: 1420, height: 1270 } });
  await page.goto(FILE + q); await wait(page, 450);
  if (zoom || theme) {
    await tap(page, 'footer button[aria-controls="kiosk-settings"]');
    if (theme) await tap(page, `button[role="radio"]:has-text("${theme}")`);
    if (zoom) await tap(page, '#kiosk-settings button[aria-pressed]');
    await tap(page, 'footer button[aria-controls="kiosk-settings"]');
  }
  return page;
}

const browser = await chromium.launch({ executablePath: chrome });
let combos = 0; let fails = 0;
const only = process.env.ONLY;
// 여러 화면을 동시에 연다(동시 6개) — 152개 조합을 몇 분 안에
const jobs: (() => Promise<void>)[] = [];
for (const s of SCREENS) {
  if (only && !s.id.includes(only)) continue;
  for (const zoom of [false, true]) for (const l of LANGS) jobs.push(async () => {
    combos++;
    const page = await open(browser, s.q, zoom);
    try {
      await s.go(page, l);
      const r = await scan(page, TOL);
      if (r.length) { fails++; console.log(`✖ ${s.id} [${l} · 확대 ${zoom ? '켬' : '끔'}] ${r.slice(0, 5).join(' | ')}${r.length > 5 ? ` 외 ${r.length - 5}` : ''}`); }
    } catch (e) { fails++; console.log(`✖ ${s.id} [${l} · 확대 ${zoom ? '켬' : '끔'}] 이동 실패: ${(String(e).split('\n')[0] ?? '').slice(0, 90)}`); }
    await page.close();
  });
}
const POOL = Number(process.env.POOL ?? 6);
await Promise.all(Array.from({ length: POOL }, async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await j(); }));
console.log(`① ② ③ 화면 ${SCREENS.length}종 × 4개 언어 × 확대 2 = ${combos}개 조합, 실패 ${fails}`);
let f2 = 0;
if (!only) {
  for (const theme of ['라이트', '다크', '고대비']) for (const zoom of [false, true]) for (const l of LANGS) {
    const page = await open(browser, '', zoom, theme === '라이트' ? '' : theme);
    await toPay(page, l);
    const o = await tileOverlap(page);
    if (!(o.length === 2 && o.every((n) => n <= TOL))) { f2++; console.log(`✖ 결제 칸 겹침 [${theme} · ${l} · 확대 ${zoom ? '켬' : '끔'}] ${o.join(' / ')}px`); }
    await page.close();
  }
  for (const l of LANGS) {
    const page = await open(browser);
    await task(page, l, 'charge'); await tap(page, '[data-device="reader"]');
    const c = await chargeCenter(page);
    if (!(c.align === 'center' && c.off <= 2)) { f2++; console.log(`✖ 충전 카드 정렬 [${l}] ${c.align} ${c.off}px`); }
    await page.close();
  }
  console.log(`④ 결제 칸 겹침 24개 조합 + ⑤ 충전 카드 정렬 4개 언어, 실패 ${f2}`);
}
await browser.close();
console.log(fails + f2 ? `✖ 모두 ${combos + (only ? 0 : 28)}개 중 ${fails + f2}개 실패` : `✔ 모두 통과 (${combos + (only ? 0 : 28)}개)`);
process.exit(fails + f2 ? 1 : 0);
