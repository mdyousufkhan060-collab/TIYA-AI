// 🔒 Dec 26 2026 15:42 (owner: "whatever I add must go up and down too, as far down as I want"). Own file.
// The lanes under the video on the phone. Every piece (overlay, effect, text, sticker, sound) may lie on any lane: it.ly = lane, 0 = just under the video.
// A lower lane is painted in front of a higher one. A project without ly looks as before: overlays, effects, texts, sounds under each other.
import { clipDur } from './store.js';
export const LANE_KINDS = [['overlay', 'overlays'], ['fx', 'fxs'], ['text', 'texts'], ['audio', 'audios']];
export const MAX_LANE = 40;
const lenOf = (k, x) => (k === 'text' ? x.dur : clipDur(x));
const busy = (row, a, b) => row && row.some(([x, y]) => a < y - 0.001 && b > x + 0.001);
/** → { at: Map id → lane, n: how many lanes are needed } */
export function lanesOf(P) {
  const at = new Map(), R = []; const lay = (k, x, r) => { const a = x.start, b = a + lenOf(k, x); while (busy(R[r], a, b)) r++; (R[r] = R[r] || []).push([a, b]); at.set(x.id, r); return r; };
  const all = LANE_KINDS.flatMap(([k, l]) => (P[l] || []).map(x => ({ k, x }))), own = all.filter(q => q.x.ly != null).sort((a, b) => a.x.ly - b.x.ly || a.x.start - b.x.start);
  for (const { k, x } of own) lay(k, x, x.ly);
  for (const [k] of LANE_KINDS) {
    const L = all.filter(q => q.k === k && q.x.ly == null).sort((a, b) => a.x.start - b.x.start); if (!L.length) continue;
    const mine = own.filter(q => q.k === k).map(q => at.get(q.x.id)), from = mine.length ? Math.min(...mine) : R.length; for (const { x } of L) lay(k, x, from);
  }
  return { at, n: R.length };
}
export const hasLanes = P => LANE_KINDS.some(([, l]) => (P[l] || []).some(x => x.ly != null));
/** the lane becomes part of every piece, so nothing else jumps when one is moved */
export function keepLanes(P) { const { at } = lanesOf(P); for (const [, l] of LANE_KINDS) for (const x of P[l] || []) x.ly = at.get(x.id); }
/** puts a piece on a lane; when that place is taken it goes to the next free one below */
export function toLane(P, id, lane) {
  keepLanes(P); let me = null, kind = ''; const R = [];
  for (const [k, l] of LANE_KINDS) for (const x of P[l] || []) { if (x.id === id) { me = x; kind = k; } else (R[x.ly] = R[x.ly] || []).push([x.start, x.start + lenOf(k, x)]); }
  if (!me) return 0; let r = Math.max(0, Math.min(MAX_LANE, lane)); while (busy(R[r], me.start, me.start + lenOf(kind, me))) r++; me.ly = r; order(P); return r;
}
/** the lists follow the lanes: the computer's tracks and the finger on the preview see the same order */
function order(P) {
  for (const l of ['overlays', 'texts']) { P[l] = P[l].map((x, i) => [x, i]).sort((a, b) => a[0].ly - b[0].ly || a[1] - b[1]).map(q => q[0]); const rows = [...new Set(P[l].map(x => x.ly))]; for (const x of P[l]) x.tr = rows.indexOf(x.ly); }
}
/** pictures and texts in the order they are painted: [kind, item] */
export function paintOrder(P) {
  const L = [...P.overlays.map(x => ['overlay', x]), ...P.texts.map(x => ['text', x])]; if (!L.some(q => q[1].ly != null)) return L;
  const z = ([k, x]) => x.ly ?? (k === 'text' ? 2e3 : 1e3); return L.map((q, i) => [q, i]).sort((a, b) => z(a[0]) - z(b[0]) || a[1] - b[1]).map(q => q[0]);
}
/** the computer moves things on its own tracks: from then on those count */
export const dropLanes = P => { for (const [, l] of LANE_KINDS) for (const x of P[l] || []) delete x.ly; };
