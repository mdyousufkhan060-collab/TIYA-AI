/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 12:48 PM): CLICK BY LOOKING — when a PC app shows no button names
 * (games, some players, pictures), ROSE takes a small picture of the screen (ROSE app "peek"), asks the AI where
 * the thing is, and clicks that place ("click_xy"). Idea from Microsoft UFO2 (names + picture). Needs ROSE.exe 1.5.0
 * and his own Gemini key (Settings › CONNECTIONS). Own file; used by pcAgent.ts.
 */
import { pcStep } from './pcAgent';
import { loadSettings } from '../utils/storage';
import { generateContent, pickChatModels, responseText } from './geminiRest';

export async function clickByLooking(what: string, double = false): Promise<{ ok: boolean; text: string }> {
  const key = String(loadSettings()?.apiKey || '').split(',')[0].trim();
  if (!key) return { ok: false, text: 'ছবি দেখে চাপতে নিজের Gemini key লাগে (Settings › CONNECTIONS)।' };
  const pk = await pcStep('peek', { w: 1280 });
  if (!pk || pk.status !== 'done' || !pk.result?.img) return { ok: false, text: pk?.text || 'স্ক্রিন দেখা গেল না (ROSE.exe 1.5.0 লাগবে)।' };
  const { img, w, h, sw, sh, sx = 0, sy = 0 } = pk.result as { img: string; w: number; h: number; sw: number; sh: number; sx?: number; sy?: number };
  const ask = `This is a ${w}x${h} screenshot of a Windows PC. Find: "${what}". Reply ONLY JSON {"x":<center x in this picture>,"y":<center y>} or {"none":true} if it is not visible.`;
  let ans = '';
  for (const model of (await pickChatModels(key)).slice(0, 2)) {
    try {
      const res = await generateContent(key, model, {
        contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'image/jpeg', data: img } }, { text: ask }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 60 },
      });
      ans = responseText(res);
      if (ans) break;
    } catch { /* next model */ }
  }
  let j: { x?: number; y?: number; none?: boolean } | null = null;
  try { j = JSON.parse(String(ans).match(/\{[\s\S]*\}/)?.[0] || 'null'); } catch { j = null; }
  if (!j || j.none || typeof j.x !== 'number' || typeof j.y !== 'number') return { ok: false, text: `স্ক্রিনে "${what}" খুঁজে পাইনি।` };
  const x = Math.round(sx + (j.x * sw) / w);
  const y = Math.round(sy + (j.y * sh) / h);
  const r = await pcStep('click_xy', { x, y, double });
  return { ok: r?.status === 'done', text: r?.text || 'চাপা গেল না।' };
}
