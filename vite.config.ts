import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * 빌드 모드
 *   npm run build         → dist/index.html + dist/assets/*   (웹 서버·Vercel·Netlify·GitHub Pages용, 더블클릭도 가능)
 *   npm run build:single  → dist-single/index.html            (JS·CSS 전부 인라인된 단일 파일)
 *                           + 프로젝트 루트에 kiosk-standalone.html 복사 (더블클릭 실행용)
 *
 * 왜 이 설정이 필요한가?
 *   Vite 기본 빌드는 <script type="module" crossorigin src="./assets/…js"> 와
 *   <link rel="stylesheet" crossorigin href="./assets/…css"> 를 만든다.
 *   file:// 로 열면 출처(origin)가 'null' 이 되어, 모듈 스크립트와 crossorigin 리소스는
 *   CORS 검사에서 차단된다 → 빈 화면.
 *   아래 fileProtocolCompat 플러그인은 외부 번들을 일반(classic) 스크립트로 바꿔 이 차단을 피한다.
 */
function fileProtocolCompat({ single = false }: { single?: boolean } = {}): Plugin {
  return {
    name: 'file-protocol-compat',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html: string) {
        // 단일 파일 모드: 스크립트가 인라인되므로 type="module"(= 자동 지연 실행)을 그대로 둔다.
        //   인라인 모듈은 file:// 에서도 CORS 검사 대상이 아니며, #root 가 만들어진 뒤 실행된다.
        if (single) return html.replace(/\s+crossorigin(?=[\s>])/g, '');
        return html
          // 외부 JS: 모듈 → 일반 스크립트(defer). 번들은 IIFE 형식이라 import/export 가 없다.
          .replace(/<script type="module" crossorigin src=/g, '<script defer src=')
          // CSS·기타: crossorigin 속성 제거(file:// 에서 CORS 모드 요청이 되지 않도록)
          .replace(/\s+crossorigin(?=[\s>])/g, '');
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    base: './', // 상대 경로: 하위 경로(GitHub Pages /<repo>/)·더블클릭 모두 동작
    plugins: single
      ? [react(), viteSingleFile(), fileProtocolCompat({ single: true })]
      : [react(), fileProtocolCompat()],
    build: {
      outDir: single ? 'dist-single' : 'dist',
      emptyOutDir: true,
      // 일반 빌드는 단일 IIFE 번들로 출력 → <script defer> 로 file:// 에서도 실행 가능
      rollupOptions: single ? undefined : { output: { format: 'iife', inlineDynamicImports: true } },
    },
  };
});
