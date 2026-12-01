/**
 * 사전 검사·원어민 검토표 공용 데이터 (v2.4)
 * - 함수형 문구마다 견본 인자를 둔다. 타입이 `Parameters<Dict[K]>`라서, 사전에 함수형 키가 새로 생기면
 *   여기에 견본을 추가하지 않는 한 tsc가 실패한다(검사 누락 방지).
 * - 견본 숫자는 1,000 미만으로 둔다 — 천 단위 쉼표(4,700) 때문에 "인자가 문장에 들어갔는가" 검사가 흔들리지 않게.
 */
import type { Dict } from '../../src/data/i18n';

type Fn = (...args: never[]) => string;
export type FnKey = { [K in keyof Dict]: Dict[K] extends Fn ? K : never }[keyof Dict];

export const SAMPLE_ARGS: { [K in FnKey]: Parameters<Dict[K]> } = {
  resultsFor: ['Gangnam', 7],
  peopleUnit: [3],
  transferAt: ['Sadang'],
  confirmLine: ['Gangnam', 2, 470],
  doneTicket: [2],
  change: [350],
  nextBoard: ['Line 4', 'to Oido'],
  nextTransfer: ['Sadang', 'Line 2', 'Inner Circle'],
  nextAlight: ['Gangnam'],
  returning: [15],
  chargeDoneSub: [600],
  won: [470],
  minutes: [25],
  kmUnit: [12.5],
  transferCount: [2],
  stationsCount: [48],
  toward: ['Jamsil'],
  payErrCashReturned: [500],
  idleBody: [20],
  chargeLimitNote: [500],
  stepAnnounce: [2, 'LABEL'],
  ticketsLabel: [3],
  seniorTicketsLabel: [2],
  rowOut: ['LEFTMOST'],
  whereNth: [4],
  originFrom: ['SAMPLESTATION'],
};

/** 인자가 문장에 나타날 때의 모습(kmUnit은 소수 한 자리로 표기) */
export const shown = (key: FnKey, arg: string | number): string =>
  key === 'kmUnit' && typeof arg === 'number' ? arg.toFixed(1) : String(arg);

/** 사전 값 하나를 화면에 보이는 문자열로 (함수는 견본 인자로 호출, 배열·객체는 ' / '로 연결) */
export function render(d: Dict, key: keyof Dict): string {
  const v = d[key];
  if (typeof v === 'function') return (v as (...a: unknown[]) => string)(...SAMPLE_ARGS[key as FnKey]);
  if (typeof v === 'string') return v;
  return Object.values(v).join(' / ');
}
