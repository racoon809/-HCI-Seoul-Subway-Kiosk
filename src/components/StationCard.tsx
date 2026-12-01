import { LINES, lineName, stationName, stationSub } from '../data/stations';
import { CodeChip, LineDot } from './Line';
import type { Dict } from '../data/i18n';
import type { Lang, LineId, Station } from '../types';

export interface StationCardProps {
  station: Station;
  /** 노선 탭에서 볼 때 그 노선 기준으로 역 번호를 보여 준다 */
  line?: LineId | undefined;
  lang: Lang;
  onSelect: (s: Station) => void;
  t: Dict;
  delay?: number;
  disabled?: boolean;
  badge?: string | null;
}

/**
 * Station Card — Dual Coding
 * [역 번호] + [노선 색상·노선명] + [국문/영문 역명]을 한 카드에 동시에 표기.
 * 카드 전체가 하나의 터치 영역(button)이다.
 * v2.3: 별도 aria-label을 두지 않고 카드에 보이는 글자 그대로를 접근 가능한 이름으로 쓴다
 *       (역 번호 · 노선 · 역명 · 환승 · 배지). 음성 명령으로 보이는 대로 말해도 눌린다(WCAG 2.5.3).
 */
export default function StationCard({ station, line, lang, onSelect, t, delay = 0, disabled = false, badge = null }: StationCardProps) {
  const primary = station.lines.find((l) => l.line === line) ?? station.lines[0];
  const others = station.lines.filter((l) => l.line !== primary.line);
  const L = LINES[primary.line];
  const main = stationName(station, lang);
  const sub = stationSub(station, lang);

  return (
    <button
      type="button"
      onClick={() => !disabled && onSelect(station)}
      aria-disabled={disabled}
      className={`station-card k-card group relative flex min-h-[136px] w-full flex-col gap-2 overflow-hidden rounded-[20px] p-4 pl-6 text-left transition
                 animate-fade-up hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] active:bg-sunken focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow ${disabled ? 'cursor-not-allowed opacity-40 grayscale' : ''}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* 노선 색 띠 — 좌측 세로 바 */}
      <span className="absolute inset-y-0 left-0 w-2.5" style={{ background: L.color }} aria-hidden />
      {badge && (
        <span className={`absolute right-2 top-2 rounded-lg px-2 py-0.5 text-k-sub-sm font-extrabold ${disabled ? 'bg-ink text-surface' : 'bg-brand text-brand-ink'}`}>{badge}</span>
      )}
      {/* v4.4.5(멘토 최종 피드백): 노선 이름은 고른 언어로만 — '2호선 Line 2'처럼 두 언어를 나란히 쓰지 않는다.
          역명 아래 보조 역명(로마자 · 국문)은 고유명사 이중 표기라 그대로 둔다(멘토: "아래는 괜찮은데").
          v4.4.2: 확대 모드·좁은 칸에서 '1호선 Line 1'이 글자 단위로 세로로 쪼개지고 칸 밖으로 넘쳤다 →
          노선 이름은 한 덩어리(nowrap)로, 줄이 모자라면 덩어리째 다음 줄로(flex-wrap). 긴 로마자 역명(Gyeongbokgung)은
          칸보다 길면 줄을 바꾸고(overflow-wrap:anywhere) 세 줄까지 보인다 — scripts/layout-fit.ts */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <CodeChip line={primary.line} code={primary.code} />
        <span className="inline-flex flex-wrap items-center gap-x-1.5 text-[18px] font-bold text-ink">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><LineDot line={primary.line} size={26} />{lineName(primary.line, lang)}</span>
        </span>
      </div>
      <div className="min-w-0">
        <div className="line-clamp-3 break-keep text-k-main leading-tight text-ink [overflow-wrap:anywhere]">{main}</div>
        {/* 보조 역명: 한국어 화면은 로마자(lang=en — v4.4.6, 결제 요약 띠와 같게), 그 밖의 화면은 국문(lang=ko) — 화면 낭독기가 그 언어 발음으로 읽게(WCAG 3.1.2) */}
        <div lang={lang === 'ko' ? 'en' : 'ko'} className="line-clamp-2 break-keep text-k-sub-sm font-medium text-muted [overflow-wrap:anywhere]">{sub}</div>
      </div>
      {others.length > 0 && (
        <div className="mt-auto flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-k-sub-sm font-semibold text-muted">
          <span>{t.transfer}</span>
          {others.map((o) => (
            <span key={o.line} className="inline-flex items-center gap-1 whitespace-nowrap">
              <LineDot line={o.line} size={22} />
              <span className="tabular-nums">{o.code}</span>
            </span>
          ))}
        </div>
      )}
    </button>
  );
}
