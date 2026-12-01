/**
 * [회귀 테스트 ②] planTrip 오류 8종 · 경고 4종(v2.2)이 문서(README §3-8)에 적힌 조건대로 나오는지 + 환승 필요 판정
 */
import { describe, expect, it } from 'vitest';
import { planTrip, checkCandidate, transferNeeded, viaAvailability, viaStillValid, type PlanInput } from '../src/lib/trip';
import type { TripMessage } from '../src/types';

const codes = (list: TripMessage[]) => list.map((m) => m.code);

describe('planTrip — 오류(진행 불가)', () => {
  it.each<[string, PlanInput]>([
    ['NEED_ORIGIN', { originId: null, destId: 'gangnam' }],
    ['NEED_DEST', { originId: 'seoul', destId: null }],
    ['SAME_OD', { originId: 'seoul', destId: 'seoul' }],
    ['VIA_IS_END', { originId: 'seoul', viaId: 'seoul', destId: 'gangnam' }],
    ['VIA_NOT_TRANSFER', { originId: 'seoul', viaId: 'namyeong', destId: 'gangnam' }],
    // 서울역→남영은 1호선 직통 → 환승역 지정 자체가 불가
    ['VIA_NOT_NEEDED', { originId: 'seoul', viaId: 'sicheong', destId: 'namyeong' }],
    ['VIA_NOT_NEEDED', { originId: 'hongdaeipgu', viaId: 'jamsil', destId: 'gangnam' }],
    // 서울역→강남은 환승이 필요하지만, 삼각지는 4호선으로 그냥 지나가는 역
    ['VIA_NO_CHANGE', { originId: 'seoul', viaId: 'samgakji', destId: 'gangnam' }],
  ])('%s', (code, input) => {
    const p = planTrip(input);
    expect(p.ok).toBe(false);
    expect(codes(p.errors)).toContain(code);
    expect(p.route).toBeNull();
  });

  it('오류에는 국문·영문 안내가 모두 있다', () => {
    const p = planTrip({ originId: 'seoul', destId: 'seoul' });
    expect(p.errors[0]?.ko).toBeTruthy();
    expect(p.errors[0]?.en).toBeTruthy();
  });
});

describe('planTrip — 경고(안내만, 진행 가능)', () => {
  it.each([
    ['VIA_ON_SHORTEST', { originId: 'seoul', viaId: 'sadang', destId: 'gangnam' }],
    ['DETOUR', { originId: 'seoul', viaId: 'gimpogonghang', destId: 'gangnam' }],
    ['BACKTRACK', { originId: 'seoul', viaId: 'gimpogonghang', destId: 'gangnam' }],
    ['ORIGIN_ELSEWHERE', { originId: 'hongdaeipgu', destId: 'gangnam' }],
  ])('%s', (code, input) => {
    const p = planTrip(input);
    expect(p.ok).toBe(true);
    expect(codes(p.warnings)).toContain(code);
  });

  it('정상 경로(설치역 잠실 → 강남, 환승역 지정 없음)는 오류·경고가 없다 (v4.4.7: 설치역이 잠실)', () => {
    const p = planTrip({ originId: 'jamsil', destId: 'gangnam' });
    expect(p.ok).toBe(true);
    expect(p.errors).toEqual([]);
    expect(p.warnings).toEqual([]);
  });

  it('경유해도 운임은 최단 경로 기준이다', () => {
    const direct = planTrip({ originId: 'seoul', destId: 'gangnam' });
    const detour = planTrip({ originId: 'seoul', viaId: 'gimpogonghang', destId: 'gangnam' });
    expect(detour.fare).toBe(direct.fare);
    expect(detour.extraKm).toBeGreaterThan(0);
  });
});

describe('checkCandidate — 누르기 전에 막기', () => {
  const trip = { originId: 'seoul', viaId: 'sadang', destId: 'gangnam' };
  it('도착역 칸에 출발역을 넣을 수 없다', () => expect(checkCandidate('dest', 'seoul', trip).ok).toBe(false));
  it('환승역 칸에는 환승역만 넣을 수 있다', () => expect(checkCandidate('via', 'namyeong', trip).ok).toBe(false));
  it('환승역을 도착역으로 고르면 환승 지정이 해제된다고 알린다', () => expect(checkCandidate('dest', 'sadang', trip)).toMatchObject({ ok: true, clearsVia: true }));
});

describe('환승 필요 구간에서만 환승역 지정', () => {
  it('출발·도착이 하나라도 비어 있으면 환승역 칸이 잠긴다', () => {
    expect(viaAvailability({ originId: null, destId: null })).toEqual({ ok: false, reason: 'NEED_ENDS' });
    expect(viaAvailability({ originId: 'seoul', destId: null })).toEqual({ ok: false, reason: 'NEED_ENDS' });
    expect(viaAvailability({ originId: null, destId: 'gangnam' })).toEqual({ ok: false, reason: 'NEED_ENDS' });
  });
  it('한 노선 직통 구간이면 잠긴다', () => {
    expect(transferNeeded('seoul', 'namyeong')).toBe(false);
    expect(viaAvailability({ originId: 'seoul', destId: 'namyeong' })).toEqual({ ok: false, reason: 'DIRECT' });
    expect(checkCandidate('via', 'sicheong', { originId: 'seoul', destId: 'namyeong' })).toMatchObject({ ok: false, en: 'No transfer needed' });
  });
  it('환승이 필요한 구간이면 열린다', () => {
    expect(transferNeeded('seoul', 'gangnam')).toBe(true);
    expect(viaAvailability({ originId: 'seoul', destId: 'gangnam' }).ok).toBe(true);
    expect(checkCandidate('via', 'sadang', { originId: 'seoul', destId: 'gangnam' }).ok).toBe(true);
  });
  it('그냥 통과만 하는 환승역은 후보에서 막힌다', () => {
    expect(checkCandidate('via', 'samgakji', { originId: 'seoul', destId: 'gangnam' })).toMatchObject({ ok: false, en: 'No change here' });
  });
  it('도착역이 바뀌어 직통 구간이 되면 기존 환승 지정은 무효', () => {
    expect(viaStillValid({ originId: 'seoul', viaId: 'sadang', destId: 'gangnam' })).toBe(true);
    expect(viaStillValid({ originId: 'seoul', viaId: 'sadang', destId: 'namyeong' })).toBe(false);
  });
});

describe('v4.4.7 — 다른 역 출발 경고의 기준역은 설치역 잠실', () => {
  it('서울역에서 출발하면 "이 키오스크는 잠실에 있습니다" 경고', () => {
    const w = planTrip({ originId: 'seoul', destId: 'gangnam' }).warnings.find((x) => x.code === 'ORIGIN_ELSEWHERE');
    expect(w?.ko).toContain('잠실');
    expect(w?.en).toContain('Jamsil');
  });
});
