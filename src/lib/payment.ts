/**
 * 결제 상태 기계 (순수 함수) — v2.3 · v2.4 타입 적용
 * ─────────────────────────────────────────────
 * 화면(PayScreen) · 하드웨어(Hardware) · 리듀서(store.jsx)가 모두 이 한 곳의 전이 규칙을 쓴다.
 * 허용되지 않는 사건(event)이 들어오면 같은 객체를 그대로 돌려준다 → 잘못된 버튼 연타·경쟁 상태에도 상태가 깨지지 않는다.
 *
 *  카드:  idle ─CHOOSE→ waiting ─CARD_INSERTED→ reading ─CARD_RESULT(approve)→ approved ─EJECT→ takeCard ─CARD_TAKEN→ done
 *                                                    └─CARD_RESULT(실패)→ returnCard ─CARD_TAKEN→ idle(+error)
 *  현금:  idle ─CHOOSE→ waiting ─CASH(금액 충족)→ issuing ─CASH_ISSUED→ done
 *                          └─CASH_CANCEL(넣은 돈 있음)→ returnCash ─CASH_TAKEN→ idle(+error: cashReturned)
 *  공통:  waiting ─RESET(넣은 돈 없음)→ idle
 */

/** 모의 처리 시간(ms). 화면 타이머는 이 값만 쓴다 */
import type { CardResult, PayErrorCode, PayEvent, PayMethod, PayPhase, PayState } from '../types';

export const PAY_TIMING = Object.freeze({ cardReadMs: 1800, ejectMs: 1100, cashIssueMs: 1500 });

/** 카드 처리 결과 — 연구자 패널에서 다음 1회 결과를 정해 오류 복구 과업을 시험할 수 있다 */
export const CARD_RESULTS: readonly CardResult[] = Object.freeze(['approve', 'declined', 'insufficient', 'readError'] as const);
export const isCardResult = (v: unknown): v is CardResult => CARD_RESULTS.includes(v as CardResult);

/** 실패 코드 → i18n 키 (안내 문구는 화면 언어 사전에서) */
export const PAY_ERROR_KEY = Object.freeze({
  declined: 'payErrDeclined',
  insufficient: 'payErrInsufficient',
  readError: 'payErrRead',
  cashReturned: 'payErrCashReturned',
} as const satisfies Record<PayErrorCode, string>);

export const idlePay = (): PayState => ({ method: null, phase: 'idle', inserted: 0, error: null, returned: 0 });

/** 사용자가 기계에서 무언가를 꺼내야 하거나 처리가 진행 중이라 화면을 떠나면 안 되는 단계 */
export const BUSY_PHASES: readonly PayPhase[] = Object.freeze(['reading', 'approved', 'takeCard', 'issuing', 'returnCard', 'returnCash'] as const);
export const isPayBusy = (pay: Pick<PayState, 'phase'>): boolean => BUSY_PHASES.includes(pay.phase);

/** 결제 수단을 바꾸거나 거래 내용을 수정해도 되는가(돈·카드가 기계 안에 없을 때만) */
export const canEditOrder = (pay: Pick<PayState, 'inserted' | 'phase'>): boolean => pay.inserted === 0 && ['idle', 'waiting'].includes(pay.phase);

const PAY_METHODS: readonly PayMethod[] = ['card', 'cash'];

/**
 * @param pay 현재 결제 상태
 * @param ev  사건 (판별 유니온 PayEvent — 없는 사건 이름은 컴파일 오류)
 * @param ctx 결제할 금액
 * @returns 다음 결제 상태 (전이가 없으면 같은 객체)
 *
 * 런타임 검사(method·amount·total 범위)는 타입과 별개로 유지한다 — UI 밖(연구자 패널·테스트·향후 단말 어댑터)에서
 * 들어오는 값은 타입을 우회할 수 있기 때문이다.
 */
export function payReducer(pay: PayState, ev: PayEvent, { total }: { total: number }): PayState {
  switch (ev.type) {
    case 'CHOOSE':
      if (pay.phase !== 'idle' || !PAY_METHODS.includes(ev.method) || !(total >= 0)) return pay;
      return { ...idlePay(), method: ev.method, phase: 'waiting' };
    case 'RESET':
      if (pay.phase !== 'waiting' || pay.inserted > 0) return pay;
      return idlePay();
    case 'CARD_INSERTED':
      if (pay.method !== 'card' || pay.phase !== 'waiting') return pay;
      return { ...pay, phase: 'reading', error: null };
    case 'CARD_RESULT':
      if (pay.method !== 'card' || pay.phase !== 'reading') return pay;
      if (ev.result === 'approve') return { ...pay, phase: 'approved' };
      return { ...pay, phase: 'returnCard', error: isCardResult(ev.result) ? ev.result : 'declined' };
    case 'EJECT':
      if (pay.method !== 'card' || pay.phase !== 'approved') return pay;
      return { ...pay, phase: 'takeCard' };
    case 'CARD_TAKEN':
      if (pay.method !== 'card') return pay;
      if (pay.phase === 'takeCard') return { ...pay, phase: 'done' };
      if (pay.phase === 'returnCard') return { ...idlePay(), error: pay.error }; // 실패 안내는 남기고 결제 수단 다시 선택
      return pay;
    case 'CASH': {
      if (pay.method !== 'cash' || pay.phase !== 'waiting' || !(ev.amount > 0)) return pay;
      const inserted = pay.inserted + ev.amount;
      return { ...pay, inserted, phase: inserted >= total ? 'issuing' : 'waiting' };
    }
    case 'CASH_ISSUED':
      if (pay.method !== 'cash' || pay.phase !== 'issuing') return pay;
      return { ...pay, phase: 'done' };
    case 'CASH_CANCEL':
      if (pay.method !== 'cash' || pay.phase !== 'waiting' || pay.inserted === 0) return pay;
      return { ...pay, phase: 'returnCash', returned: pay.inserted };
    case 'CASH_TAKEN':
      if (pay.phase !== 'returnCash') return pay;
      return { ...idlePay(), error: 'cashReturned', returned: pay.returned };
    default:
      return pay;
  }
}

/** 결제가 끝났을 때 돌려줄 거스름돈 */
export const changeDue = (pay: PayState, total: number): number => (pay.method === 'cash' ? Math.max(0, pay.inserted - total) : 0);

/* ── 교통카드 충전 한도 ─────────────────────────────
 * 선불 교통카드는 충전 후 잔액이 최대 500,000원을 넘을 수 없다(모의 규칙).
 */
export const CHARGE_MAX_BALANCE = 500000;
export const chargeAllowed = (balance: number, amount: number): boolean => amount > 0 && balance + amount <= CHARGE_MAX_BALANCE;
