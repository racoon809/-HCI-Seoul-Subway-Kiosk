/**
 * [회귀 테스트] v4.1 현장 확인 속성 — 칸 순서(hwOrder) · 동전(coin) · 번호 · 배출구 위치 · 주소창 쿼리
 * 현장 사진으로 값을 바꿨을 때 화면 그림 · 실제 패널 · 안내 줄 번호 · 배출구 문구가 같은 결과를 쓰는지 순수 함수로 고정한다.
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_HW_ORDER, cashDevices, configFromQuery, deviceOrder, outletPlace, slotNumbers } from '../src/lib/hw';
import { DEFAULT_CONFIG, initial, litDevices, reducer } from '../src/store';

describe('deviceOrder — 칸 순서', () => {
  it('기본 순서는 리더 · 카드 단말기 · 지폐 · 동전 · 배출구', () => {
    expect(deviceOrder({ hwOrder: DEFAULT_HW_ORDER, coin: true })).toEqual(['reader', 'card', 'bill', 'coin', 'outlet']);
  });
  it('현장 사진 순서를 따르고, 빠진 장치는 뒤에 붙이며, 모르는 낱말·중복은 버린다', () => {
    expect(deviceOrder({ hwOrder: ' BILL, coin ,card,out,card,xyz', coin: true })).toEqual(['bill', 'coin', 'card', 'outlet', 'reader']);
  });
  it('coin=false면 동전 칸이 없다', () => {
    expect(deviceOrder({ hwOrder: 'card,bill,coin,out', coin: false })).toEqual(['card', 'bill', 'outlet', 'reader']);
    expect(cashDevices({ coin: false })).toEqual(['bill']);
    expect(cashDevices({ coin: true })).toEqual(['bill', 'coin']);
  });
});

describe('slotNumbers · outletPlace — 줄 번호 = 칸 번호, 배출구 문구', () => {
  it('켜진 장치부터 1, 2 … 그다음 배출구', () => {
    expect(slotNumbers(['bill', 'coin'], true)).toEqual({ bill: 1, coin: 2, outlet: 3 });
    expect(slotNumbers(['card'], false)).toEqual({ card: 1 });
  });
  it('배출구가 맨 오른쪽 · 맨 왼쪽 · n번째', () => {
    expect(outletPlace(['card', 'bill', 'outlet']).kind).toBe('right');
    expect(outletPlace(['outlet', 'bill', 'card']).kind).toBe('left');
    expect(outletPlace(['reader', 'outlet', 'card'])).toEqual({ kind: 'nth', n: 2 });
  });
});

describe('configFromQuery — 발표·스크린샷용 주소창 값', () => {
  it('flow · coin · order · band · foreign을 읽고, 잘못된 값은 무시한다', () => {
    const c = configFromQuery('?flow=A&coin=0&order=bill,card&band=right&foreign=fail', DEFAULT_CONFIG);
    expect(c).toEqual({ homeFlow: 'A', coin: false, hwOrder: 'bill,card', bandDir: 'right', foreignCard: 'fail' });
    expect(configFromQuery('?flow=Z&band=up&foreign=maybe', DEFAULT_CONFIG)).toEqual(DEFAULT_CONFIG);
  });
});

describe('store — v4.1 흐름', () => {
  it('안 B: START → 무엇을 할까요?, 안 A: START → 토글에서 고른 과업 STEP 1', () => {
    const b = reducer(reducer(initial(), { type: 'CONFIG', patch: { homeFlow: 'B' } }), { type: 'START', lang: 'en' });
    expect([b.lang, b.step, b.entry]).toEqual(['en', 0, 'task']);
    let a = reducer(initial(), { type: 'CONFIG', patch: { homeFlow: 'A' } });
    a = reducer(a, { type: 'ENTRY_TASK', task: 'charge' });
    a = reducer(a, { type: 'START', lang: 'ko' });
    expect([a.step, a.mode]).toEqual([1, 'charge']);
  });
  it('안 B에서 STEP 1의 [이전]은 무엇을 할까요?로, 거기서 [이전]은 언어 선택으로', () => {
    let s = reducer(reducer(initial(), { type: 'CONFIG', patch: { homeFlow: 'B' } }), { type: 'START', lang: 'ko' });
    s = reducer(s, { type: 'MODE', mode: 'ticket' });
    s = reducer(s, { type: 'BACK' });
    expect([s.step, s.entry]).toEqual([0, 'task']);
    s = reducer(s, { type: 'BACK' });
    expect(s.entry).toBe('lang');
  });
  it('안 C(기본): PICK_LANG → 언어만 바뀌고 STEP 0 유지, START → 1회권 STEP 1, [이전] → [시작하기] 화면', () => {
    let s = reducer(initial(), { type: 'PICK_LANG', lang: 'zh' });
    expect([s.lang, s.step, s.langPicked, s.config.homeFlow]).toEqual(['zh', 0, true, 'C']);
    s = reducer(s, { type: 'START', lang: s.lang });
    expect([s.step, s.mode, s.slot, s.ticket.originId !== null]).toEqual([1, 'ticket', 'dest', true]);
    s = reducer(s, { type: 'BACK' });
    expect([s.step, s.entry, s.langPicked]).toEqual([0, 'lang', true]);
    // v4.4.4: [처음으로]는 같은 사람 — 고른 언어 그대로 [시작하기] 화면. 무조작 초기화는 다음 사람 — 기본 한국어
    const home = reducer(s, { type: 'HOME' });
    expect([home.step, home.lang, home.langPicked]).toEqual([0, 'zh', true]);
    const idle = reducer(reducer(s, { type: 'START', lang: s.lang }), { type: 'IDLE_TIMEOUT' });
    expect([idle.step, idle.lang, idle.langPicked]).toEqual([0, 'ko', true]);
  });
  it('v4.4.4 — 처음 상태는 기본 한국어로 [시작하기]가 보이는 화면(언어를 먼저 고르지 않아도 됨)', () => {
    const s = initial();
    expect([s.lang, s.step, s.langPicked, s.config.homeFlow]).toEqual(['ko', 0, true, 'C']);
    expect(reducer(s, { type: 'START', lang: s.lang }).step).toBe(1);
  });
  it.each(['ko', 'en', 'ja', 'zh'] as const)('v4.4.4 — %s를 고르면 승차권 · 충전 · 우대권 · 카드 구매 · 환불의 모든 단계에서 그 언어가 유지된다', (lang) => {
    const seen = new Set<string>();
    const watch = (x: ReturnType<typeof initial>) => { seen.add(x.lang); return x; };
    // 승차권: 언어 → 시작 → 도착역 → 카드 → 승인 → 완료 → 수령 → 처음으로
    let s = watch(reducer(initial(), { type: 'PICK_LANG', lang }));
    s = watch(reducer(s, { type: 'START', lang: s.lang }));
    s = watch(reducer(s, { type: 'PICK', id: 'gangnam' }));
    expect(s.step).toBe(2);
    s = watch(reducer(s, { type: 'PAY', event: { type: 'CHOOSE', method: 'card' } }));
    for (const type of ['CARD_INSERTED', 'CARD_RESULT', 'EJECT', 'CARD_TAKEN'] as const) s = watch(reducer(s, { type: 'PAY', event: { type } }));
    expect(s.step).toBe(3);
    s = watch(reducer(s, { type: 'COLLECTED' }));
    s = watch(reducer(s, { type: 'HOME' }));
    expect([s.step, s.langPicked]).toEqual([0, true]);
    // 다른 일들: 처음 화면에서 바로 들어가도 같은 언어
    for (const mode of ['charge', 'senior', 'buycard', 'refund'] as const) {
      const m = watch(reducer(s, { type: 'MODE', mode }));
      expect(m.step).toBe(1);
      watch(reducer(m, { type: 'BACK' }));
    }
    expect([...seen]).toEqual([lang]);
  });
  it('v4.4 — 충전 과업에서도 카드와 현금을 모두 고를 수 있다', () => {
    let s = reducer(initial(), { type: 'MODE', mode: 'charge' });
    s = { ...s, step: 2, charge: { cardPlaced: true, balance: 1000, amount: 5000 } };
    expect(reducer(s, { type: 'PAY', event: { type: 'CHOOSE', method: 'card' } }).pay.method).toBe('card');
    expect(reducer(s, { type: 'PAY', event: { type: 'CHOOSE', method: 'cash' } }).pay.method).toBe('cash');
  });
  it('현금 대기 중에는 지폐·동전이 함께 켜지고, coin=false면 지폐만', () => {
    let s = reducer(initial(), { type: 'MODE', mode: 'charge' });
    s = { ...s, step: 2, charge: { cardPlaced: true, balance: 1000, amount: 5000 } };
    s = reducer(s, { type: 'PAY', event: { type: 'CHOOSE', method: 'cash' } });
    expect(litDevices(s)).toEqual(['bill', 'coin']);
    expect(litDevices(reducer(s, { type: 'CONFIG', patch: { coin: false } }))).toEqual(['bill']);
  });
});
