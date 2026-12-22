/**
 * 🔒 Dec 22 2026 (owner: "পড়াগুলো ক্লিয়ার না হলে লাল চিহ্ন থাকবে, আবার বলতে হবে … উল্টাপাল্টা বললেও কমপ্লিট হয়ে যায়").
 * Own file. MY VOICE recording: each line he reads is written down by Gemini (his own key) and compared with the line.
 * Less than half of the line's words heard → NOT OK (red, read again). No key / no answer → judged by length only.
 */
import { loadSettings } from '../utils/storage';
import { quickGemini } from './geminiQuick';
import { agentModels } from './agentSkills';

const words = (s: string) => s.toLowerCase().replace(/[^\u0980-\u09FFa-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 1);

export async function lineHeardOk(wavB64: string, line: string): Promise<{ ok: boolean; heard: string }> {
  const secs = (wavB64.length * 0.75 - 44) / 32000; // 16 kHz mono 16-bit
  const want = words(line);
  if (secs < want.length * 0.18) return { ok: false, heard: '' }; // far too short for this line
  try {
    const key = String(loadSettings()?.apiKey || '').split(',')[0].trim();
    if (!key) return { ok: true, heard: '' };
    const model = (await agentModels(key).catch(() => [] as string[]))[0] || 'gemini-flash-latest';
    const t = await Promise.race([
      quickGemini(key, model, { contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/wav', data: wavB64 } }, { text: 'Write down exactly what is said in this audio, in Bengali script. Only the words, nothing else.' }] }], generationConfig: { temperature: 0 } }, 200),
      new Promise<string>((ok) => setTimeout(() => ok(''), 9000)),
    ]);
    if (!t) return { ok: true, heard: '' };
    const got = new Set(words(t));
    const hit = want.filter((w) => got.has(w) || [...got].some((g) => g.length > 2 && (g.startsWith(w.slice(0, 3)) || w.startsWith(g.slice(0, 3))))).length;
    return { ok: hit / Math.max(1, want.length) >= 0.5, heard: t.trim() };
  } catch {
    return { ok: true, heard: '' };
  }
}
