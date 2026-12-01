/**
 * [회귀 테스트 ⑩] 안내 문구 · 음성 대본 · 무조작 시간 초과 규칙 (v2.3 신규)
 */
import { describe, expect, it } from 'vitest';
import { guideKey, payErrorText, voiceScript } from '../src/lib/guide';
import { idleTimeoutApplies, IDLE_WARN_MS } from '../src/lib/session';
import { idlePay } from '../src/lib/payment';
import { baseFlow } from '../src/store';
import { DICT, type TextKey } from '../src/data/i18n';
import { LANGS_ALL, flowWith } from './helpers';
import type { PayState } from '../src/types';

const t = DICT.ko;

describe('guideKey — 결제 단계별 안내', () => {
  it.each<[Pick<PayState, 'method' | 'phase'>, TextKey]>([
    [{ method: null, phase: 'idle' }, 'guideChoose'],
    [{ method: 'card', phase: 'waiting' }, 'guideCard'],
    [{ method: 'card', phase: 'reading' }, 'statusReading'],
    [{ method: 'card', phase: 'takeCard' }, 'guideTakeCard'],
    [{ method: 'card', phase: 'returnCard' }, 'guideReturnCard'],
    [{ method: 'cash', phase: 'waiting' }, 'guideCash'],
    [{ method: 'cash', phase: 'returnCash' }, 'guideReturnCash'],
    [{ method: 'cash', phase: 'issuing' }, 'cashDone'],
  ])('%o → %s', (pay, key) => {
    expect(guideKey(pay)).toBe(key);
    for (const lang of LANGS_ALL) expect(DICT[lang][key]).toBeTruthy();
  });
});

describe('payErrorText', () => {
  it('오류가 없으면 빈 문자열', () => expect(payErrorText(idlePay(), t)).toBe(''));
  it('현금 반환은 금액을 넣어 말한다', () => {
    expect(payErrorText({ ...idlePay(), error: 'cashReturned', returned: 6000 }, t)).toContain('6,000');
  });
});

describe('voiceScript — 음성 안내 대본', () => {
  const base = { ...baseFlow(), lang: 'ko' };
  const ctx = { t, total: 2350, destName: '강남' };

  it('서비스 메뉴에서는 메뉴 제목만 읽는다', () => {
    expect(voiceScript({ ...base, langPicked: false }, ctx)).toBe(t.menuTitle);
  });
  it('STEP 1에서는 지금 고를 칸을 알려 준다', () => {
    expect(voiceScript({ ...base, step: 1, slot: 'origin' }, ctx)).toContain(t.pickingOrigin);
  });
  it('STEP 2에서는 도착역·인원·금액과 할 일을 함께 읽는다', () => {
    const s = voiceScript({ ...base, step: 2, pay: { ...idlePay(), method: 'card', phase: 'waiting' } }, ctx);
    expect(s).toContain('강남');
    expect(s).toContain('2,350');
    expect(s).toContain(t.guideCard.replace(/\s*\n\s*/g, ' '));
  });
  it('결제가 실패하면 실패 사유와 카드 회수 안내를 읽는다', () => {
    const s = voiceScript({ ...base, step: 2, pay: { ...idlePay(), method: 'card', phase: 'returnCard', error: 'declined' } }, ctx);
    expect(s).toContain(t.payErrDeclined);
    expect(s).toContain(t.guideReturnCard);
  });
  it('STEP 3에서는 완료와 수령 위치를 읽는다', () => {
    const s = voiceScript({ ...base, step: 3 }, ctx);
    expect(s).toContain(t.doneTitle);
    expect(s).toContain(t.doneTake);
  });
  it('대본에 줄바꿈이 남지 않는다(음성 합성기 끊김 방지)', () => {
    const s = voiceScript({ ...base, step: 2, pay: { ...idlePay(), method: 'cash', phase: 'waiting' } }, ctx);
    expect(s).not.toMatch(/\n/);
  });
});

describe('무조작 시간 초과 규칙 (WCAG 2.2.1)', () => {
  const s = flowWith;
  it('경고 후 연장 가능 시간은 20초 이상', () => expect(IDLE_WARN_MS).toBeGreaterThanOrEqual(20000));
  it('STEP 1·2에서만 적용', () => {
    expect(idleTimeoutApplies(s({ step: 0 }))).toBe(false);
    expect(idleTimeoutApplies(s({ step: 1 }))).toBe(true);
    expect(idleTimeoutApplies(s({ step: 2 }))).toBe(true);
    expect(idleTimeoutApplies(s({ step: 3 }))).toBe(false);
  });
  it('돈이 들어 있거나 카드 처리·반환 중이면 적용하지 않는다', () => {
    expect(idleTimeoutApplies(s({ step: 2, pay: { ...idlePay(), method: 'cash', phase: 'waiting', inserted: 1000 } }))).toBe(false);
    expect(idleTimeoutApplies(s({ step: 2, pay: { ...idlePay(), method: 'card', phase: 'reading' } }))).toBe(false);
    expect(idleTimeoutApplies(s({ step: 2, pay: { ...idlePay(), method: 'card', phase: 'returnCard', error: 'declined' } }))).toBe(false);
  });
});
