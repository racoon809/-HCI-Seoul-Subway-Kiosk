/**
 * v4.1 하드웨어 배치 — 현장 사진으로 바꿀 값(hwOrder · coin · bandDir)을 한 곳에서 해석한다.
 * 화면 안내(HwMap) · 실제 패널(Hardware) · 안내 줄 번호 · 배출구 위치 문구가 모두 이 결과 하나를 쓴다.
 */
import type { DeviceId, FieldConfig } from '../types';

export const DEFAULT_HW_ORDER = 'reader,card,bill,coin,out';
const TOKEN: Readonly<Record<string, DeviceId>> = { reader: 'reader', card: 'card', bill: 'bill', coin: 'coin', out: 'outlet', outlet: 'outlet' };
const ALL: readonly DeviceId[] = ['reader', 'card', 'bill', 'coin', 'outlet'];

/** "bill,coin,card,out" → 장치 순서. 모르는 낱말·중복은 버리고, 빠진 장치는 기본 순서로 뒤에 붙인다. coin이 꺼져 있으면 동전 칸을 뺀다 */
export function deviceOrder(cfg: Pick<FieldConfig, 'hwOrder' | 'coin'>): DeviceId[] {
  const out: DeviceId[] = [];
  for (const raw of String(cfg.hwOrder ?? '').split(',')) {
    const id = TOKEN[raw.trim().toLowerCase()];
    if (id && !out.includes(id)) out.push(id);
  }
  for (const id of ALL) if (!out.includes(id)) out.push(id);
  return cfg.coin ? out : out.filter((d) => d !== 'coin');
}

/** 현금 결제 때 불이 켜지는 투입구 */
export const cashDevices = (cfg: Pick<FieldConfig, 'coin'>): DeviceId[] => (cfg.coin ? ['bill', 'coin'] : ['bill']);

/** 안내 줄 번호 = 기계 그림의 칸 번호 — 불 켜진 장치부터 1, 2, …, 이어서 배출구 */
export function slotNumbers(lit: readonly DeviceId[], withOutlet: boolean): Partial<Record<DeviceId, number>> {
  const nums: Partial<Record<DeviceId, number>> = {};
  let n = 1;
  for (const d of lit) if (nums[d] == null) nums[d] = n++;
  if (withOutlet && nums.outlet == null) nums.outlet = n;
  return nums;
}

/** 배출구가 장치 줄에서 어디에 있는가 — 'right'(맨 오른쪽) · 'left'(맨 왼쪽) · 그 밖에는 왼쪽에서 몇 번째 */
export function outletPlace(order: readonly DeviceId[]): { kind: 'right' | 'left' | 'nth'; n: number } {
  const i = order.indexOf('outlet');
  if (i === order.length - 1) return { kind: 'right', n: i + 1 };
  if (i === 0) return { kind: 'left', n: 1 };
  return { kind: 'nth', n: i + 1 };
}

const FOREIGN = ['unknown', 'ok', 'fail'] as const;
const BAND = ['down', 'right', 'left'] as const;

/** 주소창 쿼리로 속성을 정한다 (발표·스크린샷용): ?flow=A|B|C&coin=0&order=bill,coin,card,out&band=right&foreign=fail */
export function configFromQuery(search: string, base: FieldConfig): FieldConfig {
  const q = new URLSearchParams(search);
  const cfg = { ...base };
  const flow = q.get('flow');
  if (flow === 'A' || flow === 'B' || flow === 'C') cfg.homeFlow = flow;
  const coin = q.get('coin');
  if (coin === '0' || coin === 'off' || coin === 'false') cfg.coin = false;
  if (coin === '1' || coin === 'on' || coin === 'true') cfg.coin = true;
  const order = q.get('order');
  if (order) cfg.hwOrder = order;
  const band = q.get('band');
  if (band && (BAND as readonly string[]).includes(band)) cfg.bandDir = band as FieldConfig['bandDir'];
  const fc = q.get('foreign');
  if (fc && (FOREIGN as readonly string[]).includes(fc)) cfg.foreignCard = fc as FieldConfig['foreignCard'];
  return cfg;
}
