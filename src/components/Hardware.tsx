import { useEffect, useState } from 'react';
import { useKiosk, activeDevice, litDevices } from '../store';
import { CHARGE_MAX_BALANCE } from '../lib/payment';
import { DEVICES } from './KioskGraphic';
import type { DeviceId, PayEvent } from '../types';

const BILLS = [1000, 5000, 10000, 50000];
const COINS = [100, 500];

/**
 * 물리 조작부 시뮬레이션 (키오스크 화면 아래의 실제 하드웨어)
 * - 화면 안내와 같은 상태(activeDevice)를 공유하여 해당 장치 LED가 Glow/Pulse 된다.
 * - 각 장치를 클릭/터치하면 '카드 넣기 · 지폐 넣기 · 카드 올리기 · 승차권 가져가기' 동작을 흉내 낸다.
 * - 불이 켜지지 않은 장치를 누르면 '잘못된 장치 조작'으로 기록된다(UT 지표).
 * - 접근 가능한 이름 = [장치 스티커 문구 + 버튼 안에 보이는 문구] (aria-labelledby). 보이는 글자가 이름에 그대로 들어가
 *   음성 명령 사용자가 "카드 단말기"처럼 보이는 대로 말해도 눌린다(WCAG 2.5.3 Label in Name).
 */
export default function Hardware() {
  const { state, dispatch, t, order } = useKiosk();
  const active = activeDevice(state);
  const lit = litDevices(state); // v4.1: 현금은 지폐·동전 투입구가 함께 켜진다
  const [billOpen, setBillOpen] = useState(false);
  const [coinOpen, setCoinOpen] = useState(false);
  useEffect(() => { if (active !== 'bill') { setBillOpen(false); setCoinOpen(false); } }, [active]);

  const readerHasCard = state.mode === 'charge' && state.charge.cardPlaced && !(state.step === 3 && state.done.collected);
  const cardInSlot = state.step === 2 && state.pay.method === 'card' && ['reading', 'approved', 'takeCard', 'returnCard'].includes(state.pay.phase);
  const cardOut = ['takeCard', 'returnCard'].includes(state.pay.phase);
  const cashBack = state.step === 2 && state.pay.phase === 'returnCash';
  const pay = (event: PayEvent) => dispatch({ type: 'PAY', event });
  const outletFull = state.step === 3 && state.mode !== 'charge' && !state.done.collected;

  const press = (id: DeviceId) => {
    if (id === 'reader') {
      if (state.mode === 'charge' && state.step === 1 && !state.charge.cardPlaced) {
        dispatch({ type: 'TOUCH' });
        // 모의 잔액: 연구자 패널에서 '한도 근접'을 고르면 충전 한도(50만 원) 직전 잔액으로 시험할 수 있다
        const balance = state.sim.balance === 'nearLimit' ? CHARGE_MAX_BALANCE - 5000 : 1000 + Math.floor(Math.random() * 60) * 50;
        dispatch({ type: 'CARD_PLACED', balance });
        return;
      }
      if (active === 'reader' && state.step === 3) return dispatch({ type: 'COLLECTED' });
      if (readerHasCard) return; // 충전 중 카드가 놓여 있는 상태
    }
    if (id === 'card' && active === 'card') {
      if (state.pay.phase === 'waiting') { dispatch({ type: 'SLOT_FOUND' }); return pay({ type: 'CARD_INSERTED' }); }
      if (cardOut) return pay({ type: 'CARD_TAKEN' }); // 승인 후 회수 → 완료 / 실패 후 회수 → 결제 수단 다시 선택
    }
    if (id === 'bill' && active === 'bill') { dispatch({ type: 'SLOT_FOUND' }); setCoinOpen(false); return setBillOpen((v) => !v); }
    if (id === 'coin' && lit.includes('coin')) { dispatch({ type: 'SLOT_FOUND' }); setBillOpen(false); return setCoinOpen((v) => !v); }
    if (id === 'outlet' && active === 'outlet') {
      if (cashBack) return pay({ type: 'CASH_TAKEN' });
      if (state.mode === 'refund' && state.step === 1) return dispatch({ type: 'REFUND_TICKET_IN', option: state.refund.option });
      return dispatch({ type: 'COLLECTED' });
    }
    dispatch({ type: 'WRONG_DEVICE' });
  };

  return (
    <div className="relative grid gap-4 px-8 pb-6 pt-5" style={{ gridTemplateColumns: order.map((id) => (id === 'outlet' ? '1.4fr' : id === 'coin' ? '0.8fr' : '1fr')).join(' ') }}>
      {order.map((id) => {
        const d = DEVICES[id];
        const on = lit.includes(d.id);
        const Icon = d.icon;
        return (
          <div key={d.id} className="relative flex flex-col items-center gap-2">
            {/* 장치 라벨 (실물 스티커 — 항상 국문/영문 병기) */}
            <div className={`flex items-center gap-2 rounded-md px-3 py-1 leading-tight transition ${on ? 'bg-emerald-400 text-black' : 'bg-zinc-700 text-zinc-100'}`}>
              <Icon size={22} />
              <span id={`hw-label-${d.id}`} className="flex flex-col">
                <span lang="ko" className="whitespace-nowrap text-k-sub-sm font-extrabold">{d.ko}</span>
                <span lang="en" className="whitespace-nowrap text-k-sub-sm font-semibold">{d.en}</span>
              </span>
            </div>
            <span id={`hw-now-${d.id}`} className="sr-only">{on ? t.deviceNow : ''}</span>
            <button
              type="button"
              onClick={() => press(d.id)}
              aria-labelledby={d.id === 'outlet' ? 'hw-label-outlet' : `hw-label-${d.id} hw-inner-${d.id}`}
              aria-describedby={on ? `hw-now-${d.id}` : undefined}
              data-device={d.id}
              data-active={on}
              className={`hw relative flex h-[132px] w-full items-center justify-center rounded-2xl border-4 bg-gradient-to-b from-zinc-600 to-zinc-800 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400
                ${on ? 'hw-on border-emerald-400' : 'border-zinc-500 hover:border-zinc-400'}`}
            >
              {d.id === 'reader' && <Reader id="hw-inner-reader" hasCard={readerHasCard} on={on} />}
              {d.id === 'card' && <Slot id="hw-inner-card" width="74%" on={on} inserted={cardInSlot} ejecting={cardInSlot && cardOut} kind="card" />}
              {d.id === 'bill' && <Slot id="hw-inner-bill" width="84%" on={on} kind="bill" />}
              {d.id === 'coin' && <Slot id="hw-inner-coin" width="40%" on={on} kind="coin" />}
              {d.id === 'outlet' && <Outlet full={outletFull || cashBack} count={cashBack ? 0 : state.ticket.count} change={cashBack ? state.pay.returned : state.done.change} on={on} />}
            </button>
            {/* 동전 선택 팝오버 (v4.1) */}
            {d.id === 'coin' && coinOpen && (
              <div className="absolute left-1/2 top-0 z-20 w-[220px] -translate-x-1/2 animate-fade-up rounded-2xl border-4 border-emerald-400 bg-zinc-900 p-3 shadow-2xl">
                <div className="mb-2 text-center text-k-sub-sm font-bold text-zinc-100"><span lang="ko">넣을 동전</span> · <span lang="en">Insert a coin</span></div>
                <div className="grid grid-cols-2 gap-2">
                  {COINS.map((c) => (
                    <button key={c} type="button" onClick={() => pay({ type: 'CASH', amount: c })}
                      className="min-h-[60px] rounded-full bg-zinc-200 text-[20px] font-black text-zinc-900 ring-2 ring-zinc-500 active:scale-95">
                      ₩{c}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {/* 지폐 선택 팝오버 */}
            {d.id === 'bill' && billOpen && (
              <div className="absolute left-1/2 top-0 z-20 w-[300px] -translate-x-1/2 animate-fade-up rounded-2xl border-4 border-emerald-400 bg-zinc-900 p-3 shadow-2xl">
                <div className="mb-2 text-center text-k-sub-sm font-bold text-zinc-100"><span lang="ko">넣을 지폐</span> · <span lang="en">Insert a banknote</span></div>
                <div className="grid grid-cols-2 gap-2">
                  {BILLS.map((b) => (
                    <button key={b} type="button" onClick={() => pay({ type: 'CASH', amount: b })}
                      className="min-h-[60px] rounded-xl bg-emerald-100 text-[20px] font-black text-emerald-900 ring-2 ring-emerald-700 active:scale-95">
                      ₩{b.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Reader({ id, hasCard, on }: { id: string; hasCard: boolean; on: boolean }) {
  return (
    <div id={id} className={`relative flex h-[96px] w-[150px] items-center justify-center rounded-xl border-2 ${on ? 'border-emerald-200 bg-zinc-900' : 'border-zinc-500 bg-zinc-900'}`}>
      <span className={`text-k-sub-sm font-black tracking-widest ${on ? 'text-emerald-200' : 'text-zinc-400'}`}>T-money ))</span>
      {hasCard && (
        <div className="absolute inset-2 flex animate-pop items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-indigo-600 text-k-sub-sm font-black text-white shadow-lg">
          TRANSIT CARD
        </div>
      )}
    </div>
  );
}

function Slot({ id, width, on, inserted = false, ejecting = false, kind }: { id: string; width: string; on: boolean; inserted?: boolean; ejecting?: boolean; kind: 'card' | 'bill' | 'coin' }) {
  const hint = kind === 'bill' ? ['▲ ₩ 앞면 위로', 'face up'] : kind === 'coin' ? ['동전', 'coins'] : ['▲ IC칩 위로 · 대기', 'chip up'];
  return (
    <div className="relative flex flex-col items-center gap-2" style={{ width }}>
      <div className={`relative w-full rounded-full bg-black shadow-[inset_0_3px_6px_rgba(0,0,0,.9)] ${kind === 'coin' ? 'mx-auto h-[44px] !w-[18px]' : 'h-[18px]'}`}>
        <div className={`absolute -inset-1 rounded-full border-[3px] ${on ? 'border-emerald-400' : 'border-zinc-500'}`} />
        {(inserted || ejecting) && (
          <div className={`absolute bottom-[6px] left-[18%] w-[64%] rounded-t-md bg-gradient-to-b from-slate-100 to-slate-400 ring-1 ring-slate-500 transition-all duration-500 ${ejecting ? 'h-[44px]' : 'h-[12px]'}`} />
        )}
      </div>
      <span id={id} className="whitespace-nowrap text-k-sub-sm font-semibold text-zinc-300">
        {/* 실물 스티커는 국문·영문 병기 — 각 부분에 언어를 표시(WCAG 3.1.2) */}
        <span lang="ko">{hint[0]}</span> / <span lang="en">{hint[1]}</span>
      </span>
    </div>
  );
}

function Outlet({ full, count, change, on }: { full: boolean; count: number; change: number; on: boolean }) {
  return (
    <div className="relative h-[92px] w-[84%] overflow-hidden rounded-xl border-2 border-zinc-500 bg-black/80 shadow-[inset_0_8px_16px_rgba(0,0,0,.9)]">
      <div className={`absolute inset-x-0 top-0 h-1.5 ${on ? 'bg-emerald-400' : 'bg-zinc-600'}`} />
      {full && (
        <div className="absolute inset-0 flex items-center justify-center gap-2">
          {Array.from({ length: Math.min(count, 4) }).map((_, i) => (
            <div key={i} className="h-[56px] w-[36px] animate-slide-out rounded-md bg-gradient-to-b from-amber-100 to-amber-300 shadow-lg ring-2 ring-amber-500" style={{ animationDelay: `${i * 120}ms` }} />
          ))}
          {change > 0 && <div className="ml-2 h-[28px] w-[28px] animate-pop rounded-full bg-gradient-to-br from-zinc-200 to-zinc-400 ring-2 ring-zinc-500" />}
        </div>
      )}
    </div>
  );
}
