import { STATION_BY_ID, LINES, LINE_IDS, LINE_SEGMENTS } from '../data/stations';
import type { Direction, FareBreakdown, FareStep, FareType, LineId, Route, RouteLeg, TransferPoint } from '../types';

interface LatLng { lat: number; lng: number }

/** 두 좌표 사이의 직선 거리(km) — Haversine */
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/* ── 모의 운행 파라미터 ───────────────────────────────────────
 * TRACK_FACTOR : 직선거리 → 선로 거리 보정(곡선·우회)
 * SPEED_KMH    : 역간 평균 표정속도
 * DWELL_MIN    : 역 정차 시간
 * TRANSFER_MIN : 환승 도보+대기 시간
 * ─────────────────────────────────────────────────────────── */
export const TRACK_FACTOR = 1.22;
export const SPEED_KMH = 34;
export const DWELL_MIN = 0.5;
export const TRANSFER_MIN = 6;
const legMinutes = (km: number) => (km / SPEED_KMH) * 60 + DWELL_MIN;

/** 그래프의 간선: 같은 노선의 인접 역으로 한 칸 이동 */
export interface Edge { to: string; line: LineId; km: number; min: number; dir: Direction }
/** 노드 키 `${stationId}|${line}` — 같은 역이라도 노선이 다르면 다른 노드(환승 비용을 따로 매기기 위해) */
type NodeKey = `${string}|${LineId}`;
const nodeKey = (stationId: string, line: LineId): NodeKey => `${stationId}|${line}`;
const parseKey = (k: NodeKey): [string, LineId] => {
  const i = k.lastIndexOf('|');
  return [k.slice(0, i), Number(k.slice(i + 1)) as LineId];
};

/** LINE_SEGMENTS(노선별 선로 순서)를 따라 인접 역을 연결한 그래프 */
function buildGraph(): Map<NodeKey, Edge[]> {
  const adj = new Map<NodeKey, Edge[]>();
  const add = (k: NodeKey, e: Edge) => {
    const list = adj.get(k);
    if (list) list.push(e); else adj.set(k, [e]);
  };
  for (const line of LINE_IDS) {
    const segs = LINE_SEGMENTS[line];
    segs.forEach((seg, si) => {
      const pairs: [string, string][] = [];
      for (let i = 1; i < seg.length; i += 1) pairs.push([seg[i - 1]!, seg[i]!]);
      // 2호선 본선은 순환선: 마지막 역 ↔ 첫 역 연결
      if (LINES[line].circular && si === 0 && seg.length > 2) pairs.push([seg[seg.length - 1]!, seg[0]!]);
      for (const [a, b] of pairs) {
        const A = STATION_BY_ID[a]; const B = STATION_BY_ID[b];
        if (!A || !B) continue;
        const km = Math.max(0.6, haversineKm(A, B) * TRACK_FACTOR);
        const min = legMinutes(km);
        add(nodeKey(a, line), { to: b, line, km, min, dir: 'up' });
        add(nodeKey(b, line), { to: a, line, km, min, dir: 'down' });
      }
    });
  }
  return adj;
}

export const GRAPH: ReadonlyMap<NodeKey, Edge[]> = buildGraph();

type Prev = { k: NodeKey; e: Edge; transfer?: false } | { k: NodeKey; transfer: true };

/**
 * 출발역 → 도착역 최단 경로 (Dijkstra, 상태 = 역+노선)
 * @param mode 'time' = 최소 시간(기본, 환승 패널티 포함) · 'distance' = 최단 거리
 * @returns 경로, 연결이 없거나 입력이 잘못되면 null
 */
export function findRoute(fromId: string, toId: string, mode: 'time' | 'distance' = 'time'): Route | null {
  const from = STATION_BY_ID[fromId];
  if (!from || !STATION_BY_ID[toId] || fromId === toId) return null;
  const cost = (e: Edge) => (mode === 'distance' ? e.km : e.min);
  const transferPenalty = mode === 'distance' ? 2.5 : TRANSFER_MIN; // 거리 모드: 환승 1회 ≈ 2.5km 가중
  const dist = new Map<NodeKey, number>();
  const prev = new Map<NodeKey, Prev>();
  const pq: [number, NodeKey][] = [];
  for (const { line } of from.lines) {
    const k = nodeKey(fromId, line);
    dist.set(k, 0);
    pq.push([0, k]);
  }
  let goal: NodeKey | null = null;
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, k] = pq.shift()!;
    if (d > (dist.get(k) ?? Infinity)) continue;
    const [sid, line] = parseKey(k);
    if (sid === toId) { goal = k; break; }
    for (const e of GRAPH.get(k) ?? []) {
      const nk = nodeKey(e.to, line);
      const nd = d + cost(e);
      if (nd < (dist.get(nk) ?? Infinity)) { dist.set(nk, nd); prev.set(nk, { k, e }); pq.push([nd, nk]); }
    }
    for (const { line: ol } of STATION_BY_ID[sid]?.lines ?? []) {
      if (ol === line) continue;
      const nk = nodeKey(sid, ol);
      const nd = d + transferPenalty;
      if (nd < (dist.get(nk) ?? Infinity)) { dist.set(nk, nd); prev.set(nk, { k, transfer: true }); pq.push([nd, nk]); }
    }
  }
  if (!goal) return null;

  const steps: Prev[] = [];
  let cur: NodeKey = goal;
  for (let p = prev.get(cur); p; p = prev.get(cur)) { steps.unshift(p); cur = p.k; }
  const legs: RouteLeg[] = [];
  const path = [fromId];
  let km = 0; let minutes = 0;
  for (const s of steps) {
    if (s.transfer) continue;
    path.push(s.e.to);
    km += s.e.km; minutes += s.e.min;
    const [fromSid] = parseKey(s.k);
    const last = legs[legs.length - 1];
    if (last && last.line === s.e.line && last.to === fromSid) {
      last.to = s.e.to; last.stops += 1; last.km += s.e.km; last.min += s.e.min;
    } else {
      legs.push({ line: s.e.line, dir: s.e.dir, from: fromSid, to: s.e.to, stops: 1, km: s.e.km, min: s.e.min });
    }
  }
  const transferStations = transferPointsOf(legs);
  minutes += transferStations.length * TRANSFER_MIN;
  return { legs, path, km, minutes, transfers: transferStations.length, transferStations };
}

/** 연속한 두 구간 사이의 환승 지점 목록 */
export function transferPointsOf(legs: readonly RouteLeg[]): TransferPoint[] {
  const out: TransferPoint[] = [];
  for (let i = 1; i < legs.length; i += 1) out.push({ id: legs[i]!.from, fromLine: legs[i - 1]!.line, toLine: legs[i]!.line });
  return out;
}

/**
 * 서울 지하철 1회용 교통카드 운임 (2025.6.28 기준 · 일반 · 프로토타입 산정)
 * - 교통카드 기본운임 1,550원(10km 이내) + 1회권 추가 100원 = 1,650원
 * - 10km 초과 ~ 50km: 5km마다 100원 / 50km 초과: 8km마다 100원
 * - 보증금 500원 별도(하차 후 보증금 환급기에서 환급)
 * - 수도권 통합 환승: 지하철 간 환승은 추가 운임 없음(거리 비례 운임에 포함)
 * ※ 실제 운임은 공식 운행 거리(영업 km) 기준이며, 이 값은 좌표 기반 추정치임
 */
export const CARD_BASE_FARE = 1550;
export const SINGLE_TICKET_SURCHARGE = 100;
export const BASE_FARE = CARD_BASE_FARE + SINGLE_TICKET_SURCHARGE;
export const DEPOSIT = 500;
export const FARE_TABLE: Readonly<Record<Exclude<FareType, 'senior'>, { base: number }>> = {
  adult: { base: BASE_FARE },
  youth: { base: 1250 + SINGLE_TICKET_SURCHARGE },   // 청소년 교통카드 1,250원(1회권은 일반용 발급 — 참고용)
  child: { base: 800 + SINGLE_TICKET_SURCHARGE },    // 어린이(참고용)
};

const baseFare = (type: FareType) => (type === 'senior' ? 0 : FARE_TABLE[type].base);

export function fareForKm(km: number, type: FareType = 'adult'): number {
  if (type === 'senior') return 0; // 우대권: 운임 0원, 보증금만
  let fare = baseFare(type);
  if (km > 10) fare += Math.ceil((Math.min(km, 50) - 10) / 5) * 100;
  if (km > 50) fare += Math.ceil((km - 50) / 8) * 100;
  return fare;
}

/** 운임 산정 내역(화면 표시용) */
export function fareBreakdown(km: number, type: FareType = 'adult'): FareBreakdown {
  const steps: FareStep[] = [];
  steps.push({ code: 'BASE', km: Math.min(km, 10), amount: baseFare(type) });
  if (type !== 'senior' && km > 10) steps.push({ code: 'MID', km: Math.min(km, 50) - 10, amount: Math.ceil((Math.min(km, 50) - 10) / 5) * 100 });
  if (type !== 'senior' && km > 50) steps.push({ code: 'LONG', km: km - 50, amount: Math.ceil((km - 50) / 8) * 100 });
  return { steps, total: steps.reduce((a, s) => a + s.amount, 0), deposit: DEPOSIT };
}

export function quote(fromId: string, toId: string, mode: 'time' | 'distance' = 'time') {
  const route = findRoute(fromId, toId, mode);
  const km = route?.km ?? 0;
  return { route, km, fare: fareForKm(km), deposit: DEPOSIT };
}
