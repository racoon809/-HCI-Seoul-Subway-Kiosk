/**
 * 도메인 타입 정의 (v2.4 — TypeScript 전면 도입)
 * ─────────────────────────────────────────────
 * 화면·리듀서·순수 함수가 같은 타입을 공유한다. 문자열로 오가던 값(과업·단계·결제 단계·장치·언어)을
 * 리터럴 유니온으로 좁혀, 잘못된 값이 들어오는 경로를 빌드 단계(tsc)에서 막는다.
 *
 *   런타임 방어(리듀서가 이상한 액션을 무시)  +  컴파일 방어(이상한 액션은 애초에 타입 오류)
 */

/* ── 언어 · 테마 ── */
export type Lang = 'ko' | 'en' | 'ja' | 'zh';
export type Theme = 'light' | 'dark' | 'contrast';

/** 4개 언어 문구 묶음 — 경로 검증 메시지·노선 방면·후보 배지가 쓴다 */
export type Localized = Record<Lang, string>;

/* ── 노선 · 역 ── */
export type LineId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type Direction = 'up' | 'down';

export interface LineInfo extends Localized {
  id: LineId;
  color: string;
  colorKo: string;
  /** 노선 색 위 글자색 */
  text: string;
  circular?: boolean;
  up: Localized;
  down: Localized;
}

export interface StationLine {
  line: LineId;
  /** 역 번호 — 'P821'처럼 문자가 섞일 수 있어 문자열 */
  code: string;
}

export interface Station {
  id: string;
  ko: string;
  en: string;
  /** 정차하는 노선(1개 이상). 2개 이상이면 환승역 */
  lines: [StationLine, ...StationLine[]];
  lat: number;
  lng: number;
  popular: boolean;
}

/* ── 경로 ── */
export interface RouteLeg {
  line: LineId;
  dir: Direction;
  from: string;
  to: string;
  stops: number;
  km: number;
  min: number;
}

export interface TransferPoint {
  id: string;
  fromLine: LineId;
  toLine: LineId;
}

export interface Route {
  legs: RouteLeg[];
  path: string[];
  km: number;
  minutes: number;
  transfers: number;
  transferStations: TransferPoint[];
}

export type FareType = 'adult' | 'youth' | 'child' | 'senior';

export interface FareStep {
  code: 'BASE' | 'MID' | 'LONG';
  km: number;
  amount: number;
}

export interface FareBreakdown {
  steps: FareStep[];
  total: number;
  deposit: number;
}

/* ── 출발 · 환승 · 도착 ── */
export type SlotId = 'origin' | 'via' | 'dest';

export interface TicketSelection {
  originId: string | null;
  viaId: string | null;
  destId: string | null;
}

export type TripErrorCode =
  | 'NEED_ORIGIN' | 'NEED_DEST' | 'SAME_OD' | 'VIA_IS_END' | 'VIA_NOT_TRANSFER'
  | 'VIA_NOT_NEEDED' | 'NO_ROUTE' | 'VIA_NO_CHANGE';
export type TripWarningCode = 'VIA_ON_SHORTEST' | 'DETOUR' | 'BACKTRACK' | 'ORIGIN_ELSEWHERE';

export interface TripMessage<C extends string = TripErrorCode | TripWarningCode> extends Localized {
  code: C;
}

interface TripPlanBase {
  errors: TripMessage<TripErrorCode>[];
  warnings: TripMessage<TripWarningCode>[];
  deposit: number;
  extraKm: number;
}
/** planTrip 결과 — ok에 따라 경로·운임 필드의 존재가 달라지는 판별 유니온 */
export interface TripPlanOk extends TripPlanBase {
  ok: true;
  route: Route;
  shortest: Route;
  fare: number;
  fareType: FareType;
  breakdown: FareBreakdown;
}
export interface TripPlanFail extends TripPlanBase {
  ok: false;
  route: null;
  shortest: Route | null;
  fare: null;
}
export type TripPlan = TripPlanOk | TripPlanFail;

/** 후보 역 검사 결과 — 불가능하면(ok=false) 4개 언어 이유 배지를 함께 준다 */
export interface CandidateCheck extends Partial<Localized> {
  ok: boolean;
  /** 이 역을 출발/도착으로 고르면 지정한 환승역이 해제됨 */
  clearsVia?: boolean;
}

export type ViaAvailability =
  | { ok: true; reason: null }
  | { ok: false; reason: 'NEED_ENDS' | 'DIRECT' };

/* ── 결제 상태 기계 ── */
export type PayMethod = 'card' | 'cash';
export type PayPhase =
  | 'idle' | 'waiting' | 'reading' | 'approved' | 'takeCard' | 'done'
  | 'issuing' | 'returnCard' | 'returnCash';
export type CardResult = 'approve' | 'declined' | 'insufficient' | 'readError';
export type PayErrorCode = Exclude<CardResult, 'approve'> | 'cashReturned';

export interface PayState {
  method: PayMethod | null;
  phase: PayPhase;
  inserted: number;
  error: PayErrorCode | null;
  returned: number;
}

export type PayEvent =
  | { type: 'CHOOSE'; method: PayMethod }
  | { type: 'RESET' }
  | { type: 'CARD_INSERTED' }
  /** result를 생략하면 리듀서가 연구자 패널의 모의 시나리오 값을 넣는다 */
  | { type: 'CARD_RESULT'; result?: CardResult | null }
  | { type: 'EJECT' }
  | { type: 'CARD_TAKEN' }
  | { type: 'CASH'; amount: number }
  | { type: 'CASH_ISSUED' }
  | { type: 'CASH_CANCEL' }
  | { type: 'CASH_TAKEN' };

/* ── 물리 장치 ── */
/** v4.1: 신형 키오스크(2026) 기준 — 'card'는 카드 단말기(꽂기·대기·휴대폰), 'coin'은 동전 투입구(현장 확인 전까지 속성으로 켜고 끔) */
export type DeviceId = 'reader' | 'card' | 'bill' | 'coin' | 'outlet';

/* ── v4.1 현장 확인 속성 (Figma 컴포넌트 속성 · 캔버스 Tweaks와 같은 이름) ── */
export type ForeignCard = 'unknown' | 'ok' | 'fail';
export type BandDir = 'down' | 'right' | 'left';
/** 첫 화면 흐름 — A: 언어 = 시작 + 할 일 토글 · B: 언어만(W1-B) → 무엇을 할까요?(W1.5)
 *  · C(v4.2 기본): 오른쪽 위 pill에서 언어 → [시작하기] → 출발역·도착역 */
export type HomeFlow = 'A' | 'B' | 'C';
export interface FieldConfig {
  /** 해외 발급 카드 결제 여부 — 현장 확인 전 unknown */
  foreignCard: ForeignCard;
  /** 동전 투입구 유무 — 끄면 동전 칸·동전 안내 줄이 사라지고 질문이 '지폐를'로 바뀐다 */
  coin: boolean;
  /** 화면 아래 장치의 왼→오 순서 (reader,card,bill,coin,out) — 현장 사진 기준으로 교체 */
  hwOrder: string;
  /** 장치가 화면의 어느 쪽에 있는지 — 불빛 위치 안내의 화살표·문구 */
  bandDir: BandDir;
  homeFlow: HomeFlow;
}
/** 첫 화면(STEP 0) 안의 하위 화면 — 언어 선택 / 할 일 선택(안 B) */
export type Entry = 'lang' | 'task';

/* ── 과업 흐름 ── */
export type Mode = 'ticket' | 'senior' | 'charge' | 'buycard' | 'refund';
/** 0 서비스 메뉴 · 1 시작 · 2 확인 및 결제 · 3 완료 및 수령 */
export type Step = 0 | 1 | 2 | 3;
export type EditField = SlotId | 'amount' | 'count';
export type RefundOption = 'deposit' | 'change' | 'reuse';
export type ProductId = 'pass' | 'tmoney' | 'climate' | 'climate-haechi';
export type BalanceScenario = 'random' | 'nearLimit';

export interface TicketState extends TicketSelection {
  count: number;
}

export interface Flow {
  mode: Mode;
  step: Step;
  editing: Exclude<EditField, 'count'> | null;
  slot: SlotId;
  ticket: TicketState;
  charge: { cardPlaced: boolean; balance: number; amount: number | null };
  buycard: { productId: ProductId | null };
  refund: { option: RefundOption | null; ticketInserted: boolean };
  pay: PayState;
  done: { collected: boolean; change: number; collectedAt: number | null };
  /** v4.1: STEP 0 하위 화면 */
  entry: Entry;
  /** v4.1 안 A: 언어를 누르기 전에 고르는 할 일(기본값 승차권) */
  entryTask: 'ticket' | 'charge';
  /** v4.2 안 C: 오른쪽 위 언어 pill을 한 번 눌렀는가 — 누르기 전에는 [시작하기]를 보이지 않는다 */
  langPicked: boolean;
}

/** UT 세션 기록(연구자 패널·CSV) */
export interface Session {
  id: string;
  start: number;
  firstClickAt: number | null;
  guideAt: number | null;
  slotFoundAt: number | null;
  payDoneAt: number | null;
  end: number | null;
  edits: number;
  backs: number;
  cancels: number;
  helps: number;
  wrongDevice: number;
  langSwitch: number;
  payErrors: number;
  idleResets: number;
  mode: Mode;
  origin: string | null;
  via: string | null;
  dest: string | null;
  count: number | null;
  amount: number | null;
  method: PayMethod | null;
  abandoned?: boolean;
  timedOut?: boolean;
}
/** 숫자로 누적되는 세션 지표 키 — bump()가 받을 수 있는 키만 허용 */
export type SessionCounter = 'edits' | 'backs' | 'cancels' | 'helps' | 'wrongDevice' | 'langSwitch' | 'payErrors' | 'idleResets';

export interface Toast {
  kind: 'help' | 'wrong';
  at: number;
}

export interface SimSettings {
  cardResult: CardResult;
  balance: BalanceScenario;
}

export interface KioskState extends Flow {
  lang: Lang;
  theme: Theme;
  lowReach: boolean;
  zoom: boolean;
  voice: boolean;
  sim: SimSettings;
  /** v4.1 현장 확인 속성 — HOME으로 초기화되지 않는다 */
  config: FieldConfig;
  /** 보기 설정 패널(확대·테마·낮은 화면) 열림 */
  settingsOpen: boolean;
  toast: Toast | null;
  session: Session;
  history: Session[];
}

/** 리듀서 액션 — 판별 유니온. 존재하지 않는 type이나 잘못된 페이로드는 컴파일되지 않는다 */
export type Action =
  | { type: 'LANG'; lang: Lang }
  | { type: 'THEME'; theme: Theme }
  | { type: 'LOW_REACH' }
  | { type: 'ZOOM' }
  | { type: 'VOICE' }
  | { type: 'TOAST'; toast: { kind: Toast['kind'] } | null }
  | { type: 'HELP' }
  | { type: 'MODE'; mode: Mode }
  | { type: 'SELECT_CARD'; productId: ProductId; price: number }
  | { type: 'REFUND_OPTION'; option: RefundOption }
  | { type: 'REFUND_TICKET_IN'; option: RefundOption | null }
  | { type: 'TOUCH' }
  | { type: 'SET_SLOT'; slot: SlotId }
  | { type: 'PICK'; id: string }
  | { type: 'CLEAR_VIA' }
  | { type: 'SWAP' }
  | { type: 'CARD_PLACED'; balance: number }
  | { type: 'SELECT_AMOUNT'; amount: number }
  | { type: 'EDIT'; field: 'count'; delta: number }
  | { type: 'EDIT'; field: Exclude<EditField, 'count'> }
  | { type: 'CANCEL_EDIT' }
  | { type: 'BACK' }
  | { type: 'PAY'; event: PayEvent }
  | { type: 'SLOT_FOUND' }
  | { type: 'WRONG_DEVICE' }
  | { type: 'SIM'; key: 'cardResult'; value: string }
  | { type: 'SIM'; key: 'balance'; value: string }
  | { type: 'IDLE_TIMEOUT' }
  | { type: 'COLLECTED' }
  | { type: 'HOME'; force?: boolean }
  | { type: 'CLEAR_HISTORY' }
  /* v4.1 */
  | { type: 'CONFIG'; patch: Partial<FieldConfig> }
  | { type: 'START'; lang: Lang }
  | { type: 'PICK_LANG'; lang: Lang }
  | { type: 'ENTRY_TASK'; task: 'ticket' | 'charge' }
  | { type: 'SETTINGS'; open?: boolean }
  | { type: 'SWITCH_TO_CASH' };
