/**
 * [회귀 테스트 ①] 노선 데이터 무결성
 * v2에서 발견된 버그: 1호선 인천 → 청산이 87km 한 구간으로 연결, 일산선 좌표가 한 칸씩 밀림,
 * 회기·청량리 좌표 중복. 같은 종류의 오류가 다시 들어오면 이 테스트가 실패한다.
 */
import { describe, expect, it } from 'vitest';
import { LINE_SEGMENTS, LINE_IDS, STATIONS, STATION_BY_ID, stationById as st } from '../src/data/stations';
import type { LineId } from '../src/types';
import { haversineKm } from '../src/lib/route';

/** 실제로 역 간 거리가 긴 구간(교외·지선). 이 목록 밖의 구간은 모두 6km 미만이어야 한다 */
const KNOWN_LONG: Record<string, string> = {
  '1:soyosan-cheongsan': '연천 연장 구간(초성리·한탄강역 폐지)',
  '1:jeongok-yeoncheon': '연천 연장 구간',
  '1:pyeongtaek-seonghwan': '경부선 평택~성환(중간역 없음)',
};
const MAX_KM = 6;

const edges: { line: LineId; a: string; b: string }[] = [];
for (const line of LINE_IDS) {
  for (const seg of LINE_SEGMENTS[line]) {
    for (let i = 1; i < seg.length; i += 1) edges.push({ line, a: seg[i - 1]!, b: seg[i]! });
  }
}

describe('노선 데이터 무결성', () => {
  it('구간에 등장하는 모든 역 id가 역 목록에 있다', () => {
    const missing = edges.flatMap(({ a, b }) => [a, b]).filter((id) => !STATION_BY_ID[id]);
    expect(missing).toEqual([]);
  });

  it(`인접 역 사이 직선거리는 ${MAX_KM}km 미만이다 (알려진 교외 장거리 구간 제외)`, () => {
    const tooLong = edges
      .map((e) => ({ ...e, km: haversineKm(st(e.a), st(e.b)) }))
      .filter((e) => e.km >= MAX_KM && !KNOWN_LONG[`${e.line}:${e.a}-${e.b}`])
      .map((e) => `${e.line}호선 ${st(e.a).ko}→${st(e.b).ko} ${e.km.toFixed(1)}km`);
    expect(tooLong).toEqual([]);
  });

  it('예외로 허용한 장거리 구간도 15km를 넘지 않는다', () => {
    for (const key of Object.keys(KNOWN_LONG)) {
      const [line, pair = ''] = key.split(':');
      const [a = '', b = ''] = pair.split('-');
      const seg = LINE_SEGMENTS[Number(line) as LineId].find((s) => s.some((id, i) => id === a && s[i + 1] === b));
      expect(seg, `${key} 구간이 데이터에 없음`).toBeTruthy();
      expect(haversineKm(st(a), st(b))).toBeLessThan(15);
    }
  });

  it('서로 다른 두 역이 같은 좌표를 갖지 않는다', () => {
    const seen = new Map<string, string>();
    const dups: string[] = [];
    for (const s of STATIONS) {
      const k = `${s.lat},${s.lng}`;
      if (seen.has(k)) dups.push(`${seen.get(k)} = ${s.ko}`);
      seen.set(k, s.ko);
    }
    expect(dups).toEqual([]);
  });

  it('같은 노선 안에서 역 번호가 중복되지 않는다', () => {
    const dups: string[] = [];
    for (const line of LINE_IDS) {
      const codes = STATIONS.flatMap((s) => s.lines.filter((l) => l.line === line).map((l) => l.code));
      const set = new Set<string>();
      for (const c of codes) { if (set.has(c)) dups.push(`${line}호선 ${c}`); set.add(c); }
    }
    expect(dups).toEqual([]);
  });

  it('연천 방면은 소요산에서 이어지고, 인천과 직접 연결되지 않는다', () => {
    const line1 = LINE_SEGMENTS[1];
    const linked = (a: string, b: string) => line1.some((s) => s.some((id, i) => (id === a && s[i + 1] === b) || (id === b && s[i + 1] === a)));
    expect(linked('soyosan', 'cheongsan')).toBe(true);
    expect(linked('incheon', 'cheongsan')).toBe(false);
  });
});
