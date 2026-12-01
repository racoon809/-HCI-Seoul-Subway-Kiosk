import { useKiosk } from '../store';
import usePaymentSimulation from '../hooks/usePaymentSimulation';
import SummaryStrip from './pay/SummaryStrip';
import PaymentPanel, { PayError } from './pay/PaymentPanel';
import PhysicalGuide from './pay/PhysicalGuide';

/**
 * [STEP 2] 확인 및 결제 — v4.1은 한 화면에 질문 하나만 둔다.
 *   W3 (결제 수단을 아직 고르지 않음): 요약 띠 3종 → "어떻게 내시겠어요?" → [카드·휴대폰] | [현금]
 *   W4 (고른 뒤): "초록 불 켜진 곳에 …"(v4.4) → 방법 줄 + 기계 그림(HW map) + 불빛 위치 안내
 * v2.7.1은 요약·결제 수단·기계 안내를 한 화면 좌우에 함께 놓았다(Split View) → 질문이 동시에 셋이었다.
 * 상태 전이는 그대로 lib/payment.ts가 결정하고, 이 파일은 어느 화면을 보일지만 고른다.
 */
export default function PayScreen() {
  const { state, t } = useKiosk();
  usePaymentSimulation();
  if (state.pay.method) return <PhysicalGuide />;
  return (
    <div className="flex h-full flex-col gap-7 px-10 pb-7 pt-8">
      <SummaryStrip />
      {state.pay.error && <PayError />}
      {/* v4.4.5(멘토 최종 피드백): 결제 질문만 왼쪽 정렬이라 통일성이 떨어짐 → 가운데 정렬 */}
      <h1 className="shrink-0 text-center text-[44px] font-black leading-[1.2] tracking-tight text-ink">{t.payQuestion}</h1>
      <PaymentPanel />
    </div>
  );
}
