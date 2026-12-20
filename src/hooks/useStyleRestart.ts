/**
 * 🔒 Dec 20 2026 13:08 (owner: Play Store users pick a PERSONALITY in Settings but ROSE "keeps talking the same way").
 * The live voice talk is set up once when it opens, so a new personality / emotion level / length / language picked
 * while the talk was open waited until the next talk. Now, when any of these change during an open live talk, the
 * talk closes and opens again by itself (~0.8 s), so the new mode is used at once. Chat already reads the new setting
 * on every message. Own file; App.tsx only calls it.
 */
import { useEffect, useRef } from 'react';

export function useStyleRestart(styleKey: string, talkOpen: boolean, stop: () => void, start: () => void): void {
  const last = useRef(styleKey);
  const stopRef = useRef(stop);
  const startRef = useRef(start);
  const openRef = useRef(talkOpen);
  stopRef.current = stop;
  startRef.current = start;
  openRef.current = talkOpen;
  useEffect(() => {
    if (styleKey === last.current) return;
    last.current = styleKey;
    if (!openRef.current) return;
    stopRef.current();
    // (the timer is not cleared when the talk closes — closing it is the first half of the restart)
    window.setTimeout(() => startRef.current(), 800);
  }, [styleKey]);
}
