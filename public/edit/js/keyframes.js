// MY ROSE BD Editing — Keyframes (owner, Dec 24 2026 17:51: the ◇+ button of CapCut's play bar).
// A keyframe remembers place, size, rotation and opacity of the selected picture / video / text at one moment. Between two
// keyframes the item moves smoothly from one to the other. Once an item has a keyframe, any change made at another moment
// adds a keyframe there by itself (same as CapCut). Time is kept in the clip's own time, so trim, split and speed stay right.
// it.kf = [{ t, x, y, s, r, o }]   t = source second for clips / overlays, second from its start for texts
import { srcOf, ltOf, avgRate } from './speedcurve.js'; // 🔒 Dec 25 2026
import { ease } from './keycurve.js'; // 🔒 Dec 26 2026 15:53: curves between two keyframes
import { S, selected, layout, clipDur, change } from './store.js';

const isText = it => it.kind === 'text' || it.kind === 'sticker';
const NEAR = 0.07; // seconds on the timeline that count as "on" a keyframe
const srcAt = (it, lt) => (isText(it) ? lt : srcOf(it, lt)); // speedcurve.js
const localOf = (it, t) => (isText(it) ? t : ltOf(it, t));
const lenOf = it => (isText(it) ? it.dur : clipDur(it));
export function startOfItem(it) { const l = layout(S.P).find(x => x.clip === it || x.clip.id === it.id); return l ? l.start : it.start || 0; }

// Dec 25 2026: a keyframe also remembers the volume (v) and the Adjust sliders (g)
const GK = ['temp', 'tint', 'sat', 'exp', 'con', 'hi', 'sh', 'wt', 'bk', 'bri', 'shp', 'cla', 'par', 'fade', 'vig'];
const more = it => { if (isText(it)) return {}; const o = { v: it.volume ?? 1 }; if (it.gr) { o.g = {}; for (const k of GK) if (it.gr[k]) o.g[k] = it.gr[k]; } return o; };
const same = (a, b) => (a.v ?? 1) === (b.v ?? 1) && GK.every(k => ((a.g || {})[k] || 0) === ((b.g || {})[k] || 0));
const read = it => Object.assign(more(it), read0(it));
const read0 = it => { const tf = it.tf || {}; return isText(it) ? { x: it.x ?? 0.5, y: it.y ?? 0.5, s: it.size || 80, r: it.rot || 0, o: it.opacity ?? 1 } : { x: tf.x || 0, y: tf.y || 0, s: tf.scale ?? 1, r: tf.rot || 0, o: it.opacity ?? 1 }; };
function write(it, v) { if (isText(it)) { it.x = v.x; it.y = v.y; it.size = v.s; it.rot = v.r; } else { if (!it.tf) it.tf = {}; it.tf.x = v.x; it.tf.y = v.y; it.tf.scale = v.s; it.tf.rot = v.r; } it.opacity = v.o; if (v.v != null && !isText(it)) it.volume = v.v; if (v.g) { it.gr = { ...it.gr }; for (const k of GK) it.gr[k] = v.g[k] || 0; } }
function valueAt(kf, t) {
  if (t <= kf[0].t) return kf[0]; const z = kf[kf.length - 1]; if (t >= z.t) return z;
  let i = 1; while (kf[i].t < t) i++;
  const a = kf[i - 1], b = kf[i], p = ease(a.e, (t - a.t) / Math.max(1e-6, b.t - a.t)), m = k => a[k] + (b[k] - a[k]) * p;
  const q = { x: m('x'), y: m('y'), s: m('s'), r: m('r'), o: m('o') }; if (a.e) { q.o = Math.max(0, Math.min(1, q.o)); q.s = Math.max(1e-3, q.s); }
  if (a.v != null || b.v != null) { const va = a.v ?? b.v, vb = b.v ?? a.v; q.v = +Math.max(0, va + (vb - va) * p).toFixed(4); }
  if (a.g || b.g) { q.g = {}; const ga = a.g || {}, gb = b.g || {}; for (const k of GK) { const z = (ga[k] || 0) + ((gb[k] || 0) - (ga[k] || 0)) * p; if (z) q.g[k] = +z.toFixed(2); } }
  return q;
}
/** the item as it looks at local second lt (used by the renderer: preview and export) */
export function kfItem(it, lt) {
  if (!it.kf || !it.kf.length) return it;
  const c = { ...it }; if (it.tf) c.tf = { ...it.tf };
  write(c, valueAt(it.kf, srcAt(it, lt))); return c;
}
const differs = (a, b) => Math.abs(a.x - b.x) > 1e-4 || Math.abs(a.y - b.y) > 1e-4 || Math.abs(a.s - b.s) > 1e-4 * Math.max(1, b.s) || Math.abs(a.r - b.r) > 0.01 || Math.abs(a.o - b.o) > 1e-3;
function put(it, t, v) {
  const near = NEAR * (isText(it) ? 1 : avgRate(it)), k = it.kf.find(q => Math.abs(q.t - t) < near);
  if (k) Object.assign(k, v); else { it.kf.push({ t: +t.toFixed(4), ...v }); it.kf.sort((a, b) => a.t - b.t); }
}
// before every preview picture: a change made at this moment goes into a keyframe; otherwise the settings follow the playhead
let last = { it: null, t: 0 };
export function kfTick(playing) {
  const it = S.P && selected(); if (!it || !it.kf || !it.kf.length || playing) { last.it = null; return; }
  const lt = Math.max(0, Math.min(lenOf(it), S.t - startOfItem(it))), t = srcAt(it, lt), v = valueAt(it.kf, t);
  if (last.it === it && Math.abs(last.t - t) < 1e-4) { const n = read(it); if (differs(n, v) || !same(n, v)) put(it, t, n); } else write(it, v);
  last = { it, t };
}
/** can the selected item take keyframes, and is the playhead on one? → null | 'add' | 'remove' */
export function kfState() {
  const it = S.P && selected(); if (!it) return null; // Dec 25 2026: sounds too (volume)
  return onKey(it) ? 'remove' : 'add';
}
const onKey = it => { const lt = S.t - startOfItem(it); return (it.kf || []).find(k => Math.abs(localOf(it, k.t) - lt) < NEAR); };
/** the ◇ button. Returns a message for the toast */
export function kfToggle() {
  const it = selected(); if (!it) return '';
  const lt = S.t - startOfItem(it); if (lt < -0.02 || lt > lenOf(it) + 0.02) return 'Move the playhead onto this clip';
  const k = onKey(it), n = (it.kf || []).length;
  change(() => {
    last.it = null; // the settings follow the keyframes that are left, no new one is made from the old look
    if (k) { it.kf = it.kf.filter(q => q !== k); if (!it.kf.length) delete it.kf; }
    else { const v = read(it); it.kf = it.kf || []; put(it, srcAt(it, Math.max(0, Math.min(lenOf(it), lt))), v); }
  });
  return k ? 'Keyframe removed' : n ? 'Keyframe added' : 'Keyframe added. Move ahead and change position or size';
}
/** a text whose start moved by d seconds while its content stayed (left trim, split) */
export const kfShift = (kf, d) => (kf ? kf.map(k => ({ ...k, t: +(k.t - d).toFixed(4) })) : kf);
/** little diamonds on the timeline blocks; a tap jumps to that moment */
export function kfMarks(inner, pps, jump) {
  const P = S.P;
  for (const it of [...P.clips, ...P.overlays, ...P.texts, ...(P.fxs || [])]) {
    if (!it.kf || !it.kf.length) continue; const b = inner.querySelector(`.blk[data-id="${it.id}"]`); if (!b) continue;
    for (const k of it.kf) {
      const lt = localOf(it, k.t); if (lt < -0.02 || lt > lenOf(it) + 0.02) continue;
      const m = document.createElement('i'); m.className = 'kfd'; m.style.left = lt * pps + 'px';
      const x = lt * pps, w = lenOf(it) * pps; // at the very edge the trim handle keeps the finger
      if (b.classList.contains('sel') && x > 22 && x < w - 22) { m.addEventListener('pointerdown', e => e.stopPropagation()); m.addEventListener('click', e => { e.stopPropagation(); jump(Math.max(0, startOfItem(it) + lt)); }); } else m.style.pointerEvents = 'none';
      b.appendChild(m);
    }
  }
}

/** volume keyframes of a clip as [[local second, factor of its volume], …] for the finished sound, or null */
export function kfVolume(it, dur) {
  const K = (it.kf || []).filter(k => k.v != null); if (!K.length || K.every(k => k.v === (it.volume ?? 1))) return null; const b = Math.max(1e-6, it.volume ?? 1);
  const o = K.flatMap((k, i) => { const n = K[i + 1], q = [[localOf(it, k.t), k.v / b]]; if (k.e && n && n.v !== k.v) for (let j = 1; j < 12; j++) q.push([localOf(it, k.t + (n.t - k.t) * j / 12), Math.max(0, k.v + (n.v - k.v) * ease(k.e, j / 12)) / b]); return q; }).sort((p, q) => p[0] - q[0]).filter(q => q[0] <= dur + 0.05); if (!o.length) return null; if (o[0][0] > 0.001) o.unshift([0, o[0][1]]); return o;
}

// ---------- 🔒 Dec 26 2026 15:53: one keyframe at a time (right click on a computer, Graphs on the phone) ----------
/** the two keyframes around second t of the timeline (or the ones that begin at keyframe time k0) → { a, b, t0, t1 } */
export function segment(it, t, k0) {
  const K = it.kf || []; if (K.length < 2) return null; const st = startOfItem(it), at = k => st + localOf(it, k.t); let i = k0 != null ? K.findIndex(k => Math.abs(k.t - k0) < 1e-3) : K.filter(k => (it.reverse ? at(k) >= t - NEAR : at(k) <= t + NEAR)).length - 1;
  i = Math.max(0, Math.min(K.length - 2, i)); const q = [at(K[i]), at(K[i + 1])].sort((x, y) => x - y); return { a: K[i], b: K[i + 1], t0: Math.max(0, q[0]), t1: q[1] };
}
/** the keyframe under second t, not further than near seconds */
export function keyAt(it, t, near = NEAR) { const st = startOfItem(it); let b = null, bd = near; for (const k of it.kf || []) { const d = Math.abs(st + localOf(it, k.t) - t); if (d < bd) { bd = d; b = k; } } return b; }
/** the moment of the keyframe before (-1) or after (1) the playhead, or null */
export function kfNext(it, d) { if (!it || !it.kf) return null; const st = startOfItem(it), T = it.kf.map(k => st + localOf(it, k.t)).filter(q => (d > 0 ? q > S.t + 0.02 : q < S.t - 0.02)); return T.length ? Math.max(0, d > 0 ? Math.min(...T) : Math.max(...T)) : null; }
/** after a curve was changed: the clip takes its place from the curve, no new keyframe is made from the old place */
export const kfForget = () => { last.it = null; };
let kept = null; export const hasKey = () => !!kept;
export function kfCopy(k) { kept = JSON.parse(JSON.stringify(k)); delete kept.t; }
export function kfPaste(it) { if (!kept || !it || ('g' in kept || 'v' in kept) === isText(it)) return false; const lt = S.t - startOfItem(it); if (lt < -0.02 || lt > lenOf(it) + 0.02) return false; change(() => { last.it = null; it.kf = it.kf || []; put(it, srcAt(it, Math.max(0, Math.min(lenOf(it), lt))), JSON.parse(JSON.stringify(kept))); }); return true; }
export function kfDelete(it, k) { change(() => { last.it = null; it.kf = it.kf.filter(q => q !== k); if (!it.kf.length) delete it.kf; }); }
