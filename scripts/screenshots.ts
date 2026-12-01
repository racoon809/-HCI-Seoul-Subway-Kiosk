/**
 * 문서용 스크린샷 27장 다시 찍기 (v4.4.7)
 * docs/*.png는 '화면 ID' 이름이며 언제나 현재 빌드로 다시 찍는다. 버전별 원본은 docs/archive/v4.1 · v4.2 (docs/SCREENSHOTS.md)
 * (원래 설명) 문서용 스크린샷 10장 다시 찍기 (v2.4 — 이전 버전은 AI 작업 환경의 임시 스크립트였으나 저장소에 포함)
 *   npm run build:single && npx vite-node scripts/screenshots.ts   (Chrome 경로는 CHROME_PATH)
 */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, type Page } from 'playwright-core';
import { findChrome } from './chrome';

const chrome = findChrome();
const FILE = pathToFileURL(resolve('kiosk-standalone.html')).href;
const wait = (p: Page, ms = 400) => p.waitForTimeout(ms);
const tap = async (p: Page, sel: string) => { await p.locator(sel).first().evaluate((e) => (e as HTMLElement).click()); await wait(p); };
const dev = (p: Page, id: string) => tap(p, `[data-device="${id}"]`);
/** v4.2 안 C(기본): 오른쪽 위 언어 pill → [시작하기] */
const pick = (p: Page, lang = 'ko') => tap(p, `[data-lang-pill] button[lang="${lang}"]`);
async function toTicket(p: Page, lang = 'ko') { await pick(p, lang); await tap(p, '[data-start]'); }
/** 안 A·B(?flow=A|B): 본문 언어 타일(= 시작) */
const start = (p: Page, lang = 'ko') => tap(p, `main button[lang="${lang}"]`);
async function toPay(p: Page) {
  await toTicket(p); // v2.6: 출발역 기본값(설치역 잠실)
  await p.locator('main input').fill('강남'); await wait(p);
  await p.locator('.station-card', { hasText: '222' }).first().evaluate((e) => (e as HTMLElement).click()); await wait(p, 600);
}
const card = (p: Page) => tap(p, 'main button:has-text("카드 · 휴대폰")');
const cash = (p: Page) => tap(p, 'main button:has-text("지폐")');
const theme = async (p: Page, label: string) => { await tap(p, 'footer button[aria-controls="kiosk-settings"]'); await tap(p, `button[role="radio"]:has-text("${label}")`); await tap(p, 'footer button[aria-controls="kiosk-settings"]'); };
/** 주소창 쿼리로 현장 확인 속성을 바꿔 찍는다(lib/hw.ts configFromQuery) */
const SHOTS: [string, (p: Page) => Promise<void>, string?][] = [
  // 기존 문서가 가리키는 이름 — v4.1 화면으로 다시 찍는다
  ['service-menu', async (p) => { await pick(p); }],
  ['step1-home', async (p) => { await toTicket(p); }],
  ['step2-split-view', async (p) => { await toPay(p); }],
  ['step3-done', async (p) => { await toPay(p); await card(p); await dev(p, 'card'); await wait(p, 3200); await dev(p, 'card'); }],
  ['trip-builder', async (p) => { await toPay(p); await tap(p, 'main button:has-text("경로·운임 자세히")'); }],
  ['dark-mode', async (p) => { await theme(p, '다크'); await toPay(p); }],
  ['high-contrast', async (p) => { await theme(p, '고대비'); await toPay(p); }],
  ['multilingual-ja', async (p) => { await toTicket(p, 'ja'); }],
  ['payment-declined', async (p) => {
    await tap(p, 'button:has-text("연구자 패널")'); await p.locator('select').nth(0).selectOption('declined'); await tap(p, 'button:has-text("닫기")');
    await toPay(p); await card(p); await dev(p, 'card'); await wait(p, 2200); await dev(p, 'card');
  }],
  ['idle-timeout', async (p) => { await p.clock.install(); await p.reload(); await wait(p); await toTicket(p); await p.clock.fastForward(61000); await wait(p); }],
  // v4.2 안 C(기본) — 오른쪽 위 언어 pill → [시작하기] → ① 출발역 · ② 도착역
  ['v42-w1c-pick', async () => {}, '?start=pick'],
  ['v444-start-default', async () => {}],
  ['v42-w1c-start', async (p) => { await pick(p); }],
  ['v42-w1c-start-en', async (p) => { await pick(p, 'en'); }],
  ['v44-charge-amount', async (p) => { await pick(p); await tap(p, 'main button:has-text("교통카드 충전")'); await dev(p, 'reader'); }],
  // v4.3 멘토 1차 피드백 — 도착역 질문 하나 · 불빛 정리 · 칸 순서 바꾸기
  ['v43-w2-dest-only', async (p) => { await toTicket(p); }],
  ['v43-w4b-cash-order', async (p) => { await toPay(p); await cash(p); }, '?order=out,coin,bill,card,reader'],
  ['v43-origin-change', async (p) => { await toTicket(p); await tap(p, 'main button:has-text("다른 역에서 출발")'); }],
  // v4.1 화면별 (안 A·B는 주소창 ?flow=로)
  ['v41-w1b-language', async () => {}, '?flow=B'],
  ['v41-w15-task', async (p) => { await start(p); }, '?flow=B'],
  ['v41-w1a-toggle', async () => {}, '?flow=A'],
  ['v41-w3-pay', async (p) => { await toPay(p); }],
  ['v41-w4a-card', async (p) => { await toPay(p); await card(p); }],
  ['v41-w4b-cash', async (p) => { await toPay(p); await cash(p); await dev(p, 'bill'); await tap(p, 'button:has-text("₩1,000")'); }],
  ['v41-w4b-nocoin-right', async (p) => { await toPay(p); await cash(p); }, '?coin=0&order=reader,outlet,card,bill&band=right'],
  ['v41-w4a-foreign-fail', async (p) => { await toPay(p); await card(p); }, '?foreign=fail'],
  ['v41-w15-en', async (p) => { await start(p, 'en'); }, '?flow=B'],
];
const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] });
for (const [name, go, query = ''] of SHOTS) {
  const page = await browser.newPage({ viewport: { width: 1420, height: 1270 }, colorScheme: 'light', locale: 'ko-KR', timezoneId: 'Asia/Seoul' }); // 시계가 고정 시각(10:00 KST)대로 찍히게
  await page.clock.setFixedTime(new Date('2026-11-12T10:00:00+09:00'));
  await page.goto(FILE + query); await wait(page, 600);
  await go(page);
  await page.screenshot({ path: `docs/${name}.png` });
  console.log('✔', name);
  await page.close();
}
await browser.close();
