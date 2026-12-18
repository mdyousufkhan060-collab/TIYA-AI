/**
 * 🔒 Dec 15 2026 23:05 (owner: "কোন রেকর্ড না… ওর নিজের কন্ঠ… ন্যাচারাল… ওদের সাথে কণ্ঠস্বর মিল রাখ"): IRIS speaks only with
 * the LIVE voice, like MIRA, ARIN and the others — never a recorded greeting. When IRIS arrives ('iris-arrived'):
 *  - a live talk is already on → the talk swaps to IRIS by itself (agent swap) and he greets in his own live voice;
 *  - no live talk → the live voice starts (now as IRIS, voice Algieba) and IRIS greets the boss with today's report.
 * Own file; App.tsx calls useIrisArrive(toggleVoice, sendActionFeedbackToLive, voiceStateNowRef).
 */
import { useEffect, useRef } from 'react';

export function useIrisArrive(start: () => void, note: (t: string) => void, stateRef: { current: unknown }): void {
  const fns = useRef({ start, note });
  fns.current = { start, note };
  useEffect(() => {
    const on = () => {
      if ((window as unknown as { __roseVoiceOn?: boolean }).__roseVoiceOn) return; // the swap greets
      window.setTimeout(() => {
        fns.current.start();
        let w = 0;
        const hello = () => {
          if (String(stateRef.current) !== 'listening' && w++ < 50) { window.setTimeout(hello, 200); return; }
          fns.current.note('[App note, not his words] You are RAFI (formerly IRIS) and you have just arrived on his screen with your entrance. Greet the boss once, naturally, in your own words (Bangla, soft and confident), then tell him in 2-3 short spoken lines the most important things from YOUR LATEST REPORT, then ask what he wants. Do not read lists.');
        };
        window.setTimeout(hello, 400);
      }, 300);
    };
    window.addEventListener('iris-arrived', on);
    return () => window.removeEventListener('iris-arrived', on);
  }, [stateRef]);
}
