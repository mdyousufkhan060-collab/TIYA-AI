// 🔒 Dec 25 2026 (owner 11:25). Own file. Reduce noise, Enhance voice, Separate audio and Voice changer work together on one clip, one after another.
// it.snd = { noise, enh, iso, fx }  fx = 'v:<filter name>' or 'c:<character>'. The result is one sound (it.cleanMedia) played instead of the clip's own.
import { media, change } from './store.js';
import { cleanMediaFor } from './denoise.js';
import { AFX, fxMediaFor } from './audiofx.js';
import { VOICES, voiceMedia } from './voicefilters.js';
import { decode } from './audiomix.js';
import { normGain } from './audiogain.js';
import * as player from './player.js';

/** what is switched on, also for clips made before this file */
export function soundOf(it) {
  if (it.snd) return it.snd; if (!it.denoise) return {}; const m = String(it.voiceMode || 'noise');
  return m.startsWith('fx:') ? { fx: 'c:' + m.slice(3) } : m === 'isolate' ? { iso: true } : m === 'enhance' ? { enh: true } : { noise: true };
}
export const fxName = fx => (!fx ? 'Original' : fx.startsWith('v:') ? fx.slice(2) : AFX[fx.slice(2)] || 'Voice');
export async function hasSound(it) { const m = media.get(it.media); return !!(m && m.kind !== 'image' && await decode(it.slowm ? it.slowm.o : it.media)); }
let turn = 0;
/** put = the part that changes, e.g. { noise: true }. step(text) shows the progress. Returns true / false (no sound) / null (a newer choice came) */
export async function setSound(it, put, step = () => {}) {
  const w = { ...soundOf(it), ...put }, mine = ++turn; for (const k in w) if (!w[k]) delete w[k]; const pc = t => p => step(`${t}… ${Math.round(p * 100)}%`);
  let id = it.slowm ? it.slowm.o : it.media, any = !!it.slowm; // Smooth slow-mo has no sound of its own (slowmo.js)
  if (!(await hasSound(it))) return false;
  for (const [k, mode, t] of [['noise', 'noise', 'Reducing noise'], ['iso', 'isolate', 'Separating the voice'], ['enh', 'enhance', 'Enhancing the voice']]) if (w[k]) { id = await cleanMediaFor(id, pc(t), mode); any = true; if (!id) return false; }
  if (w.fx) { step(fxName(w.fx) + '…'); id = w.fx.startsWith('v:') ? await voiceMedia(id, w.fx.slice(2)) : await fxMediaFor(id, w.fx.slice(2)); any = true; if (!id) return false; }
  if (mine !== turn) return null;
  let norm = it.norm; if (norm && norm.on) norm = await measure({ ...it, cleanMedia: any ? id : '', denoise: any }) || norm;
  change(() => { it.snd = w; if (any) { it.denoise = true; it.cleanMedia = id; it.voiceMode = w.fx && w.fx.startsWith('c:') ? 'fx:' + w.fx.slice(2) : w.enh ? 'enhance' : w.iso ? 'isolate' : w.noise ? 'noise' : 'fx:none'; } else { it.denoise = false; delete it.voiceMode; } if (norm) it.norm = norm; });
  player.refresh(); return true;
}
async function measure(it) { const b = await decode(it.denoise && it.cleanMedia ? it.cleanMedia : it.media); if (!b) return null; const r = await normGain(b, it.in, Math.min(it.out, b.duration)); return r && { on: true, g: +r.g.toFixed(4), lufs: +r.lufs.toFixed(1) }; }
export async function setNorm(it, on) { if (!on) { change(() => { it.norm = { ...it.norm, on: false }; }); player.refresh(); return true; } const n = await measure(it).catch(() => null); if (!n) return false; change(() => { it.norm = n; }); player.refresh(); return true; }
