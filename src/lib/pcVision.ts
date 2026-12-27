/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 12:48 PM): CLICK BY LOOKING — when a PC app shows no button names
 * (games, some players, pictures), ROSE takes a small picture of the screen (ROSE app "peek"), asks the AI where
 * the thing is, and clicks that place ("click_xy"). Idea from Microsoft UFO2 (names + picture). Needs ROSE.exe 1.5.0
 * and his own Gemini key (Settings › CONNECTIONS). Own file; used by pcAgent.ts.
 */
import { firstAnswer } from './hedge'; // 🔒 Dec 27 2026
import { pcStep } from './pcAgent';
import { loadSettings } from '../utils/storage';
import { agentModels } from './agentSkills'; // Dec 7 2026 (owner OK): Gemini 3.5 Flash (computer use) first
import { quickGemini } from './geminiQuick';
import { FREE_TEXT_MODELS, modelFailed, modelsNow, modelWorked } from './ownKeyModels'; // 🔒 Dec 27 2026
import { supabase } from './supabase'; // Dec 13 2026: ROSE's server look when his own key can't

export async function clickByLooking(what: string, double = false): Promise<{ ok: boolean; text: string }> {
  // 🔒 Dec 10 2026 (owner: "পিসি আরো শক্তিশালী… খরচ কমাও"; free = premium): WORDS FIRST, FREE — when the thing has a
  // word on it, Windows' own OCR on the PC finds that word's place (pyhelper py.ocr_find, offline, no AI, no key) and it
  // is clicked at once. Only when no word matches does ROSE look with the AI (below). Send / Delete / Pay … never go
  // this way (they keep the YES check of the numbered path).
  if (!/send|delete|remove|pay|buy|order|confirm|submit|post|publish|transfer|uninstall|share|পাঠা|মুছ|ডিলিট|পেমেন্ট|কিন|অর্ডার|কনফার্ম|পোস্ট|সাবমিট|শেয়ার/i.test(what)) {
    const w = await wordSpot(what);
    if (w) {
      const r = await pcStep('click_xy', { x: w.x, y: w.y, double });
      if (r?.status === 'done') return { ok: true, text: r.text || 'চাপলাম।' };
    }
  }
  const key = String(loadSettings()?.apiKey || '').split(',')[0].trim();
  if (!key) return { ok: false, text: 'ছবি দেখে চাপতে নিজের Gemini key লাগে (Settings › CONNECTIONS)।' };
  // Dec 7 2026 21:15 (owner: "চোখ দিয়ে দেখে নিখুঁতভাবে"): 1) NUMBERED MARKS first — when the PC app gives the boxes of
  // the buttons (ROSE.exe 1.7.2+), ROSE draws a number on each, the AI picks a NUMBER, and the exact button is pressed
  // (Set-of-Marks, Microsoft Research). 2) Else look + ZOOM (locate below) and click that spot.
  const n = await markPick(what);
  if (n !== null) {
    const r = await pcStep('click', { i: n, double });
    if (r?.status === 'done') return { ok: true, text: r.text || 'চাপলাম।' };
    // a Send / Delete / Pay … button: the PC asks for his YES — never pressed another way
    if (r?.result?.needs_yes) return { ok: false, text: `${r.text} (আপনার হ্যাঁ দরকার)` };
  }
  // Dec 7 2026 (owner test: YouTube's next video was on screen but this never clicked): the same looking as
  // right-click / hover (locate → 0-1000 scale), which works
  const c = await locate(what);
  if (!c) return { ok: false, text: `স্ক্রিনে "${what.slice(0, 60)}" খুঁজে পাইনি।` };
  const r = await pcStep('click_xy', { x: c.x, y: c.y, double });
  return { ok: r?.status === 'done', text: r?.text || 'চাপা গেল না।' };
}

/**
 * Dec 7 2026 21:15 (owner OK): SET-OF-MARKS — the open window's buttons (with their boxes) are drawn as numbered red
 * boxes on a picture of the screen; the AI answers with a number, never a guessed spot. Returns the element index or
 * null (old ROSE.exe without boxes, nothing matched, or no key). Drawing happens here in ROSE, nothing extra on the PC.
 */
type MarkEl = { i: number; type: string; name: string; r?: [number, number, number, number] };
async function markPick(what: string): Promise<number | null> {
  try {
    const scr = await pcStep('read_screen', {});
    const els = ((scr?.result?.elements as MarkEl[]) || []).filter((e) => Array.isArray(e.r) && e.r[2] > 3 && e.r[3] > 3 && e.name !== '(hidden)');
    if (els.length < 1 || typeof document === 'undefined') return null;
    const pk = await pcStep('peek', { w: 1400 });
    if (!pk || pk.status !== 'done' || !pk.result?.img) return null;
    const { img, w, h, sw, sh, sx = 0, sy = 0 } = pk.result as { img: string; w: number; h: number; sw: number; sh: number; sx?: number; sy?: number };
    const pic = await new Promise<HTMLImageElement | null>((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = `data:image/jpeg;base64,${img}`; });
    if (!pic) return null;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    if (!g) return null;
    g.drawImage(pic, 0, 0, w, h);
    const kx = w / sw, ky = h / sh;
    const shown: MarkEl[] = [];
    g.lineWidth = 2; g.font = 'bold 13px Arial';
    for (const e of els.slice(0, 120)) {
      const [l, t, ew, eh] = e.r as [number, number, number, number];
      const x = (l - sx) * kx, y = (t - sy) * ky, bw = ew * kx, bh = eh * ky;
      if (x + bw < 0 || y + bh < 0 || x > w || y > h) continue;
      g.strokeStyle = '#ff1744'; g.strokeRect(x, y, bw, bh);
      const label = String(e.i);
      const tw = g.measureText(label).width + 6;
      g.fillStyle = '#ff1744'; g.fillRect(x, Math.max(0, y - 15), tw, 15);
      g.fillStyle = '#fff'; g.fillText(label, x + 3, Math.max(12, y - 3));
      shown.push(e);
    }
    if (!shown.length) return null;
    const marked = cv.toDataURL('image/jpeg', 0.7).split(',')[1];
    const legend = shown.map((e) => `${e.i}: ${e.type} "${e.name}"`).join('\n').slice(0, 5000);
    const ans = await askPicture(marked, `This is a Windows PC screen. Red boxes with numbers mark its buttons and boxes.\nLegend:\n${legend}\nWhich NUMBER is: "${what}"? Look at the picture, not only the names. Reply ONLY JSON {"n":<number>} or {"none":true} if no box is it.`, 60);
    const j = JSON.parse(String(ans).match(/\{[\s\S]*\}/)?.[0] || 'null') as { n?: number; none?: boolean } | null;
    if (!j || j.none || typeof j.n !== 'number' || !shown.some((e) => e.i === j.n)) return null;
    return j.n;
  } catch {
    return null;
  }
}

/**
 * Dec 6 2026 (owner OK, pc_bar_before_after — "ROSE should work on the PC the way Claude does"): the same looking, for
 * any job — find a place (right-click / hover / drag) and READ the screen or a zoomed part of it. Needs ROSE.exe 1.7.0.
 */
let lastPicErr = '';
const picFails: string[] = [];
const soon = <T,>(p: Promise<T>, ms: number): Promise<T> => Promise.race([p, new Promise<T>((_, no) => setTimeout(() => no(new Error('slow')), ms))]);
/** why a picture could not be read (no picture, no words of it, no key) */
export async function logEyes(why: string): Promise<void> {
  try { const { data } = await supabase.auth.getUser(); if (data?.user?.id) await supabase.from('system_logs').insert({ user_id: data.user.id, level: 'info', source: 'pc_eyes', message: `picture not read: ${why.slice(0, 400)}` }); } catch { /* only a note */ }
}
export async function askPicture(img: string, ask: string, maxTokens: number): Promise<string> {
  const key = String(loadSettings()?.apiKey || '').split(',')[0].trim();
  lastPicErr = key ? '' : 'নিজের Gemini key নেই';
  if (key) {
    // 🔒 Dec 27 2026 17:10 (test on his laptop: 45 s of silence, then "পড়তে পারছি না"): only the big models were asked and their small free limit was
    // over. The light models see pictures too: first for "what is there", after the big ones for "which button". A model at its limit rests (ownKeyModels.ts).
    const big = await agentModels(key), light = FREE_TEXT_MODELS.filter((m) => /lite/.test(m)).slice(0, 3);
    const order = modelsNow(Array.from(new Set(maxTokens >= 300 ? [...light, ...big] : [...big.slice(0, 2), ...light, ...big.slice(2)]))).slice(0, 5);
    const one = async (model: string): Promise<string> => {
      try {
        const t = await soon(quickGemini(key, model, { contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'image/jpeg', data: img } }, { text: ask }] }], generationConfig: { temperature: 0, ...(/ONLY JSON/i.test(ask) ? { responseMimeType: 'application/json' } : {}) } }, maxTokens), 14000);
        if (t) { modelWorked(model); return t; }
        lastPicErr = `${model}: খালি উত্তর`;
      } catch (e) { modelFailed(model, Number((e as { status?: number })?.status) || 0, (e as Error)?.message); picFails.push(`${model} ${String((e as Error)?.message || e).slice(0, 90)}`); lastPicErr = `${model}: ${String((e as Error)?.message || e).slice(0, 120)}`; }
      return '';
    };
    if (maxTokens >= 300) { const t = await firstAnswer(order, one); if (t) return t; } // reading: the first who answers (hedge.ts)
    else for (const model of order) { const t = await one(model); if (t) return t; }
  }
  // 🔒 Dec 13 2026 (owner PC test: his free key hit today's limit → "স্ক্রিন পড়া গেল না (429)"): his own key first, then
  // ROSE's server (rose-vision, the admin's keys) for ROSE Premium users — the screen is never left unread
  try {
    const { data } = await supabase.functions.invoke('rose-vision', { body: { frames: [img], prompt: ask } });
    if (data?.ok && data?.text) return String(data.text);
    if (data?.message && !key) lastPicErr = String(data.message);
  } catch { /* keep the key's error */ }
  void logEyes(picFails.splice(0).join(' | ') || lastPicErr);
  return '';
}

/** screen x / y of a thing on the PC screen, or null */
export async function locate(what: string): Promise<{ x: number; y: number } | null> {
  const first = await locateIn(what, { w: 1280 });
  if (!first) return null;
  // Dec 7 2026 21:15 (owner: "এক জায়গা আরেক জায়গায় না দেখায়"): ZOOM IN, CLICK OUT — a second look at a small part
  // around the first answer, shown bigger, fixes a spot that was a little off (ZoomClick / MEGA-GUI, training-free).
  // If the second look does not see it, the first answer stays.
  const RW = 640, RH = 400;
  const fine = await locateIn(what, { w: 1280, rx: first.x - RW / 2, ry: first.y - RH / 2, rw: RW, rh: RH }, true);
  return fine || first;
}

async function locateIn(what: string, payload: Record<string, unknown>, zoomed = false): Promise<{ x: number; y: number } | null> {
  const pk = await pcStep('peek', payload);
  if (!pk || pk.status !== 'done' || !pk.result?.img) return null;
  const { img, sw, sh, sx = 0, sy = 0 } = pk.result as { img: string; w: number; h: number; sw: number; sh: number; sx?: number; sy?: number };
  const ans = await askPicture(img, `This is ${zoomed ? 'a ZOOMED-IN part of' : 'a screenshot of'} a Windows PC screen. Find: "${what}". Point at the CENTER of the clickable thing itself (not its label next to it). Reply ONLY JSON {"x":<center x>,"y":<center y>} on a 0-1000 scale (0,0 = top-left, 1000,1000 = bottom-right of the picture), or {"none":true} if it is not visible.`, 60);
  let j: { x?: number; y?: number; none?: boolean } | null = null;
  try { j = JSON.parse(String(ans).match(/\{[\s\S]*\}/)?.[0] || 'null'); } catch { j = null; }
  if (!j || j.none || typeof j.x !== 'number' || typeof j.y !== 'number') return null;
  return { x: Math.round(sx + (Math.min(1000, Math.max(0, j.x)) * sw) / 1000), y: Math.round(sy + (Math.min(1000, Math.max(0, j.y)) * sh) / 1000) };
}

/** 🔒 Dec 10 2026: the place of a word on the PC screen, found by the PC's own OCR (free, no AI); null if not there */
export async function wordSpot(t: string): Promise<{ x: number; y: number } | null> {
  const o = await pcStep('py.ocr_find', { text: t.slice(0, 120) });
  const x = Number(o?.result?.x), y = Number(o?.result?.y);
  return o?.status === 'done' && Number(o?.result?.score) >= 2 && Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
}

/** a mouse job on a place found by looking: right-click, hover, or drag from one thing to another */
export async function mouseByLooking(kind: 'right' | 'hover' | 'drag', what: string, to = ''): Promise<{ ok: boolean; text: string }> {
  // 🔒 Dec 10 2026: words first, free (wordSpot = py.ocr_find on the PC); the AI look only when no word matches
  const hasKey = !!String(loadSettings()?.apiKey || '').trim();
  const find = async (t: string) => (await wordSpot(t)) || (hasKey ? await locate(t) : null);
  const a = await find(what);
  if (!a) return { ok: false, text: hasKey ? `স্ক্রিনে "${what}" খুঁজে পাইনি।` : 'ছবি দেখে কাজ করতে নিজের Gemini key লাগে (Settings › CONNECTIONS)।' };
  if (kind === 'drag') {
    const b = await find(to);
    if (!b) return { ok: false, text: `স্ক্রিনে "${to}" খুঁজে পাইনি।` };
    const r = await pcStep('drag_xy', { x: a.x, y: a.y, x2: b.x, y2: b.y });
    return { ok: r?.status === 'done', text: r?.text || 'টানা গেল না।' };
  }
  const r = await pcStep(kind === 'right' ? 'right_xy' : 'hover_xy', { x: a.x, y: a.y });
  return { ok: r?.status === 'done', text: r?.text || 'করা গেল না।' };
}

/** READ the screen (or one part of it, zoomed in) and answer a question about it — small text, numbers, a picture */
export async function readByLooking(question: string, part = ''): Promise<{ ok: boolean; text: string }> {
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
