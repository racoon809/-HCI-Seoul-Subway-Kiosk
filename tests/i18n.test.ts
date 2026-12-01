/**
 * [회귀 테스트 ⑤] 다국어 완성도 — v2에서는 일본어·중국어가 영어 사전을 그대로 물려받아 화면에 3개 언어가 섞였다.
 * 4개 언어가 같은 키를 모두 갖고, 일·중이 영어 문구를 그대로 쓰지 않는지 검사한다.
 *
 * v2.4 추가 (사전 구조를 TypeScript로 바꾸며 함께 보강)
 *   - 키 누락·남는 키는 이제 tsc가 빌드 단계에서 막는다(Dict 인터페이스). 아래 런타임 검사는 이중 확인이다.
 *   - 미사용 키 · 인자 반영 · 문자 혼입 · 장치 용어 일관성 · 원어민 검토표 동기화 검사를 추가했다.
 *   - 이 검사들은 "번역이 자연스러운가"를 판정하지 못한다. 그것은 원어민 검토(docs/I18N_REVIEW.md)의 몫이다.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DICT, LANGS, type Dict } from '../src/data/i18n';
import { LINES, LINE_IDS } from '../src/data/stations';
import { planTrip, checkCandidate } from '../src/lib/trip';
import { DEVICES } from '../src/components/KioskGraphic';
import { LANGS_ALL } from './helpers';
import { SAMPLE_ARGS, render, shown, type FnKey } from './fixtures/i18n-samples';
import { buildReviewMarkdown } from '../scripts/i18n-report-lib';
import type { Lang } from '../src/types';

/** 언어와 무관하게 같은 값이 정상인 키(키패드 배열 이름) */
const SAME_ON_PURPOSE = new Set<keyof Dict>(['keypadNum', 'keypadKo', 'keypadEn']);
const keys = Object.keys(DICT.ko) as (keyof Dict)[];

describe('사전 키 일치', () => {
  it('지원 언어 목록과 사전이 일치한다', () => {
    expect(LANGS.map((l) => l.id).sort()).toEqual(Object.keys(DICT).sort());
  });
  it.each(LANGS_ALL)('%s 사전에 빠진 키가 없다', (lang) => {
    expect(keys.filter((k) => !(k in DICT[lang]))).toEqual([]);
  });
});

describe.each(['ja', 'zh'] as const)('%s 번역', (lang) => {
  it('영어 문구를 그대로 물려받은 키가 없다', () => {
    const inherited = keys.filter((k) => !SAME_ON_PURPOSE.has(k) && DICT[lang][k] === DICT.en[k]);
    expect(inherited).toEqual([]);
  });
  it('함수형 문구도 해당 언어로 문장을 만든다', () => {
    expect(DICT[lang].peopleUnit(2)).not.toBe(DICT.en.peopleUnit(2));
    expect(DICT[lang].returning(10)).not.toBe(DICT.en.returning(10));
    expect(DICT[lang].nextTransfer('Sadang', 'L2', 'dir')).not.toBe(DICT.en.nextTransfer('Sadang', 'L2', 'dir'));
  });
  it('노선명·방면에 해당 언어 표기가 있다', () => {
    for (const n of LINE_IDS) {
      expect(LINES[n][lang]).toBeTruthy();
      expect(LINES[n].up[lang]).toBeTruthy();
      expect(LINES[n].down[lang]).toBeTruthy();
    }
  });
  it('경로 검증 오류·경고·후보 배지에 해당 언어 문구가 있다', () => {
    const msgs = [
      ...planTrip({ originId: 'seoul', destId: 'seoul' }).errors,
      ...planTrip({ originId: 'hongdaeipgu', viaId: 'jamsil', destId: 'gangnam' }).warnings,
      { code: 'CANDIDATE', ...checkCandidate('dest', 'seoul', { originId: 'seoul', destId: null }) },
    ];
    for (const m of msgs) {
      expect(m[lang], m.code).toBeTruthy();
      expect(m[lang]).not.toBe(m.en);
    }
  });
});

/* ───────────────────────── v2.4 추가 검사 ───────────────────────── */

/** 화면 코드에서 사전 키를 참조하는 모든 방식: t.key · alt.key · d.key · 'key'(데이터로 들고 다니는 키) */
const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(p) ? [p] : [];
});
/** 사전 정의부는 빼고(정의는 사용이 아니다) 그 뒤의 stepsFor·CARD_PRODUCTS 등은 포함 */
const i18nSrc = readFileSync('src/data/i18n.ts', 'utf8');
const SOURCE = [
  ...walk('src').filter((p) => !p.endsWith(join('data', 'i18n.ts'))).map((p) => readFileSync(p, 'utf8')),
  i18nSrc.slice(i18nSrc.indexOf('export const DICT')),
].join('\n');

describe('사전 위생 (v2.4)', () => {
  it('화면에서 쓰지 않는 키가 없다 — 쓰지 않는 문구는 번역·검토 비용만 늘린다', () => {
    const unused = keys.filter((k) => !new RegExp(`(\\.${k}\\b|'${k}')`).test(SOURCE));
    expect(unused).toEqual([]);
  });

  it('함수형 문구의 견본 인자가 사전의 함수형 키와 정확히 대응한다', () => {
    const fnKeys = keys.filter((k) => typeof DICT.ko[k] === 'function').sort();
    expect(Object.keys(SAMPLE_ARGS).sort()).toEqual(fnKeys);
  });

  it.each(LANGS_ALL)('%s: 함수형 문구가 받은 값(역명·인원·금액·초)을 문장에 모두 넣는다', (lang) => {
    const dropped: string[] = [];
    for (const key of Object.keys(SAMPLE_ARGS) as FnKey[]) {
      const out = render(DICT[lang], key);
      for (const arg of SAMPLE_ARGS[key]) {
        if (!out.includes(shown(key, arg))) dropped.push(`${key}(${String(arg)}) → "${out}"`);
      }
    }
    expect(dropped).toEqual([]);
  });

  /** 다른 언어 글자가 섞여도 되는 키 — 이중 표기용 보조 라벨, 한글 키패드 이름 */
  const MIXED_OK: Record<Lang, ReadonlySet<keyof Dict>> = {
    ko: new Set(),
    en: new Set(['searchPlaceholderSub', 'keypadKo']),
    ja: new Set(['keypadKo']),
    zh: new Set(['keypadKo']),
  };
  it.each(['en', 'ja', 'zh'] as const)('%s: 한글이 섞인 문구가 없다(의도한 이중 표기 제외)', (lang) => {
    const mixed = keys.filter((k) => !MIXED_OK[lang].has(k) && /[가-힣ㄱ-ㅎ]/.test(render(DICT[lang], k)));
    expect(mixed).toEqual([]);
  });
  it.each(['ja', 'zh'] as const)('%s: 영어 문장(알파벳 단어 3개 이상 연속)이 섞인 문구가 없다', (lang) => {
    const english = keys.filter((k) => /\b[A-Za-z]{2,}\s+[A-Za-z]{2,}\s+[A-Za-z]{2,}\b/.test(render(DICT[lang], k)));
    expect(english).toEqual([]);
  });
});

/**
 * 장치 용어 일관성 — 안내 문구의 [대괄호] 장치 이름은 기계에 붙은 스티커·화면 그림과 같은 말이어야 한다.
 * 한국어·영어는 실물 스티커(DEVICES)가 기준, 일·중은 이 표가 기준이다.
 * v2.3까지 일본어는 같은 장치를 カード投入口 / カード挿入口 두 가지로 불렀다(v2.4에서 投入口로 통일).
 */
const GLOSSARY: Record<Lang, readonly string[]> = {
  ko: Object.values(DEVICES).map((d) => d.ko),
  en: Object.values(DEVICES).map((d) => d.en),
  // v4.1: 신형 키오스크의 카드 단말기(대기·꽂기) · 동전 투입구
  ja: ['カードリーダー', 'カード端末', '紙幣投入口', '硬貨投入口', '乗車券・おつり取出口'],
  zh: ['读卡器', '刷卡终端', '纸币投入口', '硬币投入口', '车票·找零出口'],
};
/** 같은 장치의 다른 이름 — 쓰면 사용자가 다른 장치로 오해할 수 있다 */
const FORBIDDEN: Record<Lang, readonly string[]> = {
  ko: ['카드 삽입구', '지폐 삽입구', '카드 슬롯'],
  en: ['card insert', 'bill acceptor', 'card port'],
  ja: ['挿入口', 'カードスロット'],
  zh: ['卡槽', '插卡处'],
};
describe.each(LANGS_ALL)('%s 장치 용어', (lang) => {
  const all = keys.map((k) => render(DICT[lang], k));
  it('대괄호로 가리키는 장치 이름은 용어집에 있는 이름뿐이다', () => {
    const terms = new Set(all.flatMap((s) => [...s.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1] ?? '')));
    expect([...terms].filter((x) => !GLOSSARY[lang].includes(x))).toEqual([]);
    expect(terms.size).toBeGreaterThan(0);
  });
  it('같은 장치를 다른 이름으로 부르지 않는다', () => {
    const lower = all.map((s) => s.toLowerCase());
    expect(FORBIDDEN[lang].filter((w) => lower.some((s) => s.includes(w.toLowerCase())))).toEqual([]);
  });
});

describe('원어민 검토표', () => {
  it('docs/I18N_REVIEW.md가 현재 사전과 같다 (사전을 바꾸면 npm run i18n:report로 다시 생성)', () => {
    const committed = readFileSync('docs/I18N_REVIEW.md', 'utf8');
    expect(committed).toBe(buildReviewMarkdown());
  });
});

describe('v4.4.6 — 중국어 문구에 일본어 가운뎃점(・)을 쓰지 않는다', () => {
  it('zh 사전의 모든 문자열에 U+30FB가 없다', () => {
    const texts = Object.values(DICT.zh).filter((v): v is string => typeof v === 'string');
    expect(texts.length).toBeGreaterThan(100);
    expect(texts.filter((s) => s.includes('・'))).toEqual([]);
  });
});
