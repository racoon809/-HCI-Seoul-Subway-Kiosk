import { useEffect, useRef } from 'react';
import { useKiosk } from '../store';
import { voiceAnnouncement, type VoiceFrame } from '../lib/guide';
import type { Lang } from '../types';

/** 음성 합성 언어 (발음 기준) */
export const SPEECH_LANG: Readonly<Record<Lang, string>> = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN' };

/**
 * 연속 조작을 하나로 묶는 대기 시간(ms).
 * [+]를 빠르게 세 번 누르면 "2매·3매·4매"를 끊어 읽지 않고, 마지막 "4매"만 읽는다.
 * 사람이 버튼 사이를 옮겨 누르는 간격(대개 0.3초 이상)보다 짧게 두어, 한 번 누른 조작은 거의 바로 읽힌다.
 */
export const VOICE_DEBOUNCE_MS = 300;

/**
 * 음성 안내 (Web Speech API)
 * v2.3: 단계·할 일을 읽는다(voiceScript).
 * v2.5: 사용자가 방금 바꾼 값(역명·권종·매수·금액·결제 수단·넣은 금액)을 읽는다(voiceAnnouncement).
 *   - "1단계, 목적지 선택" 같은 단계 머리말은 읽지 않는다.
 *   - 새 안내가 생기면 지금 읽고 있는 낡은 안내를 바로 끊는다(speechSynthesis.cancel).
 *   - VOICE_DEBOUNCE_MS 동안 조작이 이어지면 마지막 안내 하나만 읽는다(겹침·끊김 방지).
 *   - 음성을 끄면 읽던 안내와 대기 중인 안내를 모두 버린다.
 * 문장은 순수 함수 lib/guide.ts가 만들고, 문장 틀은 사전(i18n.ts)의 voice* 템플릿이 정한다.
 */
export default function useVoiceGuide() {
  const kiosk = useKiosk();
  const prevRef = useRef<VoiceFrame | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const { state, t, total } = kiosk;
    const prev = prevRef.current;
    prevRef.current = state;
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    if (!synth) return;

    const clearPending = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = null;
    };
    if (!state.voice) {
      if (prev?.voice) { clearPending(); synth.cancel(); } // 음성을 끈 순간
      return;
    }

    const text = voiceAnnouncement(prev, state, { t, total });
    if (!text) return; // 음성과 관계없는 상태 변화(토스트·세션 기록 등)

    synth.cancel(); // 방금 조작 이전의 안내는 더 이상 맞지 않으므로 바로 멈춘다
    clearPending();
    const lang = SPEECH_LANG[state.lang];
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      synth.speak(u);
    }, VOICE_DEBOUNCE_MS);
  }, [kiosk]);

  // 화면을 떠나면(언마운트) 대기 중인 안내와 읽던 안내를 정리한다
  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
  }, []);
}
