// 🔒 Dec 25 2026 (owner 13:00). Own file. Looks through a clip on the device: follows a tapped thing, or measures the flicker of the light.
import { media } from './store.js';
const wait = (v, t) => new Promise(r => { let d = false; const f = () => { if (d) return; d = true; v.removeEventListener('seeked', f); r(); }; v.addEventListener('seeked', f); v.currentTime = t; setTimeout(f, 1500); });
export async function openVideo(it) { const m = media.get(it.media); if (!m || m.kind !== 'video') return null; const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = m.url; await new Promise(r => { v.onloadeddata = r; v.onerror = r; setTimeout(r, 6000); }); return v.videoWidth ? v : null; }
export const closeVideo = v => { v.removeAttribute('src'); v.load(); };
const grey = (v, w, h, g) => { g.drawImage(v, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, o = new Float32Array(w * h); for (let i = 0; i < o.length; i++) o[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11; return o; };
function patch(I, w, h, x, y, R) { const o = new Float32Array((2 * R + 1) ** 2); let i = 0, s = 0; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const v = I[Math.max(0, Math.min(h - 1, y + b)) * w + Math.max(0, Math.min(w - 1, x + a))]; o[i++] = v; s += v; } s /= i; let q = 0; for (let k = 0; k < i; k++) { o[k] -= s; q += o[k] * o[k]; } q = Math.sqrt(q) || 1; for (let k = 0; k < i; k++) o[k] /= q; return o; }
const like = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
/** point [x, y] (parts of the picture) at source second t0 → { a, step, x: [], y: [] } or null */
export async function followPoint(it, pt, t0, onStep, isOff = () => false) {
  const v = await openVideo(it); if (!v) return null; const w = 240, h = Math.max(60, Math.round(240 * v.videoHeight / v.videoWidth)), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }), a = it.in || 0, b = Math.min(it.out, v.duration || it.out), step = 1 / 15, N = Math.max(2, Math.floor((b - a) / step) + 1), R = 11, X = new Array(N), Y = new Array(N), i0 = Math.max(0, Math.min(N - 1, Math.round((t0 - a) / step)));
  let done = 0, lost = 0; const first = await wait(v, Math.min(b - 0.01, a + i0 * step)).then(() => grey(v, w, h, g)), px = Math.round(pt[0] * w), py = Math.round(pt[1] * h), T0 = patch(first, w, h, px, py, R); X[i0] = pt[0]; Y[i0] = pt[1];
  for (const dir of [1, -1]) {
    let x = pt[0] * w, y = pt[1] * h, vx = 0, vy = 0, T = T0;
    for (let i = i0 + dir; i >= 0 && i < N; i += dir) {
      if (isOff()) { closeVideo(v); return null; } await wait(v, Math.min(b - 0.01, a + i * step)); const I = grey(v, w, h, g); let best = -2, bx = 0, by = 0; const gx = Math.round(x + vx), gy = Math.round(y + vy), S = 16, sc = (q, r) => { const p = patch(I, w, h, q, r, R); return 0.45 * like(p, T0) + 0.55 * like(p, T) - Math.hypot(q - gx, r - gy) * 0.0025; };
      for (let q = -S; q <= S; q += 2) for (let r = -S; r <= S; r += 2) { const s = sc(gx + q, gy + r); if (s > best) { best = s; bx = gx + q; by = gy + r; } } for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) { if (!q && !r) continue; const s = sc(bx + q, by + r); if (s > best) { best = s; bx += q; by += r; q = r = 2; } }
      if (best > 0.35 && bx > -R && by > -R && bx < w + R && by < h + R) { const l = sc(bx - 1, by), rr = sc(bx + 1, by), u = sc(bx, by - 1), d = sc(bx, by + 1), sub = (m, p) => Math.max(-0.5, Math.min(0.5, (p - m) / (2 * (2 * best - m - p) + 1e-6))), nx = bx + sub(l, rr), ny = by + sub(u, d); vx = 0.6 * (nx - x) + 0.4 * vx; vy = 0.6 * (ny - y) + 0.4 * vy; x = nx; y = ny; if (best > 0.8) T = patch(I, w, h, Math.round(x), Math.round(y), R); } else { lost++; vx *= 0.5; vy *= 0.5; }
      X[i] = x / w; Y[i] = y / h; if (++done % 4 === 0) { onStep && onStep(done / N); await new Promise(r => setTimeout(r, 0)); }
    }
  }
  closeVideo(v); const sm = L => L.map((_, i) => { let s = 0, n = 0; for (let k = -2; k <= 2; k++) if (L[i + k] != null) { const q = 3 - Math.abs(k); s += L[i + k] * q; n += q; } return +(s / n).toFixed(4); }); return { a, step, x: sm(X), y: sm(Y), lost: +(lost / N).toFixed(2) };
}
/** the light of every picture → { a, step, g: [how bright it should be, without the flicker] } */
export async function measureFlicker(it, onStep) {
  const v = await openVideo(it); if (!v) return null; const c = document.createElement('canvas'); c.width = 48; c.height = 48; const g = c.getContext('2d', { willReadFrequently: true }), a = it.in || 0, b = Math.min(it.out, v.duration || it.out), step = 1 / 30, N = Math.min(5400, Math.max(2, Math.floor((b - a) / step))), L = [];
  for (let i = 0; i < N; i++) { await wait(v, Math.min(b - 0.005, a + (i + 0.5) * step)); g.drawImage(v, 0, 0, 48, 48); const d = g.getImageData(0, 0, 48, 48).data; let s = 0; for (let k = 0; k < d.length; k += 4) s += d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11; L.push(Math.max(1, s / 2304)); if (i % 8 === 0) { onStep && onStep(i / N); await new Promise(r => setTimeout(r, 0)); } }
  closeVideo(v); const G = L.map((_, i) => { const w = L.slice(Math.max(0, i - 12), i + 13).sort((x, y) => x - y), m = w[w.length >> 1], av = w.reduce((x, y) => x + y, 0) / w.length, t = (m + av) / 2; return +t.toFixed(1); });
  return { on: true, a, step, g: G, amt: +(L.reduce((s, q, i) => s + (i ? Math.abs(q - L[i - 1]) : 0), 0) / L.length).toFixed(2) };
}
