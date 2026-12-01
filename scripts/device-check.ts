/**
 * v4.4.3 멀티 디바이스 점검 (실제 Chrome) — 노트북·PC는 마우스 클릭, 태블릿·스마트폰은 터치(tap)
 *   npm run build:single && npm run device:check
 *
 * 기기 6종(PC · 노트북 · 태블릿 가로/세로 · 스마트폰 가로/세로)마다
 *   ① 흐름 — 그 기기의 입력(click 또는 tap)만으로 시작 → 도착역 → 결제 → 카드 단말기 → 완료(3단계)까지 가는가
 *   ② 충전 흐름 — 시작 화면 [교통카드 충전] → 리더 → 금액 → 카드 결제 → 완료까지 가는가
 *   ③ 버튼 실제 크기 — 화면에 그려진 키오스크 버튼의 가장 작은 변(px). 키오스크 전체를 비율대로 줄이므로 기기마다 다르다
 *   ④ 작은 화면 안내 — 버튼이 30px보다 작아지는 기기에서만 "가로로 돌리거나 두 손가락으로 확대" 안내가 뜨는가
 *   ⑦ 언어 이어짐(v4.4.4) — 처음 화면이 기본 한국어 [시작하기]이고, 4개 언어 각각 고른 언어가 승차권·충전의 모든 단계(<html lang>·눌린 pill)에서 유지되는가
 *   ⑥ 크게 보기 — 가로 스마트폰·노트북에서 [크게 보기](너비 맞춤 + 세로 스크롤)를 켜면 버튼이 커지고, 스크롤하며 터치·클릭으로 완료까지 가는가
 * 그리고 한 번만
 *   ⑤ hover 잔상 — :hover 규칙이 모두 (hover: hover) and (pointer: fine) 안에 있는가(터치 기기에서 탭한 뒤 hover 모양이 남지 않음)
 * 하나라도 어긋나면 종료 코드 1.
 */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, type Page } from 'playwright-core';
import { findChrome } from './chrome';

const chrome = findChrome();
const FILE = pathToFileURL(resolve('kiosk-standalone.html')).href;

type Device = { name: string; w: number; h: number; touch: boolean };
const DEVICES: Device[] = [
  { name: 'PC 1920×1080 (마우스)', w: 1920, h: 1080, touch: false },
  { name: '노트북 1366×768 (마우스)', w: 1366, h: 768, touch: false },
  { name: '태블릿 가로 1180×820 (터치)', w: 1180, h: 820, touch: true },
  { name: '태블릿 세로 820×1180 (터치)', w: 820, h: 1180, touch: true },
  { name: '스마트폰 가로 844×390 (터치)', w: 844, h: 390, touch: true },
  { name: '스마트폰 세로 390×844 (터치)', w: 390, h: 844, touch: true },
];
/** 이보다 작으면 작은 화면 안내가 떠야 한다(App.tsx SMALL_TARGET과 같은 값) */
const SMALL_PX = 30;

const browser = await chromium.launch({ executablePath: chrome });
let fails = 0;
const bad = (msg: string) => { fails++; console.log(`  ✖ ${msg}`); };

async function open(d: Device) {
  const ctx = await browser.newContext({ viewport: { width: d.w, height: d.h }, hasTouch: d.touch, isMobile: d.touch, deviceScaleFactor: d.touch ? 2 : 1 });
  const page = await ctx.newPage();
  await page.goto(FILE); await page.waitForTimeout(450);
  return page;
}
/** 그 기기의 입력으로 누른다 — 마우스는 click, 터치는 tap(실제 touchstart/touchend) */
const press = async (p: Page, d: Device, sel: string, opt: { hasText?: string } = {}) => {
  const el = p.locator(sel, opt).first();
  if (d.touch) await el.tap(); else await el.click();
  await p.waitForTimeout(300);
};
const stepOf = (p: Page) => p.locator('main').getAttribute('aria-label');

for (const d of DEVICES) {
  console.log(`■ ${d.name}`);
  // ① 승차권 흐름
  let page = await open(d);
  try {
    await press(page, d, '[data-lang-pill] button[lang="ko"]');
    await press(page, d, '[data-start]');
    await press(page, d, '.station-card', { hasText: '222' }); await page.waitForTimeout(300);
    await press(page, d, 'main [data-method-tile]');
    await press(page, d, '[data-device="card"]'); await page.waitForTimeout(3200);
    await press(page, d, '[data-device="card"]'); await page.waitForTimeout(600);
    const s = await stepOf(page);
    if (s?.startsWith('3')) console.log(`  ① 승차권: 시작 → 강남 → 카드 → 완료 (${d.touch ? 'tap' : 'click'}) 통과`); else bad(`① 승차권 흐름이 완료까지 가지 못함 — 지금: ${s}`);
  } catch (e) { bad(`① 승차권 흐름 실패: ${(String(e).split('\n')[0] ?? '').slice(0, 100)}`); }

  // ③ 버튼 실제 크기 · ④ 작은 화면 안내
  const sizes = await page.$$eval('.kiosk-screen button, [data-device]', (els) => els
    .map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0).map((r) => Math.min(r.width, r.height)));
  sizes.sort((a, b) => a - b);
  const scale = await page.evaluate(() => Number(document.querySelector('[data-fit-scale]')?.getAttribute('data-fit-scale') ?? NaN));
  const hint = await page.locator('[data-small-screen-hint]').count();
  const smallest60 = Math.round(60 * scale);
  console.log(`  ③ 축소 비율 ${scale.toFixed(3)} → 디자인 60px 버튼이 화면에서 ${smallest60}px (그려진 버튼 중앙값 ${Math.round(sizes[Math.floor(sizes.length / 2)] ?? 0)}px)`);
  const shouldHint = smallest60 < SMALL_PX;
  if (shouldHint !== (hint > 0)) bad(`④ 작은 화면 안내 ${hint ? '표시' : '없음'} — 기대: ${shouldHint ? '표시' : '없음'}`);
  else console.log(`  ④ 작은 화면 안내 ${hint ? '표시(가로로 돌리기 또는 [크게 보기] · 두 손가락 확대)' : '없음(버튼 크기 충분)'} — 기대와 같음`);
  await page.context().close();

  // ② 충전 흐름
  page = await open(d);
  try {
    await press(page, d, '[data-lang-pill] button[lang="ko"]');
    await press(page, d, 'main [data-task="charge"]');
    await press(page, d, '[data-device="reader"]');
    await press(page, d, 'main button', { hasText: '5,000' });
    await press(page, d, 'main [data-method-tile]');
    await press(page, d, '[data-device="card"]'); await page.waitForTimeout(3200);
    await press(page, d, '[data-device="card"]'); await page.waitForTimeout(300);
    await press(page, d, '[data-device="reader"]'); await page.waitForTimeout(600);
    const s = await stepOf(page);
    if (s?.startsWith('3')) console.log('  ② 충전: 리더 → 5,000 → 카드 → 완료 통과'); else bad(`② 충전 흐름이 완료까지 가지 못함 — 지금: ${s}`);
  } catch (e) { bad(`② 충전 흐름 실패: ${(String(e).split('\n')[0] ?? '').slice(0, 100)}`); }
  await page.context().close();
}

// ⑦ 언어 이어짐 — 기본 한국어로 시작, 고른 언어가 끝까지
{
  const d = DEVICES[2]!; // 태블릿 가로(터치)
  const page0 = await open(d);
  const first = await page0.evaluate(() => ({ lang: document.documentElement.lang, start: !!document.querySelector('[data-start]'), ko: document.querySelector('[data-lang-pill] button[lang="ko"]')?.getAttribute('aria-pressed') }));
  await page0.context().close();
  if (first.lang !== 'ko' || !first.start || first.ko !== 'true') bad(`⑦ 처음 화면이 기본 한국어 [시작하기]가 아님: ${JSON.stringify(first)}`);
  else console.log('■ ⑦ 처음 화면: 언어를 고르지 않아도 기본 한국어 [시작하기] (한국어 pill 눌림)');
  for (const lang of ['ko', 'en', 'ja', 'zh'] as const) {
    const page = await open(d);
    const langs = new Set<string>();
    // <html lang>과 오른쪽 위 언어 칩에서 눌린 언어(칩이 없는 화면이면 <html lang>만)
    const look = async () => langs.add(await page.evaluate(() => {
      const pressed = document.querySelector('[role="group"][aria-label="Language / 언어"] button[aria-pressed="true"]')?.getAttribute('lang');
      return `${document.documentElement.lang}/${pressed ?? document.documentElement.lang.slice(0, 2)}`;
    }));
    try {
      if (lang !== 'ko') await press(page, d, `[data-lang-pill] button[lang="${lang}"]`);
      await look(); await press(page, d, '[data-start]'); await look();
      await press(page, d, '.station-card', { hasText: '222' }); await page.waitForTimeout(300); await look();
      await press(page, d, 'main [data-method-tile]'); await look();
      await press(page, d, '[data-device="card"]'); await page.waitForTimeout(3200); await look();
      await press(page, d, '[data-device="card"]'); await page.waitForTimeout(600); await look();
      const s3 = await stepOf(page);
      // 처음으로 → 같은 언어로 충전
      await press(page, d, '[data-home]'); await look();
      await press(page, d, 'main [data-task="charge"]'); await look();
      await press(page, d, '[data-device="reader"]'); await look();
      const html = lang === 'zh' ? 'zh-Hans' : lang;
      const ok = [...langs].every((x) => x === `${html}/${lang}`);
      if (!/3/.test(s3 ?? '') || !ok) bad(`⑦ ${lang}: 완료 ${s3} · 단계별 언어 ${[...langs].join(', ')}`);
      else console.log(`  ⑦ ${lang}: 시작 → 도착역 → 결제 → 완료 → 처음으로 → 충전까지 ${[...langs][0]} 유지`);
    } catch (e) { bad(`⑦ ${lang} 실패: ${(String(e).split('\n')[0] ?? '').slice(0, 100)}`); }
    await page.context().close();
  }
}

// ⑥ 크게 보기 — 높이가 낮은 기기
for (const d of [DEVICES[4]!, DEVICES[1]!]) {
  const page = await open(d);
  try {
    await press(page, d, '[data-fit-toggle]');
    const scale = await page.evaluate(() => Number(document.querySelector('[data-fit-scale]')?.getAttribute('data-fit-scale')));
    const hint = await page.locator('[data-small-screen-hint]').count();
    await press(page, d, '[data-lang-pill] button[lang="ko"]');
    await press(page, d, '[data-start]');
    await press(page, d, '.station-card', { hasText: '222' }); await page.waitForTimeout(300);
    await press(page, d, 'main [data-method-tile]');
    await press(page, d, '[data-device="card"]'); await page.waitForTimeout(3200);
    await press(page, d, '[data-device="card"]'); await page.waitForTimeout(600);
    const s = await stepOf(page);
    const px = Math.round(60 * scale);
    if (px < SMALL_PX || hint) bad(`⑥ ${d.name} 크게 보기: 60px 버튼이 ${px}px, 안내 ${hint ? '남음' : '없음'}`);
    else if (!s?.startsWith('3')) bad(`⑥ ${d.name} 크게 보기 흐름이 완료까지 가지 못함 — 지금: ${s}`);
    else console.log(`■ ⑥ ${d.name} + [크게 보기]: 60px 버튼이 ${px}px, 세로 스크롤하며 ${d.touch ? 'tap' : 'click'}으로 완료까지 통과`);
  } catch (e) { bad(`⑥ ${d.name} 크게 보기 실패: ${(String(e).split('\n')[0] ?? '').slice(0, 100)}`); }
  await page.context().close();
}

// ⑤ hover 잔상 — 스타일시트의 :hover 규칙 위치
const page = await open(DEVICES[0]!);
const hover = await page.evaluate(() => {
  let total = 0; let leak = 0; const where: string[] = [];
  const walk = (rules: CSSRuleList, guarded: boolean) => {
    for (const r of Array.from(rules)) {
      if (r instanceof CSSMediaRule) walk(r.cssRules, guarded || /hover:\s*hover/.test(r.conditionText));
      else if (r instanceof CSSStyleRule && r.selectorText.includes(':hover')) { total++; if (!guarded) { leak++; where.push(r.selectorText.slice(0, 60)); } }
    }
  };
  for (const s of Array.from(document.styleSheets)) walk(s.cssRules, false);
  return { total, leak, where };
});
await page.context().close();
if (hover.leak) bad(`⑤ hover 규칙 ${hover.total}개 중 ${hover.leak}개가 터치 기기에서도 적용됨: ${hover.where.slice(0, 3).join(' | ')}`);
else console.log(`■ ⑤ hover 규칙 ${hover.total}개 모두 (hover: hover) and (pointer: fine) 안 — 터치 후 hover 잔상 없음`);

await browser.close();
console.log(fails ? `✖ ${fails}개 실패` : `✔ 모두 통과 (기기 ${DEVICES.length}종 × 흐름 2 + 크기·안내 + 크게 보기 2 + 언어 이어짐 4 + hover)`);
process.exit(fails ? 1 : 0);
