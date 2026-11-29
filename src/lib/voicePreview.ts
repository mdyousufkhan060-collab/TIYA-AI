/**
 * LOCKED (owner, Nov 29 2026 12:45 PM): the ▶ buttons in Settings → VOICE play the voice through ROSE PREMIUM when this
 * phone has no own Gemini key. The sample is only "হাই, আমি রোজ।" (short = fast), and each voice's sample is kept on
 * the phone after the first time, so the next ▶ plays at once. Its own file.
 */
import { premiumTts } from './premium';

export function previewLine(_yourName: string, language: string): string {
  return /bengali|bangla|বাংলা/i.test(language || 'bengali') ? 'হাই, আমি রোজ।' : "Hi, I'm ROSE.";
}

const mem = new Map<string, string>();
const keyOf = (voiceId: string, line: string) => `rose_voice_sample_${voiceId}_${line.length}`;

/** raw 24 kHz PCM (base64) of the sample in that voice, or null */
export async function premiumVoiceSample(voiceId: string, yourName: string, language: string): Promise<string | null> {
  const line = previewLine(yourName, language);
  const k = keyOf(voiceId, line);
  const kept = mem.get(k) || (() => {
    try {
      return localStorage.getItem(k) || '';
    } catch {
      return '';
    }
  })();
  if (kept) return kept;
  const r = await premiumTts(line, voiceId);
  if (!(r.ok && r.audio)) return null;
  mem.set(k, r.audio);
  try {
    localStorage.setItem(k, r.audio);
  } catch {
    /* phone storage full: kept for this visit only */
  }
  return r.audio;
}
