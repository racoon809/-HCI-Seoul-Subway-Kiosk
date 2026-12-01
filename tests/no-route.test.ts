/**
 * [회귀 테스트 ②-보충] NO_ROUTE — 현재 노선망은 모두 연결되어 있어 실제 데이터로는 재현되지 않으므로,
 * 경로 탐색 결과가 없는 상황을 모의(mock)로 만들어 오류 처리 분기를 검증한다.
 */
import { expect, it, vi } from 'vitest';

vi.mock('../src/lib/route', async (importOriginal) => ({
  ...(await importOriginal()),
  findRoute: () => null,
}));

it('NO_ROUTE — 연결 경로가 없으면 진행 불가', async () => {
  const { planTrip } = await import('../src/lib/trip');
  const p = planTrip({ originId: 'seoul', destId: 'gangnam' });
  expect(p.ok).toBe(false);
  expect(p.errors.map((e) => e.code)).toContain('NO_ROUTE');
});
