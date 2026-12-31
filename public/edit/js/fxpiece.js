// 🔒 Dec 26 2026 15:42 (owner: effects as pieces of their own under the video). Own file.
// An effect, a filter or an adjustment with its own place and length on the timeline: P.fxs = [{ kind:'fx', fxk:'effect'|'filter'|'adjust', start, in:0, out, …the
// same fields a clip has }]. all = true → it also changes overlays and texts, otherwise only the main video. Painted by render.js with the clip's own effects.
import { S, uid, on, clipDur, scheduleSave, defaultClipFields, findItem, layout } from './store.js';
import { fxRecipe } from './ccfx.js';
const GR = g => g && Object.entries(g).some(([k, v]) => k !== 'off' && v && (typeof v !== 'object' || Object.keys(v).length));
export const fxFilled = x => (x.effect && x.effect !== 'none') || (x.filter && x.filter !== 'none') || GR(x.gr) || Object.values(x.adj || {}).some(Boolean);
export const FX_NAME = { effect: 'Effect', filter: 'Filter', adjust: 'Adjust' };
export function fxLabel(x, filterName) {
  if (x.fxk === 'effect') { const R = fxRecipe(x.effect); return R ? R.n : 'Effect'; }
  return x.fxk === 'filter' ? (filterName && filterName(x.filter)) || 'Filter' : 'Adjust';
}
let draft = null, was = false, sig = ''; const sigOf = x => JSON.stringify([x.effect, x.filter, x.filterAmt, x.gr, x.adj]);
/** 🔒 Dec 31 2026 14:04 (owner: "যদি মাঝখানে কোন কাটা না থাকে তাহলে ইফেক্টটা পুরাটাই আসবে আর যদি কাটা থাকে ওই কাঁটা পর্যন্ত"): a new piece lies over the whole clip the
 * playhead stands on, from cut to cut; a video without a cut is covered from its first to its last picture (before: only 3 seconds) */
export function spanAt(L, t) { const l = L.find(x => t < x.end - 1e-3) || L[L.length - 1]; return l ? [l.start, l.end] : [0, 3]; }
function lay(x) { const [a, z] = spanAt(layout(S.P), S.t); x.start = +a.toFixed(4); x.in = 0; x.out = +Math.max(0.3, z - a).toFixed(4); }
/** a new piece. It joins the project with the first thing that is chosen for it, an empty one never stays */
export function draftFx(kind) { const x = { id: uid(), kind: 'fx', fxk: kind, type: 'image', ...defaultClipFields() }; lay(x); draft = x; was = false; sig = ''; return x; }
/** the computer's library: the same waiting piece as long as nothing was chosen */
export const waiting = kind => (draft && draft.fxk === kind && !findItem(draft.id) ? draft : draftFx(kind));
on(w => {
  if (w !== 'edit' || !S.P) return; const L = S.P.fxs = S.P.fxs || [];
  const e = L.find(x => !fxFilled(x)); if (e) { S.P.fxs = L.filter(x => x !== e); draft = e; was = false; sig = sigOf(e); if (S.sel && S.sel.id === e.id) S.sel = null; return; } // "None" takes the piece away
  if (!draft) return; if (findItem(draft.id)) { was = true; return; }
  if (was) { was = false; sig = sigOf(draft); return; } // taken away with Undo or Delete
  if (!fxFilled(draft) || sigOf(draft) === sig) return; lay(draft); L.push(draft); was = true; S.sel = { kind: 'fx', id: draft.id }; scheduleSave();
});
export const activeFx = (P, t, all) => (P.fxs || []).filter(x => !x.hd && !!x.all === all && t >= x.start && t < x.start + clipDur(x)).sort((a, b) => (a.ly ?? 1e3) - (b.ly ?? 1e3));
let cv = null;
/** the finished picture goes through the piece's effects once more */
export function applyFx(ctx, P, t, W, H, all, drawMedia) {
  const L = activeFx(P, t, all); if (!L.length) return; if (!cv) cv = document.createElement('canvas');
  for (const x of L) {
    if (x.fxk === 'effect' && (fxRecipe(x.effect) || {}).bg) continue; // a background effect is painted into the clip itself (bgfx.js)
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const c = cv.getContext('2d'); c.globalCompositeOperation = 'copy'; c.drawImage(ctx.canvas, 0, 0, W, H); c.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.fillStyle = P.bg || '#000'; ctx.fillRect(0, 0, W, H); drawMedia(ctx, x, cv, W, H, t - x.start, clipDur(x), false, {}, null); ctx.restore();
  }
}
