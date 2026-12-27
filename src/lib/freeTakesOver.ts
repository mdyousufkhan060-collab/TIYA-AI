/**
 * 🔒 Dec 27 2026 12:25 (owner MD YOUSUF KHAN: "টাকার কী বন্ধ করে দিলে তাদের ফ্রি কী দিয়ে যেন চলে"): while ROSE runs on
 * Premium, the user's own free key waits beside it. The moment the Premium server cannot answer (its money is gone, it was
 * closed, his tokens ended), this same question is asked again on his own free key, and the next 3 minutes too; then
 * Premium is tried again. Nothing to press. Keys stay on the phone. Own file; ownKeyVoice.ts reads spareNow(), premium.ts
 * calls takeSpare(), App.tsx fills it.
 */
import { loadServerAiSwitch } from './serverAiSwitch';

type Keys = { gemini: string; groq: string };
let spare: Keys | null = null;
let until = 0;

export function setSpareKeys(k: Keys | null): void {
  spare = k && (k.gemini.trim() || k.groq.trim()) ? { gemini: k.gemini.trim(), groq: k.groq.trim() } : null;
}
/** the free key while it stands in for Premium, else null */
export const spareNow = (): Keys | null => (Date.now() < until ? spare : null);

const PREMIUM_CANNOT = /^(server_ai_off|server_error|empty|no_text_credits|no_voice_credits|not_premium|ai_paused|token_failed)$/;

/** true = the free key has just taken over, ask once more. False when it already did (then the real reason is said). */
export function takeSpare(reason?: string): boolean {
  if (!PREMIUM_CANNOT.test(String(reason || 'server_error'))) return false;
  void loadServerAiSwitch(); // the master switch may just have gone OFF: the whole app follows
  try { window.dispatchEvent(new Event('rose-premium-switch')); } catch { /* no window */ } // his tokens / plan are read again
  if (!spare || Date.now() < until) return false;
  until = Date.now() + 3 * 60 * 1000;
  return true;
}
