/**
 * v4.3 결제 진행(W4) 안내 — 화면(PhysicalGuide)과 음성(guide.ts)이 함께 쓰는 순수 함수.
 * 질문 · 방법 줄(번호 = 기계 그림의 칸 번호) · 배출구 위치 · 불빛 방향을 한 곳에서 정해,
 * coin(동전 칸)이 꺼지거나 hwOrder(칸 순서)가 바뀌어도 "보이는 말"과 "들리는 말"이 같게 한다.
 */
import type { Dict } from '../data/i18n';
import type { DeviceId, FieldConfig, Mode, PayState } from '../types';
import { cashDevices, deviceOrder, outletPlace, slotNumbers } from './hw';
import { guideKey, payErrorText } from './guide';

export interface GuideRow {
  /** 줄 종류 (React key · 테스트용) */
  id: 'tap' | 'insert' | 'bill' | 'coin' | 'outlet';
  /** 초록 번호(v4.4) = 기계 그림의 칸 번호 */
  n: number | undefined;
  text: string;
}

export interface PayGuide {
  question: string;
  rows: GuideRow[];
  /** 기계 그림에 쓸 칸 번호 */
  nums: Partial<Record<DeviceId, number>>;
  /** 초록 불이 화면의 어느 쪽에 있는가 (bandDir) */
  band: string;
  bandDir: FieldConfig['bandDir'];
  /** 배출구 위치 문구 (맨 오른쪽 · 맨 왼쪽 · 왼쪽에서 n번째) */
  outlet: string;
}

type GuideInput = { pay: PayState; config: FieldConfig; mode: Mode };

/** 배출구 위치 문구 — 칸 순서(hwOrder)에서 자동으로 정해진다 */
export function outletWhere(order: readonly DeviceId[], t: Dict): string {
  const p = outletPlace(order);
  return p.kind === 'right' ? t.whereRight : p.kind === 'left' ? t.whereLeft : t.whereNth(p.n);
}

/**
 * 칸 번호 — 불이 켜질 장치를 **기계에 놓인 순서(왼쪽 → 오른쪽)** 대로 1, 2, …, 이어서 배출구.
 * (v4.1은 켜지는 순서[지폐 → 동전]로 매겨, 동전 칸이 왼쪽에 있으면 그림과 번호가 거꾸로였다)
 */
export function payNumbers(method: PayState['method'], config: FieldConfig): Partial<Record<DeviceId, number>> {
  if (method !== 'cash') return slotNumbers(['card'], false);
  const want = cashDevices(config);
  return slotNumbers(deviceOrder(config).filter((d) => want.includes(d)), true);
}

export function payGuide({ pay, config }: GuideInput, t: Dict): PayGuide {
  const order = deviceOrder(config);
  const cash = pay.method === 'cash';
  const nums = payNumbers(pay.method, config);
  const outlet = outletWhere(order, t);
  const question = pay.phase === 'waiting'
    ? (cash ? (config.coin ? t.qCashCoin : t.qCashBill) : t.qCard)
    : pay.phase === 'returnCard' ? `${payErrorText(pay, t)} ${t.guideReturnCard}` : (t[guideKey(pay)] as string);
  let rows: GuideRow[];
  if (cash) {
    rows = [
      { id: 'bill' as const, n: nums.bill, text: t.rowBill },
      ...(config.coin ? [{ id: 'coin' as const, n: nums.coin, text: t.rowCoin }] : []),
      { id: 'outlet' as const, n: nums.outlet, text: t.rowOut(outlet) },
    ].sort((a, b) => (a.n ?? 99) - (b.n ?? 99));
  } else {
    rows = [{ id: 'tap', n: nums.card, text: t.rowTap }, { id: 'insert', n: nums.card, text: t.rowInsert }];
  }
  const band = config.bandDir === 'right' ? t.bandRight : config.bandDir === 'left' ? t.bandLeft : t.bandDown;
  return { question, rows, nums, band, bandDir: config.bandDir, outlet };
}
