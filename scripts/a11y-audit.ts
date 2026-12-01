/**
 * 실제 브라우저 접근성 감사 — axe-core × Headless Chrome (v2.3 → v2.4 TypeScript · 로그 기록)
 * ─────────────────────────────────────────────
 *   npm run build:single && npm run audit:a11y
 *   (Chrome이 표준 위치에 없으면 CHROME_PATH=/path/to/chrome npm run audit:a11y)
 *
 * ① axe-core: 화면 19종 × 테마 3종 = 57개 조합에 WCAG 2.0~2.2 A·AA 규칙(색 대비 포함)
 * ② 화면 낭독기 대본(v2.4): 4개 언어 × 주요 화면 4종의 접근성 트리(Playwright ariaSnapshot)를 기록하고,
 *    이름 없는 조작 요소 수와 문서 언어(<html lang>)를 검사한다.
 *    — 화면 낭독기가 "읽을 재료"를 기록한 것이지 NVDA·VoiceOver로 실제로 들어 본 결과가 아니다.
 *
 * 결과: docs/a11y/A11Y_AUDIT.md · docs/a11y/SCREEN_READER_TRANSCRIPT.md (실행할 때마다 새로 씀)
 * 종료 코드: 위반 0건이면 0, 하나라도 있으면 1, 브라우저·빌드 파일이 없으면 2
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, type Page } from 'playwright-core';
import { DICT, LANGS } from '../src/data/i18n';
import { HTML_LANG } from '../src/store';
import type { Lang } from '../src/types';
import { findChrome } from './chrome';

const FILE = resolve('kiosk-standalone.html');
const AXE = readFileSync(resolve('node_modules/axe-core/axe.min.js'), 'utf8');
const AXE_VERSION = (JSON.parse(readFileSync(resolve('node_modules/axe-core/package.json'), 'utf8')) as { version: string }).version;
const OUT = resolve('docs/a11y');

/** Playwright가 받아 둔 Chromium(~/.cache/ms-playwright, PLAYWRIGHT_BROWSERS_PATH)도 후보로 찾는다 */
const chrome = findChrome();
if (!existsSync(FILE)) { console.error('✖ kiosk-standalone.html이 없습니다. 먼저 npm run build:single'); process.exit(2); }

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const FIXED_TIME = new Date('2026-11-12T10:00:00+09:00'); // 대본의 시계 표시를 고정해 실행마다 같은 결과가 나오게
const wait = (page: Page, ms = 350) => page.waitForTimeout(ms);
const tap = async (page: Page, sel: string) => { await page.locator(sel).first().evaluate((e) => (e as HTMLElement).click()); await wait(page); };
const device = (page: Page, id: string) => tap(page, `[data-device="${id}"]`);

/** v4.2 안 C(기본): 오른쪽 위 언어 pill → [시작하기](1회권) · 다른 일 한 줄(충전·우대권·카드 구매·환불) */
const pick = (p: Page, lang = 'ko') => tap(p, `[data-lang-pill] button[lang="${lang}"]`);
const task = async (p: Page, label: string) => { await pick(p); await tap(p, `main button:has-text("${label}")`); };
const toTicket = async (p: Page) => { await pick(p); await tap(p, '[data-start]'); };
/** 안 B(?flow=B): 본문 언어 타일(= 시작) → 무엇을 할까요? */
const tile = (p: Page, lang = 'ko') => tap(p, `main button[lang="${lang}"]`);
const CARD = 'main button:has-text("카드 · 휴대폰")';
const CASH = 'main button:has-text("지폐")';
async function toPay(p: Page) {
  await toTicket(p); // v2.6: 출발역은 기본값(설치역 잠실) — 바로 도착역 검색
  await p.locator('main input').fill('강남'); await wait(p);
  await p.locator('.station-card', { hasText: '222' }).first().evaluate((e) => (e as HTMLElement).click()); await wait(p, 500);
}
async function sim(p: Page, value: string) {
  await tap(p, 'button:has-text("연구자 패널")');
  await p.locator('select').first().selectOption(value);
  await tap(p, 'button:has-text("닫기")');
}
async function simBalance(p: Page) {
  await tap(p, 'button:has-text("연구자 패널")');
  await p.locator('select').nth(1).selectOption('nearLimit');
  await tap(p, 'button:has-text("닫기")');
}

/** 화면 22종: [이름, 그 화면까지 가는 조작] — v4.1 흐름(언어 → 할 일 → …)과 W3/W4 화면 */
const SCREENS: [string, (p: Page) => Promise<void>, string?][] = [
  ['W1-C 언어 고르기 전 (?start=pick 비교용)', async () => {}, '?start=pick'],
  ['W1-C 첫 화면 (기본 한국어 [시작하기])', async () => {}],
  ['W1-C 시작하기', async (p) => { await pick(p); }],
  ['W1-B 언어 선택 (안 B)', async () => {}, '?flow=B'],
  ['W1.5 무엇을 할까요? (안 B)', async (p) => { await tile(p); }, '?flow=B'],
  ['W2 1회권 STEP 1', async (p) => { await toTicket(p); }],
  ['W2 키패드 검색', async (p) => { await toTicket(p); await p.locator('main input').fill('강남'); await wait(p); }],
  ['W3 결제 수단', async (p) => { await toPay(p); }],
  ['W3 경로·운임 자세히', async (p) => { await toPay(p); await tap(p, 'main button:has-text("경로·운임 자세히")'); }],
  ['W4-A 카드 대기', async (p) => { await toPay(p); await tap(p, CARD); }],
  ['W4-A 카드 처리 중', async (p) => { await toPay(p); await tap(p, CARD); await device(p, 'card'); }],
  ['W4-A 카드 거절', async (p) => { await sim(p, 'declined'); await toPay(p); await tap(p, CARD); await device(p, 'card'); await wait(p, 2000); }],
  ['W3 거절 후 재선택', async (p) => { await sim(p, 'declined'); await toPay(p); await tap(p, CARD); await device(p, 'card'); await wait(p, 2000); await device(p, 'card'); }],
  ['W4-B 현금 투입·취소', async (p) => { await toPay(p); await tap(p, CASH); await device(p, 'bill'); await tap(p, 'button:has-text("₩1,000")'); }],
  ['STEP 3 완료', async (p) => { await toPay(p); await tap(p, CARD); await device(p, 'card'); await wait(p, 3200); await device(p, 'card'); }],
  ['STEP 3 수령 후', async (p) => { await toPay(p); await tap(p, CARD); await device(p, 'card'); await wait(p, 3200); await device(p, 'card'); await device(p, 'outlet'); }],
  ['충전 시작', async (p) => { await task(p, '교통카드 충전'); }],
  ['충전 카드 인식(한도 근접)', async (p) => { await simBalance(p); await task(p, '교통카드 충전'); await device(p, 'reader'); }],
  ['교통카드 구매', async (p) => { await task(p, '교통카드 구매'); }],
  ['환불', async (p) => { await task(p, '환불'); }],
  ['우대권 STEP 1', async (p) => { await task(p, '우대권'); }],
  ['무조작 경고', async (p) => { await p.clock.install(); await p.reload(); await wait(p); await toTicket(p); await p.clock.fastForward(61000); await wait(p); }],
];

interface Violation { id: string; n: number; ex: string; msg: string }

const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] });
const open = async (opts: { fixedTime?: boolean; query?: string } = {}) => {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, colorScheme: 'light' });
  if (opts.fixedTime) await page.clock.setFixedTime(FIXED_TIME);
  await page.goto(pathToFileURL(FILE).href + (opts.query ?? ''));
  await wait(page, 500);
  return page;
};

/* ── ① axe-core 57개 조합 ── */
let axeTotal = 0;
const axeRows: string[] = [];
const axeDetails: string[] = [];
for (const theme of ['라이트', '다크', '고대비']) {
  for (const [name, go, query] of SCREENS) {
    const page = await open({ query });
    // v4.1: 테마는 [보기 설정] 패널 안에 있다 — 열어서 고르고 닫는다
    const setTheme = async () => {
      if (theme === '라이트') return;
      await tap(page, 'footer button[aria-controls="kiosk-settings"]').catch(() => {});
      await tap(page, `button[role="radio"]:has-text("${theme}")`).catch(() => {});
      await tap(page, 'footer button[aria-controls="kiosk-settings"]').catch(() => {});
    };
    await setTheme();
    await go(page);
    // v2.7: 등장 애니메이션(카드 fade-up 등)이 끝나기 전에 재면 반투명 중간 색을 대비 위반으로 잡는다 → 유한 애니메이션이 모두 끝난 뒤 측정
    await page.evaluate(() => Promise.all(document.getAnimations()
      .filter((a) => a.effect?.getTiming().iterations !== Infinity)
      .map((a) => a.finished.catch(() => undefined))));
    await page.addScriptTag({ content: AXE });
    const v: Violation[] = await page.evaluate(async (tags) => {
      const w = window as unknown as { axe: { run: (d: Document, o: unknown) => Promise<{ violations: { id: string; nodes: { html: string; failureSummary?: string }[] }[] }> } };
      const r = await w.axe.run(document, { runOnly: { type: 'tag', values: tags } });
      return r.violations.map((x) => ({ id: x.id, n: x.nodes.length, ex: x.nodes[0]?.html.slice(0, 120) ?? '', msg: x.nodes[0]?.failureSummary?.split('\n')[1]?.trim() ?? '' }));
    }, TAGS);
    const n = v.reduce((a, x) => a + x.n, 0);
    axeTotal += n;
    axeRows.push(`| ${theme} | ${name} | ${n === 0 ? '✔ 0' : `✖ ${n}`} |`);
    for (const x of v) axeDetails.push(`- [${theme}] ${name} — \`${x.id}\` ×${x.n}: ${x.msg} \`${x.ex}\``);
    console.log(`${n === 0 ? '✔' : '✖'} [${theme}] ${name}: 위반 ${n}건`);
    await page.close();
  }
}

/* ── ② 화면 낭독기 대본 — 4개 언어 × 주요 화면 4종 ── */
const INTERACTIVE = /^\s*- (button|radio|tab|textbox|combobox|checkbox|link)(?:\s*\[[^\]]*\])*\s*:?\s*$/;
const SR_SCREENS = ['STEP 0 시작하기', 'STEP 1 도착역 선택', 'STEP 2 결제 수단', 'STEP 3 완료'] as const;
let srProblems = 0;
const srSummary: string[] = [];
const transcript: string[] = [];
for (const { id: lang, label } of LANGS) {
  const t = DICT[lang as Lang];
  for (let i = 0; i < SR_SCREENS.length; i += 1) {
    const page = await open({ fixedTime: true });
    await pick(page, lang); // v4.2: 오른쪽 위 언어 pill → [시작하기]
    if (i >= 1) await tap(page, '[data-start]');
    if (i >= 2) {
      await page.locator('main input').fill('222'); await wait(page);
      await page.locator('.station-card', { hasText: '222' }).first().evaluate((e) => (e as HTMLElement).click()); await wait(page, 500);
    }
    if (i >= 3) {
      await page.locator('main button', { hasText: t.payCardPhone }).first().evaluate((e) => (e as HTMLElement).click()); await wait(page);
      await device(page, 'card'); await wait(page, 3200); await device(page, 'card');
    }
    const htmlLang = await page.evaluate(() => document.documentElement.lang);
    const focused = await page.evaluate(() => `${document.activeElement?.tagName.toLowerCase() ?? ''} "${document.activeElement?.getAttribute('aria-label') ?? ''}"`);
    const screenTree = await page.locator('.kiosk-screen').ariaSnapshot();
    const hwTree = await page.locator('[data-device]').first().locator('xpath=ancestor::div[contains(@class,"grid")][1]').ariaSnapshot();
    const unnamed = [...screenTree.split('\n'), ...hwTree.split('\n')].filter((l) => INTERACTIVE.test(l));
    const langOk = htmlLang === HTML_LANG[lang as Lang];
    srProblems += unnamed.length + (langOk ? 0 : 1);
    srSummary.push(`| ${label} | ${SR_SCREENS[i]} | \`${htmlLang}\` ${langOk ? '✔' : '✖'} | ${i === 0 ? '—' : focused} | ${unnamed.length === 0 ? '✔ 0' : `✖ ${unnamed.length}`} |`);
    transcript.push(`### ${label} · ${SR_SCREENS[i]}`, '', `- 문서 언어: \`${htmlLang}\` · 포커스: ${i === 0 ? '(첫 화면)' : focused}`, '', '```yaml', '# 터치스크린', screenTree, '# 물리 조작부', hwTree, '```', '');
    await page.close();
  }
}
await browser.close();

/* ── 기록 ── */
mkdirSync(OUT, { recursive: true });
const header = (title: string) => [
  `# ${title}`, '',
  `> \`npm run audit:a11y\`가 실제 Chrome(Headless)에서 \`kiosk-standalone.html\`을 열어 자동으로 만든 기록이다. axe-core ${AXE_VERSION} · ${TAGS.join(' · ')}.`,
  '> 자동 검사는 접근성 문제의 일부만 찾는다. NVDA·VoiceOver 실사용 검사와 실사용자 테스트는 이 기록에 포함되지 않는다.', '',
];
writeFileSync(join(OUT, 'A11Y_AUDIT.md'), [
  ...header('접근성 자동 감사 기록'),
  '## 요약', '',
  `- axe-core: 화면 ${SCREENS.length}종 × 테마 3종 = ${SCREENS.length * 3}개 조합, 위반 합계 **${axeTotal}건**`,
  `- 화면 낭독기 재료 점검: 4개 언어 × 화면 ${SR_SCREENS.length}종 = ${LANGS.length * SR_SCREENS.length}개 조합, 문제(이름 없는 조작 요소 + 문서 언어 불일치) 합계 **${srProblems}건**`, '',
  '## ① axe-core 조합별 결과', '', '| 테마 | 화면 | 위반 |', '|---|---|---|', ...axeRows, '',
  ...(axeDetails.length ? ['### 위반 상세', '', ...axeDetails, ''] : []),
  '## ② 화면 낭독기 재료 점검 (접근성 트리)', '',
  '| 언어 | 화면 | `<html lang>` | 포커스 위치 · 이름 | 이름 없는 조작 요소 |', '|---|---|---|---|---|', ...srSummary, '',
  '전체 접근성 트리(낭독 대본)는 `SCREEN_READER_TRANSCRIPT.md`.', '',
].join('\n'));
writeFileSync(join(OUT, 'SCREEN_READER_TRANSCRIPT.md'), [
  ...header('화면 낭독기 대본 (접근성 트리 기록)'),
  '화면 낭독기가 위에서 아래로 읽어 나갈 때 만나는 역할·이름·상태를 Playwright `ariaSnapshot()`으로 기록했다.',
  `시계 표시는 ${FIXED_TIME.toISOString()}로 고정했다(실행마다 같은 결과).`, '',
  ...transcript,
].join('\n'));

const total = axeTotal + srProblems;
console.log(`\n${axeTotal === 0 ? '✔' : '✖'} axe-core ${SCREENS.length * 3}개 조합 위반 ${axeTotal}건 · ${srProblems === 0 ? '✔' : '✖'} 낭독 재료 ${LANGS.length * SR_SCREENS.length}개 조합 문제 ${srProblems}건 → docs/a11y/`);
process.exit(total === 0 ? 0 : 1);
