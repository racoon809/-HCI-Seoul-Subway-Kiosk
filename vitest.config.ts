import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

/**
 * 테스트 설정 (v2.3 · v2.4 TypeScript)
 * - 기본 환경은 node(순수 함수 테스트), 화면 통합 테스트는 파일 첫 줄의 `// @vitest-environment jsdom`으로 jsdom을 쓴다.
 * - npm run coverage → src/ 전체 커버리지(v8). 빌드 산출물·진입점은 제외.
 */
export default defineConfig({
  plugins: [react()],
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // 진입점과 타입 전용 파일(런타임 코드 없음)은 제외
      exclude: ['src/main.tsx', 'src/types.ts', 'src/vite-env.d.ts'],
      reporter: ['text-summary', 'text'],
    },
  },
});
