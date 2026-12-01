import { isPayBusy } from './payment';
import type { Flow } from '../types';

/**
 * 무조작 시간 초과 (WCAG 2.2.1 Timing Adjustable) — v2.3
 * 키오스크는 사용자가 떠난 뒤 다음 사람이 앞사람의 선택을 이어받지 않도록 처음 화면으로 돌아가야 한다.
 * 단, 갑자기 사라지면 고령 사용자가 당황하므로 IDLE_WARN_MS 동안 남은 시간을 보여 주고 한 번의 터치로 연장하게 한다.
 */
export const IDLE_MS = 60000;      // 마지막 조작 후 경고까지
export const IDLE_WARN_MS = 20000; // 경고 표시 후 처음 화면으로 돌아가기까지 (WCAG 2.2.1: 최소 20초)

/**
 * 지금 무조작 시간 초과를 적용해도 되는가.
 * - 서비스 메뉴(STEP 0)는 이미 처음 화면이다.
 * - STEP 3은 완료 화면의 자체 카운트다운(수령 후)이 담당한다.
 * - 기계 안에 돈·카드가 있거나 처리 중이면 절대 초기화하지 않는다(돈을 잃게 하지 않음).
 */
export function idleTimeoutApplies(state: Pick<Flow, 'step' | 'pay'>): boolean {
  if (state.step !== 1 && state.step !== 2) return false;
  if (state.pay.inserted > 0 || isPayBusy(state.pay)) return false;
  return true;
}
