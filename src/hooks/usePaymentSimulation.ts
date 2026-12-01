import { useEffect } from 'react';
import { useKiosk } from '../store';
import { PAY_TIMING } from '../lib/payment';
import type { PayEvent } from '../types';

/**
 * 결제 처리 시뮬레이션 — 시간이 걸리는 단계만 타이머로 다음 사건을 보낸다.
 * 어떤 상태로 갈지는 lib/payment.js의 payReducer가 정한다(이 훅은 '언제'만 담당).
 *  카드 reading  → CARD_RESULT (결과는 연구자 패널의 시나리오, 기본 승인)
 *  카드 approved → EJECT (카드 배출)
 *  현금 issuing  → CASH_ISSUED (승차권·거스름돈 배출)
 */
export default function usePaymentSimulation(): void {
  const { state, dispatch } = useKiosk();
  const { method, phase } = state.pay;
  useEffect(() => {
    const later = (ms: number, event: PayEvent) => {
      const id = setTimeout(() => dispatch({ type: 'PAY', event }), ms);
      return () => clearTimeout(id);
    };
    if (method === 'card' && phase === 'reading') return later(PAY_TIMING.cardReadMs, { type: 'CARD_RESULT' });
    if (method === 'card' && phase === 'approved') return later(PAY_TIMING.ejectMs, { type: 'EJECT' });
    if (method === 'cash' && phase === 'issuing') return later(PAY_TIMING.cashIssueMs, { type: 'CASH_ISSUED' });
    return undefined;
  }, [method, phase, dispatch]);
}
