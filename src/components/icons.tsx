import type { ComponentType, SVGProps } from 'react';

/* 단순한 선형 아이콘 세트 (외부 의존성 없음) */
export interface IconProps {
  size?: number;
  stroke?: number;
}
/** 아이콘 컴포넌트 타입 — 서비스 메뉴·테마 버튼·장치 목록처럼 아이콘을 데이터로 들고 다닐 때 쓴다 */
export type Icon = ComponentType<IconProps>;

const base = (size: number, stroke = 2.4): SVGProps<SVGSVGElement> => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: stroke, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
});

export const Search: Icon = ({ size = 28 }) => (<svg {...base(size)}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>);
export const Globe: Icon = ({ size = 24 }) => (<svg {...base(size, 2)}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></svg>);
export const Check: Icon = ({ size = 28, stroke = 3 }) => (<svg {...base(size, stroke)}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
export const Pencil: Icon = ({ size = 22 }) => (<svg {...base(size, 2.2)}><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="m13.5 6.5 4 4" /></svg>);
export const Home: Icon = ({ size = 24 }) => (<svg {...base(size, 2.2)}><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></svg>);
export const Help: Icon = ({ size = 24 }) => (<svg {...base(size, 2.2)}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6V14" /><path d="M12 17.5h.01" /></svg>);
export const Contrast: Icon = ({ size = 24 }) => (<svg {...base(size, 2.2)}><circle cx="12" cy="12" r="9" /><path d="M12 3v18" fill="currentColor" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" /></svg>);
export const Sun: Icon = ({ size = 24 }) => (<svg {...base(size, 2.2)}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
export const Moon: Icon = ({ size = 24 }) => (<svg {...base(size, 2.2)}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>);
export const Back: Icon = ({ size = 24 }) => (<svg {...base(size, 2.4)}><path d="M15 5 8 12l7 7" /></svg>);
export const ArrowDown: Icon = ({ size = 40, stroke = 3 }) => (<svg {...base(size, stroke)}><path d="M12 4v15" /><path d="m5 12 7 7 7-7" /></svg>);
export const ArrowRight: Icon = ({ size = 24 }) => (<svg {...base(size, 2.4)}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>);
export const Card: Icon = ({ size = 32 }) => (<svg {...base(size, 2)}><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="M2.5 9.5h19M6 15h4" /></svg>);
export const Cash: Icon = ({ size = 32 }) => (<svg {...base(size, 2)}><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v5M18 9.5v5" /></svg>);
export const Ticket: Icon = ({ size = 32 }) => (<svg {...base(size, 2)}><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z" /><path d="M14 6v12" strokeDasharray="2 2.4" /></svg>);
export const Topup: Icon = ({ size = 32 }) => (<svg {...base(size, 2)}><rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="M12 9v6M9 12h6" /></svg>);
export const Gate: Icon = ({ size = 28 }) => (<svg {...base(size, 2)}><path d="M4 20V8M10 20V8M14 20V8M20 20V8" /><path d="M4 12h6M14 12h6" /><path d="M3 5h18" /></svg>);
export const Train: Icon = ({ size = 28 }) => (<svg {...base(size, 2)}><rect x="5" y="3" width="14" height="14" rx="3" /><path d="M5 11h14" /><path d="m8 21 2-4M16 21l-2-4" /><path d="M9 14h.01M15 14h.01" /></svg>);
export const Refund: Icon = ({ size = 28 }) => (<svg {...base(size, 2)}><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4h4" /><path d="M12 8v8M10 10h3a1.5 1.5 0 0 1 0 3h-2a1.5 1.5 0 0 0 0 3h3" /></svg>);
export const Wave: Icon = ({ size = 28 }) => (<svg {...base(size, 2.2)}><path d="M8 8a6 6 0 0 1 0 8M12 5a10 10 0 0 1 0 14M4 11a2 2 0 0 1 0 2" /></svg>);
export const Wheelchair: Icon = ({ size = 24 }) => (<svg {...base(size, 2.1)}><circle cx="11" cy="4" r="1.6" /><path d="M11 7v6h5l2 5" /><path d="M8 10.5A5.5 5.5 0 1 0 15 17" /></svg>);
export const Close: Icon = ({ size = 24 }) => (<svg {...base(size, 2.6)}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const Backspace: Icon = ({ size = 28 }) => (<svg {...base(size, 2.2)}><path d="M21 6H9l-6 6 6 6h12z" /><path d="m12 9 6 6M18 9l-6 6" /></svg>);
export const Star: Icon = ({ size = 22 }) => (<svg {...base(size, 2)}><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" /></svg>);
export const Transfer: Icon = ({ size = 24 }) => (<svg {...base(size, 2.2)}><path d="M4 7h13l-3-3" /><path d="M20 17H7l3 3" /></svg>);
export const ZoomIn: Icon = ({ size = 24 }) => (<svg {...base(size, 2.2)}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4M11 8v6M8 11h6" /></svg>);
export const Volume: Icon = ({ size = 24 }) => (<svg {...base(size, 2.2)}><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" /></svg>);
export const Senior: Icon = ({ size = 32 }) => (<svg {...base(size, 2)}><circle cx="12" cy="5" r="2.2" /><path d="M9.5 21v-6l2.5-6 2.5 6v6" /><path d="M12 9l4 2v4" /><path d="M8 12l-2 1" /></svg>);
export const CardBuy: Icon = ({ size = 32 }) => (<svg {...base(size, 2)}><rect x="2.5" y="6" width="15" height="11" rx="2" /><path d="M2.5 10h15" /><circle cx="18.5" cy="17" r="3.5" /><path d="M18.5 15.3v3.4M16.8 17h3.4" /></svg>);
export const Clock: Icon = ({ size = 24 }) => (<svg {...base(size, 2.2)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);
/* v4.1 결제 수단 · 장치 */
export const Phone: Icon = ({ size = 28 }) => (<svg {...base(size, 2)}><rect x="7" y="2.5" width="10" height="19" rx="2.2" /><path d="M11 18.5h2" /></svg>);
export const Coin: Icon = ({ size = 28 }) => (<svg {...base(size, 2)}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="5.2" /></svg>);
