/**
 * 테스트 공용 도우미 (v2.4) — 타입이 있는 테스트를 짧게 쓰기 위한 것
 */
import { DICT } from '../src/data/i18n';
import type { Flow, Lang } from '../src/types';
import { baseFlow } from '../src/store';

/** 사전에 있는 언어 목록 (Object.keys는 string[]이라 Lang[]으로 좁힌다) */
export const LANGS_ALL = Object.keys(DICT) as Lang[];

/** 과업 흐름 상태를 일부만 바꿔 만든다 */
export const flowWith = (patch: Partial<Flow>): Flow => ({ ...baseFlow(), ...patch });

/** null·undefined면 테스트를 실패시키고, 아니면 값의 타입을 좁혀 돌려준다 */
export function must<T>(v: T | null | undefined, what = '값'): T {
  if (v == null) throw new Error(`${what}이(가) 없습니다`);
  return v;
}
