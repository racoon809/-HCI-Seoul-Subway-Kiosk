import { PAY_ERROR_KEY } from './payment';
import { CARD_PRODUCTS, type Dict, type TextKey } from '../data/i18n';
import { STATION_BY_ID, stationName } from '../data/stations';
import type { FieldConfig, Flow, KioskState, Lang, Mode, PayPhase, PayState, RefundOption } from '../types';
import { deviceOrder } from './hw';
import { outletWhere, payGuide } from './payGuide';

/**
 * 안내 문구 결정 (순수 함수) — v2.3 · v2.4 타입 적용
 * 화면의 물리 조작 안내(PhysicalGuide)와 음성 안내(useVoiceGuide)가 같은 함수를 써서
 * "화면에 보이는 말"과 "들리는 말"이 어긋나지 않게 한다.
 */

const CARD_GUIDE: Partial<Record<PayPhase, TextKey>> = {
  waiting: 'guideCard', reading: 'statusReading', approved: 'statusApproved', takeCard: 'guideTakeCard', returnCard: 'guideReturnCard',
};
const CASH_GUIDE: Partial<Record<PayPhase, TextKey>> = { issuing: 'cashDone', returnCash: 'guideReturnCash' };

/** 결제 단계별 안내 문구의 사전 키 (반환 타입이 TextKey라 존재하지 않는 키를 돌려줄 수 없다) */
export function guideKey(pay: Pick<PayState, 'method' | 'phase'>): TextKey {
  if (pay.method === 'card') return CARD_GUIDE[pay.phase] ?? 'guideChoose';
  if (pay.method === 'cash') return CASH_GUIDE[pay.phase] ?? 'guideCash';
  return 'guideChoose';
}

/** 결제 실패·반환 문구 (없으면 '') */
export function payErrorText(pay: Pick<PayState, 'error' | 'returned'>, t: Dict): string {
  if (!pay.error) return '';
  const msg = t[PAY_ERROR_KEY[pay.error]];
  return typeof msg === 'function' ? msg(pay.returned) : msg;
}

const oneLine = (s: string | null | undefined) => String(s ?? '').replace(/\s*\n\s*/g, ' ').trim();

export interface VoiceContext {
  t: Dict;
  total: number;
  destName: string;
  /** v2.6: 기본 출발역 이름(음성으로 '출발역은 ○○입니다'를 먼저 알린다). 없으면 생략 */
  originName?: string;
}

/**
 * 음성 안내 대본 — 단계 제목만 읽던 v2.2와 달리, 지금 해야 할 행동까지 읽는다.
 * v2.5: "1단계, 목적지 선택" 같은 단계 머리말은 읽지 않는다(지금 할 일만 읽는다).
 *       단계 이름은 화면 낭독기용 라벨(App.tsx의 main aria-label)에만 남는다.
 * @param state 전역 상태(과업 흐름 부분만 필요)
 */
/** 음성 대본이 받는 상태 — v4.3: 첫 화면 하위 화면(entry·langPicked)과 현장 확인 속성(config)까지 */
export type ScriptState = Pick<Flow, 'step' | 'mode' | 'slot' | 'charge' | 'ticket' | 'pay'>
  & Partial<Pick<Flow, 'entry' | 'langPicked'>> & { config?: FieldConfig };

/**
 * v4.3 첫 화면(STEP 0) 대본 — 화면에 보이는 질문과 같다.
 *   안 C: 고르기 전 "오른쪽 위에서 언어를 고르세요" → 고른 뒤 "어디로 가시나요? 도착역만 고르면 됩니다. 시작하기를 눌러 주세요."
 *   안 B: 언어 타일 = 시작(menuTitle) → W1.5 "무엇을 할까요? 승차권 사기, 교통카드 충전"
 */
function startScript(state: ScriptState, t: Dict): string {
  if (state.entry === 'task') return [t.taskTitle, t.taskTicket, t.taskCharge].map(oneLine).join(' ');
  const flowC = state.config ? state.config.homeFlow === 'C' : !!state.langPicked;
  if (!flowC) return t.menuTitle;
  return state.langPicked ? [t.startTitle, t.startSub, t.voiceStart].map(oneLine).join(' ') : t.langPickTitle;
}

/**
 * v4.3 결제(STEP 2) 대본 — 화면(W3·W4)과 같은 함수(lib/payGuide.ts)에서 문장을 받는다.
 *   W3 수단 고르기 전: "결제 방식을 선택해주세요. 카드·휴대폰, 현금 모두 쓸 수 있습니다" (v4.4: 모든 서비스 공통)
 *   W4 기다리는 중: 질문 → 방법 줄(현금은 "1번 칸, …" — 번호 = 기계 그림의 칸 번호, hwOrder를 따름) → 해외 카드 안내 → 노란 불 위치
 *   그 밖: 진행 문구(읽는 중·발급 중·카드를 뽑아 주세요…) — 현금 발급·반환이면 배출구 위치를 덧붙인다
 */
export function payVoiceLines(state: Pick<ScriptState, 'pay' | 'mode' | 'config'>, t: Dict): string[] {
  const { pay, config } = state;
  // v4.4: 화면 질문과 같은 말 + 모든 서비스에서 카드·휴대폰·현금 모두 가능
  if (!pay.method) return [t.payQuestion, t.voicePayChoice];
  if (!config) return [t[guideKey(pay)] as string];
  const g = payGuide({ pay, config, mode: state.mode }, t);
  const cash = pay.method === 'cash';
  if (pay.phase !== 'waiting') {
    const lines = [t[guideKey(pay)] as string];
    if (cash && (pay.phase === 'issuing' || pay.phase === 'returnCash')) lines.push(t.rowOut(g.outlet));
    return lines;
  }
  const rows = g.rows.map((r) => (cash && r.n != null ? `${fillVoice(t.voiceSlot, { n: r.n })} ${r.text}` : r.text));
  return [g.question, ...rows, ...(!cash && config.foreignCard === 'fail' ? [t.cardFailNote] : []), g.band];
}

export function voiceScript(state: ScriptState, { t, total, destName, originName = '' }: VoiceContext): string {
  if (state.step === 0) return startScript(state, t);
  const isTicket = state.mode === 'ticket' || state.mode === 'senior';
  const parts: string[] = [];
  if (state.step === 1) {
    // v2.6: 도착역을 고를 차례이고 출발역이 기본값으로 정해져 있으면 "출발역은 잠실입니다"를 먼저 읽는다
    if (isTicket && state.slot === 'dest' && !state.ticket.destId && originName) parts.push(fillVoice(t.voiceOriginPreset, { station: originName }).replace(/[.。]$/, '')); // 이어 읽기('. ')와 마침표가 겹치지 않게
    if (isTicket) parts.push(state.slot === 'origin' ? t.pickingOrigin : state.slot === 'via' ? t.pickingVia : t.pickingDest);
    else if (state.mode === 'charge') parts.push(state.charge.cardPlaced ? t.chooseAmount : t.chargeTitle);
    else if (state.mode === 'buycard') parts.push(t.buyTitle, t.buyPrompt);
    else if (state.mode === 'refund') parts.push(t.refundTitle, t.refundPrompt);
  }
  if (state.step === 2) {
    if (isTicket && destName) parts.push(t.confirmLine(destName, state.ticket.count, total));
    else parts.push(`${t.total} ${t.won(total)}`);
    const err = payErrorText(state.pay, t);
    if (err) parts.push(err);
    parts.push(...payVoiceLines(state, t));
  }
  if (state.step === 3) {
    parts.push(isTicket ? t.doneTitle : state.mode === 'charge' ? t.chargeDoneTitle : state.mode === 'refund' ? t.refundTitle : t.buyTitle);
    parts.push(state.mode === 'charge' ? t.chargeTake : isTicket ? t.doneTake : state.mode === 'refund' ? t.refundDone : t.buyCardDone);
  }
  return parts.map(oneLine).filter(Boolean).join('. ');
}

/* ───────────────────── v2.5 · 선택 직후 동적 음성 안내 ─────────────────────
 * voiceScript는 "지금 화면 전체"를 읽는다(음성을 켠 순간·언어를 바꾼 순간·단계가 바뀐 순간).
 * voiceAnnouncement는 직전 상태와 지금 상태를 비교해 "방금 사용자가 바꾼 것"을 실제 값(역명·매수·금액·결제 수단)으로 읽는다.
 * 문장 틀은 모두 사전(i18n.ts)의 voice* 템플릿이며, 이 파일은 값을 채우고 순서만 정한다.
 */

/** {이름} 자리표시자를 채운다. 값이 없는 자리표시자는 개발 중 바로 드러나도록 예외를 던진다 */
export function fillVoice(template: string, vars: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = vars[k];
    if (v === undefined) throw new Error(`음성 템플릿 자리표시자 {${k}}에 값이 없습니다: "${template}"`);
    return String(v);
  });
}

/** 템플릿에 쓰인 자리표시자 이름 집합 (4개 언어 템플릿이 같은 값을 받는지 검사할 때 사용) */
export const voicePlaceholders = (template: string): string[] =>
  [...new Set([...template.matchAll(/\{(\w+)\}/g)].map((m) => m[1] ?? ''))].sort();

/**
 * 역명 + "역/Station/駅/站". 이미 역 이름에 포함되어 있으면(서울역 · Seoul Station) 다시 붙이지 않는다.
 * 일·중 화면의 역명은 로마자 표기라 'Seoul Station' 뒤에 駅·站을 붙이지 않는다.
 */
export function voiceStationName(id: string | null, lang: Lang, t: Dict): string {
  const st = id ? STATION_BY_ID[id] : undefined;
  if (!st) return '';
  const name = stationName(st, lang);
  return /역$|\sStation$/.test(name) ? name : fillVoice(t.voiceStation, { name });
}

/** 음성 안내가 비교하는 상태 조각 */
export type VoiceFrame = Pick<KioskState, 'voice' | 'lang' | 'step' | 'mode' | 'slot' | 'ticket' | 'charge' | 'buycard' | 'refund' | 'pay' | 'done' | 'entry' | 'langPicked' | 'config'>;

export interface AnnounceContext {
  t: Dict;
  /** 결제할 금액 (orderTotal — 화면의 금액과 같은 값) */
  total: number;
}

const REFUND_LABEL: Record<RefundOption, TextKey> = { deposit: 'refundDeposit', change: 'refundChange', reuse: 'refundReuse' };
const isTicketMode = (m: Mode): boolean => m === 'ticket' || m === 'senior';

/** 문장들을 이어 읽기 — 끝에 마침표가 없으면 붙인다(음성 합성기가 문장 사이를 쉬도록) */
function sentences(parts: readonly (string | null | undefined)[], lang: Lang): string {
  const cjk = lang === 'ja' || lang === 'zh';
  return parts
    .map(oneLine)
    .filter(Boolean)
    .map((p) => (/[.!?。！？…]$/.test(p) ? p : p + (cjk ? '。' : '.')))
    .join(cjk ? '' : ' ');
}

/** 권종 이름: 우대권 화면이면 우대용 1회권, 아니면 일반 1회권 */
const ticketTypeOf = (f: VoiceFrame, t: Dict): string => (f.mode === 'senior' ? t.seniorTicket : t.voiceAdultTicket);

/** 결제할 대상 한 줄 요약 — "강남역행 일반 1회권 2매" · "교통카드 10,000원 충전" · 상품명 */
export function voiceItemSummary(f: VoiceFrame, { t, total }: Pick<AnnounceContext, 't' | 'total'>): string {
  if (isTicketMode(f.mode)) {
    return fillVoice(t.voiceItemTicket, { dest: voiceStationName(f.ticket.destId, f.lang, t), ticketType: ticketTypeOf(f, t), count: f.ticket.count });
  }
  if (f.mode === 'charge') return fillVoice(t.voiceItemCharge, { amount: t.won(f.charge.amount ?? total) });
  const product = CARD_PRODUCTS.find((c) => c.id === f.buycard.productId);
  return product ? oneLine(t[product.key]) : '';
}

const payEnter = (f: VoiceFrame, c: AnnounceContext): string =>
  fillVoice(c.t.voicePayEnter, { item: voiceItemSummary(f, c), amount: c.t.won(c.total) });

/** 3단계(완료)에 들어설 때 읽을 말 */
function doneLines(f: VoiceFrame, c: AnnounceContext): string[] {
  const { t, total } = c;
  if (f.mode === 'refund') return [t.refundTitle, t.refundDone];
  const lines = [fillVoice(t.voicePayDone, { amount: t.won(total) })];
  // v4.3: 배출구 위치(hwOrder로 정해짐)를 화면의 방법 줄과 같은 말로 덧붙인다
  if (isTicketMode(f.mode)) lines.push(t.doneTake, t.rowOut(outletWhere(deviceOrder(f.config), t)));
  if (f.mode === 'charge') lines.push(t.chargeDoneSub(f.charge.balance + (f.charge.amount ?? 0)), t.chargeTake);
  if (f.mode === 'buycard') lines.push(t.buyCardDone);
  if (f.done.change > 0) lines.push(t.change(f.done.change));
  return lines;
}

/** 단계가 바뀌었을 때 */
function onStepChange(prev: VoiceFrame, f: VoiceFrame, c: AnnounceContext): string {
  const { t } = c;
  if (f.step !== 2 && f.step !== 3) return voiceScript(f, { t, total: c.total, destName: '', originName: voiceStationName(f.ticket.originId, f.lang, t) });
  if (f.step === 3) return sentences(doneLines(f, c), f.lang);
  // 2단계(확인 및 결제)로 들어섬 — 방금 고른 것을 먼저 확인시키고, 결제할 내용과 금액을 읽는다
  if (f.mode === 'charge') return sentences([fillVoice(t.voiceChargeSet, { amount: t.won(f.charge.amount ?? c.total) }), ...payVoiceLines(f, t)], f.lang);
  const changed = isTicketMode(f.mode) ? ticketChangeLine(prev, f, t) : '';
  return sentences([changed, payEnter(f, c), ...payVoiceLines(f, t)], f.lang);
}

/** 출발·환승·도착역 변화 한 줄 (없으면 '') */
function ticketChangeLine(prev: VoiceFrame, f: VoiceFrame, t: Dict): string {
  const a = prev.ticket;
  const b = f.ticket;
  const st = (id: string | null) => voiceStationName(id, f.lang, t);
  if (a.originId && a.destId && a.originId === b.destId && a.destId === b.originId) {
    return fillVoice(t.voiceSwapped, { origin: st(b.originId), dest: st(b.destId) });
  }
  if (b.destId && b.destId !== a.destId) return fillVoice(t.voiceDestSet, { station: st(b.destId) });
  if (b.originId && b.originId !== a.originId) return fillVoice(t.voiceOriginSet, { station: st(b.originId) });
  if (b.viaId && b.viaId !== a.viaId) return fillVoice(t.voiceViaSet, { station: st(b.viaId) });
  if (!b.viaId && a.viaId) return t.voiceViaCleared;
  return '';
}

/** 1단계 "지금 고를 칸" 안내 */
const slotPrompt = (f: VoiceFrame, t: Dict): string =>
  f.slot === 'origin' ? t.pickingOrigin : f.slot === 'via' ? t.pickingVia : t.pickingDest;

/** 같은 단계 안에서 결제 상태가 바뀌었을 때 */
function payChangeLines(prev: VoiceFrame, f: VoiceFrame, c: AnnounceContext): string[] {
  const { t, total } = c;
  const a = prev.pay;
  const b = f.pay;
  if (a === b) return [];
  const lines: string[] = [];
  if (b.error && b.error !== a.error) lines.push(payErrorText(b, t));
  if (b.method && b.method !== a.method) lines.push(fillVoice(t.voiceMethodSet, { method: oneLine(b.method === 'cash' ? t.cash : t.payCardPhone) }));
  if (b.method === 'cash' && b.phase === 'waiting' && b.inserted > a.inserted) {
    lines.push(fillVoice(t.voiceCashProgress, { inserted: t.won(b.inserted), remaining: t.won(Math.max(0, total - b.inserted)) }));
  } else if (b.phase !== a.phase || b.method !== a.method) {
    lines.push(...payVoiceLines(f, t));
  }
  return lines;
}

/**
 * 직전 상태(prev) → 지금 상태(f)에서 읽을 말. 읽을 것이 없으면 ''.
 * - 음성을 막 켰거나 언어를 바꿨으면 지금 화면 전체(voiceScript)를 읽는다.
 * - 단계가 바뀌면 방금 선택한 값 + 결제할 내용·금액 (단계 번호·이름은 읽지 않는다).
 * - 같은 단계 안에서는 바뀐 값만: 역 선택, 매수, 카드 인식·잔액, 결제 수단, 넣은 금액, 실패 사유.
 * 순수 함수 — 음성 합성·타이머는 hooks/useVoiceGuide.ts가 맡는다.
 */
export function voiceAnnouncement(prev: VoiceFrame | null, f: VoiceFrame, c: AnnounceContext): string {
  const { t } = c;
  if (!f.voice) return '';
  if (!prev || !prev.voice || prev.lang !== f.lang) {
    return voiceScript(f, { t, total: c.total, destName: voiceStationName(f.ticket.destId, f.lang, t), originName: voiceStationName(f.ticket.originId, f.lang, t) });
  }
  if (prev.step !== f.step || prev.mode !== f.mode) return onStepChange(prev, f, c);
  // v4.3: 첫 화면 안에서 하위 화면이 바뀜(안 C 언어를 고름 · 안 B 언어 → 무엇을 할까요?) — 같은 언어를 다시 골라도 읽는다
  if (f.step === 0) {
    return prev.langPicked !== f.langPicked || prev.entry !== f.entry ? voiceScript(f, { t, total: c.total, destName: '' }) : '';
  }

  const lines: string[] = [];
  if (f.step === 1 && isTicketMode(f.mode)) {
    const changed = ticketChangeLine(prev, f, t);
    if (changed || prev.slot !== f.slot) lines.push(changed, slotPrompt(f, t));
  }
  if (f.step === 1 && f.mode === 'charge' && f.charge.cardPlaced && !prev.charge.cardPlaced) {
    lines.push(fillVoice(t.voiceCardRead, { balance: t.won(f.charge.balance) }));
  }
  if (f.step === 1 && f.mode === 'refund' && f.refund.option && f.refund.option !== prev.refund.option) {
    lines.push(fillVoice(t.voiceRefundSet, { option: oneLine(t[REFUND_LABEL[f.refund.option]]) }), t.insertTicket);
  }
  if (f.step === 2) {
    if (isTicketMode(f.mode)) {
      const changed = ticketChangeLine(prev, f, t); // 2단계의 [⇄ 바꾸기]
      if (changed) lines.push(changed);
      if (changed || f.ticket.count !== prev.ticket.count) {
        lines.push(fillVoice(t.voiceCountSet, { ticketType: ticketTypeOf(f, t), count: f.ticket.count, amount: t.won(c.total) }));
      }
    }
    lines.push(...payChangeLines(prev, f, c));
  }
  return sentences(lines, f.lang);
}
