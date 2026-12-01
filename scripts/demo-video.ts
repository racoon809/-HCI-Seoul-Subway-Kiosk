/**
 * v4.4.6 데모 영상 자동 녹화 — 4개 국어 × 카드 · 현금. 실제 Chrome에서 실행 파일을 열어 사람이 하듯 차례로 누른다.
 *   npm run build:single && npm run demo:video   →   docs/demo/
 *
 * v4.4.7: 설치역(출발역)을 잠실(2호선 216 · 8호선 814)로 바꾸고, 발표 청중이 따라올 수 있게 모든 대기 시간을
 *         SLOW(2.2)배로 늘렸다 — 클립 하나 약 35~45초, 통합본 3분 안팎(5분을 넘으면 실패로 끝낸다).
 *
 * 시나리오 (출발역 잠실 · 4개 국어 모두 · 카드 2 · 현금 2)
 *   ① 한국어   잠실 → 강남(222)       카드 · 휴대폰  카드 단말기에 대기 → 승인 → 카드 뽑기 → 배출구에서 승차권
 *   ② English  잠실 → 홍대입구(239)   현금          지폐 ₩5,000 한 장 → 거스름돈 → 배출구
 *   ③ 日本語   잠실 → 성수(211)       카드 · 휴대폰  카드 단말기 → 승인 → 카드 뽑기 → 배출구
 *   ④ 中文     잠실 → 서울역(133)     현금          [1号线] 노선 탭 → 서울역 → 지폐 ₩1,000을 한 장씩 → 거스름돈 → 배출구
 *
 * 결과
 *   docs/demo/demo_4lang.mp4          네 시나리오를 이은 통합본(시나리오 제목 화면 포함, 1280px)
 *   docs/demo/demo_4lang.gif          README용 축소본(480px)
 *   docs/demo/clips/0N_<언어>_<결제>.mp4  시나리오별 클립
 *   docs/demo/DEMO_CHECK.md           녹화하면서 확인한 값(언어 · 단계 · 다른 언어 섞임 · 결제 결과)
 *
 * 화면 위 표시 — 녹화용으로만, 앱 바깥(위쪽 연구자용 제어 바 자리)에 시나리오 이름표를, 누르는 곳에 동그라미를 잠깐 띄운다.
 * 앱 코드는 건드리지 않는다. 시스템에 ffmpeg가 있어야 영상으로 잇는다(없으면 찍은 화면 PNG만 남김).
 * Playwright 영상 녹화는 별도 ffmpeg 다운로드가 필요해서, 화면을 초당 FPS장 찍어 시스템 ffmpeg로 잇는다.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, type Browser, type Page } from 'playwright-core';
import { findChrome } from './chrome';

const FILE = pathToFileURL(resolve('kiosk-standalone.html')).href;
const OUT = resolve('docs/demo');
const TMP = resolve('docs/demo/.frames');
const W = 1420; const H = 1270; const FPS = 5;
/** v4.4.7: 모든 대기 시간에 곱하는 배수(v4.4.6 = 1). 발표용으로 천천히 */
const SLOW = Number(process.env.DEMO_SLOW ?? 2.2);
/** 통합본 최대 길이(초) — 넘으면 실패 */
const MAX_TOTAL_SEC = 300;
const ffmpeg = process.env.FFMPEG_PATH ?? 'ffmpeg';

type Lang = 'ko' | 'en' | 'ja' | 'zh';
type Pay = 'card' | 'cash';
interface Scenario { n: number; lang: Lang; pay: Pay; code: string; title: string; sub: string; label: string; /** 현금일 때 넣을 지폐(같은 지폐를 남은 금액이 없어질 때까지 한 장씩) */ bills: string[]; /** 인기 목적지에 없는 역이면 먼저 누를 노선 탭(1~9호선) */ lineTab?: number }
const SCENARIOS: Scenario[] = [
  { n: 1, lang: 'ko', pay: 'card', code: '222', title: '① 한국어 · 카드 결제', sub: '잠실 → 강남 · 기본 한국어로 바로 시작', label: '① 한국어 · 카드 (잠실 → 강남)', bills: [] },
  { n: 2, lang: 'en', pay: 'cash', code: '239', title: '② English · 현금 결제', sub: '잠실 → 홍대입구 · ₩5,000 한 장 → 거스름돈', label: '② English · 현금 (잠실 → 홍대입구)', bills: ['₩5,000'] },
  { n: 3, lang: 'ja', pay: 'card', code: '211', title: '③ 日本語 · 카드 결제', sub: '잠실 → 성수', label: '③ 日本語 · 카드 (잠실 → 성수)', bills: [] },
  { n: 4, lang: 'zh', pay: 'cash', code: '133', title: '④ 中文 · 현금 결제', sub: '잠실 → 서울역 · 1호선 탭에서 찾기 · ₩1,000을 한 장씩', label: '④ 中文 · 현금 (잠실 → 서울역)', bills: ['₩1,000'], lineTab: 1 },
];
/** 화면 글자에 고른 언어가 아닌 문자가 섞였는지 볼 때 쓰는 문자 범위(일 · 중의 로마자 역명은 데이터 한계라 보지 않음) */
const FOREIGN: Record<Lang, string> = { ko: '[A-Za-z]{2,}', en: '[\\uAC00-\\uD7A3\\u3040-\\u30ff\\u4e00-\\u9fff]', ja: '[\\uAC00-\\uD7A3]', zh: '[\\uAC00-\\uD7A3\\u3040-\\u30ff]' };

let frame = 0;
let dir = '';
const snap = (p: Page) => p.screenshot({ path: `${dir}/${String(frame++).padStart(5, '0')}.png` });
/** ms 동안 화면을 FPS장/초로 찍는다 */
const hold = async (p: Page, ms: number) => { ms *= SLOW; for (let t = 0; t < ms; t += 1000 / FPS) { await snap(p); await p.waitForTimeout(1000 / FPS); } };

/** 녹화용 표시(앱 바깥): 위쪽 이름표 */
const badge = (p: Page, text: string) => p.evaluate((t) => {
  let b = document.getElementById('demo-badge');
  if (!b) {
    b = document.createElement('div'); b.id = 'demo-badge';
    Object.assign(b.style, { position: 'fixed', left: '0', top: '0', right: '0', height: '56px', zIndex: '2147483647', pointerEvents: 'none', display: 'flex', alignItems: 'center', gap: '16px', padding: '0 24px', background: '#0B1220', color: '#fff', font: '800 26px/1 "Noto Sans CJK KR", "Noto Sans KR", sans-serif' });
    document.body.appendChild(b);
  }
  b.innerHTML = `<span style="background:#047857;border-radius:999px;padding:6px 16px">DEMO</span><span>${t}</span>`;
}, text);
/** 녹화용 표시(앱 바깥): 누르는 곳에 동그라미 */
const ring = (p: Page, x: number, y: number) => p.evaluate(([cx, cy, slow]) => {
  const r = document.createElement('div');
  Object.assign(r.style, { position: 'fixed', left: `${cx - 34}px`, top: `${cy - 34}px`, width: '68px', height: '68px', borderRadius: '50%', border: '6px solid #F43F5E', background: 'rgba(244,63,94,.18)', zIndex: '2147483647', pointerEvents: 'none' });
  document.body.appendChild(r); setTimeout(() => r.remove(), 700 * slow);
}, [x, y, SLOW] as const);

/** 그 자리에 동그라미를 띄우고 마우스로 누른 뒤 ms 동안 찍는다 */
async function press(p: Page, sel: string, ms = 1300, opt: { hasText?: string } = {}) {
  const el = p.locator(sel, opt).first();
  await el.scrollIntoViewIfNeeded();
  const box = await el.boundingBox();
  if (!box) throw new Error(`화면에 없음: ${sel}`);
  await ring(p, box.x + box.width / 2, box.y + box.height / 2); await hold(p, 400);
  await el.click(); await hold(p, ms);
}

interface Check { step: string; lang: string; mixed: string[] }
/** 지금 화면의 언어 · 단계 · 다른 언어가 섞인 글자 (언어 칩 · 자판 탭 · lang이 다른 보조 역명 · 보기 설정 "Aa"는 제외) */
const look = (p: Page, l: Lang): Promise<Check> => p.evaluate(({ src }) => {
  const rx = new RegExp(src); const root = document.querySelector('.kiosk-screen'); const pageLang = document.documentElement.lang.slice(0, 2);
  const mixed: string[] = [];
  if (root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let t: Node | null;
    while ((t = w.nextNode())) {
      const s = (t.textContent ?? '').trim(); const el = t.parentElement;
      if (!s || !el || !rx.test(s) || s === 'Aa' || s === 'T-money' || /^\(?T-money\)?$/.test(s)) continue;
      if (el.closest('.sr-only, [role="group"][aria-label="keypad layout"], [role="group"][aria-label="Language / 언어"], [data-lang-pill]')) continue;
      if ((el.closest('[lang]')?.getAttribute('lang') ?? '').slice(0, 2) !== pageLang) continue;
      if (/\(T-money\)/.test(s) && !rx.test(s.replace('T-money', ''))) continue;
      mixed.push(s.slice(0, 40));
    }
  }
  return { step: document.querySelector('main')?.getAttribute('aria-label') ?? '', lang: document.documentElement.lang, mixed };
}, { src: FOREIGN[l] });

async function titleCard(b: Browser, title: string, sub: string, ms: number) {
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.setContent(`<meta charset="utf-8"><body style="margin:0;height:100vh;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:28px;background:#0B1220;color:#fff;font-family:'Noto Sans CJK KR','Noto Sans KR',sans-serif">
    <div style="font-size:30px;font-weight:700;color:#34D399;letter-spacing:.04em">서울 지하철 유니버설 키오스크 · 데모</div>
    <div style="font-size:84px;font-weight:900;line-height:1.15">${title}</div><div style="font-size:36px;font-weight:600;line-height:1.3;color:#CBD5E1">${sub}</div></body>`);
  await hold(p, ms); await p.close();
}

async function run(b: Browser, s: Scenario, log: string[]) {
  const p = await b.newPage({ viewport: { width: W, height: H }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  await p.clock.setFixedTime(new Date('2026-12-16T10:00:00+09:00'));
  await p.goto(FILE); await p.waitForTimeout(500);
  await badge(p, s.label);
  const checks: Check[] = [];
  const mark = async () => { checks.push(await look(p, s.lang)); };
  await hold(p, 900);
  if (s.lang !== 'ko') await press(p, `[data-lang-pill] button[lang="${s.lang}"]`, 1100);
  await mark();
  await press(p, '[data-start]', 1300); await mark();
  if (s.lineTab) { await press(p, `[role="tablist"] [role="tab"] >> nth=${s.lineTab}`, 1300); await mark(); }
  await press(p, '.station-card', 1300, { hasText: s.code }); await mark();
  await press(p, 'main [data-method-tile] >> nth=' + (s.pay === 'card' ? 0 : 1), 1500); await mark();
  if (s.pay === 'card') {
    await press(p, '[data-device="card"]', 3300); await mark();     // 카드를 대거나 꽂음 → 승인
    await press(p, '[data-device="card"]', 1200);                   // 카드 뽑기
  } else {
    await press(p, '[data-device="bill"]', 800);
    // 지폐를 넣고, 남은 금액이 있으면 같은 지폐를 한 장씩 더 넣는다(최대 6장)
    for (let i = 0; i < 6; i++) {
      await press(p, `button:has-text("${s.bills[0]}")`, 1300); await mark();
      if (/3/.test(checks.at(-1)?.step ?? '')) break;
    }
  }
  await mark();
  await press(p, '[data-device="outlet"]', 2600); await mark();     // 배출구에서 승차권(· 거스름돈)
  await p.close();
  const last = checks.at(-1)!;
  const mixed = [...new Set(checks.flatMap((c) => c.mixed))];
  const langs = [...new Set(checks.map((c) => c.lang))];
  const done = checks.some((c) => /3/.test(c.step));
  log.push(`| ${s.title} | ${langs.join(', ')} | ${done ? '완료(3단계) 도달' : '✖ 완료 못 함'} | ${mixed.length ? '✖ ' + mixed.join(' / ') : '0'} | ${last.step} |`);
  return done && langs.length === 1 && mixed.length === 0;
}

const encode = (frames: string, out: string) => execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${frames}/%05d.png`,
  '-vf', 'scale=1280:-2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-pix_fmt', 'yuv420p', '-r', '25', '-movflags', '+faststart', out]);

// v4.4.7: 만든 파일만 지운다(DEMO_GUIDE.md · .pdf 같은 손으로 쓴 문서는 남김)
for (const f of ['clips', 'demo_4lang.mp4', 'demo_4lang.gif', 'DEMO_CHECK.md', '.frames']) rmSync(`${OUT}/${f}`, { recursive: true, force: true });
mkdirSync(`${OUT}/clips`, { recursive: true });
const browser = await chromium.launch({ executablePath: findChrome() });
const log: string[] = [];
const parts: string[] = [];
const clipSec: string[] = [];
let totalSec = 0;
let ok = true;
// 통합본 맨 앞 제목
dir = `${TMP}/00_intro`; mkdirSync(dir, { recursive: true }); frame = 0;
await titleCard(browser, '4개 국어 · 카드 / 현금', '한국어 · English · 日本語 · 中文 — 고른 언어 하나로 끝까지', 2600);
parts.push(dir);
for (const s of SCENARIOS) {
  const name = `0${s.n}_${s.lang}_${s.pay}`;
  dir = `${TMP}/${name}`; mkdirSync(dir, { recursive: true }); frame = 0;
  await titleCard(browser, s.title, s.sub, 1800);
  ok = (await run(browser, s, log)) && ok;
  parts.push(dir);
  console.log(`✔ ${name}: 화면 ${frame}장`);
}
await browser.close();

try {
  for (const d of parts.slice(1)) encode(d, `${OUT}/clips/${d.split('/').pop()}.mp4`);
  // 통합본: 모든 프레임을 한 폴더 순서로 다시 이어 붙인다
  const all = `${TMP}/all`; mkdirSync(all, { recursive: true }); let k = 0;
  for (const d of parts) {
    for (let i = 0; existsSync(`${d}/${String(i).padStart(5, '0')}.png`); i++) {
      execFileSync('cp', [`${d}/${String(i).padStart(5, '0')}.png`, `${all}/${String(k++).padStart(5, '0')}.png`]);
    }
  }
  encode(all, `${OUT}/demo_4lang.mp4`);
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${all}/%05d.png`,
    '-vf', 'fps=3,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', `${OUT}/demo_4lang.gif`]);
  const total = k / FPS;
  console.log(`✔ docs/demo/demo_4lang.mp4 (${total.toFixed(1)}초) · demo_4lang.gif · clips/ 4개`);
  for (const d of parts.slice(1)) { let n = 0; while (existsSync(`${d}/${String(n).padStart(5, '0')}.png`)) n++; clipSec.push(`${d.split('/').pop()} ${(n / FPS).toFixed(1)}초`); }
  totalSec = total;
  if (total > MAX_TOTAL_SEC) { console.log(`✖ 통합본이 ${MAX_TOTAL_SEC}초를 넘음`); ok = false; }
  rmSync(TMP, { recursive: true, force: true });
} catch (e) {
  console.log(`… ffmpeg로 잇지 못했습니다(${String(e).split('\n')[0]}). 찍은 화면은 docs/demo/.frames/에 남겼습니다.`);
  ok = false;
}

writeFileSync(`${OUT}/DEMO_CHECK.md`, `# 데모 영상 녹화 확인값

\`npm run demo:video\`가 녹화하면서 실제 화면에서 읽은 값이다(직접 보지 않고 쓴 칸 없음). 다시 녹화하면 이 파일도 다시 만들어진다.

| 시나리오 | 녹화 중 화면 언어(\`<html lang>\`) | 결과 | 고른 언어가 아닌 글자 | 마지막 화면 |
|---|---|---|---|---|
${log.join('\n')}

출발역(설치역): **잠실**(2호선 216 · 8호선 814) · 속도 배수 SLOW = ${SLOW} · 통합본 \`demo_4lang.mp4\` **${totalSec.toFixed(1)}초** (상한 ${MAX_TOTAL_SEC}초) · 클립: ${clipSec.join(' · ')}

- "고른 언어가 아닌 글자"는 키오스크 화면 안에서 그 언어 화면에 없어야 할 문자(한국어 화면의 영어 단어, 영어 화면의 한글 · 가나 · 한자, 일 · 중 화면의 한글)를 센 것이다. 언어 칩 · 자판 탭 · 보조 역명(역명 아래, \`lang\`이 다름)은 일부러 남긴 것이라 세지 않는다. 일 · 중 화면의 로마자 역명은 데이터 한계(일 · 중 역명 없음)라 세지 않는다.
- 아래쪽 실물 패널(교통카드 리더 Card reader 등)은 기계에 인쇄된 표기 재현이라 화면 글자로 세지 않는다.
`);
console.log(ok ? '✔ 4개 시나리오 모두 완료 · 언어 하나 · 섞인 글자 0' : '✖ 확인 실패 — docs/demo/DEMO_CHECK.md');
process.exit(ok ? 0 : 1);
