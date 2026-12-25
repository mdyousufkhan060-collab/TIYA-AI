// MY ROSE BD Editing — Stabilize: removes hand shake. The clip is looked at 10 times a second (small grey copy),
// the shake between pictures is measured, the camera path is smoothed, and the picture is moved the other way
// (with a small zoom so no empty edge shows). All on the device.
import { media } from './store.js';

const seekTo = (v, t) => new Promise(res => { const done = () => { v.removeEventListener('seeked', done); res(); }; v.addEventListener('seeked', done); v.currentTime = t; setTimeout(done, 1500); });

function gray(v, w, h, g) { g.drawImage(v, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, o = new Float32Array(w * h); for (let i = 0; i < w * h; i++) o[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11; return o; }
// best shift (dx,dy) of b against a, searched ±R pixels
function shift(a, b, w, h, R) {
  let best = Infinity, bx = 0, by = 0;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    let s = 0, n = 0;
    for (let y = R; y < h - R; y += 2) for (let x = R; x < w - R; x += 2) { const e = a[y * w + x] - b[(y + dy) * w + (x + dx)]; s += e * e; n++; }
    s /= n; if (s < best) { best = s; bx = dx; by = dy; }
  }
  return [bx, by];
}
export async function analyze(it, onStep) {
  const m = media.get(it.media); if (!m || m.kind !== 'video') return null;
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = m.url;
  await new Promise(r => { v.onloadeddata = r; v.onerror = r; setTimeout(r, 4000); });
  const w = 96, h = Math.max(32, Math.round(96 * (v.videoHeight || 9) / (v.videoWidth || 16)));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
  const a = it.in || 0, b = it.out ?? m.dur, step = 0.1, N = Math.max(2, Math.floor((b - a) / step) + 1);
  const px = [0], py = [0]; let prev = null;
  for (let i = 0; i < N; i++) {
    await seekTo(v, Math.min(b - 0.01, a + i * step));
    const cur = gray(v, w, h, g);
    if (prev) { const [dx, dy] = shift(prev, cur, w, h, 4); px.push(px[px.length - 1] + dx); py.push(py[py.length - 1] + dy); }
    prev = cur;
    if (i % 5 === 0) { onStep && onStep(i / N); await new Promise(r => setTimeout(r, 0)); }
  }
  // smooth camera path (moving average ±0.7 s); correction = smooth - real
  const K = 7, sx = [], sy = [];
  for (let i = 0; i < px.length; i++) { let ax = 0, ay = 0, n = 0; for (let j = Math.max(0, i - K); j <= Math.min(px.length - 1, i + K); j++) { ax += px[j]; ay += py[j]; n++; } sx.push(ax / n); sy.push(ay / n); }
  const cx = px.map((x, i) => (sx[i] - x) / w), cy = py.map((y, i) => (sy[i] - y) / h);
  v.removeAttribute('src'); v.load();
  return { a, step, cx: cx.map(x => +x.toFixed(4)), cy: cy.map(y => +y.toFixed(4)) };
}
// correction (part of the picture) at source time t
export function stabAt(st, t) {
  if (!st || !st.cx || !st.cx.length) return [0, 0];
  const f = Math.max(0, Math.min(st.cx.length - 1, (t - st.a) / st.step)), i = Math.floor(f), k = f - i, j = Math.min(st.cx.length - 1, i + 1);
  const lim = { min: 0.018, max: 0.065 }[st.lv] || 0.035; // Dec 25 2026: Level
  return [Math.max(-lim, Math.min(lim, st.cx[i] * (1 - k) + st.cx[j] * k)), Math.max(-lim, Math.min(lim, st.cy[i] * (1 - k) + st.cy[j] * k))];
}
