// MY ROSE BD Editing — live preview: plays the timeline on a canvas, with sound, in sync.
import { kfTick } from './keyframes.js';
import { needsVision, processItem, visEl } from './vision.js';
import { S, media, layout, clipDur, totalDur, canvasSize, emit } from './store.js';
import { drawFrame } from './render.js';
import { endLen, fullDur } from './ending.js';
import { endPick, drawEnd } from './endcard.js';
import { holdStrips, stripFocus, loadedFrame } from './strip.js';

export const logo = new Image(); logo.src = '/edit/img/rose-white.png';
const logoB = new Image(); logoB.src = '/edit/img/rose-black.png';

const els = new Map();   // item id -> media element used by the preview
let canvas, ctx, raf = 0, playing = false, t0 = 0, now0 = 0, lastDraw = 0;
export const boxes = {};  // where texts/overlays were drawn (for dragging on the preview)

export function attach(cv) { canvas = cv; ctx = cv.getContext('2d'); fit(); }
export function isPlaying() { return playing; }

export function fit() {
  if (!canvas || !S.P) return;
  const host = canvas.parentElement; const r = host.getBoundingClientRect();
  const [w, h] = canvasSize(S.P, 1080);
  const k = Math.min(r.width / w, r.height / h);
  const cw = Math.max(10, Math.floor(w * k)), ch = Math.max(10, Math.floor(h * k));
  canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  draw();
}

function elFor(it) {
  const m = media.get(it.media); if (!m) return null;
  if (m.kind === 'image') return m.img || null;
  let e = els.get(it.id);
  if (!e || e._src !== m.url) {
    if (e) { try { e.pause(); } catch (x) {} }
    e = document.createElement(m.kind === 'audio' ? 'audio' : 'video');
    e.preload = 'auto'; e.playsInline = true; e.setAttribute('playsinline', ''); e.crossOrigin = 'anonymous';
    e.src = m.url; e._src = m.url;
    e.addEventListener('seeked', () => { e._shown = e.currentTime; if (playing) return; if (scrubbing) sync(S.t, false); draw(); });
    e.addEventListener('loadeddata', () => { if (!playing) draw(); });
    els.set(it.id, e);
  }
  return e;
}
export function forget(id) { const e = els.get(id); if (e) { try { e.pause(); e.removeAttribute('src'); e.load(); } catch (x) {} els.delete(id); } }

function items() {
  const P = S.P; const out = [];
  for (const l of layout(P)) out.push({ it: l.clip, start: l.start, dur: l.dur, main: true, tin: l.transIn, tout: l.transOut });
  for (const o of P.overlays) out.push({ it: o, start: o.start, dur: clipDur(o) });
  for (const a of P.audios) out.push({ it: a, start: a.start, dur: clipDur(a) });
  // Reduce noise ON: the picture keeps playing silent, the cleaned sound plays beside it
  for (const x of [...out]) if (x.it.denoise && x.it.cleanMedia && media.get(x.it.cleanMedia)) { out.push({ ...x, it: { ...x.it, id: x.it.id + '_c', media: x.it.cleanMedia, denoise: false } }); x.silent = true; }
  return out;
}
const srcTime = (it, lt) => it.reverse ? Math.max(it.in, it.out - lt * it.speed) : Math.min(it.out - 0.001, it.in + lt * it.speed);

function volAt(x, lt) {
  const it = x.it; let v = Math.min(1, it.volume ?? 1);
  if (it.fadeIn && lt < it.fadeIn) v *= lt / it.fadeIn;
  if (it.fadeOut && lt > x.dur - it.fadeOut) v *= Math.max(0, (x.dur - lt) / it.fadeOut);
  if (x.main && x.tin && lt < x.tin) v *= lt / x.tin;
  if (x.main && x.tout && lt > x.dur - x.tout) v *= Math.max(0, (x.dur - lt) / x.tout);
  return Math.max(0, Math.min(1, v));
}

// put every media element at the right moment for time t
function sync(t, hard) {
  for (const x of items()) {
    const m = media.get(x.it.media); if (!m || m.kind === 'image') continue;
    // only the clips near the playhead keep a video open: many open videos made the phone hang (Dec 24 2026)
    const lt = t - x.start, active = lt >= 0 && lt < x.dur, far = lt < 0 ? -lt : active ? 0 : lt - x.dur;
    if (far > (scrubbing ? 0.4 : 3)) { if (far > 8 && els.has(x.it.id)) forget(x.it.id); continue; }
    const e = elFor(x.it); if (!e) continue;
    if (!active) {
      if (!e.paused) e.pause();
      // the next clip waits on its first picture, so the cut is smooth
      if (lt < 0 && !scrubbing && !e.seeking && Math.abs(e.currentTime - srcTime(x.it, 0)) > 0.05) { try { e.currentTime = srcTime(x.it, 0); } catch (z) {} }
      continue;
    }
    const want = srcTime(x.it, lt);
    e.volume = x.silent ? 0 : volAt(x, lt); e.muted = e.volume <= 0.001;
    if (playing && !x.it.reverse) {
      const rate = Math.max(0.0625, Math.min(16, x.it.speed || 1));
      if (Math.abs(e.playbackRate - rate) > 0.001) e.playbackRate = rate;
      if (hard || Math.abs(e.currentTime - want) > 0.3) { try { e.currentTime = want; } catch (z) {} }
      if (e.paused) { const pr = e.play(); if (pr && pr.catch) pr.catch(() => {}); }
    } else {
      if (!e.paused) e.pause();
      // while the finger moves: one jump at a time, always to the newest place
      if (scrubbing && e.seeking) continue;
      if (Math.abs(e.currentTime - want) > (playing ? 0.06 : scrubbing ? 0.03 : 0.01)) { try { e.currentTime = want; } catch (z) {} }
    }
  }
}

export const drawn = new Set(); // called after every picture (corner buttons, cover page)
export function draw() { drawNow(); for (const f of drawn) f(); }
/** the picture at the playhead on another canvas (cover page) */
export function paint(c, W, H) { if (S.P) drawFrame(c, S.P, S.t, W, H, it => { const e = scrubEl(it, elFor(it)); return needsVision(it) ? visEl(it, e) : e; }, { logo }); }
function drawNow() {
  if (!ctx || !S.P) return;
  kfTick(playing); // keyframes: a change made now is kept at this moment
  for (const k in boxes) delete boxes[k];
  const total = totalDur(S.P), el = endLen(S.P);
  if (el && S.t >= total) { drawEnd(ctx, canvas.width, canvas.height, Math.min(1, (S.t - total) / el), endPick(S.P), logoB, logo); boxes._k = canvas.width / (parseFloat(canvas.style.width) || canvas.width); return; }
  drawFrame(ctx, S.P, S.t, canvas.width, canvas.height, it => { const e = scrubEl(it, elFor(it)); if (!needsVision(it)) return e; kickVision(it, e); return visEl(it, e); }, { boxes, logo });
  // remember canvas pixels -> css pixels factor for dragging
  boxes._k = canvas.width / (parseFloat(canvas.style.width) || canvas.width);
}

// Remove BG / Retouch / Auto reframe: process the current picture in the background, then draw again
const visBusy = new Set(), visKey = new Map();
function kickVision(it, e) {
  if (!e || visBusy.has(it.id)) return;
  const key = (e.currentTime != null ? e.currentTime.toFixed(2) : 'img') + '|' + JSON.stringify(it.vis);
  if (visKey.get(it.id) === key) return;
  visBusy.add(it.id);
  processItem(it, e, key).then(r => { visKey.set(it.id, key); visBusy.delete(it.id); if (r && !playing) draw(); }).catch(() => visBusy.delete(it.id));
}
function loop(ts) {
  if (!playing) return;
  const end = fullDur(S.P); holdStrips(600);
  S.t = t0 + (performance.now() - now0) / 1000;
  if (S.t >= end) { S.t = end; pause(); emit('time'); return; }
  sync(S.t, false);
  if (ts - lastDraw > 15) { draw(); lastDraw = ts; emit('time'); }
  raf = requestAnimationFrame(loop);
}
export function play() {
  if (!S.P || playing) return;
  const end = fullDur(S.P); if (end <= 0) return; endScrub();
  if (S.t >= end - 0.05) S.t = 0;
  playing = true; t0 = S.t; now0 = performance.now();
  sync(S.t, true); raf = requestAnimationFrame(loop); emit('play');
}
export function pause() {
  endScrub();
  playing = false; cancelAnimationFrame(raf);
  for (const e of els.values()) if (!e.paused) e.pause();
  sync(S.t, true); draw(); emit('play');
}
export function toggle() { playing ? pause() : play(); }
// ---------- the finger on the timeline (Dec 24 2026, owner: the picture must move with the finger) ----------
let scrubbing = false, scrubRaf = 0, scrubEnd = 0;
export const isScrubbing = () => scrubbing;
function endScrub() { clearTimeout(scrubEnd); cancelAnimationFrame(scrubRaf); scrubRaf = 0; scrubbing = false; }
export function scrub(t) {
  S.t = Math.max(0, Math.min(fullDur(S.P), t)); scrubbing = true; holdStrips(400); stripFocusAt(S.t);
  if (!scrubRaf) scrubRaf = requestAnimationFrame(() => { scrubRaf = 0; if (!scrubbing) return; sync(S.t, false); draw(); emit('time'); });
  clearTimeout(scrubEnd); scrubEnd = setTimeout(() => { endScrub(); sync(S.t, true); draw(); emit('time'); }, 160);
}
// a fast drag: until the phone has opened the exact picture, the nearest timeline picture of that second is shown
function scrubEl(it, e) {
  if (!scrubbing || !e || !e.duration || it.type === 'image' || needsVision(it)) return e;
  const s = startsAt(it), lt = S.t - s; if (lt < 0) return e;
  const want = srcTime(it, lt); if (Math.abs(e.currentTime - want) < 0.7 && !(e.seeking && Math.abs((e._shown ?? want) - want) > 0.7) && e.readyState >= 2) return e;
  return loadedFrame(media.get(it.media), want) || e;
}
function startsAt(it) { const l = layout(S.P).find(q => q.clip.id === it.id); return l ? l.start : it.start || 0; }
function stripFocusAt(t) { const l = layout(S.P).find(q => t >= q.start && t < q.end); if (l) stripFocus(srcTime(l.clip, t - l.start)); }

export function seek(t) {
  endScrub(); const end = fullDur(S.P);
  S.t = Math.max(0, Math.min(end, t));
  if (playing) { t0 = S.t; now0 = performance.now(); sync(S.t, true); }
  else { sync(S.t, true); draw(); }
  emit('time');
}
export function refresh() { sync(S.t, true); draw(); }
export function stopAll() { pause(); for (const id of [...els.keys()]) forget(id); }
// current picture of one video item at the playhead (for Freeze)
export function frameOf(it) { return elFor(it); }
