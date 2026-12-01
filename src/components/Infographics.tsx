import { useKiosk } from '../store';
import { LINES, STATION_BY_ID } from '../data/stations';
import { LineDot } from './Line';
import { Clock } from './icons';
import type { Mode, Route } from '../types';

/**
 * v2.7 유니버설 인포그래픽 — "글자를 읽지 않아도 행동이 보이게"
 * 원칙
 *  - 그림은 모두 장식(aria-hidden). 의미는 옆의 글자(i18n 사전)가 전달하고, 그림은 그 글자를 '보강'한다(WCAG 1.1.1).
 *  - SVG 안에 한글·영문 문장을 넣지 않는다(4개 언어 전환과 화면 낭독기 언어 표시 3.1.2를 깨지 않게). 숫자·기호만 쓴다.
 *  - 색에만 의존하지 않는다 — 노선은 색 + 번호(LineDot), 상태는 색 + 모양(핀·링·체크)으로 이중 부호화(1.4.1).
 *  - 고대비 테마에서는 서비스 카드가 검정이 되므로, 일러스트는 흰색 선·면 위주로 그려 어느 배경에서도 보이게 한다.
 */

/* ───────────── 1. 서비스 일러스트 (첫 화면 카드) ───────────── */
const W = '#FFFFFF';
const GOLD = '#FFC72C';

/** 서비스별 일러스트 — accent는 카드 배경색(흰 면 위의 디테일 색) */
export function ServiceArt({ mode, accent, size = 150 }: { mode: Mode; accent: string; size?: number }) {
  const common = { width: size, height: (size * 120) / 180, viewBox: '0 0 180 120', 'aria-hidden': true, className: 'shrink-0 drop-shadow-[0_6px_10px_rgba(0,0,0,.25)]' } as const;
  switch (mode) {
    case 'ticket': // 1회용 카드 → 개찰구
      return (
        <svg {...common}>
          <g transform="rotate(-8 60 64)">
            <rect x="14" y="30" width="92" height="62" rx="11" fill={W} />
            <rect x="14" y="44" width="92" height="9" fill={accent} opacity=".22" />
            <circle cx="38" cy="73" r="12" fill={accent} />
            <path d="M35 68l4-3v15" stroke={W} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="78" y="64" width="17" height="13" rx="3" fill={GOLD} />
          </g>
          <path d="M114 62h24" stroke={W} strokeWidth="6" strokeLinecap="round" />
          <path d="M131 52l10 10-10 10" stroke={W} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="148" y="30" width="10" height="70" rx="4" fill={W} />
          <rect x="166" y="30" width="10" height="70" rx="4" fill={W} opacity=".75" />
          <path d="M158 56h8" stroke={GOLD} strokeWidth="5" strokeLinecap="round" />
          <path d="M140 104h40" stroke={W} strokeWidth="4" strokeLinecap="round" opacity=".6" />
        </svg>
      );
    case 'charge': // 교통카드 + 충전 게이지 + 번개
      return (
        <svg {...common}>
          <rect x="12" y="22" width="104" height="70" rx="12" fill={W} />
          <rect x="12" y="38" width="104" height="9" fill={accent} opacity=".22" />
          <path d="M30 62a10 10 0 0 1 0 14M38 56a18 18 0 0 1 0 26" stroke={accent} strokeWidth="4" fill="none" strokeLinecap="round" />
          <rect x="84" y="62" width="20" height="15" rx="3" fill={GOLD} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={128 + i * 12} y={86 - i * 14} width="9" height={14 + i * 14} rx="3" fill={W} opacity={0.55 + i * 0.15} />
          ))}
          <path d="M150 6l-16 26h12l-6 20 18-28h-12z" fill={GOLD} stroke={accent} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'senior': // 지팡이 든 어르신 + 우대(하트) 카드
      return (
        <svg {...common}>
          <circle cx="50" cy="22" r="11" fill={W} />
          <path d="M50 36c-9 0-14 7-14 16v22h8v34h12V74h8V52c0-9-5-16-14-16z" fill={W} />
          <path d="M70 58l10 4v46" stroke={W} strokeWidth="5" fill="none" strokeLinecap="round" />
          <rect x="96" y="38" width="74" height="52" rx="10" fill={W} />
          <path d="M133 78c-11-8-17-13-17-20a8 8 0 0 1 17-3 8 8 0 0 1 17 3c0 7-6 12-17 20z" fill={accent} />
        </svg>
      );
    case 'buycard': // 새 카드 패키지 + 반짝임
      return (
        <svg {...common}>
          <path d="M26 46l54-22 54 22v52l-54 18-54-18z" fill={W} opacity=".9" />
          <path d="M26 46l54 20 54-20M80 66v50" stroke={accent} strokeWidth="3" fill="none" opacity=".45" />
          <g transform="rotate(-10 92 34)">
            <rect x="58" y="8" width="70" height="46" rx="8" fill={W} stroke={accent} strokeWidth="3" />
            <rect x="58" y="19" width="70" height="7" fill={accent} opacity=".3" />
            <rect x="108" y="34" width="13" height="10" rx="2" fill={GOLD} />
          </g>
          <path d="M156 18v18M147 27h18M150 70v12M144 76h12" stroke={W} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'refund': // 승차권 → 순환 화살표 → 500 동전
      return (
        <svg {...common}>
          <rect x="10" y="36" width="58" height="40" rx="8" fill={W} />
          <rect x="10" y="46" width="58" height="7" fill={accent} opacity=".25" />
          <path d="M80 40a30 30 0 0 1 46 6" stroke={W} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M120 34l7 13-14 1" fill={W} />
          <path d="M126 86a30 30 0 0 1-46-6" stroke={W} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".7" />
          <circle cx="146" cy="70" r="26" fill={GOLD} stroke={W} strokeWidth="4" />
          <text x="146" y="78" textAnchor="middle" fontSize="21" fontWeight="900" fill="#3A2A00" fontFamily="system-ui, sans-serif">500</text>
        </svg>
      );
    default:
      return null;
  }
}

/* ───────────── 2. 노선도 타임라인 (출발 핀 ━ 노선 색 구간 ━ 환승 링 ━ 도착 핀) ───────────── */
export function RouteTimeline({ route, viaId }: { route: Route; viaId?: string | null }) {
  const { name } = useKiosk();
  const nm = (id: string) => { const st = STATION_BY_ID[id]; return st ? name(st) : id; };
  const legs = route.legs;
  const first = legs[0];
  const last = legs[legs.length - 1];
  if (!first || !last) return null;
  return (
    <div className="flex w-full items-start" aria-hidden>
      <Node kind="start" color={LINES[first.line].color} label={nm(first.from)} />
      {legs.map((leg, i) => (
        <div key={i} className="contents">
          <div className="flex min-w-[52px] flex-1 flex-col items-center gap-1 pt-[9px]">
            <div className="h-[10px] w-full rounded-full" style={{ background: LINES[leg.line].color }} />
            {/* 구간 소요 시간: 시계 기호 + 숫자(언어와 무관 — 'approx. 23 min'처럼 길어져 역 이름과 겹치지 않게) */}
            <span className="flex items-center gap-1 whitespace-nowrap text-k-sub-sm font-bold text-muted">
              <LineDot line={leg.line} size={22} />
              <Clock size={16} />
              <span className="tabular-nums">{Math.round(leg.min)}′</span>
            </span>
          </div>
          {i < legs.length - 1 && (
            <Node kind="transfer" color={LINES[leg.line].color} next={LINES[legs[i + 1]!.line].color} label={nm(leg.to)} hot={leg.to === viaId} />
          )}
        </div>
      ))}
      <Node kind="end" color={LINES[last.line].color} label={nm(last.to)} />
    </div>
  );
}

function Node({ kind, color, next, label, hot = false }: { kind: 'start' | 'transfer' | 'end'; color: string; next?: string; label: string; hot?: boolean }) {
  return (
    <div className="flex w-[84px] shrink-0 flex-col items-center gap-1 text-center">
      {kind === 'start' && (
        <svg width="26" height="26" viewBox="0 0 28 28"><circle cx="14" cy="14" r="11" fill="rgb(var(--c-surface))" stroke={color} strokeWidth="6" /></svg>
      )}
      {kind === 'transfer' && (
        <svg width="26" height="26" viewBox="0 0 28 28">
          <circle cx="14" cy="14" r="12" fill="rgb(var(--c-surface))" stroke={hot ? 'rgb(var(--c-cta))' : 'rgb(var(--c-ink))'} strokeWidth="3.5" />
          <path d="M8 14a6 6 0 0 1 6-6" stroke={color} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M20 14a6 6 0 0 1-6 6" stroke={next} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </svg>
      )}
      {kind === 'end' && (
        <svg width="24" height="30" viewBox="0 0 28 34"><path d="M14 33s11-12 11-20a11 11 0 0 0-22 0c0 8 11 20 11 20z" fill={color} /><circle cx="14" cy="13" r="4.5" fill="#FFFFFF" /></svg>
      )}
      <span className={`line-clamp-2 break-keep text-k-sub-sm leading-tight ${kind === 'transfer' ? 'font-bold text-muted' : 'font-extrabold text-ink'}`}>{label}</span>
    </div>
  );
}

/* ───────────── 3. 보증금 환급 흐름 ───────────── */
/** 보증금 환급 흐름: 승차권 → 환급기 → 500원 (하차 후) — 문장(depositNote)과 함께 쓴다 */
export function DepositFlow() {
  return (
    <svg width="132" height="34" viewBox="0 0 132 34" aria-hidden className="shrink-0">
      <rect x="2" y="8" width="30" height="20" rx="4" fill="rgb(var(--c-surface))" stroke="rgb(var(--c-ok))" strokeWidth="2.5" />
      <path d="M2 14h30" stroke="rgb(var(--c-ok))" strokeWidth="2" opacity=".5" />
      <path d="M38 18h14m-5-5 5 5-5 5" stroke="rgb(var(--c-ok))" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="58" y="3" width="26" height="30" rx="5" fill="rgb(var(--c-ok))" />
      <rect x="63" y="9" width="16" height="3" rx="1.5" fill="rgb(var(--c-ok-ink))" />
      <path d="M90 18h14m-5-5 5 5-5 5" stroke="rgb(var(--c-ok))" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="119" cy="18" r="11" fill={GOLD} stroke="rgb(var(--c-ok))" strokeWidth="2.5" />
      <path d="M114 18.5l3.5 3.5 6-7" stroke="#3A2A00" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ───────────── 4. 결제 수단 그림 — 실제 투입 방향(IC칩 위 · 지폐 앞면 위)을 그대로 그림 ───────────── */
export function PayArt({ method, size = 64 }: { method: 'card' | 'cash'; size?: number }) {
  if (method === 'card') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
        <path d="M10 6h44" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <rect x="16" y="14" width="32" height="44" rx="5" fill="rgb(var(--c-surface))" stroke="currentColor" strokeWidth="3.5" />
        <rect x="23" y="20" width="12" height="9" rx="2" fill={GOLD} stroke="currentColor" strokeWidth="2" />
        <path d="M32 50V36m-6 6 6-6 6 6" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0">
      <path d="M6 10h52" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <rect x="10" y="18" width="44" height="26" rx="4" fill="#CDEFD9" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="32" cy="31" r="6" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M32 60V48m-6 6 6-6 6 6" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ───────────── 5. 출발·도착 기호 (Trip Builder 칸 · 타임라인과 같은 모양) ───────────── */
export function OriginMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden className="shrink-0">
      <circle cx="11" cy="11" r="8" fill="rgb(var(--c-surface))" stroke="rgb(var(--c-brand))" strokeWidth="5" />
    </svg>
  );
}
export function DestMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 22 26" aria-hidden className="shrink-0">
      <path d="M11 25s9-9.5 9-16a9 9 0 0 0-18 0c0 6.5 9 16 9 16z" fill="rgb(var(--c-warn))" />
      <circle cx="11" cy="9" r="3.6" fill="#FFFFFF" />
    </svg>
  );
}

/* ───────────── 6. 요금 히어로 — [최종 금액] + [운임 | 보증금] 비례 막대 (v2.7.1) ─────────────
 * 고령층: 가장 큰 숫자 하나(결제할 금액)만 보면 된다.
 * 외국인: 화폐 단위를 ₩ + KRW(국제 통화 코드)로 이중 표기하고, 보증금은 '돌아오는 돈'임을 순환 화살표·초록색·환급 흐름 그림으로 구분한다.
 * 막대는 실제 금액 비율로 그려 "대부분이 운임이고 일부는 돌려받는다"가 숫자를 읽기 전에 보인다. */
export function FareHero({ fare, deposit, count, total }: { fare: number; deposit: number; count: number; total: number }) {
  const { state, t } = useKiosk();
  const f = fare * count;
  const d = deposit * count;
  const pct = f + d > 0 ? Math.round((f / (f + d)) * 100) : 100;
  return (
    <div className="flex items-center gap-5">
      {/* 최종 금액 — 화면에서 가장 큰 숫자 */}
      <div className="flex shrink-0 flex-col">
        <span className="whitespace-nowrap text-k-sub font-extrabold text-ink">{t.total}</span>
        <span className="flex items-baseline gap-2 whitespace-nowrap">
          <span className="text-[46px] font-black leading-none tracking-tight tabular-nums text-ink">{t.won(total)}</span>
          {state.lang !== 'ko' && <span lang="en" className="k-soft rounded-md px-1.5 text-k-sub-sm font-black text-ink">KRW</span>}
        </span>
      </div>
      {/* 구성 막대 + 범례 (그림) — 같은 내용을 화면 낭독기용 문장으로도 둔다 */}
      <span className="sr-only">{t.fare} {t.won(f)} + {t.deposit} {t.won(d)}</span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5" aria-hidden>
        <div className="flex h-[18px] w-full overflow-hidden rounded-full hc-edge">
          <span className="fare-seg h-full bg-brand" style={{ width: `${pct}%` }} />
          <span className="h-full flex-1 bg-ok" style={{ backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 6px, rgba(255,255,255,.35) 6px 10px)' }} />
        </div>
        <div className="flex items-start justify-between gap-2 text-k-sub-sm font-bold tabular-nums">
          <span className="flex items-center gap-1.5 text-ink">
            <span className="fare-seg h-3.5 w-3.5 shrink-0 rounded-sm bg-brand" />{t.fare} {t.won(f)}
          </span>
          <span className="flex items-center gap-1.5 text-ok">
            <RefundArrow />{t.deposit} {t.won(d)}
          </span>
        </div>
      </div>
    </div>
  );
}

function RefundArrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden className="shrink-0">
      <path d="M14.5 9A5.5 5.5 0 1 1 9 3.5h3" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M11 1l3 2.5L11 6" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ───────────── 7. 장치 지도 — 화면 아래 4개 장치 중 '여기에 넣으세요' 위치 (결제 수단 카드 안) ─────────────
 * 실제 패널(Hardware.tsx)과 같은 순서·비율. 고른 장치만 초록 불빛(v4.4)으로 채우고 아래에 ▼ 표시. */
export function SlotMap({ target, size = 84 }: { target: 'reader' | 'card' | 'bill' | 'outlet'; size?: number }) {
  const order = ['reader', 'card', 'bill', 'outlet'] as const;
  const ratio = [1, 1.1, 1.3, 1.4];
  const sum = ratio.reduce((a, b) => a + b, 0);
  let x = 4;
  return (
    <svg width={size} height={size * 0.62} viewBox="0 0 100 62" aria-hidden className="shrink-0">
      <rect x="1" y="1" width="98" height="40" rx="8" fill="#2D3748" />
      {order.map((id, i) => {
        const w = ((92 - 3 * 3) * (ratio[i] ?? 1)) / sum;
        const el = (
          <rect key={id} x={x} y="8" width={w} height="26" rx="4"
            fill={id === target ? '#34D399' : '#4A5568'} stroke={id === target ? '#FFFFFF' : 'none'} strokeWidth="2" />
        );
        if (id === target) {
          const cx = x + w / 2;
          x += w + 3;
          return [el, <path key="arrow" d={`M${cx - 7} 46l7 10 7-10z`} fill="currentColor" />];
        }
        x += w + 3;
        return el;
      })}
    </svg>
  );
}
