/**
 * v4.4.4 순수 실행 화면 — 설명 글씨·카드 틀 없이 키오스크(화면 + 물리 조작부)만 잘라 PNG로
 *   npm run build:single && npm run screens:pure   →   docs/screens_pure/
 * mentor/ : 멘토 보고 주제별 현재 화면(+ 이전 버전 원본은 docs/mentor/v4.4.5/src에서 복사)
 * flow/   : 처음 화면부터 완료까지 20장 · modes/ : 언어 · 확대 · 테마 6장
 * 위쪽 연구자용 제어 바(제목 글씨)는 키오스크 밖이라 넣지 않는다.
 */
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, type Page } from 'playwright-core';
import { findChrome } from './chrome';

const chrome = findChrome();
const FILE = pathToFileURL(resolve('kiosk-standalone.html')).href;
const OUT = resolve('docs/screens_pure');

const wait = (p: Page, ms = 300) => p.waitForTimeout(ms);
const tap = async (p: Page, sel: string) => { await p.locator(sel).first().evaluate((e) => (e as HTMLElement).click()); await wait(p); };
const pill = (p: Page, l: string) => tap(p, `[data-lang-pill] button[lang="${l}"]`);
const start = async (p: Page, l = 'ko') => { if (l !== 'ko') await pill(p, l); await tap(p, '[data-start]'); };
const task = async (p: Page, mode: string, l = 'ko') => { if (l !== 'ko') await pill(p, l); await tap(p, `main [data-task="${mode}"]`); };
const toPay = async (p: Page, l = 'ko') => {
  await start(p, l); await p.locator('main input').fill('강남'); await wait(p);
  await p.locator('.station-card', { hasText: '222' }).first().evaluate((e) => (e as HTMLElement).click()); await wait(p, 500);
};
const method = async (p: Page, n: 0 | 1) => { await p.locator('main [data-method-tile]').nth(n).evaluate((e) => (e as HTMLElement).click()); await wait(p); };
const settings = async (p: Page, f: (p: Page) => Promise<void>) => {
  await tap(p, 'footer button[aria-controls="kiosk-settings"]'); await f(p); await tap(p, 'footer button[aria-controls="kiosk-settings"]');
};
const zoom = (p: Page) => settings(p, (q) => tap(q, '#kiosk-settings button[aria-pressed]'));
const theme = (name: string) => (p: Page) => settings(p, (q) => tap(q, `button[role="radio"]:has-text("${name}")`));

type Shot = [dir: string, name: string, go: (p: Page) => Promise<void>, query?: string];
const SHOTS: Shot[] = [
  // 멘토 보고 주제별 (현재)
  ['mentor', '1-1_결제방식_두칸_현재', (p) => toPay(p)],
  ['mentor', '1-2_충전_카드인식_가운데정렬_현재', async (p) => { await task(p, 'charge'); await tap(p, '[data-device="reader"]'); }],
  ['mentor', '2-1_카드_초록불빛_현재', async (p) => { await toPay(p); await method(p, 0); }],
  ['mentor', '2-2_현금_초록불빛_현재', async (p) => { await toPay(p); await method(p, 1); }],
  ['mentor', '3-1_도착역_질문하나_현재', (p) => start(p)],
  ['mentor', '3-2_다른역에서출발_현재', async (p) => { await start(p); await tap(p, 'main button:has(svg) >> nth=0'); }],
  ['mentor', '3-3_확대_영어_도착역_현재', async (p) => { await zoom(p); await start(p, 'en'); }],
  ['mentor', '4-1_결제질문_한국어', (p) => toPay(p, 'ko')],
  ['mentor', '4-2_결제질문_English', (p) => toPay(p, 'en')],
  ['mentor', '4-3_결제질문_日本語', (p) => toPay(p, 'ja')],
  ['mentor', '4-4_결제질문_中文', (p) => toPay(p, 'zh')],
  ['mentor', '4-5_첫화면_기본한국어', async () => {}],
  // v4.4.5 멘토 최종 피드백: 노선 이름은 고른 언어 하나로 · 결제 질문 가운데
  ['mentor', '5-1_노선표기_한국어만_현재', (p) => start(p)],
  ['mentor', '5-2_결제질문_가운데정렬_현재', (p) => toPay(p)],
  // 전체 흐름
  ['flow', '01_첫화면_기본한국어_시작하기', async () => {}],
  ['flow', '02_첫화면_영어로바꿈', (p) => pill(p, 'en')],
  ['flow', '03_언어먼저고르기_비교용', async () => {}, '?start=pick'],
  ['flow', '04_시작화면_안A_비교용', async () => {}, '?flow=A'],
  ['flow', '05_시작화면_안B_비교용', async () => {}, '?flow=B'],
  ['flow', '06_안B_무엇을할까요_비교용', (p) => tap(p, 'main button[lang="ko"]'), '?flow=B'],
  ['flow', '07_도착역고르기', (p) => start(p)],
  ['flow', '08_다른역에서출발', async (p) => { await start(p); await tap(p, 'main button:has(svg) >> nth=0'); }],
  ['flow', '09_우대권발매', (p) => task(p, 'senior')],
  ['flow', '10_결제방식고르기', (p) => toPay(p)],
  ['flow', '11_카드휴대폰_초록불', async (p) => { await toPay(p); await method(p, 0); }],
  ['flow', '12_해외카드안됨', async (p) => { await toPay(p); await method(p, 0); }, '?foreign=fail'],
  ['flow', '13_현금넣는중', async (p) => { await toPay(p); await method(p, 1); await tap(p, '[data-device="bill"]'); await tap(p, 'button:has-text("₩1,000")'); }],
  ['flow', '14_현금_현장속성바꿈', async (p) => { await toPay(p); await method(p, 1); }, '?coin=0&order=bill,card,reader,out&band=right'],
  ['flow', '15_충전_카드올리기전', (p) => task(p, 'charge')],
  ['flow', '16_충전_금액고르기', async (p) => { await task(p, 'charge'); await tap(p, '[data-device="reader"]'); }],
  ['flow', '17_충전_결제방식', async (p) => { await task(p, 'charge'); await tap(p, '[data-device="reader"]'); await tap(p, 'main button:has-text("5,000")'); }],
  ['flow', '18_교통카드구매', (p) => task(p, 'buycard')],
  ['flow', '19_환불_권종변경_재사용', (p) => task(p, 'refund')],
  ['flow', '20_결제완료_수령', async (p) => { await toPay(p); await method(p, 0); await tap(p, '[data-device="card"]'); await wait(p, 3200); }],
  // 언어 · 확대 · 테마
  ['modes', 'M1_English_도착역', (p) => start(p, 'en')],
  ['modes', 'M2_日本語_결제방식', (p) => toPay(p, 'ja')],
  ['modes', 'M3_中文_충전금액', async (p) => { await task(p, 'charge', 'zh'); await tap(p, '[data-device="reader"]'); }],
  ['modes', 'M4_확대모드_도착역', async (p) => { await zoom(p); await start(p); }],
  ['modes', 'M5_다크테마_결제방식', async (p) => { await theme('다크')(p); await toPay(p); }],
  ['modes', 'M6_고대비테마_카드결제', async (p) => { await theme('고대비')(p); await toPay(p); await method(p, 0); }],
];

rmSync(OUT, { recursive: true, force: true });
for (const d of ['mentor', 'flow', 'modes']) mkdirSync(`${OUT}/${d}`, { recursive: true });
const browser = await chromium.launch({ executablePath: chrome });
for (const [dir, name, go, q = ''] of SHOTS) {
  const page = await browser.newPage({ viewport: { width: 1420, height: 1270 }, deviceScaleFactor: 1.5, reducedMotion: 'reduce', colorScheme: 'light', locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  await page.clock.setFixedTime(new Date('2026-12-01T10:00:00+09:00'));
  await page.goto(FILE + q); await wait(page, 500);
  await go(page);
  // 키오스크 본체(화면 + 물리 조작부)만 — 위쪽 제어 바 · 안내 글씨 · 바깥 배경 없이
  await page.locator('[data-fit-scale] > div > div').first().screenshot({ path: `${OUT}/${dir}/${name}.png`, omitBackground: true });
  await page.close();
  console.log('✔', `${dir}/${name}`);
}
await browser.close();
// 이전 버전(멘토 보고의 왼쪽 그림) — 그때 실행 화면 원본, 설명 글씨 없음
const SRC = resolve('docs/mentor/v4.4.5/src');
for (const [from, to] of [['pay_before', '1-1_결제방식_이전_v4.4'], ['charge_before', '1-2_충전_카드인식_이전_v4.4'], ['light_before', '2-1_카드_노란불빛_이전_v4.3'], ['org_before', '3-1_출발역칸_이전_v4.2'], ['en_zoom_before', '3-3_확대_영어_이전_v4.4.1'], ['line_before', '5-1_노선표기_두언어_이전_v4.4.4'], ['payq_before', '5-2_결제질문_왼쪽정렬_이전_v4.4.4']] as const) {
  if (existsSync(`${SRC}/${from}.png`)) copyFileSync(`${SRC}/${from}.png`, `${OUT}/mentor/${to}.png`);
}
console.log(`✔ ${SHOTS.length}장 + 이전 버전 7장 → docs/screens_pure/`);
