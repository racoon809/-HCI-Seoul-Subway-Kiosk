/**
 * 원어민 검토용 대조표 생성 (v2.4)
 * ─────────────────────────────────────────────
 * 사전(src/data/i18n.ts)의 모든 키를 4개 언어로 나란히 펼친 표를 만든다. 함수형 문구는 견본 인자로 실제 문장을 만든다.
 * 이 파일은 표를 "만드는" 순수 함수만 갖는다 — 파일 쓰기는 scripts/i18n-report.ts, 동기화 검사는 tests/i18n.test.ts.
 *
 * 주의: 'AI 사전 검토' 열은 개발 중 AI가 남긴 의견이다. 원어민 검토 결과가 아니다.
 */
import { readFileSync } from 'node:fs';
import { DICT, type Dict } from '../src/data/i18n';
import { render } from '../tests/fixtures/i18n-samples';
import type { Lang } from '../src/types';

const LANG_ORDER: readonly Lang[] = ['ko', 'en', 'ja', 'zh'];

/**
 * AI 사전 검토 메모 — 원어민이 우선 확인할 항목. 단정이 아니라 확인 요청이다.
 * (v2.4에서 직접 고친 것은 같은 언어 안의 명백한 불일치 1건뿐: 일본어 カード挿入口 → カード投入口)
 */
export const AI_NOTES: Partial<Record<keyof Dict, string>> = {
  cardClimate: 'ja·zh "気候同行 / 气候同行"은 직역. 서울시가 쓰는 현지어 공식 명칭이 있으면 그것으로 통일 필요',
  cardClimateHaechi: '위와 같음(기후동행카드 명칭)',
  resultsFor: 'zh가 ASCII 따옴표("")를 씀. 중국어 표기 관례(“ ”) 확인',
  doneTake: 'v4.4.6: zh 문구의 일본어 가운뎃점 "・"(U+30FB)를 중국어 간격 부호 "·"(U+00B7)로 바꿈(멘토 최종 피드백 "선택 언어 통일" 후속, 장치 용어집 tests/i18n.test.ts 함께 수정). 원어민 검토 때 "·" 대신 "/" 등이 더 자연스러운지 확인',
  idleBody: '4개 언어 모두 "선택 내용이 지워진다"는 경고를 담음 — 고령층에게 위협적으로 들리지 않는지 확인',
  stepAnnounce: '화면 낭독기가 단계 전환 때 읽는 문장(v2.5부터 음성 안내는 읽지 않음). 낭독 속도·끊김을 실제 화면 낭독기로 들어 볼 것',
};

/** i18n.ts의 섹션 주석(/* ── 이름 ── *\/)을 읽어 키별 화면 위치를 만든다 */
function sectionsOf(): Map<string, string> {
  const src = readFileSync(new URL('../src/data/i18n.ts', import.meta.url), 'utf8');
  const body = src.slice(src.indexOf('export interface Dict {'), src.indexOf('export type TextKey'));
  const out = new Map<string, string>();
  let section = '';
  for (const line of body.split('\n')) {
    const sec = /\/\* ── (.+) ── \*\//.exec(line);
    if (sec?.[1]) section = sec[1];
    const key = /^\s{2}(\w+):/.exec(line);
    if (key?.[1]) out.set(key[1], section);
  }
  return out;
}

const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ↵ ');

export interface ReviewRow {
  key: keyof Dict;
  section: string;
  text: Record<Lang, string>;
  note: string;
}

export function reviewRows(): ReviewRow[] {
  const sections = sectionsOf();
  return (Object.keys(DICT.ko) as (keyof Dict)[]).map((key) => ({
    key,
    section: sections.get(key) ?? '',
    text: Object.fromEntries(LANG_ORDER.map((l) => [l, render(DICT[l], key)])) as Record<Lang, string>,
    note: AI_NOTES[key] ?? '',
  }));
}

export function buildReviewMarkdown(): string {
  const rows = reviewRows();
  const lines: string[] = [
    '# 다국어 문구 원어민 검토표 (자동 생성)',
    '',
    '> 이 파일은 `npm run i18n:report`가 `src/data/i18n.ts`에서 만든다. 직접 고치지 말고 사전을 고친 뒤 다시 생성한다.',
    '> `tests/i18n.test.ts`가 이 파일과 현재 사전이 같은지 검사하므로, 사전만 바꾸고 다시 생성하지 않으면 테스트가 실패한다.',
    '',
    '## 검토 방법',
    '',
    '1. 일본어·중국어 원어민 검토자는 자기 언어 열만 읽고, 어색한 문구의 **키**와 대안을 적어 돌려준다. 같은 내용의 CSV(`docs/I18N_REVIEW.csv`)를 스프레드시트에서 열어 메모 열에 적어도 된다.',
    '2. `↵`는 화면 줄바꿈 위치다. 함수형 문구는 견본 값(역명 Gangnam, 금액 470 등)을 넣은 실제 문장으로 보여 준다.',
    '3. **AI 사전 검토** 열은 개발 중 AI가 남긴 확인 요청이다. 원어민 검토 결과가 아니며, 맞는지는 검토자가 판단한다.',
    '4. 역명은 4개 언어 모두 공식 로마자 표기(일·중 화면도 동일)를 쓴다 — 현지 안내판과 같게 하려는 설계 결정이므로 검토 범위 밖이다.',
    '',
    `## 요약 — 키 ${rows.length}개 × 4개 언어 · AI 확인 요청 ${rows.filter((r) => r.note).length}건 · 원어민 검토 **미실시**`,
    '',
    '| 키 | 화면 위치 | 한국어 | English | 日本語 | 中文 | AI 사전 검토 |',
    '|---|---|---|---|---|---|---|',
    ...rows.map((r) => `| \`${r.key}\` | ${cell(r.section)} | ${LANG_ORDER.map((l) => cell(r.text[l])).join(' | ')} | ${cell(r.note)} |`),
    '',
  ];
  return lines.join('\n');
}

export function buildReviewCsv(): string {
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const head = ['key', 'section', 'ko', 'en', 'ja', 'zh', 'ai_note', 'reviewer_ja', 'reviewer_zh'];
  const body = reviewRows().map((r) => [r.key, r.section, ...LANG_ORDER.map((l) => r.text[l]), r.note, '', ''].map((v) => q(String(v))).join(','));
  return `\uFEFF${[head.join(','), ...body].join('\n')}\n`;
}
