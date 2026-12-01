/**
 * v4.4.4 제출 마감 — 검증 스크립트들이 함께 쓰는 Chrome 찾기(재현성).
 * 리눅스 · macOS · Windows의 기본 설치 경로와 Microsoft Edge(크로미움), Playwright가 내려받은 Chromium을 차례로 찾는다.
 * 못 찾으면 CHROME_PATH 환경 변수로 직접 지정한다.
 */
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

function playwrightChromes(): string[] {
  const roots = [process.env.PLAYWRIGHT_BROWSERS_PATH, join(homedir(), '.cache', 'ms-playwright'), join(homedir(), 'AppData', 'Local', 'ms-playwright')]
    .filter((r): r is string => !!r && existsSync(r));
  return roots.flatMap((r) => readdirSync(r).filter((d) => d.startsWith('chromium-')).flatMap((d) => [
    join(r, d, 'chrome-linux64', 'chrome'), join(r, d, 'chrome-linux', 'chrome'),
    join(r, d, 'chrome-win', 'chrome.exe'), join(r, d, 'chrome-win64', 'chrome.exe'),
    join(r, d, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
  ]));
}

export const CHROME_CANDIDATES: string[] = [
  process.env.CHROME_PATH,
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe') : undefined,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ...playwrightChromes(),
].filter((p): p is string => !!p);

/** 찾은 Chrome 경로. 없으면 안내를 출력하고 종료 코드 2 */
export function findChrome(): string {
  const found = CHROME_CANDIDATES.find((p) => existsSync(p));
  if (!found) {
    console.error('✖ Chrome(또는 Edge)을 찾지 못했습니다. 설치 경로를 CHROME_PATH 환경 변수로 지정하세요.');
    console.error('  예) Windows PowerShell:  $env:CHROME_PATH="C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"');
    console.error('      macOS · Linux:        CHROME_PATH="/경로/chrome" npm run layout:fit');
    process.exit(2);
  }
  return found;
}
