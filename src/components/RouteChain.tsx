import { useKiosk } from '../store';
import { STATION_BY_ID } from '../data/stations';
import { LineDot } from './Line';
import * as I from './icons';
import type { Route } from '../types';

/** 경로를 '● 4호선 → 사당에서 환승 ● 2호선' 형태로 요약 */
export default function RouteChain({ route, viaId, ends = false }: { route: Route; viaId?: string | null; ends?: boolean }) {
  const { t, name, line } = useKiosk();
  const nm = (id: string) => { const st = STATION_BY_ID[id]; return st ? name(st) : id; };
  const first = route.legs[0];
  const last = route.legs[route.legs.length - 1];
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[19px] font-bold text-ink">
      {ends && first && <span className="whitespace-nowrap">{nm(first.from)}</span>}
      {ends && <I.ArrowRight size={20} />}
      {route.legs.map((leg, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          {i > 0 && (
            <span className={`whitespace-nowrap rounded-md px-2 text-k-sub-sm ${leg.from === viaId ? 'bg-cta font-extrabold text-cta-ink' : 'bg-surface text-muted ring-1 ring-line'}`}>
              {t.transferAt(nm(leg.from))}
            </span>
          )}
          <LineDot line={leg.line} size={26} />
          <span>{line(leg.line)}</span>
          {(i < route.legs.length - 1 || ends) && <I.ArrowRight size={20} />}
        </span>
      ))}
      {ends && last && <span className="whitespace-nowrap">{nm(last.to)}</span>}
      {route.legs.length === 1 && <span className="text-k-sub-sm font-semibold text-muted">· {t.direct}</span>}
    </div>
  );
}

