// 🔒 Dec 31 2026 14:20 (owner: an effect goes "from cut to cut"): a filter, effect or adjustment that lies exactly over a clip (or over several, from cut to cut) keeps
// lying over it: the clip gets shorter, longer or moves → the piece too. One he pulled to another length himself stays as he left it. Works with Linkage on and off; Undo is
// one step (it brings a new project object, then this only looks again). Own file; loaded after linkage.js.
import { S, on, layout, clipDur, scheduleSave } from './store.js';
let P0 = null, total = 0, rec = new Map();
const near = (a, b) => Math.abs(a - b) < 0.02;
const len = L => (L.length ? L[L.length - 1].end : 0);
function look() {
  P0 = S.P; rec = new Map(); if (!P0) return; const L = layout(P0); total = len(L);
  for (const x of P0.fxs || []) {
    const e = x.start + clipDur(x), a = L.findIndex(l => near(l.start, x.start)), z = L.findIndex(l => near(l.end, e));
    if (a >= 0 && z >= a) rec.set(x.id, { ids: L.slice(a, z + 1).map(l => l.clip.id), len: e - x.start });
  }
}
function follow() {
  const L = layout(S.P), end = len(L); if (!L.length || near(end, total)) return false; let did = false; // the same length: a split or another order, nothing to do
  for (const x of [...(S.P.fxs || [])]) {
    const r = rec.get(x.id); if (!r || !near(clipDur(x), r.len)) continue; const mine = L.filter(l => r.ids.includes(l.clip.id));
    if (mine.length) { const a = mine[0].start, z = mine[mine.length - 1].end; if (!near(a, x.start) || !near(z, x.start + r.len)) { x.start = +a.toFixed(4); x.in = 0; x.out = +(z - a).toFixed(4); did = true; } }
    else if (x.start >= end - 0.05) { S.P.fxs = S.P.fxs.filter(q => q !== x); did = true; } // its clip is gone and nothing is left under it
  }
  return did;
}
on(w => {
  if (!S.P || w === 'time' || w === 'play' || w === 'live' || w === 'strip' || w === 'select') return;
  if (S.P === P0 && follow()) scheduleSave();
  look();
});
