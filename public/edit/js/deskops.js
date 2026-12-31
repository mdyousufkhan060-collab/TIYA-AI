// 🔒 Dec 25 2026 16:20 (owner: the editor on a computer must work like his PC app). Own file, computer only.
// What the PC timeline can do with one or several chosen things: choose, copy, cut, paste, paste the look, group, split all,
// cut left / right, markers, lock · hide · mute, gaps, nudge. Every action is one Undo step.
import { S, change, uid, emit, layout, clipDur, totalDur, findItem, select, probeMedia, media } from './store.js';
import * as player from './player.js';
import { cutAt, toast } from './tools.js';
import { kfShift } from './keyframes.js';
import { srcOf } from './speedcurve.js';

export const LISTS = { clip: 'clips', overlay: 'overlays', text: 'texts', audio: 'audios', fx: 'fxs' };
const copyOf = x => JSON.parse(JSON.stringify(x));
export const kindOf = id => { for (const [k, l] of Object.entries(LISTS)) if ((S.P[l] || []).some(x => x.id === id)) return k; return null; };
export const lenOf = it => (it.kind === 'text' || it.kind === 'sticker' ? it.dur : clipDur(it));
export function startOf(it) { const l = layout(S.P).find(x => x.clip.id === it.id); return l ? l.start : it.start || 0; }
export const all = () => ['clip', 'overlay', 'text', 'audio', 'fx'].flatMap(k => (S.P[LISTS[k]] || []).map(it => ({ kind: k, it, start: k === 'clip' ? startOf(it) : it.start, end: 0 }))).map(x => ({ ...x, end: x.start + lenOf(x.it) }));

// ---------- choosing ----------
const M = new Set();
/** ids of everything chosen (locked things never are) */
export function chosen() { if (S.sel && S.sel.kind !== 'ending' && !M.has(S.sel.id)) { M.clear(); M.add(S.sel.id); } if (!S.sel || S.sel.kind === 'ending') M.clear(); for (const id of [...M]) if (!findItem(id)) M.delete(id); return [...M]; }
export const isChosen = id => chosen().includes(id);
const items = () => chosen().map(id => ({ kind: kindOf(id), it: findItem(id) })).filter(x => x.it && !x.it.lk);
export function choose(ids, main) {
  const g = new Set(ids.map(id => (findItem(id) || {}).grp).filter(Boolean)); // a group is always chosen together
  const list = all().filter(x => !x.it.lk && (ids.includes(x.it.id) || g.has(x.it.grp))).map(x => x.it.id);
  M.clear(); list.forEach(i => M.add(i)); const m = list.includes(main) ? main : list[list.length - 1];
  S.sel = m ? { kind: kindOf(m), id: m } : null; emit('select');
}
export function toggle(id) { const c = chosen(), on = c.includes(id); choose(on ? c.filter(x => x !== id) : [...c, id], id); }
export const chooseAll = () => choose(all().map(x => x.it.id));
export const chooseSide = d => choose(all().filter(x => (d < 0 ? x.start < S.t - 1e-3 : x.end > S.t + 1e-3)).map(x => x.it.id));
export const clearChoice = () => { M.clear(); select(null); };

// ---------- switches of the timeline (kept on this computer) ----------
const KEY = 'mrbd-desk';
export const cfg = { magnet: true, snap: true, axis: false, ...(() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } })() };
export function setCfg(k, v) { cfg[k] = v; try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch { /* private window */ } }

// ---------- empty place on the main track (Main track magnet off) ----------
let hole = null;
/** a see-through picture that keeps the place of a clip that was taken away */
export async function gapReady() {
  if (hole && media.has(hole)) return; const c = document.createElement('canvas'); c.width = c.height = 16; const b = await new Promise(r => c.toBlob(r, 'image/png'));
  const m = await probeMedia(new File([b], 'gap.png', { type: 'image/png' }), 'Empty'); m.gap = true; hole = m.id;
}
const gapClip = d => ({ id: uid(), media: hole, type: 'image', gap: true, in: 0, out: d, speed: 1, volume: 0, opacity: 1, fit: 'fit', tf: { scale: 1, x: 0, y: 0, rot: 0 }, crop: { l: 0, t: 0, r: 0, b: 0 }, adj: {}, filter: 'none', effect: 'none', mask: 'none', anim: { in: 'none', out: 'none', dur: 0.5 }, trans: { type: 'none', dur: 0.5 } });
function takeOut(P, ids, keepGap) { P.clips = P.clips.flatMap(c => (!ids.has(c.id) ? [c] : keepGap && hole && !c.gap ? [gapClip(clipDur(c))] : [])); while (P.clips.length && P.clips[P.clips.length - 1].gap) P.clips.pop(); }
export const closeGaps = only => { const g = S.P.clips.filter(c => c.gap && (!only || c.id === only)); if (!g.length) return toast('No gaps on the main track'); change(P => { P.clips = P.clips.filter(c => !g.includes(c)); }); };

// ---------- delete · copy · cut · paste ----------
export function remove(ripple) {
  const L = items(); if (!L.length) { if (S.sel && S.sel.kind === 'ending') return false; toast(chosen().length ? 'This track is locked' : 'Choose something on the timeline first'); return true; }
  const ids = new Set(L.map(x => x.it.id)), M = L.filter(x => x.kind === 'clip'), at = M.length ? Math.min(...M.map(x => startOf(x.it))) : null; L.forEach(x => player.forget(x.it.id));
  change(P => { takeOut(P, ids, !cfg.magnet && !ripple); for (const k of ['overlays', 'texts', 'audios', 'fxs']) P[k] = (P[k] || []).filter(x => !ids.has(x.id)); }); clearChoice(); if (at != null) player.seek(Math.max(0, Math.min(at, totalDur(S.P) - 1 / 30))); return true;
}
let clip = null, look = null;
export const hasClip = () => !!clip, hasLook = () => !!look, clipCount = () => (clip ? clip.length : 0), lookNow = () => look, setLook = l => { look = l; };
export function copy() {
  const L = items(); if (!L.length) return toast('Choose something on the timeline first'); const t0 = Math.min(...L.map(x => startOf(x.it)));
  clip = L.map(x => ({ kind: x.kind, off: startOf(x.it) - t0, it: copyOf(x.it) })); toast(L.length > 1 ? L.length + ' items copied' : 'Copied');
}
export function cut() { if (!items().length) return copy(); copy(); remove(true); }
/** where a clip dropped at second t goes in the main track */
export function slotAt(t, skip = new Set()) { const L = layout(S.P).filter(l => !skip.has(l.clip.id)); let i = 0; for (const l of L) if (t > l.start + l.dur / 2) i++; return i; }
export function paste(at = S.t) {
  if (!clip) return toast('Nothing copied yet'); const ids = [], grp = new Map();
  const fresh = x => { const it = copyOf(x.it); it.id = uid(); if (it.grp) { if (!grp.has(it.grp)) grp.set(it.grp, uid()); it.grp = grp.get(it.grp); } ids.push(it.id); return it; };
  change(P => {
    let i = slotAt(at); for (const x of clip) { const it = fresh(x); if (x.kind === 'clip') P.clips.splice(i++, 0, it); else { it.start = +(at + x.off).toFixed(4); delete it.tr; delete it.ly; P[LISTS[x.kind]].push(it); } }
  }, 'project'); choose(ids);
}
export function duplicate() {
  const L = items(); if (!L.length) return toast('Choose something on the timeline first'); const ids = [], end = Math.max(...L.map(x => startOf(x.it) + lenOf(x.it))), t0 = Math.min(...L.map(x => startOf(x.it)));
  change(P => { for (const x of L) { const it = copyOf(x.it); it.id = uid(); delete it.grp; ids.push(it.id); const l = P[LISTS[x.kind]], i = l.findIndex(q => q.id === x.it.id); if (x.kind !== 'clip') it.start = +(end + x.it.start - t0).toFixed(4); l.splice(i + 1, 0, it); } }, 'project'); choose(ids);
}
// the look of one clip on others: everything except what it shows, its place in time and its own cut
const OWN = new Set(['id', 'media', 'type', 'in', 'out', 'start', 'dur', 'speed', 'sc', 'kind', 'text', 'sub', 'name', 'img', 'lottie', 'pro', 'grp', 'tr', 'lk', 'hd', 'mt', 'gap', 'reverse', 'stab', 'cleanMedia', 'denoise', 'voiceMode', 'slowm', 'cam', 'trk', 'wt', 'caption', 'capG', 'kf', 'heal', 'trans']);
export function copyLook() { const L = items(); if (!L.length) return toast('Choose a clip first'); const x = L[L.length - 1]; look = { text: x.kind === 'text', audio: x.kind === 'audio', v: Object.fromEntries(Object.entries(copyOf(x.it)).filter(([k]) => !OWN.has(k))) }; toast('Look copied. Choose other clips and Paste attributes'); }
export function pasteLook() {
  if (!look) return toast('Copy the attributes of a clip first'); const L = items().filter(x => (x.kind === 'text') === look.text); if (!L.length) return toast('Choose clips of the same kind first');
  change(() => { for (const { kind, it } of L) { if ((kind === 'audio') !== look.audio) { for (const k of ['volume', 'fadeIn', 'fadeOut', 'chan']) if (look.v[k] != null) it[k] = look.v[k]; continue; } Object.assign(it, copyOf(look.v)); } }); player.refresh(); toast('Look pasted');
}

// ---------- group ----------
export function group() { const L = items(); if (L.length < 2) return toast('Choose two or more things first (Ctrl + click)'); const g = uid(); change(() => L.forEach(x => { x.it.grp = g; })); toast('Grouped'); }
export function ungroup() { const L = items().filter(x => x.it.grp); if (!L.length) return toast('This is not a group'); change(() => L.forEach(x => { delete x.it.grp; })); toast('Group opened'); }

// ---------- cutting ----------
function splitIn(P, kind, it, t) { // → the right half, or null when the playhead is not inside
  const st = kind === 'clip' ? layout(P).find(l => l.clip.id === it.id).start : it.start, d = lenOf(it), a = t - st; if (a < 0.05 || a > d - 0.05) return null;
  const B = copyOf(it), list = P[LISTS[kind]]; B.id = uid();
  if (kind === 'text') { B.start = t; B.dur = d - a; it.dur = a; if (B.kf) B.kf = kfShift(B.kf, a); if (it.wt) { const n = it.wt.filter(w => w * d < a).length, w = it.text.split(/\s+/); if (it.caption && w.length === it.wt.length && n && n < w.length) { it.text = w.slice(0, n).join(' '); B.text = w.slice(n).join(' '); B.wt = it.wt.slice(n).map(q => Math.max(0, (q * d - a) / (d - a))); it.wt = it.wt.slice(0, n).map(q => Math.min(1, q * d / a)); } } }
  else { cutAt(it, B, a); if (kind !== 'clip') B.start = t; else { B.trans = it.trans; it.trans = { type: 'none', dur: 0.5 }; } it.fadeOut = 0; B.fadeIn = 0; }
  if (it.anim) { it.anim = { ...it.anim, out: 'none' }; B.anim = { ...B.anim, in: 'none' }; }
  list.splice(list.findIndex(x => x.id === it.id) + 1, 0, B); return B;
}
const under = t => all().filter(x => !x.it.lk && t > x.start + 0.05 && t < x.end - 0.05);
/** ids: only these; none = the chosen ones, or the main clip under the playhead */
export function split(t = S.t, ids) {
  let L = under(t); const c = ids || chosen(); if (c.length) L = L.filter(x => c.includes(x.it.id)); else L = L.filter(x => x.kind === 'clip');
  if (!L.length) return toast('Move the playhead to the middle of a clip'); let last = null; change(P => { for (const x of L) last = splitIn(P, x.kind, x.it, t) || last; }); if (last && c.length) choose([last.id]);
}
/** many cuts in one clip (Split scenes) */
export function splitMany(id, times) { const it = findItem(id), kind = kindOf(id); let n = 0; if (it) change(P => { for (const t of [...times].sort((a, b) => b - a)) if (splitIn(P, kind, it, t)) n++; }); return n; }
export function splitAll(t = S.t) { const L = under(t); if (!L.length) return toast('Nothing to split here'); change(P => L.forEach(x => splitIn(P, x.kind, x.it, t))); }
/** takes away the part left (−1) or right (+1) of the playhead */
export function trimTo(side) {
  const c = chosen(), t = S.t; let L = under(t).filter(x => (c.length ? c.includes(x.it.id) : x.kind === 'clip')); if (!L.length) return toast('Move the playhead to the middle of a clip');
  const mainStart = L.filter(x => x.kind === 'clip').map(x => x.start)[0];
  change(P => { for (const x of L) { const B = splitIn(P, x.kind, x.it, t); if (!B) continue; const l = P[LISTS[x.kind]], gone = side < 0 ? x.it : B; if (side < 0) { if (B.anim) B.anim.in = 'none'; } l.splice(l.indexOf(gone), 1); if (side > 0 && x.kind === 'clip') x.it.trans = B.trans; else if (side < 0 && c.includes(x.it.id)) { M.delete(x.it.id); M.add(B.id); if (S.sel && S.sel.id === x.it.id) S.sel.id = B.id; } } });
  if (side < 0 && mainStart != null) player.seek(mainStart);
}
/** cuts pieces of time out of the whole project (Transcript, filler words). parts = [[from, to]…] on the timeline */
export function cutTimes(parts) {
  const R = parts.map(p => [...p]).sort((a, b) => a[0] - b[0]).reduce((o, p) => { const l = o[o.length - 1]; if (l && p[0] <= l[1] + 0.03) l[1] = Math.max(l[1], p[1]); else o.push(p); return o; }, []).filter(p => p[1] - p[0] > 0.03).reverse(); if (!R.length) return 0;
  const link = S.P.link; let gone = 0;
  change(P => {
    P.link = false; // everything is moved right here
    for (const [a, b] of R) {
      const d = b - a; gone += d;
      for (const k of ['clip', 'overlay', 'text', 'audio', 'fx']) for (const t of [b, a]) for (const it of [...(P[LISTS[k]] || [])]) splitIn(P, k, it, t);
      const inside = (s, e) => s >= a - 0.051 && e <= b + 0.051 && e - s > 0;
      const dead = new Set(layout(P).filter(l => inside(l.start, l.end)).map(l => l.clip.id)); P.clips = P.clips.filter(c => !dead.has(c.id));
      for (const k of ['overlays', 'texts', 'audios', 'fxs']) { P[k] = (P[k] || []).filter(x => !inside(x.start, x.start + lenOf(x))); for (const x of P[k]) if (x.start >= b - 0.051) x.start = +Math.max(0, x.start - d).toFixed(4); }
      P.beats = (P.beats || []).filter(q => q < a || q > b).map(q => (q > b ? q - d : q)); if (P.script) P.script = P.script.filter(w => !(w.s >= a - 0.02 && w.e <= b + 0.02)).map(w => (w.s >= b - 0.02 ? { ...w, s: w.s - d, e: w.e - d } : w)); P.marks = (P.marks || []).filter(q => q.t < a || q.t > b).map(q => (q.t > b ? { ...q, t: q.t - d } : q));
    }
  }, 'project'); if (link) S.P.link = true; clearChoice(); player.seek(Math.min(S.t, totalDur(S.P))); return gone;
}

// ---------- lock · hide · mute · markers · small moves ----------
export function flag(k, ids, v) { change(() => ids.map(findItem).filter(Boolean).forEach(it => { if (v) it[k] = true; else delete it[k]; })); player.refresh(); }
export function flip(k, ids = chosen()) { const L = ids.map(findItem).filter(Boolean); if (!L.length) return toast('Choose a clip first'); const v = !L.every(x => x[k]); flag(k, ids, v); if (k === 'hd') toast(v ? 'Clip switched off' : 'Clip switched on'); }
export const COLORS = ['#e11d48', '#f59e0b', '#22c55e', '#06b6d4', '#a855f7', '#f8fafc'];
export function marker(t = S.t) { const m = (S.P.marks || []).find(q => Math.abs(q.t - t) < 0.04); if (m) return change(P => { P.marks = P.marks.filter(q => q !== m); }); change(P => { P.marks = [...(P.marks || []), { t: +t.toFixed(3), n: '', c: COLORS[0] }].sort((a, b) => a.t - b.t); }); }
export function nudge(dt) { const L = items().filter(x => x.kind !== 'clip'); if (!L.length) return; const m = Math.min(...L.map(x => x.it.start)), d = Math.max(-m, dt); if (d) change(() => L.forEach(x => { x.it.start = +(x.it.start + d).toFixed(4); })); }
export function volumeOf() { return items().filter(x => x.kind !== 'text'); }
/** the source second a clip shows at the playhead */
export const srcHere = it => srcOf(it, S.t - startOf(it));

// ---------- moving main clips · from the main track to a layer and back · adding from the library ----------
/** puts main clips (ids) at second t. Magnet on: they close up; off: an empty place stays where they were and before them */
export function moveMain(ids, t) {
  const S0 = new Set(ids), L = S.P.clips.filter(c => S0.has(c.id)); if (!L.length) return;
  change(P => {
    if (cfg.magnet || !hole) { const i = slotAt(t, S0); const rest = P.clips.filter(c => !S0.has(c.id)); rest.splice(i, 0, ...L); P.clips = rest; }
    else { takeOut(P, S0, true); putMain(P, L, t); }
    P.clips.forEach((c, i) => { if (i === P.clips.length - 1 && c.trans && c.trans.type !== 'none') c.trans = { type: 'none', dur: 0.5 }; });
  });
}
function putMain(P, L, t) { // magnet off: exactly at t when that place is free
  const lay = layout(P), end = lay.length ? lay[lay.length - 1].end : 0, need = L.reduce((a, c) => a + clipDur(c), 0);
  if (t > end + 0.04 && hole) { P.clips.push(gapClip(t - end), ...L); return; }
  const g = lay.find(l => l.clip.gap && t >= l.start - 0.05 && t < l.end); let i;
  if (g) { const a = Math.max(0, t - g.start), z = g.end - t - need, n = [...(a > 0.05 ? [gapClip(a)] : []), ...L, ...(z > 0.05 ? [gapClip(z)] : [])]; P.clips.splice(g.i, 1, ...n); return; }
  i = lay.filter(l => t > l.start + l.dur / 2).length; P.clips.splice(i, 0, ...L);
}
export function mainToLayer(id, t, tr) { const it = findItem(id); if (!it || it.gap) return; change(P => { takeOut(P, new Set([id]), !cfg.magnet); const o = { ...it, start: +Math.max(0, t).toFixed(4) }; if (tr != null) o.tr = tr; o.trans = { type: 'none', dur: 0.5 }; P.overlays.push(o); P.overlays = P.overlays.map((x, i) => [x, i]).sort((a, b) => (a[0].tr ?? 0) - (b[0].tr ?? 0) || a[1] - b[1]).map(q => q[0]); }); choose([id]); }
export function layerToMain(id, t) { const it = findItem(id); if (!it) return; change(P => { P.overlays = P.overlays.filter(x => x.id !== id); const c = { ...it }; delete c.start; delete c.tr; if (cfg.magnet || !hole) P.clips.splice(slotAt(t), 0, c); else putMain(P, [c], t); }); choose([id]); }
/** a file of the library on the timeline. lane: 'clip' | 'overlay' | 'audio' */
export async function addMedia(mid, t = S.t, lane, tr) {
  const m = media.get(mid); if (!m) return; const { newClip } = await import('./tools.js'); let id;
  if (m.kind === 'audio') { if (!m.dur) return toast('No sound found in this file'); const a = { id: uid(), media: mid, start: +Math.max(0, t).toFixed(4), in: 0, out: m.dur, speed: 1, volume: 1, fadeIn: 0, fadeOut: 0 }; if (lane === 'audio' && tr != null) a.tr = tr; id = a.id; change(P => P.audios.push(a), 'project'); }
  else { const c = newClip(m); id = c.id; if (lane === 'overlay') { c.start = +Math.max(0, t).toFixed(4); if (tr != null) c.tr = tr; change(P => P.overlays.push(c), 'project'); } else change(P => { if (cfg.magnet || !hole) P.clips.splice(slotAt(t), 0, c); else putMain(P, [c], t); }, 'project'); }
  choose([id]); return id;
}
