import { STATIONS } from '../data/stations';
import type { Station } from '../types';

const CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];

/** 한글 문자열 → 초성 문자열 ("강남" → "ㄱㄴ") */
export function toChosung(str: string): string {
  let out = '';
  for (const ch of str) {
    const c = ch.charCodeAt(0) - 0xac00;
    out += c >= 0 && c <= 11171 ? CHO[Math.floor(c / 588)]! : ch;
  }
  return out;
}

const norm = (s: string) => s.toLowerCase().replace(/[\s·().'-]/g, '');
const isChosungOnly = (s: string) => /^[ㄱ-ㅎ]+$/.test(s);

/**
 * 목적지 검색: 국문 역명 / 초성 / 영문 역명 / 역 번호를 모두 지원
 * 정렬: 앞부분 일치 > 포함 일치, 인기 목적지 우선
 */
export function searchStations(query: string, pool: readonly Station[] = STATIONS): Station[] {
  const q = norm(query.trim());
  if (!q) return [];
  const scored: [number, Station][] = [];
  for (const s of pool) {
    const ko = norm(s.ko);
    const en = norm(s.en);
    const cho = toChosung(ko);
    let score = 0;
    if (/^\d+$/.test(q)) {
      if (s.lines.some((l) => l.code === q)) score = 100;
      else if (s.lines.some((l) => l.code.startsWith(q))) score = 60;
    } else if (isChosungOnly(q)) {
      if (cho.startsWith(q)) score = 80; else if (cho.includes(q)) score = 40;
    } else {
      if (ko.startsWith(q) || en.startsWith(q)) score = 90;
      else if (ko.includes(q) || en.includes(q)) score = 50;
      else if (toChosung(q) !== q && cho.startsWith(toChosung(q))) score = 30; // 입력 중인 음절 보정
    }
    if (score) scored.push([score + (s.popular ? 5 : 0), s]);
  }
  return scored.sort((a, b) => b[0] - a[0] || a[1].ko.localeCompare(b[1].ko, 'ko')).map(([, s]) => s);
}
