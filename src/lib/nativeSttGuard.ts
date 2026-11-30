// LOCKED (owner, Dec 1 2026 1:28 AM): change only when MD YOUSUF KHAN asks.
/**
 * NATIVE LISTENING GUARD (owner, Dec 1 2026) — own file. In the Android app ROSE hears him with Google's phone
 * recognizer (NativeStt.kt; from 12.0.4 it asks Google's engine by name, the Gboard one). If that engine cannot
 * do his language on this phone (error 12/13) or keeps failing (5 real errors in a row; 6 "no speech" / 7 "no
 * match" are normal), ROSE switches to her own listening (Google's transcribe model) for the rest of the talk.
 */
let bad = 0;
let off = false;

export function nativeSttUsable(): boolean {
  return !off;
}

/** call with every native result: kind 'final' resets; 'error' with its Android code counts */
export function nativeSttResult(kind: string, code?: string): void {
  if (kind === 'final') { bad = 0; return; }
  if (kind !== 'error') return;
  const c = Number(code || 0);
  if (c === 12 || c === 13) { off = true; return; } // language not supported / not available on this phone
  if (c === 6 || c === 7) return; // nothing said
  bad += 1;
  if (bad >= 5) off = true;
}

/** which engine the phone uses ("google" / "phone" / "" in a browser) — for checking */
export function nativeSttEngine(): string {
  try {
    const n = (window as unknown as { TiyaNative?: { sttEngine?: () => string } }).TiyaNative;
    return typeof n?.sttEngine === 'function' ? String(n.sttEngine()) : '';
  } catch {
    return '';
  }
}
