/**
 * 전체 메뉴 시연 영상 자동 녹화 — "어디로 가시나요?" 첫 화면에서 시작해 앱의 모든 메뉴를 한국어로 차례로 사용한다.
 *   npm run build:single && npm run demo:tour   →   docs/demo/tour/
 *
 * 기존 `npm run demo:video`(4개 국어 × 카드 · 현금, docs/demo/demo_4lang.*)는 그대로 두고, 이 스크립트는 별도 폴더에 만든다.
 *
 * 장면 (설치역 잠실 · 한국어)
 *   ① 1회권     "어디로 가시나요?" → [시작하기] → 2호선 탭 → 검색창 초성 ㄱㄴ → 강남 → 경로·운임 자세히 → 카드 · 휴대폰 → 승인 → 카드 뽑기 → 배출구
 *   ② 우대권     [우대권 발매] → 시청 → 현금 → ₩1,000 → 거스름돈 → 배출구
 *   ③ 교통카드 충전 [교통카드 충전] → 교통카드 리더에 카드 → 5,000원 → 현금 → ₩5,000 → 카드 회수
 *   ④ 교통카드 구매 [교통카드 구매] → 티머니 교통카드 → 카드 · 휴대폰 → 배출구
 *   ⑤ 환불 · 권종변경 · 재사용 [환불·권종변경·재사용] → 보증금 환급 → 배출구에 1회권 넣기 → 환급금 수령
 *   ⑥ 보기 설정 · 음성 · 도움 요청 [보기 설정] → 확대 → 다크 → 고대비 → 라이트 → 낮은 화면 → [음성] 켜고 끄기 → [도움 요청]
 *   ⑦ 연구자 패널 위쪽 [연구자 패널 (UT 지표)] 열기 → 앞선 장면들의 기록 → 닫기
 *
 * 결과
 *   docs/demo/tour/demo_tour_ko.mp4      통합본(1280px)
 *   docs/demo/tour/demo_tour_ko.gif      README용 축소본(480px)
 *   docs/demo/tour/clips/0N_<장면>.mp4    장면별 클립
 *   docs/demo/tour/DEMO_TOUR_CHECK.md    녹화하면서 읽은 값(장면별 단계 이름 · 완료 여부)
 *
 * 제목 화면(표지) 없이 앱 화면만 녹화한다.
 * 녹화 영상에는 소리가 없다. 음성 안내는 [음성] 버튼이 켜지는 모습만 보인다(합성 음성은 녹음하지 않음).
 * 화면 위 표시(장면 이름표 · 누르는 곳 동그라미)는 녹화용으로 앱 바깥에 띄운 것이며, 앱 코드는 건드리지 않는다.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, type Page } from 'playwright-core';
import { findChrome } from './chrome';

const FILE = pathToFileURL(resolve('kiosk-standalone.html')).href;
const OUT = resolve('docs/demo/tour');
const TMP = resolve('docs/demo/tour/.frames');
const W = 1420; const H = 1270; const FPS = 5;
const SLOW = Number(process.env.DEMO_SLOW ?? 1.5);
const MAX_TOTAL_SEC = 330;
const ffmpeg = process.env.FFMPEG_PATH ?? 'ffmpeg';

let frame = 0;
let dir = '';
const snap = (p: Page) => p.screenshot({ path: `${dir}/${String(frame++).padStart(5, '0')}.png` });
const hold = async (p: Page, ms: number) => { ms *= SLOW; for (let t = 0; t < ms; t += 1000 / FPS) { await snap(p); await p.waitForTimeout(1000 / FPS); } };

const badge = (p: Page, text: string) => p.evaluate((t) => {
  let b = document.getElementById('demo-badge');
  if (!b) {
    b = document.createElement('div'); b.id = 'demo-badge';
    Object.assign(b.style, { position: 'fixed', left: '0', top: '0', right: '0', height: '56px', zIndex: '2147483647', pointerEvents: 'none', display: 'flex', alignItems: 'center', gap: '16px', padding: '0 24px', background: '#0B1220', color: '#fff', font: '800 26px/1 "Noto Sans CJK KR", "Noto Sans KR", sans-serif' });
    document.body.appendChild(b);
  }
  b.innerHTML = `<span style="background:#047857;border-radius:999px;padding:6px 16px">DEMO</span><span>${t}</span>`;
}, text);
const ring = (p: Page, x: number, y: number) => p.evaluate(([cx, cy, slow]) => {
  const r = document.createElement('div');
  Object.assign(r.style, { position: 'fixed', left: `${cx - 34}px`, top: `${cy - 34}px`, width: '68px', height: '68px', borderRadius: '50%', border: '6px solid #F43F5E', background: 'rgba(244,63,94,.18)', zIndex: '2147483647', pointerEvents: 'none' });
  document.body.appendChild(r); setTimeout(() => r.remove(), 700 * slow);
}, [x, y, SLOW] as const);

/** 동그라미를 띄우고 누른 뒤 ms 동안 찍는다. sel은 CSS 선택자, text가 있으면 그 글자를 가진 요소 */
async function press(p: Page, sel: string, ms = 1200, text?: string) {
  const el = (text ? p.locator(sel, { hasText: text }) : p.locator(sel)).first();
  await el.scrollIntoViewIfNeeded();
  const box = await el.boundingBox();
  if (!box) throw new Error(`화면에 없음: ${sel} ${text ?? ''}`);
  await ring(p, box.x + box.width / 2, box.y + box.height / 2); await hold(p, 350);
  await el.click(); await hold(p, ms);
}
const step = (p: Page) => p.evaluate(() => document.querySelector('main')?.getAttribute('aria-label') ?? '');

/**
 * 결제 이후를 끝까지 진행한다: 지폐 · 동전 선택창이 열려 있으면 정해진 금액을 넣고,
 * 아니면 지금 초록 불이 켜진 장치(data-active="true")를 누른다. 켜진 장치가 없으면 끝.
 */
async function finish(p: Page, bill = '₩5,000', steps: string[]) {
  for (let i = 0; i < 12; i++) {
    const money = p.locator(`button:has-text("${bill}")`).first();
    if (await money.isVisible().catch(() => false)) { await press(p, `button:has-text("${bill}")`, 1300); steps.push(await step(p)); continue; }
    const lit = p.locator('[data-device][data-active="true"]').first();
    if (!(await lit.isVisible().catch(() => false))) break;
    const dev = await lit.getAttribute('data-device');
    await press(p, `[data-device="${dev}"]`, dev === 'card' ? 2600 : 1600); steps.push(await step(p));
  }
}

interface Scene { n: number; name: string; title: string; sub: string; run: (p: Page, steps: string[]) => Promise<void> }
const SCENES: Scene[] = [
  { n: 1, name: 'ticket_search', title: '① 1회권 — 어디로 가시나요?', sub: '시작하기 → 노선 탭 → 검색(초성 ㄱㄴ) → 강남 → 경로·운임 → 카드', async run(p, s) {
    await hold(p, 1800);                                            // "어디로 가시나요?" 첫 화면
    await press(p, '[data-start]', 1400); s.push(await step(p));
    await press(p, '[role="tab"]', 1300, '2호선'); s.push(await step(p));
    await press(p, '[role="tab"]', 900, '인기 목적지');
    await press(p, 'button', 500, 'ㄱ'); await press(p, 'button', 1500, 'ㄴ');
    await press(p, '.station-card', 1500, '강남'); s.push(await step(p));
    const detail = p.locator('button', { hasText: '경로·운임 자세히' }).first();
    if (await detail.isVisible().catch(() => false)) {
      await press(p, 'button', 2400, '경로·운임 자세히');
      await p.keyboard.press('Escape'); await hold(p, 600);
      const close = p.locator('[role="dialog"] button', { hasText: /닫기|확인/ }).first();
      if (await close.isVisible().catch(() => false)) await press(p, '[role="dialog"] button', 800, (await close.innerText()).trim());
    }
    await press(p, 'main [data-method-tile] >> nth=0', 1400); s.push(await step(p));
    await finish(p, '₩5,000', s);
  } },
  { n: 2, name: 'senior', title: '② 우대권 발매', sub: '우대권 → 시청 → 현금 ₩1,000 → 거스름돈 · 승차권', async run(p, s) {
    await hold(p, 800);
    await press(p, '[data-task="senior"]', 1400); s.push(await step(p));
    await press(p, '.station-card', 1500, '시청'); s.push(await step(p));
    await press(p, 'main [data-method-tile] >> nth=1', 1300); s.push(await step(p));
    await finish(p, '₩1,000', s);
  } },
  { n: 3, name: 'charge', title: '③ 교통카드 충전', sub: '교통카드 리더에 카드 → 5,000원 → 현금 → 카드 회수', async run(p, s) {
    await hold(p, 800);
    await press(p, '[data-task="charge"]', 1400); s.push(await step(p));
    await press(p, '[data-device="reader"]', 1600); s.push(await step(p));
    await press(p, 'main button', 1400, '5,000원'); s.push(await step(p));
    await press(p, 'main [data-method-tile] >> nth=1', 1300); s.push(await step(p));
    await finish(p, '₩5,000', s);
  } },
  { n: 4, name: 'buycard', title: '④ 교통카드 구매', sub: '티머니 교통카드 → 카드 · 휴대폰 → 배출구', async run(p, s) {
    await hold(p, 800);
    await press(p, '[data-task="buycard"]', 1400); s.push(await step(p));
    await press(p, 'main button', 1500, '티머니'); s.push(await step(p));
    await press(p, 'main [data-method-tile] >> nth=0', 1300); s.push(await step(p));
    await finish(p, '₩5,000', s);
  } },
  { n: 5, name: 'refund', title: '⑤ 환불 · 권종변경 · 재사용', sub: '보증금 환급 → 배출구에 1회권 넣기 → 500원 수령', async run(p, s) {
    await hold(p, 800);
    await press(p, '[data-task="refund"]', 1400); s.push(await step(p));
    await press(p, 'main button', 1500, '보증금 환급'); s.push(await step(p));
    await finish(p, '₩5,000', s);
    await hold(p, 1200); s.push(await step(p));
  } },
  { n: 6, name: 'settings_voice_help', title: '⑥ 보기 설정 · 음성 · 도움 요청', sub: '확대 · 다크 · 고대비 · 낮은 화면 · 음성 켜기(영상에는 소리 없음) · 도움 요청', async run(p, s) {
    await hold(p, 800);
    await press(p, 'button[aria-controls="kiosk-settings"]', 1400); s.push(await step(p));
    const set = '#kiosk-settings button';
    await press(p, set, 1600, '확대');
    await press(p, set, 1600, '확대');
    await press(p, `${set}[role="radio"] >> nth=1`, 1600);   // 다크
    await press(p, `${set}[role="radio"] >> nth=2`, 1600);   // 고대비
    await press(p, `${set}[role="radio"] >> nth=0`, 1200);   // 라이트
    await press(p, set, 1800, '낮은 화면');
    await press(p, set, 1200, '낮은 화면');
    await press(p, 'button[aria-controls="kiosk-settings"]', 900);
    await press(p, 'button[aria-pressed]', 1600, '음성');
    await press(p, 'button[aria-pressed]', 900, '음성');
    await press(p, 'button', 2400, '도움 요청'); s.push(await step(p));
  } },
  { n: 7, name: 'researcher_panel', title: '⑦ 연구자 패널 (UT 지표)', sub: '사용성 평가 때 쓰는 측정 기록 — TTFC · 과업 시간 · 잘못된 장치 조작 · CSV', async run(p, s) {
    await hold(p, 600);
    await press(p, '[data-start]', 900);
    await press(p, '.station-card', 1200, '성수');
    await press(p, 'button', 2600, '연구자 패널'); s.push('연구자 패널 열림');
    await p.mouse.wheel(0, 500); await hold(p, 1800);
    const close = p.locator('button', { hasText: /닫기/ }).first();
    if (await close.isVisible().catch(() => false)) await press(p, 'button', 1000, '닫기');
  } },
];

const encode = (frames: string, out: string) => execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${frames}/%05d.png`,
  '-vf', 'scale=1280:-2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-pix_fmt', 'yuv420p', '-r', '25', '-movflags', '+faststart', out]);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${OUT}/clips`, { recursive: true });
const browser = await chromium.launch({ executablePath: findChrome() });
const log: string[] = [];
const parts: string[] = [];
let ok = true;
// 한 브라우저 페이지를 이어서 쓴다 — 연구자 패널에 앞 장면의 기록이 쌓이도록
const page = await browser.newPage({ viewport: { width: W, height: H }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
await page.goto(FILE); await page.waitForTimeout(500);
for (const sc of SCENES) {
  const name = `0${sc.n}_${sc.name}`;
  dir = `${TMP}/${name}`; mkdirSync(dir, { recursive: true }); frame = 0;
  await page.bringToFront();
  // 장면마다 처음 화면에서 시작(앞 장면의 기록은 유지)
  const home = page.locator('button', { hasText: '처음으로' }).first();
  if (await home.isVisible().catch(() => false)) { await home.click(); await page.waitForTimeout(400); }
  await badge(page, sc.title);
  const steps: string[] = [];
  let err = '';
  try { await sc.run(page, steps); } catch (e) { err = String(e).split('\n')[0] ?? ''; ok = false; }
  const reached = steps.some((x) => /3단계/.test(x)) || sc.n >= 6;
  if (!reached) ok = false;
  log.push(`| ${sc.title} | ${[...new Set(steps)].join(' → ') || '—'} | ${err ? '✖ ' + err : reached ? '✔' : '✖ 완료 단계 미도달'} |`);
  parts.push(dir);
  console.log(`${err ? '✖' : '✔'} ${name}: 화면 ${frame}장 ${err}`);
}
await browser.close();

const secs: string[] = [];
let total = 0;
try {
  for (const d of parts) encode(d, `${OUT}/clips/${d.split('/').pop()}.mp4`);
  const all = `${TMP}/all`; mkdirSync(all, { recursive: true }); let k = 0;
  for (const d of parts) {
    let n = 0;
    for (; existsSync(`${d}/${String(n).padStart(5, '0')}.png`); n++) execFileSync('cp', [`${d}/${String(n).padStart(5, '0')}.png`, `${all}/${String(k++).padStart(5, '0')}.png`]);
    secs.push(`${d.split('/').pop()} ${(n / FPS).toFixed(1)}초`);
  }
  encode(all, `${OUT}/demo_tour_ko.mp4`);
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${all}/%05d.png`,
    '-vf', 'fps=2,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', `${OUT}/demo_tour_ko.gif`]);
  total = k / FPS;
  if (total > MAX_TOTAL_SEC) { console.log(`✖ 통합본이 ${MAX_TOTAL_SEC}초를 넘음`); ok = false; }
  rmSync(TMP, { recursive: true, force: true });
} catch (e) {
  console.log(`… ffmpeg로 잇지 못했습니다(${String(e).split('\n')[0]}). 찍은 화면은 ${TMP}에 남겼습니다.`); ok = false;
}

writeFileSync(`${OUT}/DEMO_TOUR_CHECK.md`, `# 전체 메뉴 시연 영상 — 녹화 확인값

\`npm run demo:tour\`가 녹화하면서 실제 화면의 단계 이름(\`<main aria-label>\`)을 읽어 적은 값이다. 다시 녹화하면 이 파일도 다시 만들어진다.

| 장면 | 녹화 중 읽은 단계 | 결과 |
|---|---|---|
${log.join('\n')}

설치역 **잠실** · 한국어 · 속도 배수 SLOW = ${SLOW} · 통합본 \`demo_tour_ko.mp4\` **${total.toFixed(1)}초** (상한 ${MAX_TOTAL_SEC}초) · 클립: ${secs.join(' · ')}

- 스크립트가 실수 없이 누른 기록이다. 사람의 사용 기록이나 사용성 평가 결과가 아니다.
- 영상에는 소리가 없다. ⑥의 음성 안내는 버튼이 켜지는 모습만 보인다.
- ⑦ 연구자 패널의 숫자는 이 녹화에서 스크립트가 누른 기록이다.
`);
console.log(ok ? `✔ 전체 메뉴 시연 ${SCENES.length}개 장면 완료 (${total.toFixed(1)}초)` : '✖ 확인 실패 — docs/demo/tour/DEMO_TOUR_CHECK.md');
process.exit(ok ? 0 : 1);
