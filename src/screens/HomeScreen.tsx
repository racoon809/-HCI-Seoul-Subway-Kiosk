import { useMemo, useRef, useState } from 'react';
import { useKiosk } from '../store';
import { STATIONS, LINES, LINE_IDS, ORIGIN, ORIGIN_ID, stationsOnLine } from '../data/stations';
import { checkCandidate, isTransferStation } from '../lib/trip';
import TripBuilder from '../components/TripBuilder';
import { searchStations } from '../lib/search';
import StationCard from '../components/StationCard';
import { KeypadPanel } from '../components/Keypad';
import { LineDot } from '../components/Line';
import ChargeStart from './ChargeStart';
import BuyCardScreen from './BuyCardScreen';
import RefundScreen from './RefundScreen';
import * as I from '../components/icons';
import type { LineId, Station } from '../types';

/** 노선 탭: 인기 목적지 또는 1~9호선 */
type LineTab = 'popular' | LineId;

/** [STEP 1] 과업별 시작 화면 — 1회권/우대권: 출발·환승·도착 선택 · 충전 · 카드 구매 · 환불 */
export default function HomeScreen() {
  const { state, t } = useKiosk();
  if (state.mode === 'charge') return <div className="h-full px-5 py-4"><ChargeStart /></div>;
  if (state.mode === 'buycard') return <BuyCardScreen />;
  if (state.mode === 'refund') return <RefundScreen />;
  return (
    <div className={`flex h-full gap-4 px-10 pb-7 pt-8 ${state.lowReach ? 'flex-col-reverse' : 'flex-col'}`}>
      {state.mode === 'senior' && !state.editing && (
        <div className="hc-edge flex shrink-0 items-center gap-3 rounded-2xl bg-cta/15 px-4 py-2 text-k-sub-sm font-bold text-ink">
          <I.Senior size={26} /> {t.seniorBanner} · {t.seniorNotice}
        </div>
      )}
      <div className="min-h-0 flex-1">
        <TicketHome />
      </div>
    </div>
  );
}

function TicketHome() {
  const { state, dispatch, t, pick, line: lineLabel } = useKiosk();
  const [query, setQuery] = useState('');
  const [wide, setWide] = useState(state.lang !== 'ko'); // ABC 자판이면 패널을 넓히고(w600) 역 카드는 3열로
  const [line, setLine] = useState<LineTab>('popular');
  const inputRef = useRef<HTMLInputElement>(null);

  const slot = state.slot;
  // 환승역 칸을 고를 때는 '이 출발→도착 여정에서 실제로 갈아탈 수 있는' 환승역만 후보로 보여 준다
  // (환승역이 아닌 역, 그냥 통과만 하는 역, 직통 구간은 목록에서 제외 — checkCandidate와 같은 기준)
  const { originId, destId } = state.ticket;
  const pool = useMemo(() => {
    if (slot !== 'via') return STATIONS;
    const trip = { originId, destId, viaId: null };
    return STATIONS.filter((s) => isTransferStation(s.id) && checkCandidate('via', s.id, trip).ok);
  }, [slot, originId, destId]);
  const list = useMemo((): Station[] => {
    if (line === 'popular') {
      if (slot === 'via') return pool;
      // v4.4.7: 설치역(잠실)이 인기 목적지이기도 해서, 도착역 목록에 고를 수 없는 설치역 카드가 섞이지 않게 뺀다
      const pop = pool.filter((s) => s.popular && s.id !== ORIGIN_ID);
      return slot === 'origin' ? [ORIGIN, ...pop] : pop;
    }
    return stationsOnLine(line, pool);
  }, [line, pool, slot]);
  const results = useMemo(() => searchStations(query, pool), [query, pool]);
  const searching = query.length > 0;
  const select = (s: Station) => { setQuery(''); dispatch({ type: 'PICK', id: s.id }); };
  // v4.4.2: 확대 모드에서도 2열 — 3열이면 역 카드의 '1호선 Line 1'이 세로로 쪼개졌다
  const cols = wide || state.zoom ? 'grid-cols-2' : 'grid-cols-3'; // v4.1: 오른쪽 자판 패널(w440·ABC w600) 옆이라 역 카드는 3열(ABC 2열)
  // 카드마다 '지금 칸에 넣을 수 있는가'를 미리 검사 → 불가능하면 비활성 + 이유 표시
  const cardProps = (s: Station) => {
    const c = checkCandidate(slot, s.id, state.ticket);
    let badge = c.ok ? null : pick(c);
    if (c.ok && c.clearsVia) badge = pick(c);
    if (c.ok && s.id === ORIGIN_ID && slot === 'origin') badge = t.hereBadge;
    if (c.ok && s.id === state.ticket.viaId && slot === 'via') badge = t.selected;
    return { disabled: !c.ok, badge };
  };

  return (
    <div className="flex h-full gap-6">
    <div className={`flex min-w-0 flex-1 flex-col gap-5 ${state.lowReach ? 'flex-col-reverse' : ''}`}>
      <TripBuilder compact />
      {/* 2단계에서 [수정]으로 돌아왔거나(editing), v2.6: 기본 출발역(설치역)을 바꾸려고 출발역 칸을 누른 경우 —
          '이 칸만 다시 고른다'와 [변경 취소]를 함께 보여 기본값으로 쉽게 돌아갈 수 있게 한다 */}
      {((state.editing && state.editing !== 'amount') || (!state.editing && slot === 'origin' && state.ticket.originId)) && (
        <div className="hc-edge flex shrink-0 items-center justify-between gap-3 rounded-2xl bg-cta/15 px-5 py-1.5">
          <div className="text-[19px] font-bold text-ink">
            ✎ {t.editOnlyThis}
          </div>
          <button type="button" onClick={() => dispatch(state.editing ? { type: 'CANCEL_EDIT' } : { type: 'SET_SLOT', slot: 'dest' })} className="k-card min-h-touch rounded-xl px-5 text-[19px] font-bold text-ink">
            {t.keepCurrent}
          </button>
        </div>
      )}

      {searching ? (
        <div className="flex min-h-0 flex-1 flex-col gap-2">
          <div className="flex shrink-0 items-baseline justify-between px-1">
            <span className="text-k-sub font-bold text-ink">{query ? t.resultsFor(query, results.length) : t.searchHint}</span>
            <span className="text-k-sub-sm text-muted">{t.selectHint}</span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            {query && results.length === 0 && <p className="p-6 text-center text-k-sub font-semibold text-muted">{t.noResults}</p>}
            <div className={`grid ${cols} gap-3`}>
              {results.slice(0, 16).map((s, i) => (
                <StationCard key={s.id} station={s} lang={state.lang} t={t} onSelect={select} delay={i * 20} {...cardProps(s)} />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* 1~9호선 노선 탭 필터 */}
          <div className="flex shrink-0 gap-2 overflow-x-auto px-1 pb-2 pt-0.5" role="tablist" aria-label={t.allLines}>
            <button type="button" role="tab" aria-selected={line === 'popular'} onClick={() => { setLine('popular'); dispatch({ type: 'TOUCH' }); }}
              className={`flex min-h-[64px] shrink-0 items-center gap-2 rounded-2xl px-4 text-[20px] font-extrabold transition
                ${line === 'popular' ? 'hc-edge bg-ink text-surface shadow-md' : 'k-card text-ink'}`}>
              <I.Star /> {slot === 'via' ? t.transferOnly : t.popular}
            </button>
            {LINE_IDS.map((id) => {
              const on = line === id;
              const L = LINES[id];
              return (
                <button key={id} type="button" role="tab" aria-selected={on} onClick={() => { setLine(id); dispatch({ type: 'TOUCH' }); }}
                  className={`flex min-h-[64px] min-w-[100px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl px-2 text-[19px] font-extrabold transition ${on ? 'hc-edge shadow-md' : 'k-card'}`}
                  // 노선 색은 아래 4px 띠로만(면을 칠하지 않아 10개 탭이 시끄럽지 않게), 고른 탭만 노선 색으로 채운다
                  style={on ? { background: L.color, color: L.text } : { boxShadow: `inset 0 -5px 0 ${L.color}, var(--shadow-card)` }}>
                  <LineDot line={id} size={28} />
                  <span className={on ? '' : 'text-ink'}>{lineLabel(id)}</span>
                </button>
              );
            })}
          </div>

          {/* v4.3: 탭과 같은 말을 되풀이하던 소제목('인기 목적지 · Popular')과 '카드 전체를 누르면 선택됩니다'는 뺐다 — 노선 탭일 때만 역 개수를 보인다 */}
          {line !== 'popular' && (
            <h2 className="shrink-0 px-1 text-k-sub font-extrabold text-ink">
              {`${lineLabel(line)}${state.lang === 'ko' ? ` (${LINES[line].colorKo})` : ''} · ${t.stationsCount(list.length)}`}
            </h2>
          )}

          {/* Station Card Grid */}
          <div key={`${slot}-${line}`} className="min-h-0 flex-1 overflow-y-auto pr-1">
            <div className={`grid ${cols} gap-3 pb-1`}>
              {list.map((s, i) => (
                <StationCard key={`${slot}-${line}-${s.id}`} station={s} line={line === 'popular' ? undefined : line} lang={state.lang} t={t} onSelect={select} delay={Math.min(i, 12) * 25} {...cardProps(s)} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
    <KeypadPanel lang={state.lang} compact={state.zoom} value={query} onChange={setQuery} onWide={setWide} t={t}
      placeholder={slot === 'dest' ? t.searchPlaceholder : slot === 'origin' ? t.slotOrigin : t.slotVia} inputRef={inputRef} onFocus={() => dispatch({ type: 'TOUCH' })} />
    </div>
  );
}
