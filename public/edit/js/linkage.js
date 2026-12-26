// MY ROSE BD Editing — Linkage (owner, Dec 24 2026 17:51: the button in CapCut's play bar when nothing is selected).
// ON: texts, stickers, overlays and sounds belong to the main clip under which they start. When that clip moves, gets
// shorter or faster, they move with it; when it is deleted, what lies completely under it goes too. OFF: they stay in place.
// Works after the tools have changed the main track, so no tool had to be changed. Undo brings everything back in one step.
import { srcOf, ltOf } from './speedcurve.js'; // 🔒 Dec 25 2026
import { S, on, layout, clipDur, scheduleSave } from './store.js';

let P0 = null, base = [];
const key = L => L.map(l => [l.clip.id, l.start.toFixed(4), l.dur.toFixed(4), l.clip.in, l.clip.speed, l.clip.out, !!l.clip.reverse, l.clip.sc ? JSON.stringify(l.clip.sc.p) : ''].join()).join('|');
const shot = () => layout(S.P).map(l => ({ id: l.clip.id, start: l.start, dur: l.dur, in: l.clip.in || 0, out: l.clip.out, speed: l.clip.speed || 1, rev: !!l.clip.reverse, clip: { ...l.clip } }));
function remember() { P0 = S.P; base = S.P ? shot() : []; }

export const linkOn = () => !!(S.P && S.P.link);
export function setLink(v) { S.P.link = !!v; remember(); scheduleSave(); }

function follow() {
  const now = shot(); if (key(now) === key(base)) return;
  const byId = new Map(now.map(l => [l.id, l])), old = new Set(base.map(l => l.id)), added = now.some(l => !old.has(l.id));
  const total = a => (a.length ? a[a.length - 1].start + a[a.length - 1].dur : 0);
  if (added && Math.abs(total(now) - total(base)) < 0.02) return;       // split: nothing moved
  if (!now.some(l => old.has(l.id))) return;                             // the whole track was replaced
  const lenOf = x => (x.kind === 'text' || x.kind === 'sticker' ? x.dur : clipDur(x));
  for (const list of ['texts', 'overlays', 'audios', 'fxs']) {
    S.P[list] = (S.P[list] || []).filter(x => {
      let a = base.find(l => x.start >= l.start - 0.001 && x.start < l.start + l.dur - 0.001); if (!a) return true;
      const later = base.filter(l => x.start >= l.start - 0.001).pop(); if (later) a = later;  // inside a transition: the newer clip
      const n = byId.get(a.id), off = x.start - a.start;
      if (!n) { if (added) return true; if (x.start + lenOf(x) <= a.start + a.dur + 0.05) return false; const i = base.indexOf(a), nx = base.slice(i + 1).find(l => byId.has(l.id)); x.start = nx ? byId.get(nx.id).start : Math.min(a.start, total(now)); return true; }
      const src = srcOf(a.clip, off);   // which moment of the clip it sits on
      const o = n.rev === a.rev ? ltOf(n.clip, src) : off;
      x.start = +Math.max(0, n.start + Math.max(0, Math.min(Math.max(0, n.dur - 0.1), o))).toFixed(4); return true;
    });
  }
}
// registered when the page loads, so it runs before the editor redraws
on(what => {
  if (!S.P || what === 'time' || what === 'play' || what === 'live' || what === 'strip' || what === 'select') return;
  if (S.P === P0 && linkOn()) follow();
  remember();   // undo / redo / another project: just start again from here
});
