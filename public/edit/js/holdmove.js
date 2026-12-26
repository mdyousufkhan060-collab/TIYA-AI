// 🔒 Dec 25 2026 18:16 (owner): press a piece on the phone's timeline for a moment (less than a second), then take it left or right. Own file.
// Main track: the pieces become small squares, the held one goes to its new place and the others make room. Text, voice, music, stickers and
// overlays: the held one moves along the time and stops softly at the playhead and at cuts. A quick swipe still only scrolls.
import { S, media, layout, clipDur, findItem, snapshot, change, scheduleSave, emit, select } from './store.js';
import { lanesOf, toLane, MAX_LANE } from './lanes.js'; // 🔒 Dec 26 2026 15:42: up and down
import { mates } from './multi.js'; import { layerToMain } from './deskops.js'; // 🔒 Dec 26 2026 15:53: a group moves together; an overlay can go into the main track
import { srcOf } from './speedcurve.js';
import { frameAt } from './strip.js';
import * as player from './player.js';

const HOLD = 230, SLIP = 9, TILE = 58, LIST = { clip: 'clips', overlay: 'overlays', text: 'texts', audio: 'audios', fx: 'fxs' };
let T = null, H = null, wait = null, late = false; // T: the timeline's own numbers · H: what is held now
/** true while a piece is in the hand: the timeline is not drawn again and does not move the video */
export const held = () => !!H;
/** the timeline wanted to draw itself: do it after the hand has let go */
export const later = () => { late = true; };
const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch { /* no motor */ } };
const lenOf = (k, x) => (k === 'text' ? x.dur : clipDur(x));

export function initHold(t) {
  T = t; const { sc } = T, off = () => { if (wait) { clearTimeout(wait.t); wait = null; } };
  sc.addEventListener('pointerdown', e => {
    if (H) return; off(); const b = e.target.closest && e.target.closest('.blk'); if (!b || !b.dataset.id || !LIST[b.dataset.kind] || e.button > 0 || !e.isPrimary || e.target.closest('.hl,.hr,.kfd')) return;
    wait = { id: e.pointerId, x: e.clientX, y: e.clientY, s: sc.scrollLeft, t: setTimeout(() => { const w = wait; wait = null; if (Math.abs(sc.scrollLeft - w.s) < 3) lift(b, w); }, HOLD) };
  });
  sc.addEventListener('pointermove', e => { if (wait && e.pointerId === wait.id && Math.hypot(e.clientX - wait.x, e.clientY - wait.y) > SLIP) off(); if (H && e.pointerId === H.p) { H.x = e.clientX; H.y = e.clientY; if (Math.abs(H.x - H.x0) > 4) H.moved = true; if (Math.abs(H.y - H.y0) > 8) H.up = true; } });
  sc.addEventListener('pointerdown', e => { if (!e.isPrimary) off(); }, true); // a second finger zooms
  const end = e => { off(); if (H && e.pointerId === H.p) drop(e.type === 'pointercancel'); }; for (const n of ['pointerup', 'pointercancel']) { sc.addEventListener(n, end); addEventListener(n, end); }
  sc.addEventListener('touchmove', e => { if (H && e.cancelable) e.preventDefault(); }, { passive: false });
  sc.addEventListener('contextmenu', e => { if (H || wait || e.pointerType === 'touch') e.preventDefault(); });
  sc.addEventListener('click', e => { if (performance.now() < quiet) { e.stopPropagation(); e.preventDefault(); } }, true); // letting go is not a tap
}
let quiet = 0;

function lift(b, w) {
  const kind = b.dataset.kind, it = findItem(b.dataset.id); if (!it || it.lk || (kind === 'clip' && S.P.clips.length < 2)) return;
  if (player.isPlaying()) player.pause(); buzz(14); H = { kind, it, b, p: w.id, x: w.x, x0: w.x, y: w.y, y0: w.y, moved: false, up: false }; try { T.sc.setPointerCapture(w.id); } catch { /* a mouse that is already up */ }
  kind === 'clip' ? liftClip() : liftItem(); H.raf = requestAnimationFrame(tick);
}
function tick() { if (!H) return; H.kind === 'clip' ? moveClip() : moveItem(); H.raf = requestAnimationFrame(tick); }
// near the edge the track runs on by itself, faster at the very edge
const edge = () => { const r = T.sc.getBoundingClientRect(), l = r.left + 44 - H.x, q = H.x - (r.right - 44); return H.moved ? (l > 0 ? -Math.min(1, l / 44) : q > 0 ? Math.min(1, q / 44) : 0) * 11 : 0; };

// ---------- main track ----------
function liftClip() {
  const L = layout(S.P), i = L.findIndex(l => l.clip.id === H.it.id), r = T.sc.getBoundingClientRect(), top = T.rowTop() - T.sc.scrollTop, h = T.rowH(), box = document.createElement('div');
  box.className = 'hm'; box.style.cssText = `top:${top - 6}px;height:${h + 12}px`;
  H.tiles = L.map((l, k) => { const m = media.get(l.clip.media) || {}, d = document.createElement('i'), src = (m.kind === 'video' && frameAt(m, srcOf(l.clip, l.dur / 2))) || m.thumb || ''; d.style.width = d.style.height = h + 'px'; if (/^(data:image|blob:)/.test(src)) d.style.backgroundImage = `url('${src}')`; d.innerHTML = `<b>${l.dur < 10 ? l.dur.toFixed(1) : Math.round(l.dur)}s</b>`; if (k === i) d.className = 'on'; box.appendChild(d); return d; });
  T.host.appendChild(box); T.host.classList.add('hm-on'); H.box = box; H.from = H.to = i; H.w = h + (TILE - 52); H.left = H.x - r.left - (i + 0.5) * H.w; H.r = r; place();
}
function place() { const { tiles, from, to, w, left } = H; tiles.forEach((d, k) => { if (k === from) { d.style.transform = `translateX(${H.x - H.r.left - (w - 6) / 2}px) scale(1.12)`; return; } const at = k < from ? (k >= to ? k + 1 : k) : k <= to ? k - 1 : k; d.style.transform = `translateX(${left + at * w}px)`; }); }
function moveClip() {
  const e = edge(), n = H.tiles.length; if (e) { const lo = Math.min(H.r.width / 2 - n * H.w, 0), hi = Math.max(H.r.width / 2, 0); H.left = Math.max(lo, Math.min(hi, H.left - e)); }
  const to = Math.max(0, Math.min(n - 1, Math.floor((H.x - H.r.left - H.left) / H.w))); if (to !== H.to) { H.to = to; buzz(6); } place();
}

// ---------- text, stickers, sounds, overlays ----------
function liftItem() {
  const { it, kind, b } = H, P = S.P, L = layout(P), cuts = new Set([0, S.t]); for (const l of L) { cuts.add(l.start); cuts.add(l.end); } for (const x of P[LIST[kind]]) if (x !== it) { cuts.add(x.start); cuts.add(x.start + lenOf(kind, x)); }
  H.cuts = [...cuts]; H.s0 = it.start; H.mates = mates(it).map(x => ({ it: x, s: x.start, b: T.inner.querySelector(`.blk[data-id="${x.id}"]`) })); H.min = Math.max(0, ...H.mates.map(m => H.s0 - m.s)); H.sl = T.sc.scrollLeft; H.end = L.length ? L[L.length - 1].end : Infinity; H.snap = null; b.classList.add('lift'); const line = document.createElement('div'); line.className = 'hm-line'; T.inner.appendChild(line); H.line = line;
  // up and down: the lanes show while the piece is in the hand (lanes.js)
  H.l0 = H.lane = lanesOf(P).at.get(it.id) || 0; H.top0 = b.offsetTop; H.st = T.sc.scrollTop; H.ih = T.inner.offsetHeight; const bed = document.createElement('div'); bed.className = 'hm-bed'; T.inner.insertBefore(bed, T.inner.firstChild); H.bed = bed;
}
function moveLane() {
  const r = T.sc.getBoundingClientRect(), h = T.laneH(), dn = H.y - (r.bottom - 30), up = r.top + 46 - H.y, v = dn > 0 ? Math.min(1, dn / 30) : up > 0 ? -Math.min(1, up / 30) : 0;
  if (v) { const room = T.laneTop() + (MAX_LANE + 1) * h; if (v > 0 && T.sc.scrollTop + r.height > T.inner.offsetHeight - h && T.inner.offsetHeight < room) T.inner.style.height = T.inner.offsetHeight + h + 'px'; T.sc.scrollTop += v * 7; }
  const dy = H.y - H.y0 + T.sc.scrollTop - H.st, lane = Math.max(0, Math.min(MAX_LANE, Math.round((H.top0 + dy - T.laneTop()) / h))); H.b.style.top = Math.max(T.laneTop() - 6, H.top0 + dy) + 'px';
  const y = H.y - r.top + T.sc.scrollTop, main = H.kind === 'overlay' && !H.mates.length && y < T.rowTop() + T.rowH() + 2; if (main) H.b.style.top = Math.max(2, H.top0 + dy) + 'px'; if (main !== !!H.main) { H.main = main; buzz(10); }
  if (lane !== H.lane) { H.lane = lane; buzz(6); } H.bed.style.cssText = main ? `display:block;top:${T.rowTop() - 3}px;height:${T.rowH() + 6}px` : `display:block;top:${T.laneTop() + lane * h - 2}px;height:${h}px`; H.bed.classList.toggle('mn', main);
}
function moveItem() {
  if (H.up) moveLane(); if (!H.moved) return; const { it, kind, b } = H, e = edge(), pps = T.pps(), len = lenOf(kind, it); if (e) T.sc.scrollLeft += e;
  let s = H.s0 + (H.x - H.x0 + T.sc.scrollLeft - H.sl) / pps, best = 8 / pps, at = null; for (const c of H.cuts) for (const q of [c, c - len]) { const d = Math.abs(s - q); if (d < best && q >= 0) { best = d; at = [q, c]; } }
  if (at) s = at[0]; s = Math.max(H.min, Math.min(s, H.end - Math.min(0.3, len))); const key = at ? at[1] : null; if (key !== H.snap) { H.snap = key; if (at) buzz(6); H.line.style.cssText = at ? `display:block;left:${T.pad() + at[1] * pps}px` : ''; }
  if (Math.abs(s - it.start) < 1e-4) return; if (!H.kept) { snapshot(); H.kept = true; } it.start = +s.toFixed(4); b.style.left = T.pad() + it.start * pps + 'px'; for (const m of H.mates) { m.it.start = +Math.max(0, m.s + it.start - H.s0).toFixed(4); if (m.b) m.b.style.left = T.pad() + m.it.start * pps + 'px'; } T.live();
}

function drop(cancel) {
  const h = H; cancelAnimationFrame(h.raf); if (h.kind !== 'clip' && !cancel) moveItem(); quiet = performance.now() + 350;
  try { T.sc.releasePointerCapture(h.p); } catch { /* already free */ }
  if (h.kind === 'clip') {
    H = null; T.host.classList.remove('hm-on'); h.box.remove();
    if (!cancel && h.to !== h.from) { change(P => { const [c] = P.clips.splice(h.from, 1); P.clips.splice(h.to, 0, c); }, 'project'); const l = layout(S.P).find(q => q.clip.id === h.it.id); if (l) player.seek(l.start + 0.01); buzz(10); }
    select('clip', h.it.id);
  } else {
    h.line.remove(); h.bed.remove(); h.b.classList.remove('lift');
    if (h.main && !cancel) { const at = h.it.start; if (h.kept) { h.it.start = h.s0; S.undo.pop(); } H = null; late = false; layerToMain(h.it.id, at); const l = layout(S.P).find(q => q.clip.id === h.it.id); if (l) player.seek(l.start + 0.01); buzz(10); select('clip', h.it.id); return T.render(); } if (h.up && !cancel && (h.lane !== h.l0 || h.kept)) { if (!h.kept) snapshot(); h.kept = true; toLane(S.P, h.it.id, h.lane); } const t = T.sc.scrollLeft / T.pps(), ran = Math.abs(T.sc.scrollLeft - h.sl) > 2; H = null; if (ran) player.seek(Math.max(0, t));
    if (h.kept) { scheduleSave(); emit('edit'); buzz(10); } select(h.kind, h.it.id);
  }
  late = false; T.render();
}
