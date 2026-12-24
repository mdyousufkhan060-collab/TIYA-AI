// MY ROSE BD Editing — the pictures of a video on the timeline (like CapCut), taken on the device.
// Dec 24 2026 (owner: black after 48 s, blurred, hangs): sharp pictures (128 px high), one per second for any length, made
// only when nothing plays or moves, first the ones you are looking at. A new picture repaints only its own place.
import { media, emit } from './store.js';

const H = 128, jobs = new Map(); // media id → { v, want:Set, run }
let holdUntil = 0, focus = 0;
/** the player calls this while it plays or the finger moves: the phone's decoder belongs to the preview then */
export function holdStrips(ms = 500) { holdUntil = performance.now() + ms; }
export function stripFocus(t) { focus = t; }
const wait = ms => new Promise(r => setTimeout(r, ms));

function painted(v) {
  return new Promise(res => {
    let done = false; const f = () => { if (!done) { done = true; res(); } };
    if (v.requestVideoFrameCallback) { v.requestVideoFrameCallback(f); setTimeout(f, 350); } else setTimeout(f, 120);
  });
}
function seek(v, t) {
  return new Promise(res => {
    let done = false; const f = () => { if (done) return; done = true; v.removeEventListener('seeked', f); res(); };
    v.addEventListener('seeked', f); setTimeout(f, 3000);
    try { v.currentTime = t; } catch (e) { f(); }
  });
}
// true when the frame is (almost) all black — the phone had not painted it yet
export function isBlack(ctx, w, h) {
  try {
    const d = ctx.getImageData(0, 0, w, h).data; let s = 0, n = 0;
    for (let i = 0; i < d.length; i += 4 * 37) { s += d[i] + d[i + 1] + d[i + 2]; n++; }
    return s / Math.max(1, n) < 12;
  } catch (e) { return false; }
}
function stripOf(m) {
  if (!m.strip) { const step = m.dur <= 240 ? 1 : Math.max(1, m.dur / 240); m.strip = { step, n: Math.max(1, Math.ceil(m.dur / step)), url: [] }; }
  return m.strip;
}
async function run(m) {
  const j = jobs.get(m.id); if (!j || j.run) return; j.run = true;
  const s = stripOf(m), w = Math.max(2, Math.round(H * (m.w || 9) / (m.h || 16)));
  const c = document.createElement('canvas'); c.width = w; c.height = H; const ctx = c.getContext('2d', { willReadFrequently: true });
  let v = null, idle = 0, heldN = 0;
  try {
    while (idle < 12) {
      if (!media.has(m.id)) break;
      if (performance.now() < holdUntil || document.hidden) { if (v && ++heldN > 5) { v.onerror = null; v.removeAttribute('src'); v.load(); v = null; } await wait(200); continue; } // playing: give the phone's decoder back
      heldN = 0;
      // the nearest missing picture to the place you look at; then the rest of the video
      let best = -1, bd = Infinity; const at = focus / s.step;
      const scan = i => { if (i >= 0 && i < s.n && !s.url[i]) { const d = Math.abs(i - at); if (d < bd) { bd = d; best = i; } } };
      if (j.want.size) for (const i of j.want) { if (s.url[i]) j.want.delete(i); else scan(i); } else for (let i = 0; i < s.n; i++) scan(i);
      if (best < 0) { if (!j.want.size && s.url.filter(Boolean).length >= s.n) break; idle++; await wait(150); continue; }
      idle = 0;
      if (!v) { v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = m.url; await new Promise(r => { v.onloadeddata = r; v.onerror = r; setTimeout(r, 8000); }); if (v.error || !v.videoWidth) { j.bad = true; break; } }
      await seek(v, Math.max(0, Math.min(m.dur - 0.05, (best + 0.35) * s.step))); await painted(v);
      ctx.drawImage(v, 0, 0, w, H);
      if (isBlack(ctx, w, H)) { await wait(120); ctx.drawImage(v, 0, 0, w, H); }
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.78)); if (!b) break;
      s.url[best] = URL.createObjectURL(b); j.want.delete(best);
      if (best === 0 && (!m.thumb || m.thumbBlack)) { m.thumb = c.toDataURL('image/jpeg', 0.7); m.thumbBlack = false; }
      emit('strip'); await wait(0);
    }
  } catch (e) { console.warn('strip', e); }
  if (v) { v.onerror = null; v.removeAttribute('src'); v.load(); }
  j.run = false;
}
/** picture for a time in the source video; the nearest one until the right one is ready */
export function frameAt(m, t) {
  if (!m) return ''; if (m.kind !== 'video' || !m.dur) return m.thumb || '';
  const s = stripOf(m), i = Math.max(0, Math.min(s.n - 1, Math.floor(t / s.step)));
  if (s.url[i]) return s.url[i];
  if (!jobs.has(m.id)) jobs.set(m.id, { want: new Set(), run: false });
  const j = jobs.get(m.id); j.want.add(i); if (!j.run && !j.bad) run(m);
  for (let d = 1; d < 12; d++) { if (s.url[i - d]) return s.url[i - d]; if (s.url[i + d]) return s.url[i + d]; }
  return m.thumb || '';
}
/** a ready picture (as an image) near a time, for the preview while the finger moves fast; null if none is ready */
const imgs = new Map();
export function loadedFrame(m, t) {
  const s = m && m.strip; if (!s) return null; const i = Math.max(0, Math.min(s.n - 1, Math.floor(t / s.step)));
  let u = s.url[i]; for (let d = 1; !u && d < 3; d++) u = s.url[i - d] || s.url[i + d]; if (!u) return null;
  let im = imgs.get(u); if (!im) { im = new Image(); im.src = u; imgs.set(u, im); if (imgs.size > 80) imgs.delete(imgs.keys().next().value); }
  return im.complete && im.naturalWidth ? im : null;
}
/** the timeline shows other places now: forget old wishes */
export function clearWants() { for (const j of jobs.values()) j.want.clear(); }
export function makeAllStrips() { /* pictures are asked for by frameAt */ }
