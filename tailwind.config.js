/** @type {import('tailwindcss').Config} */
export default {
  // v4.4.3: hover 모양은 마우스처럼 hover가 되는 기기에서만 — 터치 기기에서 탭한 뒤 hover 모양이 남지 않게
  future: { hoverOnlyWhenSupported: true },
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Pretendard"', '"Apple SD Gothic Neo"', '"Noto Sans KR"', '"Noto Sans CJK KR"', '"Malgun Gothic"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // 테마 토큰 (CSS 변수 → 라이트·다크·고대비 테마에서 값이 교체됨)
        bg: 'rgb(var(--c-bg) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        sunken: 'rgb(var(--c-sunken) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        brand: 'rgb(var(--c-brand) / <alpha-value>)',
        'brand-ink': 'rgb(var(--c-brand-ink) / <alpha-value>)',
        cta: 'rgb(var(--c-cta) / <alpha-value>)',
        'cta-ink': 'rgb(var(--c-cta-ink) / <alpha-value>)',
        glow: 'rgb(var(--c-glow) / <alpha-value>)',
        ok: 'rgb(var(--c-ok) / <alpha-value>)',
        'ok-ink': 'rgb(var(--c-ok-ink) / <alpha-value>)',     // bg-ok 위 글자색
        'warn-ink': 'rgb(var(--c-warn-ink) / <alpha-value>)', // bg-warn 위 글자색
        hero: 'rgb(var(--c-hero) / <alpha-value>)',
        'hero-ink': 'rgb(var(--c-hero-ink) / <alpha-value>)',
        'hero-accent': 'rgb(var(--c-hero-accent) / <alpha-value>)',
        warn: 'rgb(var(--c-warn) / <alpha-value>)',
        tint: 'rgb(var(--c-tint) / <alpha-value>)',
        'tint-ink': 'rgb(var(--c-tint-ink) / <alpha-value>)',
        // 서울 지하철 노선 공식 색상
        l1: '#0052A4', l2: '#00A84D', l3: '#EF7C1C', l4: '#00A5DE', l5: '#996CAC',
        l6: '#CD7C2F', l7: '#747F00', l8: '#E6186C', l9: '#BDB092',
      },
      fontSize: {
        // 워크북 Design System ① Typography 3단계 위계
        'k-title': ['32px', { lineHeight: '1.25', fontWeight: '800' }],
        'k-title-sm': ['28px', { lineHeight: '1.25', fontWeight: '800' }],
        'k-main': ['26px', { lineHeight: '1.3', fontWeight: '700' }],
        'k-main-sm': ['22px', { lineHeight: '1.3', fontWeight: '700' }],
        'k-sub': ['20px', { lineHeight: '1.35' }],
        'k-sub-sm': ['18px', { lineHeight: '1.35' }],
      },
      minHeight: { touch: '72px' },
      minWidth: { touch: '72px' },
      height: { touch: '72px' },
      width: { touch: '72px' },
      keyframes: {
        // Glow/Pulse: 1.6초 주기(≈0.6Hz) — WCAG 2.3.1 기준(초당 3회 이하) 충족, 완만한 밝기 변화
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgb(var(--c-glow) / 0.85), 0 0 18px 4px rgb(var(--c-glow) / 0.45)' },
          '50%': { boxShadow: '0 0 0 10px rgb(var(--c-glow) / 0), 0 0 34px 12px rgb(var(--c-glow) / 0.75)' },
        },
        nudgeDown: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(10px)' } },
        pop: { '0%': { transform: 'scale(.6)', opacity: 0 }, '70%': { transform: 'scale(1.08)', opacity: 1 }, '100%': { transform: 'scale(1)' } },
        slideOut: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(0)' } },
        fadeUp: { '0%': { transform: 'translateY(12px)', opacity: 0 }, '100%': { transform: 'translateY(0)', opacity: 1 } },
      },
      animation: {
        'pulse-glow': 'pulseGlow 1.6s ease-in-out infinite',
        'nudge-down': 'nudgeDown 1.6s ease-in-out infinite',
        pop: 'pop .5s ease-out both',
        'slide-out': 'slideOut .8s ease-out both',
        'fade-up': 'fadeUp .35s ease-out both',
      },
    },
  },
  plugins: [],
};
