// MY ROSE BD Editing — real picture strip for the timeline (like CapCut): small frames taken from the video
// on the device, one every ~1 s (max 40). Made once per video, in the background.
import { media, emit } from './store.js';

const busy = new Set();
const H = 72; // frame height in pixels

function frameReady(v) {
  return new Promise(res => {
    if (v.requestVideoFrameCallback) { let done = false; v.requestVideoFrameCallback(() => { done = true; res(); }); setTimeout(() => { if (!done) res(); }, 400); }
    else setTimeout(res, 120);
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

export async function makeStrip(m) {
  if (!m || m.kind !== 'video' || m.strip || busy.has(m.id) || !m.dur) return;
  busy.add(m.id);
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = m.url;
  await new Promise(r => { v.onloadeddata = r; v.onerror = r; setTimeout(r, 8000); });
  const w = Math.max(2, Math.round(H * (m.w || 9) / (m.h || 16)));
  const c = document.createElement('canvas'); c.width = w; c.height = H; const ctx = c.getContext('2d');
  const n = Math.max(2, Math.min(40, Math.ceil(m.dur)));
  const step = m.dur / n;
  const out = { step, w, h: H, frames: [] };
  for (let i = 0; i < n; i++) {
    const t = Math.min(m.dur - 0.05, i * step + step * 0.3);
    await seek(v, t); await frameReady(v);
    ctx.drawImage(v, 0, 0, w, H);
    if (isBlack(ctx, w, H) && i === 0) { await new Promise(r => setTimeout(r, 250)); ctx.drawImage(v, 0, 0, w, H); }
    out.frames.push(c.toDataURL('image/jpeg', 0.6));
    if (i === 0 && (!m.thumb || m.thumbBlack)) { m.thumb = out.frames[0]; m.thumbBlack = false; }
    if (i % 6 === 5 || i === n - 1) { m.strip = { ...out, frames: [...out.frames] }; emit('strip'); }
  }
  v.removeAttribute('src'); v.load();
  busy.delete(m.id);
}

// picture for a time in the source video
export function frameAt(m, t) {
  const s = m && m.strip; if (!s || !s.frames.length) return m ? m.thumb : '';
  return s.frames[Math.max(0, Math.min(s.frames.length - 1, Math.floor(t / s.step)))];
}
export function makeAllStrips() { for (const m of media.values()) if (m.kind === 'video' && !m.strip) makeStrip(m); }
