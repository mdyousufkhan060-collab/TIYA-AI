/**
 * Dec 5 2026 (owner: "গোল বলটা আমার কথায় লাফাবে, রোজের কথায় না"): how loud HIS voice is in the mic right now (0–1),
 * for the gold voice orb in the slower voice path (usePremiumVoice). The fast voice has its own level. Own file.
 */
import { useEffect, useState } from 'react';

let level = 0;
const subs = new Set<(n: number) => void>();

export function setMicLevel(n: number): void {
  const v = Math.max(0, Math.min(1, n || 0));
  if (Math.abs(v - level) < 0.02 && v !== 0) return;
  level = v;
  subs.forEach((f) => f(level));
}

export function useMicLevel(): number {
  const [n, setN] = useState(level);
  useEffect(() => {
    subs.add(setN);
    return () => { subs.delete(setN); };
  }, []);
  return n;
}
