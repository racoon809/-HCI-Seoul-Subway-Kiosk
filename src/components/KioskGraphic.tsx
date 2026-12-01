import { useKiosk } from '../store';
import * as I from './icons';
import type { DeviceId } from '../types';

export interface DeviceSpec {
  id: DeviceId;
  icon: I.Icon;
  /** 실물 스티커 문구(국문·영문 병기) */
  ko: string;
  en: string;
}

/**
 * 물리 장치 정의 — v4.1 신형 키오스크(2026) 기준.
 * 'card'는 카드 단말기(꽂기 · 대기 · 휴대폰 간편결제), 'coin'은 동전 투입구(현장 확인 속성 coin으로 켜고 끔).
 * 화면에 그리는 순서는 여기 순서가 아니라 현장 확인 속성 hwOrder(lib/hw.ts deviceOrder)를 따른다.
 */
export const DEVICES: Readonly<Record<DeviceId, DeviceSpec>> = {
  reader: { id: 'reader', icon: I.Wave, ko: '교통카드 리더', en: 'Card reader' },
  card: { id: 'card', icon: I.Card, ko: '카드 단말기', en: 'Card terminal' },
  bill: { id: 'bill', icon: I.Cash, ko: '지폐 투입구', en: 'Bill slot' },
  coin: { id: 'coin', icon: I.Coin, ko: '동전 투입구', en: 'Coin slot' },
  outlet: { id: 'outlet', icon: I.Ticket, ko: '승차권·거스름돈 배출구', en: 'Ticket & Change outlet' },
};

/* 장치 칸 안의 단순한 그림 — 실물의 모양(투입구 길이·단말기·동전 구멍)만 남긴 평면 기호 */
function SlotArt({ id, color }: { id: DeviceId; color: string }) {
  switch (id) {
    case 'card':
      return (
        <svg width="64" height="44" viewBox="0 0 64 44" aria-hidden>
          <rect x="3" y="3" width="58" height="38" rx="8" fill="none" stroke={color} strokeWidth="3.5" />
          <rect x="15" y="11" width="34" height="5" rx="2.5" fill={color} />
          <path d="M28 25a7 7 0 0 1 0 9M34 22a12 12 0 0 1 0 15" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'bill':
      return <svg width="80" height="16" viewBox="0 0 80 16" aria-hidden><rect x="2" y="3" width="76" height="10" rx="5" fill={color} /></svg>;
    case 'coin':
      return <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden><rect x="14" y="3" width="12" height="34" rx="6" fill={color} /></svg>;
    case 'reader':
      return (
        <svg width="56" height="44" viewBox="0 0 56 44" aria-hidden>
          <rect x="3" y="3" width="50" height="38" rx="8" fill="none" stroke={color} strokeWidth="3.5" />
          <path d="M22 16a9 9 0 0 1 0 12M30 12a15 15 0 0 1 0 20" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    default:
      return <svg width="72" height="40" viewBox="0 0 72 40" aria-hidden><rect x="3" y="3" width="66" height="34" rx="8" fill="#0F141E" stroke={color} strokeWidth="3.5" /></svg>;
  }
}

/**
 * v4.1 HW map — "기계 앞면" 그림. 지금 써야 하는 장치 칸만 초록 불빛(#34D399, v4.4 — v4.1~v4.3은 노랑 #FFC400)으로 켜고 번호를 붙인다.
 * 불빛 규칙(v4.4 초록): 초록 불빛은 기계의 투입구를 가리킬 때만 쓴다 — 화면 그림 · 화면 아래 띠 · 실제 장치 불빛이 같은 색으로 이어진다.
 * 기계 몸체는 실물처럼 테마와 무관한 어두운 색. 칸 순서 = 현장 확인 속성 hwOrder.
 * Figma: w560 · r24 · #1B2230 · pad 20/24 · 칸 gap 12 · r14 · 켜짐 #0F2E27 + 테두리 2 #34D399 + 은은한 glow(v4.4) · 꺼짐 opacity .6
 */
export function HwMap({ lit, nums = {}, width = 560, compact = false }: { lit: readonly DeviceId[]; nums?: Partial<Record<DeviceId, number>>; width?: number; compact?: boolean }) {
  const { t, order } = useKiosk();
  return (
    <div className={`hw-map flex shrink-0 select-none flex-col rounded-[24px] bg-[#1B2230] ${compact ? 'gap-2 px-3 py-3' : 'flex-1 gap-3 px-6 py-5'}`} style={{ width }} aria-hidden>
      {!compact && <span className="text-[18px] font-extrabold text-white">{t.machineFront}</span>}
      <div className="flex h-14 shrink-0 items-center justify-center rounded-xl border-2 border-[#4A5A78] bg-[#2E3A52] text-[16px] font-extrabold text-[#C9D2E0]">
        {t.thisScreen}
      </div>
      <div className={`flex min-h-0 flex-1 pt-3 ${compact ? 'gap-1.5' : 'gap-3'}`}>
        {order.map((id) => {
          const on = lit.includes(id);
          const n = nums[id];
          const color = on ? '#34D399' : '#5E6A80';
          return (
            <div key={id} data-hw-slot={id} data-lit={on}
              className={`relative flex min-w-0 flex-1 flex-col items-center justify-center rounded-[14px] px-1 ${compact ? 'min-h-[96px] gap-1.5' : 'min-h-[132px] gap-2.5'} ${on ? 'bg-[#0F2E27] shadow-[0_0_0_2px_#34D399,0_0_22px_rgba(52,211,153,.35)]' : 'bg-[#232B3A] ring-1 ring-[#3A465C]'}`}>
              {n != null && (
                <span className="absolute -left-2 -top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#34D399] text-[15px] font-black text-[#0E1726] ring-2 ring-[#1B2230]">{n}</span>
              )}
              {on ? <span className="animate-nudge-down text-[#34D399] motion-reduce:animate-none"><I.ArrowDown size={compact ? 22 : 30} stroke={3} /></span> : <span className={compact ? 'h-[22px]' : 'h-[30px]'} />}
              <span className={`flex max-w-full justify-center overflow-hidden ${compact ? 'scale-75' : ''}`}><SlotArt id={id} color={color} /></span>
              <span className={`max-w-full break-words text-center leading-tight ${compact ? 'text-[13px]' : 'text-[16px]'} ${on ? 'font-black text-[#A7F3D0]' : 'font-bold text-[#AEB8C8]'}`}>{t.devShort[id]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** 완료 화면 등 — 장치 하나만 켜는 간단한 사용 */
export default function KioskGraphic({ highlight, width = 330 }: { highlight: DeviceId | null; width?: number }) {
  return <HwMap lit={highlight ? [highlight] : []} width={width} compact />;
}
