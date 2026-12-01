// dist-single/index.html → 프로젝트 루트의 kiosk-standalone.html 로 복사
// (어떤 HTML을 더블클릭해야 하는지 헷갈리지 않도록 이름을 분명하게)
import { copyFileSync, existsSync, statSync } from 'node:fs';

const src = 'dist-single/index.html';
const dest = 'kiosk-standalone.html';
if (!existsSync(src)) {
  console.error(`✖ ${src} 가 없습니다. 먼저 "vite build --mode single" 이 성공해야 합니다.`);
  process.exit(1);
}
copyFileSync(src, dest);
const kb = (statSync(dest).size / 1024).toFixed(0);
console.log(`✔ ${dest} 생성 완료 (${kb} KB) — 파일을 더블클릭하면 서버 없이 실행됩니다.`);
