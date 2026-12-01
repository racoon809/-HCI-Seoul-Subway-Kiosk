// @vitest-environment jsdom
/**
 * [회귀 테스트 ⑫] 선택 직후 동적 음성 안내 (v2.5)
 * - 사전: 4개 언어 voice* 템플릿이 같은 자리표시자를 받고, 채운 뒤 {…}가 남지 않는다.
 * - voiceAnnouncement: 실제로 고른 역명·권종·매수·금액·결제 수단을 읽는다(리듀서로 만든 실제 상태 전이).
 * - useVoiceGuide: 새 안내가 오면 읽던 음성을 끊고, 연속 조작은 마지막 안내 하나만 읽는다.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import type { Dispatch } from 'react';
import { DICT, type Dict } from '../src/data/i18n';
import { initial, reducer, orderTotal, KioskProvider, useKiosk } from '../src/store';
import { fillVoice, voiceAnnouncement, voicePlaceholders, voiceStationName, type VoiceFrame } from '../src/lib/guide';
import useVoiceGuide, { VOICE_DEBOUNCE_MS } from '../src/hooks/useVoiceGuide';
import { LANGS_ALL } from './helpers';
import type { Action, KioskState } from '../src/types';

const VOICE_KEYS = (Object.keys(DICT.ko) as (keyof Dict)[]).filter((k) => k.startsWith('voice') && k !== 'voice');

describe('음성 템플릿 사전', () => {
  it('voice* 템플릿이 21개 있다', () => expect(VOICE_KEYS).toHaveLength(21)); // v2.6: voiceOriginPreset · v4.3: voicePayChoice·voiceSlot·voiceStart
  it.each(VOICE_KEYS)('%s: 4개 언어가 같은 자리표시자를 받는다', (key) => {
    const expected = voicePlaceholders(String(DICT.ko[key]));
    for (const lang of LANGS_ALL) expect(voicePlaceholders(String(DICT[lang][key])), lang).toEqual(expected);
  });
  it('fillVoice는 모든 자리표시자를 채우고, 값이 없으면 예외를 던진다', () => {
    expect(fillVoice('{a}에서 {b}까지 {a}', { a: '서울역', b: '강남역' })).toBe('서울역에서 강남역까지 서울역');
    expect(() => fillVoice('{station}', {})).toThrow(/station/);
  });
  it('역 이름에 이미 "역/Station"이 있으면 다시 붙이지 않는다', () => {
    expect(voiceStationName('seoul', 'ko', DICT.ko)).toBe('서울역');
    expect(voiceStationName('gangnam', 'ko', DICT.ko)).toBe('강남역');
    expect(voiceStationName('seoul', 'ja', DICT.ja)).toBe('Seoul Station');
    expect(voiceStationName('gangnam', 'ja', DICT.ja)).toBe('Gangnam駅');
    expect(voiceStationName(null, 'ko', DICT.ko)).toBe('');
  });
});

/* ── 리듀서로 실제 상태를 만들어 안내 문장을 확인한다 ── */
const run = (s: KioskState, ...as: Action[]) => as.reduce(reducer, s);
const ctxOf = (s: KioskState) => ({ t: DICT[s.lang], total: orderTotal(s) });
const say = (prev: VoiceFrame | null, next: KioskState) => voiceAnnouncement(prev, next, ctxOf(next));
const won = (n: number) => DICT.ko.won(n);
const on = (): KioskState => ({ ...initial(), voice: true });

describe('voiceAnnouncement — 선택 직후 읽는 말 (한국어)', () => {
  const menu = on();
  // v2.6: 출발역은 처음부터 설치역(v4.4.7: 잠실) → 1회권에 들어서면 바로 도착역 차례
  const s1 = run(menu, { type: 'MODE', mode: 'ticket' });
  const s1o = s1;
  const s2 = run(s1, { type: 'PICK', id: 'gangnam' });

  it('음성이 꺼져 있으면 아무것도 읽지 않는다', () => {
    expect(say(null, { ...s2, voice: false })).toBe('');
  });
  it('음성을 켠 순간에는 지금 화면 전체를 읽는다', () => {
    expect(say({ ...menu, voice: false }, menu)).toBe(`${DICT.ko.startTitle} ${DICT.ko.startSub} ${DICT.ko.voiceStart}`); // v4.4.4: 첫 화면 = 한국어 [시작하기]
  });
  it('상태가 그대로면(토스트·세션 기록만 바뀜) 읽지 않는다', () => {
    expect(say(s1o, { ...s1o, toast: { kind: 'help', at: 1 } })).toBe('');
  });
  it('1회권에 들어서면 기본 출발역(설치역 잠실)을 먼저 알리고 도착역을 고르라고 읽는다 (v2.6)', () => {
    expect(say(menu, s1)).toBe('출발역은 잠실역입니다. 도착역을 고르세요');
  });
  it('출발역을 바꾸면 바꾼 역과 다음에 고를 칸을 읽는다', () => {
    const a = run(s1, { type: 'SET_SLOT', slot: 'origin' });
    expect(say(s1, a)).toBe('출발역을 고르세요.');
    const b = run(a, { type: 'PICK', id: 'hongdaeipgu' });
    expect(say(a, b)).toBe('출발역으로 홍대입구역이 선택되었습니다. 도착역을 고르세요.');
  });
  it('도착역을 고르면 목적지·권종·매수·총액과 결제 방법을 읽는다', () => {
    const text = say(s1o, s2);
    expect(s2.step).toBe(2);
    expect(text).toContain('목적지로 강남역이 선택되었습니다.');
    expect(text).toContain(`선택하신 강남역행 일반 1회권 1매, 결제할 금액은 ${won(orderTotal(s2))}입니다. ${DICT.ko.payQuestion}. ${DICT.ko.voicePayChoice}`);
    expect(text).toContain(DICT.ko.voicePayChoice);
  });
  it('매수를 바꾸면 권종·매수·바뀐 총액을 읽는다', () => {
    const s3 = run(s2, { type: 'EDIT', field: 'count', delta: 1 });
    expect(say(s2, s3)).toBe(`일반 1회권 2매, 결제할 금액은 ${won(orderTotal(s3))}입니다.`);
    expect(orderTotal(s3)).toBe(orderTotal(s2) * 2);
  });
  it('우대권은 권종을 "우대용 1회권"으로 읽는다', () => {
    const a = run(menu, { type: 'MODE', mode: 'senior' });
    const b = run(a, { type: 'PICK', id: 'gangnam' });
    expect(say(a, b)).toContain('강남역행 우대용 1회권 1매');
  });
  it('출발·도착을 바꾸면 바뀐 구간과 총액을 다시 읽는다', () => {
    const s3 = run(s2, { type: 'SWAP' });
    expect(say(s2, s3)).toBe(`출발역과 도착역을 바꿨습니다. 강남역에서 잠실역까지 갑니다. 일반 1회권 1매, 결제할 금액은 ${won(orderTotal(s3))}입니다.`);
  });
  it('결제 수단을 고르면 수단과 사용할 투입구를 읽는다', () => {
    const s3 = run(s2, { type: 'PAY', event: { type: 'CHOOSE', method: 'cash' } });
    expect(say(s2, s3)).toBe('현금 결제를 선택하셨습니다. 돈을 초록 불 켜진 곳에 넣어 주세요. 1번 칸, 지폐는 앞면이 위로, 한 장씩 넣어 주세요. 2번 칸, 동전은 여러 개를 한 번에 넣어도 돼요. 3번 칸, 표와 거스름돈은 맨 오른쪽에서 나와요. 화면 바로 아래, 초록 불이 켜진 곳.');
  });
  it('현금을 넣으면 넣은 금액과 남은 금액을 읽는다', () => {
    const s3 = run(s2, { type: 'PAY', event: { type: 'CHOOSE', method: 'cash' } });
    const s4 = run(s3, { type: 'PAY', event: { type: 'CASH', amount: 1000 } });
    expect(say(s3, s4)).toBe(`${won(1000)}을 넣으셨습니다. 남은 금액은 ${won(orderTotal(s2) - 1000)}입니다.`);
  });
  it('결제가 끝나면 결제 금액·수령 위치·거스름돈을 읽는다', () => {
    const s3 = run(s2, { type: 'PAY', event: { type: 'CHOOSE', method: 'cash' } });
    const s4 = run(s3, { type: 'PAY', event: { type: 'CASH', amount: 5000 } }, { type: 'PAY', event: { type: 'CASH_ISSUED' } });
    expect(s4.step).toBe(3);
    const text = say(s3, s4);
    expect(text).toContain(`${won(orderTotal(s2))} 결제가 완료되었습니다.`);
    expect(text).toContain('[승차권·거스름돈 배출구]에서 승차권을 가져가세요');
    expect(text).toContain(DICT.ko.change(5000 - orderTotal(s2)));
  });
});

describe('voiceAnnouncement — 충전 · 구매 · 환불', () => {
  it('교통카드를 올리면 잔액을, 금액을 고르면 충전 금액과 다음 할 일을 읽는다', () => {
    const a = run(on(), { type: 'MODE', mode: 'charge' });
    const b = run(a, { type: 'CARD_PLACED', balance: 3200 });
    expect(say(a, b)).toBe(`교통카드가 인식되었습니다. 현재 잔액은 ${won(3200)}입니다. 충전할 금액을 고르세요.`);
    const c = run(b, { type: 'SELECT_AMOUNT', amount: 10000 });
    expect(say(b, c)).toBe(`${won(10000)} 충전을 고르셨습니다. 결제 방식을 선택해주세요. 카드·휴대폰, 현금 모두 쓸 수 있습니다.`);
  });
  it('교통카드 구매는 상품명과 가격을 읽는다', () => {
    const a = run(on(), { type: 'MODE', mode: 'buycard' });
    const b = run(a, { type: 'SELECT_CARD', productId: 'tmoney', price: 4000 });
    expect(say(a, b)).toContain(`선택하신 ${DICT.ko.cardTmoney}, 결제할 금액은 ${won(4000)}입니다.`);
  });
  it('환불 업무를 고르면 업무 이름과 투입 안내를 읽는다', () => {
    const a = run(on(), { type: 'MODE', mode: 'refund' });
    const b = run(a, { type: 'REFUND_OPTION', option: 'deposit' });
    expect(say(a, b)).toBe(`보증금 환급 업무를 선택하셨습니다. ${DICT.ko.insertTicket}.`);
  });
});

describe('voiceAnnouncement — 단계 머리말을 읽지 않는다 (v2.5)', () => {
  /** 4개 언어의 "N단계 / Step N / ステップN / 第N步" 머리말 */
  const STEP_HEAD = /\d단계|Step \d|ステップ\d|第\d步/;
  it.each(LANGS_ALL)('%s: 발권·충전·구매·환불 전 과정의 어떤 안내에도 단계 번호가 없다', (lang) => {
    const flows: Action[][] = [
      [{ type: 'MODE', mode: 'ticket' }, { type: 'PICK', id: 'gangnam' }, { type: 'PAY', event: { type: 'CHOOSE', method: 'cash' } }, { type: 'PAY', event: { type: 'CASH', amount: 5000 } }, { type: 'PAY', event: { type: 'CASH_ISSUED' } }],
      [{ type: 'MODE', mode: 'charge' }, { type: 'CARD_PLACED', balance: 3000 }, { type: 'SELECT_AMOUNT', amount: 10000 }],
      [{ type: 'MODE', mode: 'buycard' }, { type: 'SELECT_CARD', productId: 'tmoney', price: 4000 }],
      [{ type: 'MODE', mode: 'refund' }, { type: 'REFUND_OPTION', option: 'deposit' }, { type: 'REFUND_TICKET_IN', option: 'deposit' }],
    ];
    for (const flow of flows) {
      let prev: KioskState = { ...initial(), lang };
      let cur: KioskState = { ...prev, voice: true };
      expect(say(prev, cur)).not.toMatch(STEP_HEAD); // 음성을 켠 순간
      for (const a of flow) {
        prev = cur;
        cur = reducer(cur, a);
        const text = say(prev, cur);
        expect(text, `${lang} ${a.type}`).not.toMatch(STEP_HEAD);
      }
    }
  });
  it('구매·환불 화면에 들어서면 단계 이름 대신 그 화면에서 할 일을 읽는다', () => {
    const m = on();
    expect(say(m, run(m, { type: 'MODE', mode: 'buycard' }))).toBe(`${DICT.ko.buyTitle}. ${DICT.ko.buyPrompt}`);
    expect(say(m, run(m, { type: 'MODE', mode: 'refund' }))).toContain(DICT.ko.refundPrompt);
    expect(say(m, run(m, { type: 'MODE', mode: 'ticket' }))).toBe(`출발역은 잠실역입니다. ${DICT.ko.pickingDest}`);
  });
});

describe('voiceAnnouncement — 다른 언어', () => {
  it.each(LANGS_ALL)('%s: 도착역 선택 안내에 역명·금액이 들어가고 자리표시자가 남지 않는다', (lang) => {
    const a = run({ ...on(), lang }, { type: 'MODE', mode: 'ticket' });
    const b = run(a, { type: 'PICK', id: 'gangnam' });
    const text = say(a, b);
    expect(text).toContain(voiceStationName('gangnam', lang, DICT[lang]));
    expect(text).toContain(DICT[lang].won(orderTotal(b)));
    expect(text).not.toMatch(/[{}]/);
  });
});

/* ── 훅: 끊기 · 디바운스 ── */
describe('useVoiceGuide — 끊기와 디바운스', () => {
  const speak = vi.fn<(u: { text: string; lang: string }) => void>();
  const cancel = vi.fn();
  let dispatch: Dispatch<Action> = () => undefined;
  function Probe() {
    useVoiceGuide();
    dispatch = useKiosk().dispatch;
    return null;
  }
  const act$ = (a: Action) => act(() => { dispatch(a); });
  const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

  beforeEach(() => {
    vi.useFakeTimers();
    speak.mockReset();
    cancel.mockReset();
    vi.stubGlobal('speechSynthesis', { speak, cancel });
    vi.stubGlobal('SpeechSynthesisUtterance', class { lang = ''; constructor(public text: string) {} });
    render(<KioskProvider><Probe /></KioskProvider>);
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('음성이 꺼져 있으면 읽지 않는다', () => {
    act$({ type: 'MODE', mode: 'ticket' });
    tick(1000);
    expect(speak).not.toHaveBeenCalled();
  });

  it('선택 직후 대기 시간이 지나면 방금 고른 값을 화면 언어로 읽는다', () => {
    act$({ type: 'VOICE' });
    tick(VOICE_DEBOUNCE_MS);
    act$({ type: 'MODE', mode: 'ticket' });
    act$({ type: 'SET_SLOT', slot: 'origin' }); // v2.6: 기본 출발역(서울역)을 다른 역으로 바꾸는 경우
    tick(VOICE_DEBOUNCE_MS);
    speak.mockReset();
    act$({ type: 'PICK', id: 'hongdaeipgu' });
    expect(speak).not.toHaveBeenCalled(); // 대기 중
    tick(VOICE_DEBOUNCE_MS);
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0]?.[0]).toMatchObject({ text: '출발역으로 홍대입구역이 선택되었습니다. 도착역을 고르세요.', lang: 'ko-KR' });
  });

  it('빠르게 연속으로 누르면 읽던 음성을 끊고 마지막 안내 하나만 읽는다', () => {
    act$({ type: 'VOICE' });
    act$({ type: 'MODE', mode: 'ticket' });
    act$({ type: 'PICK', id: 'gangnam' });
    tick(VOICE_DEBOUNCE_MS);
    speak.mockReset();
    cancel.mockReset();
    act$({ type: 'EDIT', field: 'count', delta: 1 });
    act$({ type: 'EDIT', field: 'count', delta: 1 });
    act$({ type: 'EDIT', field: 'count', delta: 1 });
    expect(cancel).toHaveBeenCalledTimes(3); // 누를 때마다 낡은 안내를 끊는다
    tick(VOICE_DEBOUNCE_MS);
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0]?.[0]?.text).toMatch(/^일반 1회권 4매, 결제할 금액은 /);
  });

  it('음성을 끄면 대기 중인 안내를 버린다', () => {
    act$({ type: 'VOICE' });
    act$({ type: 'MODE', mode: 'ticket' });
    act$({ type: 'VOICE' });
    tick(1000);
    expect(speak).not.toHaveBeenCalled();
    expect(cancel).toHaveBeenCalled();
  });
});

/* ── v4.3: 첫 화면 하위 화면 · 결제 안내가 화면과 같은 말 · 현장 확인 속성(coin · hwOrder · foreignCard) ── */
describe('v4.3 — 첫 화면(STEP 0) 음성', () => {
  it('안 C: 다른 언어에서 한국어를 고르면 한국어로 [시작하기] 안내를 읽는다', () => {
    const a = run(on(), { type: 'PICK_LANG', lang: 'en' });
    const b = run(a, { type: 'PICK_LANG', lang: 'ko' });
    expect(say(a, b)).toBe(`${DICT.ko.startTitle} ${DICT.ko.startSub} ${DICT.ko.voiceStart}`);
  });
  it.each(LANGS_ALL)('안 C: %s pill을 고르면 그 언어로 [시작하기] 안내를 읽는다', (lang) => {
    const a = lang === 'ko' ? run(on(), { type: 'PICK_LANG', lang: 'ja' }) : on();
    const b = run(a, { type: 'PICK_LANG', lang });
    expect(say(a, b)).toContain(DICT[lang].voiceStart);
  });
  it('안 B: 언어 타일을 누르면 "무엇을 할까요?"와 두 가지 일을 읽는다(v4.4: 현금만 꼬리표 없음)', () => {
    const a = run(on(), { type: 'CONFIG', patch: { homeFlow: 'B' } });
    const b = run(a, { type: 'START', lang: 'ko' });
    const text = say(a, b);
    expect(text).toContain(DICT.ko.taskTitle);
    expect(text).toContain(DICT.ko.taskTicket);
    expect(text).toContain(DICT.ko.taskCharge.split('\n')[0]);
    expect(text).not.toContain('현금만');
  });
});

describe('v4.3 — 결제 음성 = 화면 안내 (payGuide 공유)', () => {
  const at = (patch: Partial<KioskState['config']>, lang: KioskState['lang'] = 'ko') => {
    const a = run({ ...on(), lang }, { type: 'CONFIG', patch }, { type: 'MODE', mode: 'ticket' }, { type: 'PICK', id: 'gangnam' });
    return { a, b: run(a, { type: 'PAY', event: { type: 'CHOOSE', method: 'cash' } }) };
  };
  it('동전 칸을 끄면 "지폐를"로 바뀌고 동전 줄이 사라지며, 배출구가 2번 칸이 된다', () => {
    const { a, b } = at({ coin: false });
    const text = say(a, b);
    expect(text).toContain(DICT.ko.qCashBill);
    expect(text).not.toContain('동전');
    expect(text).toContain('2번 칸, 표와 거스름돈은 맨 오른쪽에서 나와요');
  });
  it('칸 순서(hwOrder)를 바꾸면 번호가 기계에 놓인 순서(왼쪽 → 오른쪽)를 따르고 배출구 위치 말도 바뀐다', () => {
    const { a, b } = at({ hwOrder: 'out,coin,bill,card,reader' });
    const text = say(a, b);
    expect(text.indexOf('1번 칸, 동전')).toBeGreaterThan(-1);
    expect(text.indexOf('1번 칸, 동전')).toBeLessThan(text.indexOf('2번 칸, 지폐'));
    expect(text).toContain('3번 칸, 표와 거스름돈은 맨 왼쪽에서 나와요');
  });
  it('해외 카드가 안 되는 기계(foreignCard=fail)면 카드 안내 뒤에 현금 안내를 읽는다', () => {
    const a = run(on(), { type: 'CONFIG', patch: { foreignCard: 'fail' } }, { type: 'MODE', mode: 'ticket' }, { type: 'PICK', id: 'gangnam' });
    const b = run(a, { type: 'PAY', event: { type: 'CHOOSE', method: 'card' } });
    const text = say(a, b);
    expect(text).toContain(DICT.ko.qCard);
    expect(text).toContain(DICT.ko.rowTap);
    expect(text).toContain(DICT.ko.cardFailNote);
  });
  it('불빛 방향(bandDir)도 화면의 위치 안내와 같은 말로 읽는다', () => {
    const { a, b } = at({ bandDir: 'right' });
    expect(say(a, b)).toContain(DICT.ko.bandRight);
  });
  it.each(LANGS_ALL)('%s: 현금 안내에 자리표시자가 남지 않고, 그 언어의 배출구 문구를 읽는다', (lang) => {
    const { a, b } = at({}, lang);
    const text = say(a, b);
    expect(text).not.toMatch(/[{}]/);
    expect(text).toContain(DICT[lang].rowOut(DICT[lang].whereRight));
    expect(text).toContain(DICT[lang].qCashCoin);
  });
  it('완료되면 승차권 수령 안내에 배출구 위치를 덧붙인다', () => {
    const { b } = at({});
    const c = run(b, { type: 'PAY', event: { type: 'CASH', amount: 5000 } }, { type: 'PAY', event: { type: 'CASH_ISSUED' } });
    expect(say(b, c)).toContain(DICT.ko.rowOut(DICT.ko.whereRight));
  });
});

/* ── v4.4: 결제 질문 문구 · 모든 서비스에서 카드·현금 · 초록 불 ── */
describe('v4.4 — 결제 방식 질문 · 모든 서비스 카드 허용 · 초록 불', () => {
  it.each([
    ['ko', '결제 방식을 선택해주세요'],
    ['en', 'Please select a payment method'],
    ['ja', 'お支払い方法を選択してください'],
    ['zh', '请选择支付方式'],
  ] as const)('%s: 결제 질문 = %s (화면 제목과 음성이 같은 키)', (lang, text) => {
    expect(DICT[lang].payQuestion).toBe(text);
    const a = run({ ...on(), lang }, { type: 'MODE', mode: 'ticket' });
    const b = run(a, { type: 'PICK', id: 'gangnam' });
    expect(say(a, b)).toContain(text);
  });
  it.each(LANGS_ALL)('%s: 안내에 "노란/yellow/黄" 표현이 남지 않고 초록 불로 읽는다', (lang) => {
    const d = DICT[lang];
    for (const v of [d.lightWord, d.qCard, d.qCashCoin, d.qCashBill, d.bandDown, d.bandRight, d.bandLeft]) {
      expect(v).not.toMatch(/노란|노랑|yellow|黄/i);
    }
    expect([d.qCard, d.qCashCoin, d.qCashBill].every((q) => q.includes(d.lightWord))).toBe(true);
  });
  it('충전에서도 카드를 고르면 카드 안내(초록 불 켜진 곳에 대거나 꽂기)를 읽는다', () => {
    const a = run(on(), { type: 'MODE', mode: 'charge' }, { type: 'CARD_PLACED', balance: 1000 }, { type: 'SELECT_AMOUNT', amount: 5000 });
    expect(a.step).toBe(2);
    const b = run(a, { type: 'PAY', event: { type: 'CHOOSE', method: 'card' } });
    expect(b.pay.method).toBe('card');
    expect(say(a, b)).toContain(DICT.ko.qCard);
  });
});
