/**
 * [회귀 테스트 ③] 대표 경로 — 설치역(서울역)에서 자주 가는 목적지의 경로·운임이 상식과 맞는지
 */
import { describe, expect, it } from 'vitest';
import { findRoute, fareForKm, BASE_FARE } from '../src/lib/route';
import { planTrip } from '../src/lib/trip';
import { must } from './helpers';

describe('대표 경로', () => {
  it('서울역 → 강남: 4호선 → 사당 환승 → 2호선', () => {
    const r = must(findRoute('seoul', 'gangnam'), '경로');
    expect(r.legs.map((l) => l.line)).toEqual([4, 2]);
    expect(r.legs[0]?.from).toBe('seoul');
    expect(r.legs[0]?.to).toBe('sadang');
    expect(r.legs[1]?.to).toBe('gangnam');
    expect(r.transferStations).toEqual([{ id: 'sadang', fromLine: 4, toLine: 2 }]);
  });

  it('서울역 → 연천: 인천을 거치지 않는다 (1호선 데이터 버그 회귀 방지)', () => {
    const r = must(findRoute('seoul', 'yeoncheon'), '경로');
    expect(r.path).not.toContain('incheon');
    expect(r.path).toContain('soyosan');
    expect(r.km).toBeLessThan(100);
  });

  it('서울역 → 청량리: 1호선 직통, 10km 이내 기본운임', () => {
    const p = planTrip({ originId: 'seoul', destId: 'cheongryangri' });
    expect(must(p.route).legs.map((l) => l.line)).toEqual([1]);
    expect(p.fare).toBe(BASE_FARE);
  });

  it('운임 규칙: 10km까지 기본, 10~50km 5km당 100원, 50km 초과 8km당 100원', () => {
    expect(fareForKm(10)).toBe(BASE_FARE);
    expect(fareForKm(10.1)).toBe(BASE_FARE + 100);
    expect(fareForKm(50)).toBe(BASE_FARE + 800);
    expect(fareForKm(58)).toBe(BASE_FARE + 900);
    expect(fareForKm(30, 'senior')).toBe(0);
  });
});
