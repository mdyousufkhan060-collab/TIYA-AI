/**
 * LOCKED (owner, Nov 29 2026 12:40 PM): the ▶ buttons in Settings → VOICE play the voice through ROSE PREMIUM when this
 * phone has no own Gemini key (before: "Add your Gemini key…" and nothing played). Its own file.
 */
import { premiumTts } from './premium';

export function previewLine(yourName: string, language: string): string {
  const nm = (yourName || '').trim().split(/\s+/).slice(-1)[0] || '';
  if (/bengali|bangla|বাংলা/i.test(language || 'bengali')) return `হাই${nm ? ' ' + nm : ''}! আমি রোজ। এই কণ্ঠে কথা বললে কেমন লাগে বলো তো?`;
  return `Hi${nm ? ' ' + nm : ''}! I'm ROSE. How do you like this voice?`;
}

/** raw 24 kHz PCM (base64) of the sample in that voice, or null */
export async function premiumVoiceSample(voiceId: string, yourName: string, language: string): Promise<string | null> {
  const r = await premiumTts(previewLine(yourName, language), voiceId);
  return r.ok && r.audio ? r.audio : null;
}
