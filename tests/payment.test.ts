/**
 * [회귀 테스트 ⑨] 결제 상태 기계 lib/payment.ts — 승인 · 거절 · 잔액 부족 · 읽기 오류 · 현금 취소 · 충전 한도 (v2.3 신규)
 */
import { describe, expect, it } from 'vitest';
import {
  payReducer, idlePay, changeDue, canEditOrder, isPayBusy, chargeAllowed,
  CARD_RESULTS, CHARGE_MAX_BALANCE, PAY_ERROR_KEY,
} from '../src/lib/payment';
import { DICT } from '../src/data/i18n';
import { LANGS_ALL } from './helpers';
import type { PayErrorCode, PayEvent, PayState } from '../src/types';

const ctx = { total: 4700 };
const run = (pay: PayState, ...events: PayEvent[]) => events.reduce((p, e) => payReducer(p, e, ctx), pay);
const card = () => run(idlePay(), { type: 'CHOOSE', method: 'card' });
const cash = () => run(idlePay(), { type: 'CHOOSE', method: 'cash' });

describe('카드 결제', () => {
  it('승인: waiting → reading → approved → takeCard → done', () => {
    const phases: string[] = [];
    let p = card(); phases.push(p.phase);
    const events: PayEvent[] = [{ type: 'CARD_INSERTED' }, { type: 'CARD_RESULT', result: 'approve' }, { type: 'EJECT' }, { type: 'CARD_TAKEN' }];
    for (const e of events) {
      p = payReducer(p, e, ctx); phases.push(p.phase);
    }
    expect(phases).toEqual(['waiting', 'reading', 'approved', 'takeCard', 'done']);
    expect(changeDue(p, ctx.total)).toBe(0);
  });

  it.each(['declined', 'insufficient', 'readError'] as const)('실패(%s): 카드를 돌려주고, 카드를 빼면 결제 수단을 다시 고른다', (result) => {
    let p = run(card(), { type: 'CARD_INSERTED' }, { type: 'CARD_RESULT', result });
    expect(p).toMatchObject({ phase: 'returnCard', error: result });
    expect(isPayBusy(p)).toBe(true);
    expect(canEditOrder(p)).toBe(false);
    p = payReducer(p, { type: 'CARD_TAKEN' }, ctx);
    expect(p).toMatchObject({ method: null, phase: 'idle', error: result });
    expect(canEditOrder(p)).toBe(true);
    // 다시 고르면 오류 안내가 지워진다
    expect(payReducer(p, { type: 'CHOOSE', method: 'cash' }, ctx).error).toBeNull();
  });

  it('알 수 없는 결과 코드는 거절로 처리한다', () => {
    // @ts-expect-error — 타입 시스템은 없는 결과 코드를 거부한다(컴파일 방어). 아래는 타입을 우회한 입력에 대한 런타임 방어 검사
    const unknown: PayEvent = { type: 'CARD_RESULT', result: '???' };
    expect(run(card(), { type: 'CARD_INSERTED' }, unknown).error).toBe('declined');
  });

  it('실패 코드마다 4개 언어 안내 문구가 있다', () => {
    const codes = [...CARD_RESULTS.filter((r) => r !== 'approve'), 'cashReturned'] as PayErrorCode[];
    for (const code of codes) {
      for (const lang of LANGS_ALL) expect(DICT[lang][PAY_ERROR_KEY[code]], `${lang}.${code}`).toBeTruthy();
    }
  });
});

describe('현금 결제', () => {
  it('금액이 채워지면 발급, 거스름돈 계산', () => {
    let p = run(cash(), { type: 'CASH', amount: 1000 });
    expect(p).toMatchObject({ phase: 'waiting', inserted: 1000 });
    p = run(p, { type: 'CASH', amount: 5000 });
    expect(p).toMatchObject({ phase: 'issuing', inserted: 6000 });
    p = run(p, { type: 'CASH_ISSUED' });
    expect(p.phase).toBe('done');
    expect(changeDue(p, ctx.total)).toBe(1300);
  });

  it('넣은 뒤 취소하면 배출구로 돌려주고, 가져가면 다시 고른다', () => {
    let p = run(cash(), { type: 'CASH', amount: 1000 }, { type: 'CASH_CANCEL' });
    expect(p).toMatchObject({ phase: 'returnCash', returned: 1000 });
    p = run(p, { type: 'CASH_TAKEN' });
    expect(p).toMatchObject({ phase: 'idle', method: null, inserted: 0, error: 'cashReturned', returned: 1000 });
  });

  it('돈을 넣지 않았으면 취소할 것이 없다(대신 결제 수단 바꾸기)', () => {
    const p = cash();
    expect(payReducer(p, { type: 'CASH_CANCEL' }, ctx)).toBe(p);
    expect(payReducer(p, { type: 'RESET' }, ctx)).toEqual(idlePay());
  });

  it('돈을 넣은 뒤에는 결제 수단을 바꿀 수 없다', () => {
    const p = run(cash(), { type: 'CASH', amount: 1000 });
    expect(payReducer(p, { type: 'RESET' }, ctx)).toBe(p);
  });

  it('0원·음수 투입은 무시한다', () => {
    const p = cash();
    expect(payReducer(p, { type: 'CASH', amount: 0 }, ctx)).toBe(p);
    expect(payReducer(p, { type: 'CASH', amount: -1000 }, ctx)).toBe(p);
  });
});

describe('잘못된 순서의 사건은 상태를 바꾸지 않는다 (연타·경쟁 상태 방어)', () => {
  const cases: [string, PayState, PayEvent][] = [
    ['결제 수단 없이 카드 투입', idlePay(), { type: 'CARD_INSERTED' }],
    ['처리 중에 다시 투입', run(card(), { type: 'CARD_INSERTED' }), { type: 'CARD_INSERTED' }],
    ['결과 전에 배출', run(card(), { type: 'CARD_INSERTED' }), { type: 'EJECT' }],
    ['현금 결제 중 카드 회수', cash(), { type: 'CARD_TAKEN' }],
    ['카드 결제 중 현금 투입', card(), { type: 'CASH', amount: 1000 }],
    ['진행 중에 결제 수단 다시 선택', card(), { type: 'CHOOSE', method: 'cash' }],
    ['반환할 현금이 없는데 가져가기', cash(), { type: 'CASH_TAKEN' }],
    // 존재하지 않는 사건 이름은 컴파일 단계에서 거부된다 — 런타임 방어만 따로 검사하려고 타입을 우회한다
    ['알 수 없는 사건', card(), { type: 'NOPE' } as unknown as PayEvent],
  ];
  it.each(cases)('%s', (_, p, e) => expect(payReducer(p, e, ctx)).toBe(p));
});

describe('충전 한도 (잔액 50만 원)', () => {
  it.each([
    [0, 50000, true],
    [450000, 50000, true],
    [450001, 50000, false],
    [CHARGE_MAX_BALANCE - 5000, 5000, true],
    [CHARGE_MAX_BALANCE - 5000, 10000, false],
    [1000, 0, false],
  ])('잔액 %i + 충전 %i → %s', (balance, amount, ok) => expect(chargeAllowed(balance, amount)).toBe(ok));
});
