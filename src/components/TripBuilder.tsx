import { useKiosk } from '../store';
import { ORIGIN_ID, STATION_BY_ID } from '../data/stations';
import { CodeChip, LineDot } from './Line';
import RouteChain from './RouteChain';
import * as I from './icons';
import { DestMark, OriginMark } from './Infographics';
import type { ReactNode } from 'react';
import type { SlotId, TripPlan } from '../types';

/**
 * Trip Builder — 출발역 · 환승역(선택) · 도착역 3칸 선택기
 * - 칸을 누르면 그 칸이 '고르는 중'이 되고, 아래 검색창·노선 탭·Station Card가 그 칸을 채운다.
 * - v2.6: 출발역은 설치역(v4.4.7: 잠실)으로 미리 정해져 있고, 활성 칸은 도착역부터 시작한다 → 도착역 1번 탭으로 2단계.
 *   출발역 칸에는 [✎ 수정] 표시가 있어, 다른 역에서 출발할 때만 눌러 바꾼다.
 * - v2.6: 도착역이 정해지기 전에는 쓸 수 없는 [⇄ 바꾸기]와 잠긴 환승역 칸을 화면에서 뺀다(첫 화면 정보량 감소).
 *   출발·도착이 모두 정해진 상태(2단계에서 [수정]으로 돌아온 경우)에는 그대로 보인다.
 * - 환승역 칸은 '실제로 환승이 필요한 구간'에서만 열린다.
 *   출발·도착이 비어 있거나, 한 노선으로 바로 가는 구간이면 칸이 잠기고 이유를 보여 준다.
 */
export default function TripBuilder({ compact = false }: { compact?: boolean }) {
  const { state, dispatch, t, plan, viaAvail, name } = useKiosk();
  const { originId, viaId, destId } = state.ticket;
  const slot = state.slot;
  // 출발·도착이 모두 있어야 [⇄]·환승역 칸이 의미가 있다 — 그 전에는 비활성 요소를 보여 주지 않는다
  const ends = !!(originId && destId);

  // v4.3 (멘토 피드백 "출발역 표기가 꼭 필요한가"): 출발역이 이 역 그대로이고 도착역을 고를 차례면,
  // 출발역 칸·순서 번호·'현재 역/고르는 중' 배지를 모두 빼고 질문 하나("도착역을 고르세요")만 크게 보인다.
  // 출발역은 오른쪽의 작은 [○○에서 출발 · 다른 역에서 출발] 하나로 줄인다 — 다른 역 출발은 예외이므로.
  if (compact && slot === 'dest' && !destId && !viaId && originId === ORIGIN_ID && !state.editing) {
    const here = STATION_BY_ID[ORIGIN_ID];
    return (
      // v4.4.2: 영어·일·중에서는 제목 옆에 버튼이 들어갈 자리가 없어 버튼이 오른쪽 자판 밑으로 밀려 들어갔다(365px) → 모자라면 버튼이 다음 줄로
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 className={`${state.zoom ? 'text-[32px]' : 'text-[40px]'} whitespace-nowrap font-black leading-tight tracking-tight text-ink`} aria-live="polite">{t.pickingDest}</h2>
        <button type="button" onClick={() => dispatch({ type: 'SET_SLOT', slot: 'origin' })}
          className="k-soft flex min-h-touch max-w-full flex-wrap items-center gap-x-3 gap-y-0.5 rounded-[28px] px-6 py-2 text-left text-[19px] font-bold text-ink active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow">
          <OriginMark />
          <span>{here ? t.originFrom(name(here)) : ''}</span>
          <span className="text-muted" aria-hidden>·</span>
          <span className="font-extrabold text-tint-ink underline underline-offset-4">{t.originChange}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 flex-col gap-3">
      <div className="flex items-stretch gap-3">
        <Slot
          id="origin" active={slot === 'origin'} label={t.slotOrigin} stationId={originId} mark={<OriginMark />}
          badge={originId === ORIGIN_ID ? t.hereBadge : null}
          action={originId && slot !== 'origin' ? t.edit : null}
          onClick={() => dispatch({ type: 'SET_SLOT', slot: 'origin' })}
        />
        {ends && (<>
        <button
          type="button" onClick={() => dispatch({ type: 'SWAP' })} disabled={!originId || !destId}
          aria-label={t.swap} title={t.swap}
          className="k-card flex w-[60px] shrink-0 items-center justify-center rounded-2xl text-[26px] font-black text-ink transition active:scale-95 disabled:opacity-30"
        >⇄</button>
        <Slot
          id="via" active={slot === 'via'} label={t.slotVia} sub={t.slotViaSub} stationId={viaId} optional
          locked={!viaAvail.ok}
          lockedText={viaAvail.reason === 'DIRECT' ? t.viaLockedDirect : t.viaLockedNeedEnds}
          onClick={() => dispatch({ type: 'SET_SLOT', slot: 'via' })}
          onClear={viaId ? () => dispatch({ type: 'CLEAR_VIA' }) : null}
        />
        </>)}
        <span className="flex w-8 shrink-0 items-center justify-center text-muted" aria-hidden><I.ArrowRight size={28} /></span>
        <Slot
          id="dest" active={slot === 'dest'} label={t.slotDest} stationId={destId} mark={<DestMark />}
          onClick={() => dispatch({ type: 'SET_SLOT', slot: 'dest' })}
        />
      </div>

      {/* 실시간 검증·미리보기: 출발+도착이 모두 정해졌을 때(수정 모드 등) 경로와 경고를 즉시 표시 */}
      {originId && destId ? <RoutePreview plan={plan} compact={compact} /> : (
        <p className="px-1 text-k-sub font-extrabold text-ink" aria-live="polite">
          ▸ {slot === 'origin' ? t.pickingOrigin : slot === 'via' ? t.pickingVia : t.pickingDest}
        </p>
      )}
    </div>
  );
}

interface SlotProps {
  id: SlotId;
  active: boolean;
  label: string;
  sub?: string;
  stationId: string | null;
  optional?: boolean;
  badge?: string | null;
  /** 채워진 칸을 바꿀 수 있음을 알리는 보조 표시(예: 출발역 [✎ 수정]) */
  action?: string | null;
  locked?: boolean;
  lockedText?: string;
  onClick: () => void;
  onClear?: (() => void) | null;
  /** v2.7: 칸 이름 앞 기호(출발 링 · 도착 핀) — 타임라인 인포그래픽과 같은 모양 */
  mark?: ReactNode;
}

function Slot({ active, label, sub, stationId, optional, badge, action, locked = false, lockedText, onClick, onClear, mark }: SlotProps) {
  const { t, name } = useKiosk();
  const st = stationId ? STATION_BY_ID[stationId] : undefined;
  return (
    <div className={`relative flex min-w-0 flex-1 items-stretch rounded-3xl transition
      ${locked ? 'border-2 border-dashed border-line bg-sunken' : active ? 'hc-edge bg-cta/15 ring-4 ring-cta' : 'k-card'}`}>
      <button type="button" onClick={onClick} aria-pressed={active} disabled={locked} aria-disabled={locked}
        className="flex disabled:cursor-not-allowed min-h-[80px] min-w-0 flex-1 flex-col justify-center gap-0.5 px-4 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glow">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-k-sub-sm font-extrabold text-muted">
          {mark}{label}{sub && <span className="font-semibold">· {sub}</span>}
          {/* v4.4.2: 배지는 하나만 — 고르는 중이면 '고르는 중', 아니면 '현재 역'. 영어에서 두 배지가 겹쳐 'You are here'가 세 줄로 접히고 칸이 넘쳤다 */}
          {active ? <span className="shrink-0 whitespace-nowrap rounded-full bg-cta px-2 text-k-sub-sm text-cta-ink">{t.choosing}</span>
            : badge && <span className="shrink-0 whitespace-nowrap rounded-full bg-brand px-2 text-k-sub-sm text-brand-ink">{badge}</span>}
        </span>
        {st ? (
          // v4.4.2: 좁은 출발역 칸(영어·일·중)에서 'Seoul St…'로 잘렸다 → 역명은 줄을 바꿔 다 보이게
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <CodeChip line={st.lines[0].line} code={st.lines[0].code} />
            <span className="flex shrink-0 gap-0.5">{st.lines.map((l) => <LineDot key={l.line} line={l.line} size={20} />)}</span>
            <span className="min-w-0 break-keep text-k-main-sm leading-tight text-ink [overflow-wrap:anywhere]">{name(st)}</span>
            {action && <span className="hc-edge ml-auto shrink-0 rounded-full bg-brand px-3.5 py-0.5 text-k-sub-sm font-extrabold text-brand-ink shadow-md">✎ {action}</span>}
          </span>
        ) : locked ? (
          <span className="flex min-w-0 items-center gap-1.5 truncate text-[19px] font-bold text-muted">🔒 {lockedText}</span>
        ) : (
          <span className={`truncate text-[21px] font-bold ${optional ? 'text-muted' : 'text-ink/70'}`}>
            {optional ? t.slotNone : `${t.slotChoose} ▾`}
          </span>
        )}
      </button>
      {onClear && (
        <button type="button" onClick={onClear} aria-label={t.clearVia} title={t.clearVia}
          className="k-soft m-2 flex min-h-touch w-touch shrink-0 items-center justify-center rounded-xl text-ink active:scale-95">
          <I.Close />
        </button>
      )}
    </div>
  );
}

/** 검증 결과(오류·경고)와 경로를 한 줄로 요약 */
export function RoutePreview({ plan, compact }: { plan: TripPlan; compact: boolean }) {
  const { state, pick } = useKiosk();
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-3 ${compact ? 'py-1' : 'py-2'} ${plan.ok ? 'bg-sunken' : 'bg-warn/10 ring-2 ring-warn'}`} aria-live="polite">
      {plan.ok && plan.route && <RouteChain route={plan.route} viaId={state.ticket.viaId} ends />}
      {plan.errors.map((e) => (
        <span key={e.code} className="text-[18px] font-extrabold text-warn">⛔ {pick(e)}</span>
      ))}
      {plan.warnings.map((w) => (
        <span key={w.code} className="rounded-lg bg-cta/25 px-2 text-k-sub-sm font-bold text-ink">⚠ {pick(w)}</span>
      ))}
    </div>
  );
}
