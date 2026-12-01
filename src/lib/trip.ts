import { STATION_BY_ID, ORIGIN } from '../data/stations';
import { findRoute, fareForKm, fareBreakdown, transferPointsOf, DEPOSIT, TRANSFER_MIN } from './route';
import type {
  CandidateCheck, FareType, Route, SlotId, TicketSelection, TripErrorCode, TripMessage, TripPlan, TripWarningCode, ViaAvailability,
} from '../types';

/**
 * 출발역 · 환승(경유)역 · 도착역 경로 계획 + 검증
 * ─────────────────────────────────────────────
 * planTrip({ originId, viaId, destId }) →
 *   ok        : 발권 가능한 상태인가 (오류 0개)
 *   errors    : 진행을 막는 오류  [{ code, ko, en }]
 *   warnings  : 진행은 되지만 알려야 하는 정보 [{ code, ko, en }]
 *   route     : 실제 안내할 경로 (경유역이 있으면 출발→경유 + 경유→도착)
 *   shortest  : 경유역 없이 계산한 최단 경로 (비교·운임 기준)
 *   fare      : 운임 (모의: 최단 경로 거리 기준)
 *   extraKm   : 경유로 늘어난 거리
 *
 * 순수 함수이므로 UI 어디서든(카드 미리보기, 거래 요약, 완료 안내) 같은 결과를 재사용한다.
 */

const DETOUR_RATIO = 1.4; // 최단 경로 대비 40% 이상 길어지면 경고

export const isTransferStation = (id: string): boolean => (STATION_BY_ID[id]?.lines.length ?? 0) >= 2;

/**
 * 환승 필요 여부 — "출발역에서 도착역까지 실제로 열차를 갈아타야 하는가"
 * - 출발·도착이 모두 정해져야 판단할 수 있다(하나라도 비어 있으면 false).
 * - 최단(최소 시간) 경로가 한 노선으로 끝나면(환승 0회) 환승역을 지정할 이유가 없다.
 * 같은 쌍을 여러 번 묻기 때문에(카드 50여 장 × 렌더) 결과를 캐시한다.
 */
const needCache = new Map<string, boolean>();
export function transferNeeded(originId: string | null | undefined, destId: string | null | undefined): boolean {
  if (!originId || !destId || originId === destId) return false;
  if (!STATION_BY_ID[originId] || !STATION_BY_ID[destId]) return false;
  const key = `${originId}>${destId}`;
  let v = needCache.get(key);
  if (v === undefined) { v = (findRoute(originId, destId)?.transfers ?? 0) > 0; needCache.set(key, v); }
  return v;
}

/** 환승역 v를 거쳐 가는 경로에서 v에서 실제로 노선을 갈아타는가(같은 노선으로 그냥 통과하면 false) */
const changeCache = new Map<string, boolean>();
function changesAt(originId: string, viaId: string, destId: string): boolean {
  const key = `${originId}>${viaId}>${destId}`;
  let v = changeCache.get(key);
  if (v === undefined) {
    const a = findRoute(originId, viaId);
    const b = findRoute(viaId, destId);
    v = !!(a && b) && joinRoutes(a, b).legs.some((l, i) => i > 0 && l.from === viaId);
    changeCache.set(key, v);
  }
  return v;
}

/** 환승역 칸을 지금 열 수 있는가 — 열 수 없으면 이유 코드를 함께 돌려준다 */
export function viaAvailability({ originId, destId }: Partial<TicketSelection>): ViaAvailability {
  if (!originId || !destId) return { ok: false, reason: 'NEED_ENDS' };
  if (!transferNeeded(originId, destId)) return { ok: false, reason: 'DIRECT' };
  return { ok: true, reason: null };
}

/** 안내 메시지: 화면 언어 4종(ko·en·ja·zh)을 함께 담아, UI는 pickLang(msg, lang)으로 고른다 */
/* v2.4: ja·zh를 필수 인자로 바꿨다(이전에는 생략하면 영어로 대체) — 번역이 빠진 메시지는 이제 컴파일되지 않는다 */
const msg = <C extends string>(code: C, ko: string, en: string, ja: string, zh: string): TripMessage<C> => ({ code, ko, en, ja, zh });
const nm = (id: string | null | undefined) => (id ? STATION_BY_ID[id] : undefined);

/** 두 구간 경로를 이어 붙이고, 같은 노선·같은 방향으로 이어지면 한 구간으로 합친다 */
function joinRoutes(a: Route, b: Route): Route {
  const legs = a.legs.map((l) => ({ ...l }));
  for (const leg of b.legs) {
    const last = legs[legs.length - 1];
    if (last && last.line === leg.line && last.dir === leg.dir && last.to === leg.from) {
      last.to = leg.to; last.stops += leg.stops; last.km += leg.km; last.min += leg.min;
    } else {
      legs.push({ ...leg });
    }
  }
  const transferStations = transferPointsOf(legs);
  const ride = legs.reduce((acc, l) => acc + l.min, 0);
  return {
    legs, km: a.km + b.km, path: [...a.path, ...b.path.slice(1)],
    transfers: transferStations.length, transferStations,
    minutes: ride + transferStations.length * TRANSFER_MIN,
  };
}

export interface PlanInput extends Partial<TicketSelection> { fareType?: FareType }

export function planTrip({ originId = null, viaId = null, destId = null, fareType = 'adult' }: PlanInput): TripPlan {
  const errors: TripMessage<TripErrorCode>[] = [];
  const warnings: TripMessage<TripWarningCode>[] = [];
  const o = nm(originId);
  const d = nm(destId);
  const v = nm(viaId);

  if (!o) errors.push(msg('NEED_ORIGIN', '출발역을 선택해 주세요', 'Choose a departure station', '出発駅を選択してください', '请选择出发站'));
  if (!d) errors.push(msg('NEED_DEST', '도착역을 선택해 주세요', 'Choose a destination', '到着駅を選択してください', '请选择到达站'));
  if (o && d && o.id === d.id) errors.push(msg('SAME_OD', '출발역과 도착역이 같습니다', 'Departure and destination are the same', '出発駅と到着駅が同じです', '出发站与到达站相同'));
  if (v && (v.id === originId || v.id === destId)) {
    errors.push(msg('VIA_IS_END', '환승역은 출발역·도착역과 달라야 합니다', 'Transfer station must differ from start and end', '乗換駅は出発駅・到着駅と別の駅を選んでください', '换乘站须与出发站、到达站不同'));
  }
  if (v && !isTransferStation(v.id)) {
    errors.push(msg('VIA_NOT_TRANSFER', `${v.ko}은(는) 환승역이 아닙니다`, `${v.en} is not a transfer station`, `${v.en}は乗換駅ではありません`, `${v.en}不是换乘站`));
  }
  // 환승이 필요 없는 구간(한 노선 직통)에서는 환승역을 지정할 수 없다
  if (v && o && d && !errors.length && !transferNeeded(o.id, d.id)) {
    errors.push(msg('VIA_NOT_NEEDED', '갈아타지 않고 한 번에 가는 구간이라 환승역을 지정할 수 없습니다', 'No transfer is needed on this trip, so a transfer station cannot be set', '乗り換えなしで行ける区間のため、乗換駅は指定できません', '此区间无需换乘，不能指定换乘站'));
  }
  if (errors.length) return { ok: false, errors, warnings, route: null, shortest: null, fare: null, deposit: DEPOSIT, extraKm: 0 };

  // 여기까지 왔다면 o·d는 존재한다(NEED_ORIGIN·NEED_DEST가 없음)
  if (!o || !d) throw new Error('unreachable: 출발·도착 검사 이후');
  const shortest = findRoute(o.id, d.id);
  let route = shortest;
  if (v) {
    const a = findRoute(o.id, v.id);
    const b = findRoute(v.id, d.id);
    route = a && b ? joinRoutes(a, b) : null;
  }
  if (!shortest || !route) {
    errors.push(msg('NO_ROUTE', '연결된 경로를 찾을 수 없습니다', 'No connecting route found', '接続する経路が見つかりません', '找不到可连接的路线'));
    return { ok: false, errors, warnings, route: null, shortest, fare: null, deposit: DEPOSIT, extraKm: 0 };
  }

  const extraKm = Math.max(0, route.km - shortest.km);
  if (v && !route.legs.some((l, i) => i > 0 && l.from === v.id)) {
    // 지정한 역에서 열차를 갈아타지 않고 그냥 지나간다면 '환승역'이 아니다 → 진행 불가(이전 버전은 경고만)
    errors.push(msg('VIA_NO_CHANGE', `${v.ko}에서는 갈아타지 않고 지나갑니다. 다른 환승역을 고르거나 지정을 해제해 주세요`, `You pass through ${v.en} without changing trains. Choose another transfer station or remove it`, `${v.en}では乗り換えずに通過します。別の乗換駅を選ぶか指定を解除してください`, `在${v.en}无需换乘，直接经过。请选择其他换乘站或取消指定`));
    return { ok: false, errors, warnings, route: null, shortest, fare: null, deposit: DEPOSIT, extraKm: 0 };
  }
  if (v) {
    const sameAsShortest = shortest.path.join() === route.path.join() && shortest.legs.length === route.legs.length;
    if (sameAsShortest) {
      warnings.push(msg('VIA_ON_SHORTEST', `${v.ko}은(는) 이미 최단 경로에 포함됩니다`, `${v.en} is already on the shortest route`, `${v.en}はすでに最短経路に含まれています`, `${v.en}已在最短路线上`));
    } else if (route.km > shortest.km * DETOUR_RATIO) {
      warnings.push(msg('DETOUR', `최단 경로보다 약 ${Math.round(extraKm)}km 멀리 돌아갑니다`, `About ${Math.round(extraKm)} km longer than the shortest route`, `最短経路より約${Math.round(extraKm)}km遠回りです`, `比最短路线约多绕行${Math.round(extraKm)}公里`));
    }
    if (new Set(route.path).size !== route.path.length) {
      warnings.push(msg('BACKTRACK', '같은 역을 두 번 지나가는 경로입니다', 'This route passes the same station twice', '同じ駅を2回通る経路です', '该路线会两次经过同一站'));
    }
  }
  if (o.id !== ORIGIN.id) {
    warnings.push(msg('ORIGIN_ELSEWHERE', `이 키오스크는 ${ORIGIN.ko}에 있습니다. 출발역을 확인해 주세요`, `This kiosk is at ${ORIGIN.en}. Please check your departure station`, `この券売機は${ORIGIN.en}にあります。出発駅をご確認ください`, `本售票机位于${ORIGIN.en}，请确认出发站`));
  }

  return {
    ok: true, errors, warnings, route, shortest, extraKm,
    fare: fareForKm(shortest.km, fareType), // 모의 운임: 최단 경로 거리 기준(실제 운임 체계와 동일하게 경유와 무관)
    fareType,
    breakdown: fareBreakdown(shortest.km, fareType),
    deposit: DEPOSIT,
  };
}

/**
 * 후보 역 검사 — Station Card를 그리기 전에 "이 역을 지금 슬롯에 넣어도 되는가"를 판단.
 * 불가능하면 카드를 비활성화하고 이유를 카드 위에 보여 준다(오류를 누르기 전에 예방).
 */
export function checkCandidate(slot: SlotId, stationId: string, trip: Partial<TicketSelection>): CandidateCheck {
  const s = nm(stationId);
  if (slot === 'origin' && stationId === trip.destId) return { ok: false, ko: '도착역과 같음', en: 'Same as destination', ja: '到着駅と同じ', zh: '与到达站相同' };
  if (slot === 'dest' && stationId === trip.originId) return { ok: false, ko: '출발역과 같음', en: 'Same as departure', ja: '出発駅と同じ', zh: '与出发站相同' };
  if (slot === 'via') {
    if (!isTransferStation(stationId)) return { ok: false, ko: '환승역 아님', en: 'Not a transfer station', ja: '乗換駅ではない', zh: '非换乘站' };
    if (stationId === trip.originId) return { ok: false, ko: '출발역', en: 'Departure', ja: '出発駅', zh: '出发站' };
    if (stationId === trip.destId) return { ok: false, ko: '도착역', en: 'Destination', ja: '到着駅', zh: '到达站' };
    const avail = viaAvailability(trip);
    if (avail.reason === 'NEED_ENDS') return { ok: false, ko: '출발·도착 먼저', en: 'Set From/To first', ja: '先に出発・到着', zh: '请先选起终点' };
    if (avail.reason === 'DIRECT') return { ok: false, ko: '환승 불필요', en: 'No transfer needed', ja: '乗換不要', zh: '无需换乘' };
    if (!trip.originId || !trip.destId || !changesAt(trip.originId, stationId, trip.destId)) return { ok: false, ko: '갈아타지 않음', en: 'No change here', ja: '乗換なし', zh: '不在此换乘' };
  }
  if ((slot === 'origin' || slot === 'dest') && stationId === trip.viaId) return { ok: true, ko: '환승역 해제됨', en: 'Clears transfer', ja: '乗換指定を解除', zh: '将取消换乘站', clearsVia: true };
  return { ok: !!s };
}

/**
 * 출발·도착이 바뀐 뒤에도 지정해 둔 환승역이 여전히 유효한가.
 * 유효하지 않으면(직통 구간이 되었거나, 그 역에서 더 이상 갈아타지 않음) 환승 지정을 해제해야 한다.
 */
export function viaStillValid(trip: Partial<TicketSelection>): boolean {
  if (!trip.viaId) return true;
  return checkCandidate('via', trip.viaId, trip).ok;
}
