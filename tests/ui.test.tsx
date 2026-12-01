// @vitest-environment jsdom
/**
 * [회귀 테스트 ⑪] 화면 통합 테스트 — 실제 App을 jsdom에 렌더링해 사용자처럼 누른다 (v2.3 신규)
 * 언어 동기화 · 포커스 이동 · 발권 전체 흐름 · 카드 거절 후 복구 · 현금 취소 · 무조작 시간 초과 · 충전 한도 · axe-core 규칙
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { KioskProvider } from '../src/store';
import App, { fitScale, SMALL_TARGET } from '../src/App';
import { DICT } from '../src/data/i18n';
import { IDLE_MS, IDLE_WARN_MS } from '../src/lib/session';
import { PAY_TIMING } from '../src/lib/payment';
import type { DeviceId } from '../src/types';

const t = DICT.ko;
// jsdom에는 canvas가 없어 axe-core 일부 규칙이 경고를 남긴다(색 대비는 실제 브라우저 검사 scripts/a11y-audit.mjs가 담당)
HTMLCanvasElement.prototype.getContext = () => null;
const mount = () => render(<KioskProvider><App /></KioskProvider>);
/** 사용자처럼 누른다(pointerdown → click). getAllByRole(...)[0]처럼 없을 수 있는 요소는 테스트 실패로 */
const click = (el: Element | undefined) => {
  if (!el) throw new Error('누를 요소가 없습니다');
  act(() => { fireEvent.pointerDown(el); fireEvent.click(el); });
};
const btn = (name: string | RegExp) => screen.getByRole<HTMLButtonElement>('button', { name });
const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
/** 물리 장치 버튼 — 없으면 테스트 실패 */
const hw = (id: DeviceId): HTMLButtonElement => {
  const el = document.querySelector<HTMLButtonElement>(`[data-device="${id}"]`);
  if (!el) throw new Error(`장치 ${id} 없음`);
  return el;
};

/** v4.2 안 C(기본): 오른쪽 위 언어 pill을 누른다 → [시작하기]가 나타남 */
const pickLang = (lang = 'ko') => click(document.querySelector<HTMLButtonElement>(`[data-lang-pill] button[lang="${lang}"]`) ?? undefined);
/** 언어 pill → [시작하기] → 1회권 STEP 1(① 출발역 서울역 → ② 도착역) */
const startLang = (lang = 'ko') => { pickLang(lang); click(document.querySelector<HTMLButtonElement>('[data-start]') ?? undefined); };
/** 안 A·B: 본문 언어 타일(= 시작) */
const tileLang = (lang = 'ko') => click(document.querySelector<HTMLButtonElement>(`main button[lang="${lang}"]`) ?? undefined);
/** 연구자 패널에서 첫 화면 흐름 바꾸기 */
const setFlow = (flow: 'A' | 'B' | 'C') => {
  click(btn('연구자 패널 (UT 지표)'));
  act(() => { fireEvent.change(screen.getByRole('combobox', { name: /첫 화면 흐름/ }), { target: { value: flow } }); });
  click(btn(/닫기/));
};
/** 언어(한국어) → 시작하기 → 승차권 STEP 1(출발역은 기본값 서울역, v2.6) */
function toTicket() {
  startLang('ko');
}
/** 언어 → 승차권 → 도착 강남(검색) → STEP 2 (W3 결제 방법) */
function toPayment() {
  toTicket();
  const input = screen.getByRole('textbox');
  act(() => { fireEvent.focus(input); fireEvent.change(input, { target: { value: '강남' } }); });
  click(screen.getAllByRole('button', { name: /222.*강남/ })[0]);
}

beforeEach(() => { document.documentElement.lang = 'ko'; });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('접근성 — 언어 · 포커스', () => {
  it('화면 언어를 바꾸면 <html lang>도 바뀐다 (WCAG 3.1.1)', () => {
    mount();
    expect(document.documentElement.lang).toBe('ko');
    pickLang('ja'); // v4.2: 오른쪽 위 pill에서 언어를 고르면 그 언어로 바뀐다(아직 시작 전)
    expect(document.documentElement.lang).toBe('ja');
    click(btn(new RegExp(DICT.ja.startBtn))); // [スタート] → STEP 1 (상단 언어 칩이 있는 화면)
    click(screen.getAllByRole('button', { name: '中文' })[0]); // STEP 1 이후 상단 언어 칩
    expect(document.documentElement.lang).toBe('zh-Hans');
    click(screen.getAllByRole('button', { name: 'ENGLISH' })[0]);
    expect(document.documentElement.lang).toBe('en');
  });

  it('단계가 바뀌면 포커스가 새 화면(main)으로 옮겨지고 단계 이름이 붙는다 (WCAG 2.4.3)', () => {
    mount();
    toTicket();
    const main = document.activeElement as HTMLElement;
    expect(main.tagName).toBe('MAIN');
    expect(main.getAttribute('aria-label')).toMatch(/^1단계/);
  });

  it('하드웨어 버튼의 접근 가능한 이름은 보이는 글자를 포함한다 (WCAG 2.5.3)', () => {
    mount();
    expect(btn(/카드 단말기 Card terminal.*IC칩 위로/)).toBe(hw('card'));
    expect(btn(/교통카드 리더 Card reader.*T-money/)).toBe(hw('reader'));
  });
});

describe('발권 흐름', () => {
  beforeEach(() => vi.useFakeTimers());

  it('카드 결제 성공 → 완료 화면', () => {
    mount();
    toPayment();
    expect(screen.getByRole('heading', { name: t.payQuestion })).toBeTruthy();
    click(btn(/트래블카드/));
    click(hw('card'));
    tick(PAY_TIMING.cardReadMs);
    tick(PAY_TIMING.ejectMs);
    click(hw('card'));
    expect(screen.getByRole('heading', { name: t.doneTitle })).toBeTruthy();
  });

  it('카드 거절 → 경고 + 카드 회수 → 다른 카드로 다시 결제하면 완료 (오류 복구)', () => {
    mount();
    click(btn('연구자 패널 (UT 지표)'));
    act(() => { fireEvent.change(screen.getByRole('combobox', { name: /다음 카드 결제/ }), { target: { value: 'declined' } }); });
    click(btn(/닫기/));
    toPayment();
    click(btn(/트래블카드/));
    click(hw('card'));
    tick(PAY_TIMING.cardReadMs);
    expect(screen.getByText(t.statusFailed)).toBeTruthy();
    expect(hw('card').dataset.active).toBe('true'); // 카드를 빼라고 투입구가 켜진다
    click(btn(/처음으로/)); // 카드가 기계 안에 있으면 [처음으로]는 막혀 있다
    expect(screen.getByText(t.statusFailed)).toBeTruthy();
    click(hw('card'));
    expect(screen.getByRole('alert').textContent).toContain(t.payErrDeclined);
    click(btn(/트래블카드/));
    click(hw('card'));
    tick(PAY_TIMING.cardReadMs);
    tick(PAY_TIMING.ejectMs);
    click(hw('card'));
    expect(screen.getByRole('heading', { name: t.doneTitle })).toBeTruthy();
  });

  it('현금을 넣은 뒤 취소하면 배출구로 돌려받고 결제 수단을 다시 고른다', () => {
    mount();
    toPayment();
    click(btn(/^현금/));
    click(hw('bill'));
    click(btn('₩1,000'));
    click(btn(t.cashCancel));
    expect(hw('outlet').dataset.active).toBe('true');
    click(hw('outlet'));
    expect(screen.getByRole('alert').textContent).toContain('1,000');
    expect(btn(/트래블카드/)).toBeTruthy();
  });
});

describe('무조작 시간 초과 (WCAG 2.2.1)', () => {
  beforeEach(() => vi.useFakeTimers());

  it('60초 무조작 → 경고와 남은 시간 → [계속하기]로 연장', () => {
    mount();
    toTicket();
    tick(IDLE_MS);
    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText(t.idleTitle)).toBeTruthy();
    click(within(dialog).getByRole('button', { name: t.idleContinue }));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByRole('main').getAttribute('aria-label')).toMatch(/^1단계/);
  });

  it('경고 후에도 조작이 없으면 처음 화면으로 돌아간다', () => {
    mount();
    toTicket();
    tick(IDLE_MS);
    for (let i = 0; i <= IDLE_WARN_MS / 1000; i += 1) tick(1000); // 1초씩 줄어드는 카운트다운
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByRole('heading', { name: t.startTitle })).toBeTruthy(); // v4.4.4: 처음 화면 = 기본 한국어 [시작하기]
    expect(document.querySelector('[data-start]')).toBeTruthy();
  });

  it('돈이 들어 있으면 시간이 지나도 초기화하지 않는다', () => {
    mount();
    toPayment();
    click(btn(/^현금/));
    click(hw('bill'));
    click(btn('₩1,000'));
    tick(IDLE_MS + IDLE_WARN_MS + 5000);
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByText(t.cashCancel)).toBeTruthy();
  });
});

describe('교통카드 충전 한도', () => {
  it('잔액이 한도에 가까우면 넘는 금액 버튼은 비활성 + 이유 표시', () => {
    mount();
    click(btn('연구자 패널 (UT 지표)'));
    act(() => { fireEvent.change(screen.getByRole('combobox', { name: /교통카드 잔액/ }), { target: { value: 'nearLimit' } }); });
    click(btn(/닫기/));
    pickLang('ko');
    click(btn(/교통카드 충전/));
    click(hw('reader'));
    expect(btn(/^5,000/).disabled).toBe(false);
    expect(btn(/^10,000/).disabled).toBe(true);
    expect(btn(/^10,000/).textContent).toContain(t.chargeLimit);
    expect(screen.getByRole('status', { name: '' }).textContent).toContain('500,000');
  });
});

describe('axe-core 자동 검사 (jsdom — 색 대비 제외, 대비는 contrast.test.js·scripts/a11y-audit.mjs)', () => {
  const audit = async () => {
    const r = await axe.run(document.body, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      rules: { 'color-contrast': { enabled: false } },
    });
    return r.violations.map((v) => `${v.id} × ${v.nodes.length}`);
  };

  it('서비스 메뉴 · STEP 1 · STEP 2 · 결제 실패 화면에 위반이 없다', async () => {
    mount();
    expect(await audit()).toEqual([]);
    pickLang('ko');
    expect(await audit()).toEqual([]); // W1-C [시작하기]가 나타난 첫 화면
    click(btn(new RegExp(t.startBtn)));
    expect(await audit()).toEqual([]);
    click(btn(/다른 역에서 출발/)); // v4.3: 출발역은 [서울역에서 출발 · 다른 역에서 출발] 하나로. v2.6: 기본 출발역 변경 화면([변경 취소] 배너 포함)도 검사
    expect(await audit()).toEqual([]);
    click(btn(t.keepCurrent));
    const input = screen.getByRole('textbox');
    act(() => { fireEvent.focus(input); fireEvent.change(input, { target: { value: '강남' } }); });
    click(screen.getAllByRole('button', { name: /222.*강남/ })[0]);
    expect(await audit()).toEqual([]);
  });
});

describe('v4.1 — 첫 화면 흐름 · 결제 2분할 · 현장 확인 속성', () => {
  beforeEach(() => vi.useFakeTimers());

  it('안 B: 언어 → 무엇을 할까요? → [언어 다시 고르기]로 돌아간다', () => {
    mount();
    setFlow('B');
    expect(screen.getByRole('heading', { name: t.menuTitle })).toBeTruthy();
    tileLang('ko');
    expect(screen.getByRole('heading', { name: t.taskTitle })).toBeTruthy();
    click(btn(t.langAgain));
    expect(screen.getByRole('heading', { name: t.menuTitle })).toBeTruthy();
  });

  it('안 A: 할 일 토글(충전) + 언어 → 바로 충전 STEP 1', () => {
    mount();
    click(btn('연구자 패널 (UT 지표)'));
    act(() => { fireEvent.change(screen.getByRole('combobox', { name: /첫 화면 흐름/ }), { target: { value: 'A' } }); });
    click(btn(/닫기/));
    click(screen.getByRole('radio', { name: /교통카드 충전/ }));
    tileLang('ko');
    expect(screen.getByRole('main').getAttribute('aria-label')).toMatch(/^1단계/);
    expect(hw('reader').dataset.active).toBe('true');
  });

  it('v4.4 — 충전도 카드·휴대폰과 현금을 모두 받는다(현금만 안내·카드 잠금 없음), 질문은 "결제 방식을 선택해주세요"', () => {
    mount();
    pickLang('ko');
    click(btn(/교통카드 충전/));
    expect(document.querySelector('[data-cash-only]')).toBeNull();
    expect(screen.queryByText(/현금만/)).toBeNull();
    click(hw('reader'));
    click(btn(/^5,000/));
    expect(screen.getByRole('heading', { name: '결제 방식을 선택해주세요' })).toBeTruthy();
    expect(btn(/카드 · 휴대폰/).disabled).toBe(false);
    expect(btn(/^현금/).disabled).toBe(false);
    click(btn(/카드 · 휴대폰/));
    expect(screen.getByRole('heading', { name: t.qCard })).toBeTruthy();
  });

  it('v4.4.2 — 영어 다른 일 칸 "Refund Change"(잘리지 않음), 부제가 제목을 되풀이하지 않음, 출발역 칸 배지는 하나', () => {
    mount();
    pickLang('en');
    expect(document.querySelector("main [data-task=\"refund\"]")!.textContent).toMatch(/^\s*Refund\s*·?\s*Change\s*$/);
    expect(DICT.en.startSub).not.toMatch(/where you are going/i);
    click(btn(/^Start/));
    click(btn(/Start elsewhere/));
    const slot = screen.getByRole('button', { name: /From/, pressed: true });
    expect(slot.textContent).toContain(DICT.en.choosing);
    expect(slot.textContent).not.toContain(DICT.en.hereBadge);
  });

  it('v4.4.1 — 충전 "카드가 인식되었습니다" 카드는 가운데 정렬, 결제 방식 칸에는 칸 밖으로 튀어나오던 → 원이 없다', () => {
    mount();
    pickLang('ko');
    click(btn(/교통카드 충전/));
    click(hw('reader'));
    const card = document.querySelector('[data-charge-card]')!;
    expect(card.className).toContain('text-center');
    expect(card.className).toContain('items-center');
    click(btn(/^5,000/));
    const tiles = document.querySelectorAll('[data-method-tile]');
    expect(tiles).toHaveLength(2);
    tiles.forEach((tile) => {
      expect(tile.className).toContain('overflow-hidden');
      expect(tile.querySelector('.rounded-full.bg-brand')).toBeNull();
    });
  });

  it('카드 단말기 앞에서 [현금으로 바꾸기] → 현금 진행, 지폐·동전 칸이 함께 켜진다', () => {
    mount();
    toPayment();
    click(btn(/트래블카드/));
    expect(hw('card').dataset.active).toBe('true');
    click(btn(t.switchToCash));
    expect(screen.getByRole('heading', { name: t.qCashCoin })).toBeTruthy();
    expect(hw('bill').dataset.active).toBe('true');
    expect(hw('coin').dataset.active).toBe('true');
    click(hw('coin'));
    click(btn('₩500'));
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('500');
  });

  it('coin 끄기 · hwOrder · bandDir — 동전 칸과 문구, 배출구 위치, 띠가 함께 바뀐다', () => {
    mount();
    click(btn('연구자 패널 (UT 지표)'));
    fireEvent.click(screen.getByRole('checkbox', { name: /동전 투입구/ }));
    act(() => { fireEvent.change(screen.getByRole('textbox', { name: /칸 순서/ }), { target: { value: 'out,bill,card,reader' } }); });
    act(() => { fireEvent.change(screen.getByRole('combobox', { name: /장치 방향/ }), { target: { value: 'right' } }); });
    click(btn(/닫기/));
    toPayment();
    expect(screen.getByText(t.cashSubBill)).toBeTruthy();
    click(btn(/^현금/));
    expect(screen.getByRole('heading', { name: t.qCashBill })).toBeTruthy();
    expect(document.querySelector('[data-device="coin"]')).toBeNull();
    expect(screen.getByText(t.rowOut(t.whereLeft))).toBeTruthy();
    expect(screen.getByText(t.bandRight)).toBeTruthy();
    const slots = [...document.querySelectorAll<HTMLElement>('[data-hw-slot]')].map((e) => e.dataset.hwSlot);
    expect(slots).toEqual(['outlet', 'bill', 'card', 'reader']);
  });

  it('foreignCard=fail — 카드 칸에 "국내 카드만", 카드 진행 화면에서 현금 전환을 강조', () => {
    mount();
    click(btn('연구자 패널 (UT 지표)'));
    act(() => { fireEvent.change(screen.getByRole('combobox', { name: /해외 카드/ }), { target: { value: 'fail' } }); });
    click(btn(/닫기/));
    toPayment();
    expect(btn(/카드 · 휴대폰/).textContent).toContain(t.cardForeignFail);
    click(btn(/카드 · 휴대폰/));
    expect(btn(new RegExp(t.switchToCash)).textContent).toContain(t.cardFailNote);
  });
});

describe('v4.2 — 오른쪽 위 언어 pill → [시작하기] → ① 출발역 · ② 도착역', () => {
  it('v4.4.4 — 처음 화면은 기본 한국어로 [시작하기]가 바로 보이고, 한국어 pill이 눌린 상태 · 다른 언어 이름으로 pill 위치를 알린다', () => {
    mount();
    expect(document.querySelector('[data-start]')).toBeTruthy();
    expect(screen.getByRole('heading', { name: t.startTitle })).toBeTruthy();
    expect(document.querySelector('[data-lang-pill] button[lang="ko"]')?.getAttribute('aria-pressed')).toBe('true');
    for (const id of ['en', 'ja', 'zh'] as const) expect(document.querySelector(`main [lang="${id}"]`)).toBeTruthy();
    click(document.querySelector<HTMLElement>('[data-start]') ?? undefined);
    expect(screen.getByRole('heading', { name: t.pickingDest })).toBeTruthy();
  });

  it('v4.4.4 — 영어를 고른 뒤 [처음으로]를 눌러도 영어 그대로 [Start] 화면', () => {
    mount();
    pickLang('en');
    click(document.querySelector<HTMLElement>('[data-start]') ?? undefined);
    click(btn(/Start over/));
    expect(screen.getByRole('heading', { name: DICT.en.startTitle })).toBeTruthy();
    expect(document.documentElement.lang).toBe('en');
  });

  it('?start=pick(비교용)이면 언어를 고르기 전에는 [시작하기]가 없고, 4개 언어로 "오른쪽 위에서 언어를 고르세요"를 보여 준다', () => {
    window.history.pushState({}, '', '/?start=pick');
    try { mount(); } finally { window.history.pushState({}, '', '/'); }
    expect(document.querySelector('[data-start]')).toBeNull();
    expect(document.querySelector('[data-lang-pill]')?.getAttribute('data-lang-pill')).toBe('waiting');
    for (const id of ['ko', 'en', 'zh', 'ja'] as const) expect(document.querySelector(`main li[lang="${id}"]`)).toBeTruthy();
    expect([...document.querySelectorAll('[data-lang-pill] button')].every((b) => b.getAttribute('aria-pressed') === 'false')).toBe(true);
  });

  it('pill에서 English → 영어 [Start]가 나타나고, 누르면 STEP 1에서 도착역 질문 하나만 크게 보인다(출발역은 작은 버튼 하나)', () => {
    mount();
    pickLang('en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.querySelector('[data-lang-pill] button[lang="en"]')?.getAttribute('aria-pressed')).toBe('true');
    const start = document.querySelector<HTMLButtonElement>('[data-start]');
    expect(start?.textContent).toContain(DICT.en.startBtn);
    click(start ?? undefined);
    expect(screen.getByRole('main').getAttribute('aria-label')).toMatch(/1/);
    expect(screen.getByRole('heading', { name: DICT.en.pickingDest })).toBeTruthy();
    expect(screen.getByRole('button', { name: /From Jamsil.*Start elsewhere/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Departure/ })).toBeNull(); // 출발역 칸(①·배지)은 다른 역을 고를 때만
  });

  it('v4.3 — [다른 역에서 출발]을 누르면 출발역 칸이 열리고, [변경 취소]로 질문 하나 화면에 돌아온다', () => {
    mount();
    startLang('ko');
    click(btn(/다른 역에서 출발/));
    expect(screen.getByRole('button', { name: /출발역/ }).getAttribute('aria-pressed')).toBe('true');
    click(btn(new RegExp(`^${t.keepCurrent}$`)));
    expect(screen.getByRole('heading', { name: t.pickingDest })).toBeTruthy();
  });

  it('STEP 1에서 [이전] → [시작하기]가 보이는 첫 화면으로(언어를 다시 고르지 않아도 됨)', () => {
    mount();
    startLang('ko');
    click(btn(/^이전/));
    expect(document.querySelector('[data-start]')).toBeTruthy();
    expect(screen.getByRole('heading', { name: t.startTitle })).toBeTruthy();
  });

  it('낮은 화면 모드에서는 같은 언어 pill이 본문 아래에도 있다(휠체어 이용자 손 닿는 높이)', () => {
    mount();
    click(btn(/보기 설정/));
    click(btn(/낮은 화면/));
    expect(document.querySelectorAll('[data-lang-pill]').length).toBe(2);
  });
});

describe('v4.4.3 — 멀티 디바이스(클릭·터치): 화면 맞춤 · 작은 화면 안내', () => {
  const setViewport = (w: number, h: number) => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: w });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: h });
  };
  afterEach(() => setViewport(1024, 768));

  it('fitScale — 전체 맞춤은 너비·높이 중 작은 쪽, 크게 보기는 너비에 맞춤(최대 1)', () => {
    expect(fitScale(1920, 1080, 'all')).toBeCloseTo((1080 - 56 - 16) / 1175, 4);
    expect(fitScale(1366, 768, 'all')).toBeCloseTo((768 - 56 - 16) / 1175, 4);
    expect(fitScale(1366, 768, 'width')).toBeCloseTo((1366 - 24) / 1384, 4);
    expect(fitScale(3000, 3000, 'all')).toBe(1);
    // 가로 스마트폰: 전체 맞춤이면 버튼이 30px보다 작고, 크게 보기면 30px 이상
    expect(60 * fitScale(844, 390, 'all')).toBeLessThan(SMALL_TARGET);
    expect(60 * fitScale(844, 390, 'width')).toBeGreaterThanOrEqual(SMALL_TARGET);
  });

  it('노트북 크기에서는 안내 없음 · [크게 보기]를 누르면 너비 맞춤으로 바뀌고 다시 누르면 돌아온다', () => {
    setViewport(1366, 768);
    mount();
    expect(document.querySelector('[data-small-screen-hint]')).toBeNull();
    const toggle = btn('크게 보기');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(document.querySelector('[data-fit-mode]')?.getAttribute('data-fit-mode')).toBe('width');
    click(toggle);
    expect(document.querySelector('[data-fit-mode]')?.getAttribute('data-fit-mode')).toBe('all');
  });

  it('세로 스마트폰에서는 작은 화면 안내(가로로 돌리기 · 두 손가락 확대)가 키오스크 밖에 뜨고, [닫기]로 닫힌다', () => {
    setViewport(390, 844);
    mount();
    const hint = document.querySelector('[data-small-screen-hint]');
    expect(hint?.textContent).toMatch(/가로로 돌리거나/);
    expect(hint?.closest('.kiosk-screen')).toBeNull();
    click(btn('안내 닫기'));
    expect(document.querySelector('[data-small-screen-hint]')).toBeNull();
  });
});

describe('v4.4.5 — 멘토 최종 피드백: 고른 언어 하나로 · 결제 질문 가운데 정렬', () => {
  const kioskText = () => document.querySelector('.kiosk-screen')?.textContent ?? '';
  // 언어 칩 · 다른 언어 이름 안내 · 자판 탭(가나다/ABC) · 역명 아래 보조 역명은 일부러 남긴 다른 언어라 빼고 본다
  const ownText = () => {
    const root = document.querySelector('.kiosk-screen')!.cloneNode(true) as HTMLElement;
    root.querySelectorAll('[role="group"][aria-label="Language / 언어"], [data-lang-pill], [role="tablist"], .station-card [lang], main p [lang]').forEach((e) => e.remove());
    return root.textContent ?? '';
  };

  it('한국어 도착역 화면: 노선 이름에 "Line 2" 같은 영어가 함께 나오지 않는다 (역명 아래 로마자는 남음)', () => {
    mount();
    toTicket();
    expect(kioskText()).toMatch(/2호선/);
    expect(kioskText()).not.toMatch(/Line \d/);
    expect(kioskText()).toMatch(/Gangnam/); // 보조 역명(고유명사)은 그대로
  });

  it('영어 도착역 화면: 노선 이름에 "2호선"이 함께 나오지 않는다', () => {
    mount();
    startLang('en');
    expect(kioskText()).toMatch(/Line 2/);
    expect(kioskText()).not.toMatch(/\d호선/);
  });

  it.each(['ko', 'en', 'ja', 'zh'] as const)('%s: 아래 바 [이전] · [처음으로]는 고른 언어 하나로만', (lang) => {
    mount();
    startLang(lang);
    const footer = document.querySelector('footer')?.textContent ?? '';
    expect(footer).toContain(DICT[lang].back);
    expect(footer).toContain(DICT[lang].home);
    for (const other of (['ko', 'en', 'ja', 'zh'] as const).filter((l) => l !== lang)) {
      if (DICT[other].home !== DICT[lang].home) expect(footer).not.toContain(DICT[other].home);
    }
  });

  it('한국어 결제 질문은 가운데 정렬이고, 화면 글자에 영어 문장이 섞이지 않는다', () => {
    mount();
    toPayment();
    const h = screen.getByRole('heading', { name: DICT.ko.payQuestion });
    expect(h.className).toContain('text-center');
    expect(ownText()).not.toMatch(/Back|Start over|Please select/);
  });

  it('한국어 충전 · 교통카드 구매 · 환불 화면에 영어 보조 문장이 없다', () => {
    mount();
    click(document.querySelector<HTMLElement>('main [data-task="charge"]') ?? undefined);
    click(hw('reader'));
    expect(kioskText()).not.toMatch(/Choose an amount|Current balance/);
    click(btn(/처음으로/));
    click(document.querySelector<HTMLElement>('main [data-task="buycard"]') ?? undefined);
    expect(kioskText()).not.toMatch(/Select the card/);
    click(btn(/처음으로/));
    click(document.querySelector<HTMLElement>('main [data-task="refund"]') ?? undefined);
    expect(kioskText()).not.toMatch(/Select a service/);
  });
});

describe('v4.4.6 — 한국어 화면의 로마자 보조 역명은 lang="en"', () => {
  it('역 카드의 보조 역명(Gangnam)은 영어 발음으로 읽히도록 lang="en"', () => {
    mount();
    toTicket();
    const sub = [...document.querySelectorAll('.station-card [lang="en"]')].map((e) => e.textContent);
    expect(sub).toContain('Gangnam');
  });
});

describe('v4.4.7 — 설치역(현재 역)을 잠실로', () => {
  it('머리 바의 현재 역은 잠실이고 노선 아이콘은 2 · 8호선', () => {
    mount();
    const head = document.querySelector('header')!;
    expect(head.textContent).toContain('잠실');
    expect(head.textContent).not.toContain('서울역');
    const dots = [...head.querySelectorAll('span[aria-hidden]')].map((e) => e.textContent).filter((x) => /^\d$/.test(x ?? ''));
    expect(dots).toEqual(['2', '8']);
  });
  it('도착역 인기 목록에 고를 수 없는 설치역(잠실) 카드가 없다', () => {
    mount();
    toTicket();
    const cards = [...document.querySelectorAll('.station-card')].map((e) => e.textContent ?? '');
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.some((c) => c.includes('216'))).toBe(false);
  });
});
