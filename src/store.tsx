import { createContext, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react';
import { DICT, CARD_PRODUCTS, type CardProduct, type Dict } from './data/i18n';
import { STATION_BY_ID, ORIGIN_ID, stationName, stationSub, lineName, pickLang } from './data/stations';
import { planTrip, checkCandidate, viaAvailability, viaStillValid } from './lib/trip';
import { idlePay, payReducer, changeDue, chargeAllowed, isPayBusy, isCardResult } from './lib/payment';
import { DEFAULT_HW_ORDER, cashDevices, configFromQuery, deviceOrder } from './lib/hw';
import type {
  Action, DeviceId, FieldConfig, Flow, KioskState, Lang, LineId, Localized, PayEvent, Session, SessionCounter, SlotId, Station,
  TicketSelection, TicketState, Theme, TripPlan, TripPlanOk, ViaAvailability,
} from './types';

/** 기계 안에 돈·카드가 있거나 처리 중이면 화면을 떠날 수 없다(돈을 잃지 않게) */
const locked = (s: KioskState): boolean => s.step === 2 && (isPayBusy(s.pay) || s.pay.inserted > 0);

/* ───────────────────────── 상태 정의 ─────────────────────────
 * mode : 'ticket'(1회권 발매) | 'senior'(우대권 발매: 운임 0원) | 'charge'(교통카드 충전) | 'buycard'(교통카드 구매) | 'refund'(환불·권종변경·재사용)
 * step : 0 서비스 선택 메뉴 · 1 시작 · 2 핵심 행동(확인 및 결제) · 3 완료 및 피드백 — 두 과업이 같은 3단계 구조를 공유
 * pay.phase : lib/payment.js의 상태 기계를 따른다 — idle → waiting → reading → approved → takeCard → done (카드)
 *             · waiting → issuing → done (현금) · 실패: returnCard / returnCash → idle(+error)
 * sim       : 연구자 패널의 모의 장치 시나리오(다음 카드 결과, 교통카드 잔액) — 오류 복구 과업을 시험하기 위한 UT 도구
 */

/** 화면 언어 → BCP 47 언어 태그 (<html lang>, 화면 낭독기·음성 합성 발음 기준) */
export const HTML_LANG: Readonly<Record<Lang, string>> = { ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-Hans' };
const newSession = (now = Date.now()): Session => ({
  id: Math.random().toString(36).slice(2, 7).toUpperCase(),
  start: now, firstClickAt: null, guideAt: null, slotFoundAt: null, payDoneAt: null, end: null,
  edits: 0, backs: 0, cancels: 0, helps: 0, wrongDevice: 0, langSwitch: 0, payErrors: 0, idleResets: 0,
  mode: 'ticket', origin: null, via: null, dest: null, count: null, amount: null, method: null,
});

/** 출발역 → 도착역 순서로, 아직 비어 있는 첫 필수 칸 */
const nextEmptySlot = (tk: TicketSelection): SlotId | null => (!tk.originId ? 'origin' : !tk.destId ? 'dest' : null);

/** 출발·도착이 바뀐 뒤 더 이상 의미 없는 환승역 지정은 자동 해제 */
const dropInvalidVia = <T extends TicketSelection>(tk: T): T => (viaStillValid(tk) ? tk : { ...tk, viaId: null });

/**
 * v4.4.4 — 첫 화면은 기본 한국어로 바로 [시작하기]. 언어는 오른쪽 위 pill에서 언제든 바꾼다.
 * 언어를 먼저 고르게 하는 v4.2 첫 화면은 비교용으로 주소 끝 `?start=pick`일 때만.
 */
export const askLangFirst = (): boolean => {
  try {
    return new URLSearchParams(window.location?.search ?? '').get('start') === 'pick';
  } catch {
    return false;
  }
};

export const baseFlow = (): Flow => ({
  mode: 'ticket',
  step: 0,
  editing: null, // 'origin' | 'via' | 'dest' | 'amount' — 2단계에서 [수정]으로 1단계에 돌아온 경우
  // 1단계에서 지금 고르고 있는 칸. 출발역은 설치역으로 정해져 있으므로 도착역부터 고른다.
  slot: 'dest',
  // v2.6(멘토 피드백): 출발역 기본값 = 키오스크 설치역(v4.4.7부터 잠실, 이전 서울역). 이용자 대부분은 '지금 이 역'에서 출발하므로
  // 매번 출발역을 고르게 하지 않는다 → 도착역 1번 탭으로 STEP 2. 다른 역에서 출발하려면 출발역 칸을 눌러 바꾼다
  // (바꾸면 ORIGIN_ELSEWHERE 경고로 한 번 더 확인시킨다). v2.2의 '빈칸 시작'은 이 결정으로 대체됨(CHANGELOG v2.6).
  ticket: { originId: ORIGIN_ID, viaId: null, destId: null, count: 1 },
  charge: { cardPlaced: false, balance: 0, amount: null },
  buycard: { productId: null },
  refund: { option: null, ticketInserted: false },
  pay: idlePay(),
  done: { collected: false, change: 0, collectedAt: null },
  entry: 'lang',
  entryTask: 'ticket',
  langPicked: !askLangFirst(),
});

/** v4.1 현장 확인 속성 기본값 — 현장 사진을 찍기 전의 가정(해외 카드 미확인 · 동전 있음 · 기본 칸 순서 · 장치는 화면 아래) */
export const DEFAULT_CONFIG: FieldConfig = { foreignCard: 'unknown', coin: true, hwOrder: DEFAULT_HW_ORDER, bandDir: 'down', homeFlow: 'C' };
function initialConfig(): FieldConfig {
  try {
    return configFromQuery(window.location?.search ?? '', DEFAULT_CONFIG);
  } catch {
    return DEFAULT_CONFIG;
  }
}

/** 첫 화면 테마: 기기의 다크 모드 설정(prefers-color-scheme)을 따른다. 이후에는 사용자가 직접 선택 */
function initialTheme(): Theme {
  try {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export const initial = (): KioskState => ({
  lang: 'ko',
  theme: initialTheme(), // 'light' | 'dark' | 'contrast'
  lowReach: false,
  zoom: false,   // 확대: 화면 전체 글자·버튼 확대
  voice: false,  // 음성 안내(Web Speech API)
  ...baseFlow(),
  sim: { cardResult: 'approve', balance: 'random' },
  config: initialConfig(),
  settingsOpen: false,
  toast: null,
  session: newSession(),
  history: [],
});

function touch(s: KioskState): KioskState {
  return s.session.firstClickAt ? s : { ...s, session: { ...s.session, firstClickAt: Date.now() } };
}
const bump = (s: KioskState, key: SessionCounter): KioskState => ({ ...s, session: { ...s.session, [key]: s.session[key] + 1 } });

function finish(s: KioskState): KioskState {
  const end = Date.now();
  const session = { ...s.session, end };
  return { ...s, session, history: [session, ...s.history].slice(0, 30) };
}

export function reducer(s: KioskState, a: Action): KioskState {
  switch (a.type) {
    /* 전역 설정 */
    case 'LANG': return a.lang === s.lang ? s : bump(touch({ ...s, lang: a.lang }), 'langSwitch');
    case 'THEME': return { ...s, theme: a.theme };
    case 'LOW_REACH': return { ...s, lowReach: !s.lowReach };
    case 'ZOOM': return { ...s, zoom: !s.zoom };
    case 'VOICE': return { ...s, voice: !s.voice };
    case 'TOAST': return { ...s, toast: a.toast ? { kind: a.toast.kind, at: Date.now() } : null };
    case 'HELP': return { ...bump(touch(s), 'helps'), toast: { kind: 'help', at: Date.now() } };

    /* 1단계 */
    /* 0단계 → 1단계: 서비스 메뉴에서 과업 선택 */
    case 'MODE': {
      if (a.mode === s.mode && s.step !== 0) return s;
      return touch({ ...s, ...baseFlow(), step: 1, mode: a.mode, session: { ...s.session, mode: a.mode } });
    }
    case 'SELECT_CARD':  // 교통카드 구매: 상품 선택 → 2단계 결제
      return { ...touch(s), step: 2, editing: null, buycard: { productId: a.productId }, pay: idlePay(), session: { ...s.session, amount: a.price } };
    case 'REFUND_OPTION': return { ...touch(s), refund: { ...s.refund, option: a.option } };
    case 'REFUND_TICKET_IN': // 승차권 투입 → 즉시 3단계 완료
      return { ...s, step: 3, refund: { ...s.refund, ticketInserted: true }, done: { collected: false, change: a.option === 'deposit' ? 500 : 0, collectedAt: null }, session: { ...s.session, payDoneAt: Date.now() } };
    case 'TOUCH': return touch(s);
    /* v4.1 — 언어 = 시작 버튼. 안 A는 고른 할 일(기본 승차권)로 바로, 안 B는 '무엇을 할까요?'로 */
    case 'START': {
      let n = touch(a.lang === s.lang ? s : bump({ ...s, lang: a.lang }, 'langSwitch'));
      n = { ...n, settingsOpen: false };
      if (s.config.homeFlow === 'A') return reducer(n, { type: 'MODE', mode: s.entryTask });
      if (s.config.homeFlow === 'C') return reducer(n, { type: 'MODE', mode: 'ticket' });
      return { ...n, entry: 'task' };
    }
    /* v4.2 안 C — 오른쪽 위 pill에서 언어를 고르면 그 언어로 바뀌고 [시작하기]가 나타난다(아직 시작하지 않음) */
    case 'PICK_LANG': {
      const n = a.lang === s.lang ? touch(s) : bump(touch({ ...s, lang: a.lang }), 'langSwitch');
      return { ...n, langPicked: true };
    }
    case 'ENTRY_TASK': return touch({ ...s, entryTask: a.task });
    case 'SETTINGS': return { ...s, settingsOpen: a.open ?? !s.settingsOpen };
    case 'CONFIG': return { ...s, config: { ...s.config, ...a.patch } };
    /* 카드 단말기 앞에서 현금으로 바꾸기 — 카드를 아직 넣지 않았을 때만(넣은 뒤에는 결제 처리 중) */
    case 'SWITCH_TO_CASH': {
      if (s.step !== 2 || s.pay.method !== 'card' || s.pay.phase !== 'waiting') return s;
      return reducer({ ...s, pay: idlePay() }, { type: 'PAY', event: { type: 'CHOOSE', method: 'cash' } });
    }
    /* 출발역·환승역·도착역 — 현재 활성 칸(slot)에 역을 넣는다 */
    case 'SET_SLOT': {
      // 환승역 칸은 실제로 환승이 필요한 구간(출발·도착 확정 + 최단 경로에 환승 1회 이상)에서만 열린다
      if (a.slot === 'via' && !viaAvailability(s.ticket).ok) return s;
      return touch({ ...s, slot: a.slot });
    }
    case 'PICK': {
      const n = touch(s);
      // UI에서 비활성 카드를 눌렀거나, 비정상 경로로 들어온 선택은 상태를 바꾸지 않는다(이중 방어)
      if (!checkCandidate(n.slot, a.id, n.ticket).ok) return n;
      let tk: TicketState = { ...n.ticket };
      if (n.slot === 'origin') tk.originId = a.id;
      if (n.slot === 'dest') tk.destId = a.id;
      if (n.slot === 'via') tk.viaId = a.id;
      if (n.slot !== 'via' && tk.viaId === a.id) tk.viaId = null; // 환승역을 출발/도착으로 고르면 환승 지정 해제
      if (n.slot !== 'via') tk = dropInvalidVia(tk);                // 직통 구간이 되면 환승역 자동 해제
      const plan = planTrip({ ...tk, fareType: n.mode === 'senior' ? 'senior' : 'adult' });
      const session = { ...n.session, origin: tk.originId, via: tk.viaId, dest: tk.destId, count: tk.count };
      // 출발·도착이 모두 정해지고 검증을 통과하면 곧바로 2단계로
      if (tk.originId && tk.destId && plan.ok) {
        return { ...n, ticket: tk, step: 2, editing: null, slot: 'dest', pay: idlePay(), session };
      }
      // 아직 비어 있는 칸이 있으면 그 칸으로 자동 이동(출발 → 도착 순)
      return { ...n, ticket: tk, slot: nextEmptySlot(tk) ?? n.slot, session };
    }
    case 'CLEAR_VIA': {
      const n = touch(s);
      const tk = { ...n.ticket, viaId: null };
      const back = n.editing === 'via' && tk.originId && tk.destId && planTrip(tk).ok;
      return { ...n, ticket: tk, ...(back ? { step: 2, editing: null } : {}), slot: nextEmptySlot(tk) ?? 'dest', session: { ...n.session, via: null } };
    }
    case 'SWAP': {
      const n = touch(s);
      const { originId, destId } = n.ticket;
      if (!originId || !destId) return n;
      const tk = dropInvalidVia({ ...n.ticket, originId: destId, destId: originId });
      return { ...n, ticket: tk, session: { ...n.session, origin: tk.originId, via: tk.viaId, dest: tk.destId } };
    }
    case 'CARD_PLACED': // 교통카드를 리더에 올림 (모의 잔액)
      return { ...s, charge: { ...s.charge, cardPlaced: true, balance: a.balance } };
    case 'SELECT_AMOUNT':
      if (!chargeAllowed(s.charge.balance, a.amount)) return s; // 충전 후 잔액 한도 초과 — 화면에서도 비활성
      return {
        ...touch(s), step: 2, editing: null,
        charge: { ...s.charge, amount: a.amount },
        pay: idlePay(),
        session: { ...s.session, amount: a.amount, firstClickAt: s.session.firstClickAt ?? Date.now() },
      };

    /* 2단계 — 항목별 수정(Edit): 처음부터 재시작하지 않고 해당 항목만 다시 선택 */
    case 'EDIT': {
      const n = bump(touch(s), 'edits');
      if (a.field === 'count') {
        const count = Math.min(5, Math.max(1, s.ticket.count + a.delta));
        return { ...n, ticket: { ...s.ticket, count }, session: { ...n.session, count } };
      }
      if (a.field === 'via' && !viaAvailability(s.ticket).ok) return s; // 직통 구간: 환승역 수정 진입 차단
      const slot: SlotId = a.field === 'amount' ? s.slot : a.field;
      return { ...n, step: 1, editing: a.field, slot, pay: idlePay() };
    }
    case 'CANCEL_EDIT': return { ...s, step: 2, editing: null, slot: 'dest' };
    case 'BACK': {
      if (locked(s)) return s;
      const n = bump(s, 'backs');
      // 1단계 → 첫 화면. 안 B는 언어를 이미 골랐으므로 '무엇을 할까요?'로 돌아간다
      // 안 C는 언어를 이미 골랐으므로 [시작하기]가 보이는 첫 화면으로 돌아간다
      if (s.step === 1) return { ...n, ...baseFlow(), step: 0, entry: s.config.homeFlow === 'B' ? 'task' : 'lang', langPicked: s.config.homeFlow === 'C' };
      if (s.step === 0) return s.entry === 'task' ? { ...n, entry: 'lang' } : s;
      return { ...n, step: 1, editing: null, slot: nextEmptySlot(s.ticket) ?? 'dest', pay: idlePay() };
    }
    /* 결제 — 모든 전이는 lib/payment.js의 payReducer가 결정한다 */
    case 'PAY': {
      const total = orderTotal(s);
      // v4.4: 모든 서비스에서 카드·휴대폰과 현금을 모두 받는다(작성자 결정 — 조사한 실제 기계는 선불카드 충전이 현금만, 문서 §9-9 참고)
      const ev: PayEvent = a.event.type === 'CARD_RESULT' && a.event.result == null ? { ...a.event, result: s.sim.cardResult } : a.event;
      const pay = payReducer(s.pay, ev, { total });
      if (pay === s.pay) return s; // 허용되지 않은 사건(연타, 순서 어긋남)은 무시
      let n: KioskState = { ...s, pay };
      if (ev.type === 'CHOOSE') n = { ...touch(n), session: { ...n.session, method: ev.method, guideAt: Date.now(), slotFoundAt: null } };
      if (ev.type === 'CARD_RESULT' && pay.error) {
        // 실패 시나리오는 1회만 적용 — 다른 카드로 다시 시도하면 승인된다(오류 복구 과업)
        n = { ...n, sim: { ...n.sim, cardResult: 'approve' }, session: { ...n.session, payErrors: n.session.payErrors + 1 } };
      }
      if (pay.phase === 'done') {
        return { ...n, step: 3, done: { collected: false, change: changeDue(pay, total), collectedAt: null }, session: { ...n.session, payDoneAt: Date.now() } };
      }
      return n;
    }
    case 'SLOT_FOUND':
      return s.session.slotFoundAt ? s : { ...s, session: { ...s.session, slotFoundAt: Date.now() } };
    case 'WRONG_DEVICE':
      return { ...bump(touch(s), 'wrongDevice'), toast: { kind: 'wrong', at: Date.now() } };
    case 'SIM': {
      // 연구자 패널의 <select>에서 오는 값은 문자열이므로 런타임에서 한 번 더 검사한다
      if (a.key === 'cardResult') return isCardResult(a.value) ? { ...s, sim: { ...s.sim, cardResult: a.value } } : s;
      return a.value === 'random' || a.value === 'nearLimit' ? { ...s, sim: { ...s.sim, balance: a.value } } : s;
    }
    case 'IDLE_TIMEOUT': {
      const session: Session = { ...s.session, idleResets: s.session.idleResets + 1, cancels: s.session.cancels + 1, end: Date.now(), abandoned: true, timedOut: true };
      const history = s.session.firstClickAt ? [session, ...s.history].slice(0, 30) : s.history;
      // v4.4.4: 무조작으로 처음 화면에 돌아가면 다음 사람을 위해 기본 한국어로(앞사람이 고른 언어를 남기지 않음).
      // [처음으로]는 같은 사람이 누르므로 고른 언어를 그대로 둔다(HOME)
      return { ...s, ...baseFlow(), lang: 'ko', toast: null, history, session: newSession() };
    }

    /* 3단계 */
    case 'COLLECTED':
      return finish({ ...s, done: { ...s.done, collected: true, collectedAt: Date.now() } });

    /* 처음으로 */
    case 'HOME': {
      if (locked(s) && !a.force) return s; // 연구자 패널의 [새 과업 시작]만 강제 초기화(force) 가능
      const abandoned = !s.session.end && s.session.firstClickAt;
      const history = abandoned ? [{ ...s.session, cancels: s.session.cancels + 1, end: Date.now(), abandoned: true }, ...s.history].slice(0, 30) : s.history;
      return { ...s, ...baseFlow(), toast: null, settingsOpen: false, history, session: newSession() };
    }
    case 'CLEAR_HISTORY': return { ...s, history: [] };
    default: {
      // 모든 액션을 처리했는지 컴파일러가 확인한다 — 새 액션을 추가하고 case를 빠뜨리면 여기서 타입 오류
      const unhandled: never = a;
      void unhandled;
      return s;
    }
  }
}

/** 승차권 경로 계획(입력이 바뀔 때마다 다시 계산) */
export const ticketPlan = (state: Pick<KioskState, 'ticket' | 'mode'>): TripPlan => planTrip({ ...state.ticket, fareType: state.mode === 'senior' ? 'senior' : 'adult' });

/** 결제할 금액 — 리듀서(결제 상태 기계)와 화면이 같은 값을 쓰도록 한 곳에서 계산 */
export function orderTotal(state: Pick<KioskState, 'ticket' | 'mode' | 'charge' | 'buycard'>, plan: TripPlan | null = null): number {
  if (state.mode === 'ticket' || state.mode === 'senior') {
    const q = plan ?? ticketPlan(state);
    return q.ok ? (q.fare + q.deposit) * state.ticket.count : 0;
  }
  if (state.mode === 'charge') return state.charge.amount ?? 0;
  if (state.mode === 'buycard') return CARD_PRODUCTS.find((c) => c.id === state.buycard.productId)?.price ?? 0;
  return 0;
}

/** useKiosk()가 돌려주는 값 — 화면 컴포넌트가 쓰는 파생 값과 언어 헬퍼 */
export interface KioskContextValue {
  state: KioskState;
  dispatch: Dispatch<Action>;
  /** 화면 언어 사전 */
  t: Dict;
  /* v4.4.5(멘토 최종 피드백): 화면 글자는 고른 언어 하나로 — 버튼 · 제목 옆에 다른 언어를 함께 쓰던 보조 표기(alt)를 없앴다.
     역명 아래 보조 역명(stationSub)만 고유명사 이중 표기로 남긴다. */
  dest: Station | null;
  origin: Station | null;
  via: Station | null;
  viaAvail: ViaAvailability;
  plan: TripPlan;
  /** 검증을 통과한 계획(통과 못 하면 null) */
  quote: TripPlanOk | null;
  total: number;
  isTicket: boolean;
  /** v4.1: 화면 아래 장치의 왼→오 순서(현장 확인 속성 hwOrder·coin 반영) */
  order: DeviceId[];
  product: CardProduct | null;
  name: (st: Station) => string;
  sub: (st: Station) => string;
  line: (n: LineId) => string;
  pick: (o: Partial<Localized> | null | undefined) => string;
}

const Ctx = createContext<KioskContextValue | null>(null);

export function KioskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initial);
  // 화면 언어를 문서 언어에도 반영 — 화면 낭독기가 일본어·중국어를 한국어 발음으로 읽지 않게 한다(WCAG 3.1.1)
  useEffect(() => { document.documentElement.lang = HTML_LANG[state.lang] ?? 'ko'; }, [state.lang]);
  const value = useMemo(() => {
    const t = DICT[state.lang];
    // 이중 표기(보조 언어): 한국어 화면 → 영어, 영어 화면 → 한국어, 일·중 화면 → 영어(국제 공용 보조 표기)
    const { originId, viaId, destId } = state.ticket;
    const dest = (destId && STATION_BY_ID[destId]) || null;
    const origin = (originId && STATION_BY_ID[originId]) || null;
    const via = (viaId && STATION_BY_ID[viaId]) || null;
    const viaAvail = viaAvailability(state.ticket); // 환승역 칸/칩 활성 여부 — UI는 이 값 하나만 본다
    const isTicket = state.mode === 'ticket' || state.mode === 'senior';
    const plan = ticketPlan(state); // 입력이 바뀔 때마다 즉시 재계산·검증
    const q = plan.ok ? plan : null;
    const product = CARD_PRODUCTS.find((c) => c.id === state.buycard.productId) ?? null;
    const total = orderTotal(state, plan);
    const lang = state.lang;
    const ctx: KioskContextValue = {
      state, dispatch, t, dest, origin, via, viaAvail, plan, quote: q, total, isTicket, product, order: deviceOrder(state.config),
      name: (st: Station) => stationName(st, lang), sub: (st: Station) => stationSub(st, lang), line: (n: LineId) => lineName(n, lang), pick: (o: Partial<Localized> | null | undefined) => pickLang(o, lang),
    };
    return ctx;
  }, [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** 키오스크 상태 훅 — Provider 밖에서 부르면(설정 실수) 바로 예외로 알린다 */
export function useKiosk(): KioskContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useKiosk()는 <KioskProvider> 안에서만 쓸 수 있습니다');
  return v;
}

/** 현재 상태에서 '불이 켜져야 하는' 물리 장치 (화면-하드웨어 시각 동기화의 단일 진실 공급원) */
export function activeDevice(s: Pick<KioskState, 'mode' | 'step' | 'refund' | 'charge' | 'pay' | 'done'>): DeviceId | null {
  if (s.mode === 'refund' && s.step === 1 && s.refund.option && !s.refund.ticketInserted) return 'outlet'; // 승차권 투입구(배출구 겸용)
  if (s.mode === 'charge' && s.step === 1 && !s.charge.cardPlaced) return 'reader';
  if (s.step === 2 && s.pay.method === 'card' && ['waiting', 'takeCard', 'returnCard'].includes(s.pay.phase)) return 'card';
  if (s.step === 2 && s.pay.method === 'cash' && s.pay.phase === 'waiting') return 'bill';
  if (s.step === 2 && s.pay.phase === 'returnCash') return 'outlet'; // 취소한 현금은 배출구로 돌려준다
  if (s.step === 3 && !s.done.collected) return s.mode === 'charge' ? 'reader' : 'outlet';
  return null;
}

/** v4.1: 지금 불이 켜지는 장치 모두 — 현금은 지폐·동전 투입구가 함께 켜진다(동전 칸이 있을 때) */
export function litDevices(s: Parameters<typeof activeDevice>[0] & Pick<KioskState, 'config'>): DeviceId[] {
  const d = activeDevice(s);
  if (!d) return [];
  return d === 'bill' ? cashDevices(s.config) : [d];
}
