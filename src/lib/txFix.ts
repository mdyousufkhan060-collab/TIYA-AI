/**
 * 🔒 Dec 21 2026 (owner MD YOUSUF KHAN: "একটা বলে উড়ে আরেকটা … ভয়েসটা তো এখনো ঠিক করতে পারলা না"):
 * voice_diag on his phone showed what Gemini Live wrote for his Bangla words: sometimes in Hindi letters
 * ("13वीं की खबर बोलो…") or broken Bangla — the Bangla hint (languageCodes bn-BD) had been switched off for good on his
 * phone after one refusal. Two fixes, both small:
 *  1. txHintOn(): the "no Bangla hint" memory now lasts 12 hours, then the hint is tried again (old '1' = expired).
 *  2. banglaLetters(): heard text written in Hindi letters is turned into Bangla letters (the two alphabets sit side by
 *     side in Unicode, so each letter has its twin), so ROSE and the chat read his words as Bangla.
 * Own file; clientApi.ts uses it where the heard text comes in and where the hint is set.
 */
const KEY = 'rose_tx_lang_off';
const HOLD = 12 * 60 * 60 * 1000;

/** Dec 21 2026 21:00: NOT used any more — retrying the hint made ROSE silent on the owner's phone (kept for reference) */
export function txHintOn(): boolean {
  try {
    const v = localStorage.getItem(KEY);
    if (!v) return true;
    const at = Number(v);
    if (!Number.isFinite(at) || at < 1e12 || Date.now() - at > HOLD) return false;
    return false;
  } catch { return true; }
}
export function txHintRefused(): void {
  try { localStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ }
}

// Devanagari letters that have no twin at the same place in Bangla
const ODD: Record<string, string> = { 'व': 'ব', 'ऴ': 'ল', 'ऱ': 'র', 'ळ': 'ল', 'ऩ': 'ন', 'ॅ': 'ে', 'ॉ': 'ো', 'ऍ': 'এ', 'ऑ': 'ও', '॰': '.', 'ॐ': 'ওঁ' };

export function banglaLetters(t: string): string {
  if (!t || !/[\u0900-\u097F]/.test(t)) return t;
  let out = '';
  for (const ch of t) {
    const c = ch.codePointAt(0) || 0;
    if (c < 0x0900 || c > 0x097f) { out += ch; continue; }
    if (ODD[ch]) { out += ODD[ch]; continue; }
    if (c === 0x0964 || c === 0x0965) { out += ch === '।' ? '।' : '॥'; continue; } // danda is shared
    const b = String.fromCodePoint(c + 0x80);
    out += /\p{L}|\p{M}|\p{N}/u.test(b) ? b : ch;
  }
  return out;
}
