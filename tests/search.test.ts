/**
 * [회귀 테스트 ⑧] 통합 검색 search.js — 국문 · 초성 · 영문 · 역 번호 (v2.3 신규, v2.2까지 커버리지 0%)
 */
import { describe, expect, it } from 'vitest';
import { searchStations, toChosung } from '../src/lib/search';
import { STATIONS, STATION_BY_ID } from '../src/data/stations';
import type { Station } from '../src/types';

const ids = (list: Station[]) => list.map((s) => s.id);

describe('toChosung — 한글 → 초성', () => {
  it.each([
    ['강남', 'ㄱㄴ'],
    ['서울역', 'ㅅㅇㅇ'],
    ['쌍문', 'ㅆㅁ'],
    ['A강B', 'AㄱB'], // 한글이 아닌 글자는 그대로
  ])('%s → %s', (input, out) => expect(toChosung(input)).toBe(out));
});

describe('searchStations', () => {
  it('빈 문자열·공백만 넣으면 결과가 없다', () => {
    expect(searchStations('')).toEqual([]);
    expect(searchStations('   ')).toEqual([]);
  });

  it('국문 역명 앞부분이 일치하면 맨 앞에 온다', () => {
    expect(searchStations('강남')[0]?.id).toBe('gangnam');
  });

  it('초성만 입력해도 찾는다 (ㄱㄴ → 강남)', () => {
    expect(ids(searchStations('ㄱㄴ'))).toContain('gangnam');
  });

  it('영문은 대소문자·공백을 무시한다', () => {
    expect(searchStations('GANGNAM')[0]?.id).toBe('gangnam');
    expect(ids(searchStations('city hall'))).toContain('sicheong');
  });

  it('역 번호가 정확히 일치하면 그 역이 첫 결과다 (222 → 강남, 132 → 시청)', () => {
    expect(searchStations('222')[0]?.id).toBe('gangnam');
    expect(searchStations('132')[0]?.id).toBe('sicheong');
  });

  it('역 번호 앞부분만 넣으면 그 번호로 시작하는 역들을 찾는다', () => {
    const r = searchStations('22');
    expect(r.length).toBeGreaterThan(1);
    expect(r.every((s) => s.lines.some((l) => l.code.startsWith('22')))).toBe(true);
  });

  it('입력 중인 마지막 음절도 보정한다 (강ㄴ → 강남 포함)', () => {
    expect(ids(searchStations('강ㄴ'))).toContain('gangnam');
  });

  it('없는 역은 빈 결과', () => {
    expect(searchStations('존재하지않는역')).toEqual([]);
    expect(searchStations('9999')).toEqual([]);
  });

  it('후보 범위(pool)를 넘겨 받으면 그 안에서만 찾는다 — 환승역 칸은 환승역만', () => {
    const pool = STATIONS.filter((s) => s.lines.length >= 2);
    const r = searchStations('ㅅ', pool);
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((s) => s.lines.length >= 2)).toBe(true);
  });

  it('같은 점수면 인기 목적지가 먼저, 그다음 가나다순', () => {
    const r = searchStations('ㅅ');
    const firstPopular = r.findIndex((s) => s.popular);
    const firstPlain = r.findIndex((s) => !s.popular);
    expect(firstPopular).toBeGreaterThanOrEqual(0);
    expect(STATION_BY_ID[r[0]?.id ?? '']).toBeTruthy();
    if (firstPlain >= 0) expect(firstPopular).toBeLessThan(firstPlain);
  });
});
