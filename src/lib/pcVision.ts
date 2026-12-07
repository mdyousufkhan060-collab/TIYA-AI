/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 12:48 PM): CLICK BY LOOKING — when a PC app shows no button names
 * (games, some players, pictures), ROSE takes a small picture of the screen (ROSE app "peek"), asks the AI where
 * the thing is, and clicks that place ("click_xy"). Idea from Microsoft UFO2 (names + picture). Needs ROSE.exe 1.5.0
 * and his own Gemini key (Settings › CONNECTIONS). Own file; used by pcAgent.ts.
 */
import { pcStep } from './pcAgent';
import { loadSettings } from '../utils/storage';
import { pickChatModels } from './geminiRest';
import { quickGemini } from './geminiQuick';

export async function clickByLooking(what: string, double = false): Promise<{ ok: boolean; text: string }> {
  const key = String(loadSettings()?.apiKey || '').split(',')[0].trim();
  if (!key) return { ok: false, text: 'ছবি দেখে চাপতে নিজের Gemini key লাগে (Settings › CONNECTIONS)।' };
  const pk = await pcStep('peek', { w: 1280 });
  if (!pk || pk.status !== 'done' || !pk.result?.img) return { ok: false, text: pk?.text || 'স্ক্রিন দেখা গেল না (ROSE.exe 1.5.0 লাগবে)।' };
  const { img, w, h, sw, sh, sx = 0, sy = 0 } = pk.result as { img: string; w: number; h: number; sw: number; sh: number; sx?: number; sy?: number };
  const ask = `This is a screenshot of a Windows PC. Find: "${what}". Reply ONLY JSON {"x":<center x>,"y":<center y>} on a 0-1000 scale (0,0 = top-left, 1000,1000 = bottom-right of the picture), or {"none":true} if it is not visible.`;
  let ans = '';
  for (const model of (await pickChatModels(key)).slice(0, 2)) {
    try {
      ans = await quickGemini(key, model, { contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'image/jpeg', data: img } }, { text: ask }] }], generationConfig: { temperature: 0 } }, 60);
      if (ans) break;
    } catch { /* next model */ }
  }
  let j: { x?: number; y?: number; none?: boolean } | null = null;
  try { j = JSON.parse(String(ans).match(/\{[\s\S]*\}/)?.[0] || 'null'); } catch { j = null; }
  if (!j || j.none || typeof j.x !== 'number' || typeof j.y !== 'number') return { ok: false, text: `স্ক্রিনে "${what}" খুঁজে পাইনি।` };
  // Dec 7 2026 (owner test: a right-click landed below the screen): Gemini gives places on a 0-1000 scale
  const x = Math.round(sx + (Math.min(1000, Math.max(0, j.x)) * sw) / 1000);
  const y = Math.round(sy + (Math.min(1000, Math.max(0, j.y)) * sh) / 1000);
  const r = await pcStep('click_xy', { x, y, double });
  return { ok: r?.status === 'done', text: r?.text || 'চাপা গেল না।' };
}

/**
 * Dec 6 2026 (owner OK, pc_bar_before_after — "ROSE should work on the PC the way Claude does"): the same looking, for
 * any job — find a place (right-click / hover / drag) and READ the screen or a zoomed part of it. Needs ROSE.exe 1.7.0.
 */
let lastPicErr = '';
async function askPicture(img: string, ask: string, maxTokens: number): Promise<string> {
  const key = String(loadSettings()?.apiKey || '').split(',')[0].trim();
  lastPicErr = key ? '' : 'নিজের Gemini key নেই';
  if (!key) return '';
  for (const model of (await pickChatModels(key)).slice(0, 3)) {
    try {
      const t = await quickGemini(key, model, { contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'image/jpeg', data: img } }, { text: ask }] }], generationConfig: { temperature: 0 } }, maxTokens);
      if (t) return t;
      lastPicErr = `${model}: খালি উত্তর`;
    } catch (e) { lastPicErr = `${model}: ${String((e as Error)?.message || e).slice(0, 120)}`; }
  }
  return '';
}

/** screen x / y of a thing on the PC screen, or null */
export async function locate(what: string): Promise<{ x: number; y: number } | null> {
  const pk = await pcStep('peek', { w: 1280 });
  if (!pk || pk.status !== 'done' || !pk.result?.img) return null;
  const { img, w, h, sw, sh, sx = 0, sy = 0 } = pk.result as { img: string; w: number; h: number; sw: number; sh: number; sx?: number; sy?: number };
  const ans = await askPicture(img, `This is a screenshot of a Windows PC. Find: "${what}". Reply ONLY JSON {"x":<center x>,"y":<center y>} on a 0-1000 scale (0,0 = top-left, 1000,1000 = bottom-right of the picture), or {"none":true} if it is not visible.`, 60);
  let j: { x?: number; y?: number; none?: boolean } | null = null;
  try { j = JSON.parse(String(ans).match(/\{[\s\S]*\}/)?.[0] || 'null'); } catch { j = null; }
  if (!j || j.none || typeof j.x !== 'number' || typeof j.y !== 'number') return null;
  return { x: Math.round(sx + (Math.min(1000, Math.max(0, j.x)) * sw) / 1000), y: Math.round(sy + (Math.min(1000, Math.max(0, j.y)) * sh) / 1000) };
}

/** a mouse job on a place found by looking: right-click, hover, or drag from one thing to another */
export async function mouseByLooking(kind: 'right' | 'hover' | 'drag', what: string, to = ''): Promise<{ ok: boolean; text: string }> {
  if (!String(loadSettings()?.apiKey || '').trim()) return { ok: false, text: 'ছবি দেখে কাজ করতে নিজের Gemini key লাগে (Settings › CONNECTIONS)।' };
  const a = await locate(what);
  if (!a) return { ok: false, text: `স্ক্রিনে "${what}" খুঁজে পাইনি।` };
  if (kind === 'drag') {
    const b = await locate(to);
    if (!b) return { ok: false, text: `স্ক্রিনে "${to}" খুঁজে পাইনি।` };
    const r = await pcStep('drag_xy', { x: a.x, y: a.y, x2: b.x, y2: b.y });
    return { ok: r?.status === 'done', text: r?.text || 'টানা গেল না।' };
  }
  const r = await pcStep(kind === 'right' ? 'right_xy' : 'hover_xy', { x: a.x, y: a.y });
  return { ok: r?.status === 'done', text: r?.text || 'করা গেল না।' };
}

/** READ the screen (or one part of it, zoomed in) and answer a question about it — small text, numbers, a picture */
export async function readByLooking(question: string, part = ''): Promise<{ ok: boolean; text: string }> {
  if (!String(loadSettings()?.apiKey || '').trim()) return { ok: false, text: 'স্ক্রিন পড়তে নিজের Gemini key লাগে (Settings › CONNECTIONS)।' };
  let payload: Record<string, unknown> = { w: 1400 };
  if (part) {
    const c = await locate(part);
    if (c) payload = { w: 1400, rx: c.x - 450, ry: c.y - 260, rw: 900, rh: 520 }; // about a quarter of the screen, bigger
  }
  const pk = await pcStep('peek', payload);
  if (!pk || pk.status !== 'done' || !pk.result?.img) return { ok: false, text: pk?.text || 'স্ক্রিন দেখা গেল না।' };
  const t = await askPicture(String(pk.result.img), `This is ${part ? 'a zoomed part' : 'a screenshot'} of a Windows PC screen. ${question}\nAnswer briefly with exactly what is written / shown. If it is not visible, say so.`, 600);
  return t ? { ok: true, text: t.trim() } : { ok: false, text: `স্ক্রিন পড়া গেল না (${lastPicErr || 'AI উত্তর দেয়নি'})।` };
}
