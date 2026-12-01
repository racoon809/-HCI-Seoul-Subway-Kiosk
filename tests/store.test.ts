/**
 * [회귀 테스트 ⑦] 상태(reducer) — 출발역 기본값(설치역, v2.6 · v4.4.7부터 잠실) · 칸 자동 이동 · 환승역 칸 잠금
 */
import { describe, expect, it } from 'vitest';
import { reducer, baseFlow, orderTotal, initial, ticketPlan } from '../src/store';
import type { Action, KioskState, PayEvent } from '../src/types';

/** 완전한 초기 상태(v2.4: 이전에는 세션 필드 일부만 흉내 낸 객체였다 — 타입이 생기며 실제 초기 상태를 쓰도록 바꿈) */
const fresh = (): KioskState => { const s = initial(); return { ...s, ...baseFlow(), session: { ...s.session, firstClickAt: 1 } }; };
const run = (s: KioskState, ...actions: Action[]) => actions.reduce(reducer, s);
const start = () => run(fresh(), { type: 'MODE', mode: 'ticket' });

describe('출발역 기본값 = 설치역(v4.4.7: 잠실) (v2.6 · 멘토 피드백)', () => {
  it('초기 상태: 출발역은 잠실, 도착역 칸부터 고른다', () => {
    const s = start();
    expect(s.ticket.originId).toBe('jamsil');
    expect(s.slot).toBe('dest');
  });
  it('처음으로/서비스 메뉴로 돌아가면 출발역이 다시 잠실', () => {
    const changed = run(start(), { type: 'SET_SLOT', slot: 'origin' }, { type: 'PICK', id: 'hongdaeipgu' });
    expect(changed.ticket.originId).toBe('hongdaeipgu');
    expect(run(changed, { type: 'HOME' }).ticket.originId).toBe('jamsil');
    expect(run(changed, { type: 'BACK' }).ticket.originId).toBe('jamsil');
  });
  it('도착역 1번만 고르면 곧바로 2단계', () => {
    const s = run(start(), { type: 'PICK', id: 'gangnam' });
    expect(s.step).toBe(2);
    expect(s.ticket).toMatchObject({ originId: 'jamsil', destId: 'gangnam' });
  });
  it('다른 역에서 출발: 출발역 칸 → 역 선택 → 도착역 칸으로 이동, 다른 역 출발 경고가 뜬다', () => {
    let s = run(start(), { type: 'SET_SLOT', slot: 'origin' }, { type: 'PICK', id: 'hongdaeipgu' });
    expect(s.step).toBe(1);
    expect(s.slot).toBe('dest');
    s = run(s, { type: 'PICK', id: 'gangnam' });
    expect(s.step).toBe(2);
    expect(ticketPlan(s).warnings.map((w) => w.code)).toContain('ORIGIN_ELSEWHERE');
  });
  it('출발역 칸을 눌렀다가 그대로 두면(도착역 칸으로 돌아가면) 잠실이 유지된다', () => {
    const s = run(start(), { type: 'SET_SLOT', slot: 'origin' }, { type: 'SET_SLOT', slot: 'dest' });
    expect(s.ticket.originId).toBe('jamsil');
    expect(s.slot).toBe('dest');
  });
  it('도착역 칸에 출발역(잠실)을 넣을 수 없다', () => {
    const s = run(start(), { type: 'PICK', id: 'jamsil' });
    expect(s.step).toBe(1);
    expect(s.ticket.destId).toBeNull();
  });
  it('도착역이 비어 있으면 출발/도착 바꾸기는 무시', () => {
    const s = run(start(), { type: 'SWAP' });
    expect(s.ticket).toMatchObject({ originId: 'jamsil', destId: null });
  });
});

describe('환승역 선택 제약', () => {
  it('출발·도착 전에는 환승역 칸을 열 수 없다', () => {
    expect(run(start(), { type: 'SET_SLOT', slot: 'via' }).slot).toBe('dest');
  });
  it('직통 구간(잠실→강남, 둘 다 2호선)에서는 환승역 수정 진입이 막힌다', () => {
    const s = run(start(), { type: 'PICK', id: 'gangnam' });
    expect(s.step).toBe(2);
    const e = run(s, { type: 'EDIT', field: 'via' });
    expect(e.step).toBe(2);
    expect(e.editing).toBeNull();
  });
  it('환승 구간(잠실→서울역)에서는 환승역을 고를 수 있다', () => {
    let s = run(start(), { type: 'PICK', id: 'seoul' }, { type: 'EDIT', field: 'via' });
    expect(s.slot).toBe('via');
    s = run(s, { type: 'PICK', id: 'sadang' });
    expect(s.ticket.viaId).toBe('sadang');
    expect(s.step).toBe(2);
  });
  it('그냥 지나가는 역이나 환승역이 아닌 역은 PICK해도 반영되지 않는다', () => {
    const s = run(start(), { type: 'PICK', id: 'seoul' }, { type: 'EDIT', field: 'via' });
    expect(run(s, { type: 'PICK', id: 'euljiro3ga' }).ticket.viaId).toBeNull();
    expect(run(s, { type: 'PICK', id: 'gangnam' }).ticket.viaId).toBeNull();
  });
  it('도착역을 직통 구간으로 바꾸면 환승 지정이 자동 해제된다', () => {
    let s = run(start(), { type: 'PICK', id: 'seoul' }, { type: 'EDIT', field: 'via' }, { type: 'PICK', id: 'sadang' });
    s = run(s, { type: 'EDIT', field: 'dest' }, { type: 'PICK', id: 'gangnam' });
    expect(s.ticket.viaId).toBeNull();
    expect(s.step).toBe(2);
  });
});

/* ── v2.3: 결제 상태 기계와 리듀서 연결 ── */
const pay = (event: PayEvent): Action => ({ type: 'PAY', event });
const toPay = () => run(start(), { type: 'PICK', id: 'gangnam' });

describe('결제 — 리듀서 통합 (v2.3)', () => {
  it('카드 승인 → 카드 회수 → STEP 3', () => {
    const s = run(toPay(), pay({ type: 'CHOOSE', method: 'card' }), pay({ type: 'CARD_INSERTED' }), pay({ type: 'CARD_RESULT' }), pay({ type: 'EJECT' }), pay({ type: 'CARD_TAKEN' }));
    expect(s.step).toBe(3);
    expect(s.done.change).toBe(0);
  });

  it('거절 시나리오는 1회만 적용되고, 카드를 빼고 다시 넣으면 승인된다', () => {
    let s = run(toPay(), { type: 'SIM', key: 'cardResult', value: 'declined' }, pay({ type: 'CHOOSE', method: 'card' }), pay({ type: 'CARD_INSERTED' }), pay({ type: 'CARD_RESULT' }));
    expect(s.pay).toMatchObject({ phase: 'returnCard', error: 'declined' });
    expect(s.sim.cardResult).toBe('approve');
    expect(s.session.payErrors).toBe(1);
    s = run(s, pay({ type: 'CARD_TAKEN' }));
    expect(s.step).toBe(2);
    expect(s.pay).toMatchObject({ phase: 'idle', error: 'declined' });
    s = run(s, pay({ type: 'CHOOSE', method: 'card' }), pay({ type: 'CARD_INSERTED' }), pay({ type: 'CARD_RESULT' }), pay({ type: 'EJECT' }), pay({ type: 'CARD_TAKEN' }));
    expect(s.step).toBe(3);
  });

  it('현금 거스름돈 = 넣은 금액 − 결제할 금액', () => {
    const base = toPay();
    const total = orderTotal(base);
    const s = run(base, pay({ type: 'CHOOSE', method: 'cash' }), pay({ type: 'CASH', amount: 10000 }), pay({ type: 'CASH_ISSUED' }));
    expect(s.step).toBe(3);
    expect(s.done.change).toBe(10000 - total);
  });

  it('돈이 들어 있으면 [처음으로]·[이전]이 막힌다 — 연구자 패널의 강제 초기화만 예외', () => {
    const s = run(toPay(), pay({ type: 'CHOOSE', method: 'cash' }), pay({ type: 'CASH', amount: 1000 }));
    expect(run(s, { type: 'HOME' })).toBe(s);
    expect(run(s, { type: 'BACK' })).toBe(s);
    expect(run(s, { type: 'HOME', force: true }).step).toBe(0);
  });

  it('잘못된 시나리오 값은 무시한다', () => {
    const s = start();
    expect(run(s, { type: 'SIM', key: 'cardResult', value: 'hack' })).toBe(s);
    // @ts-expect-error — 숫자는 컴파일 단계에서 거부된다. 타입을 우회한 입력에 대한 런타임 방어 검사
    expect(run(s, { type: 'SIM', key: 'balance', value: 999 })).toBe(s);
  });
});

describe('충전 한도 · 무조작 초기화 (v2.3)', () => {
  it('충전 후 잔액이 50만 원을 넘는 금액은 선택되지 않는다', () => {
    const s = run(fresh(), { type: 'MODE', mode: 'charge' }, { type: 'CARD_PLACED', balance: 495000 });
    expect(run(s, { type: 'SELECT_AMOUNT', amount: 10000 }).step).toBe(1);
    expect(run(s, { type: 'SELECT_AMOUNT', amount: 5000 }).step).toBe(2);
  });

  it('무조작 시간 초과 → 처음 화면, 선택 내용은 지워지고 세션은 기록된다', () => {
    const s = run(toPay(), { type: 'IDLE_TIMEOUT' });
    expect(s.step).toBe(0);
    expect(s.ticket).toMatchObject({ originId: 'jamsil', destId: null }); // 출발역은 기본값(설치역 잠실)으로 복귀
    expect(s.history[0]).toMatchObject({ timedOut: true, idleResets: 1 });
  });
});
