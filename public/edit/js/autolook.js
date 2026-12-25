// 🔒 Dec 25 2026 (owner 11:25). Own file. Auto adjust and Color correction look at the picture at the playhead and work out the slider values.
import * as player from './player.js';
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
export function lookAt(it) {
  const e = player.frameOf(it), w = e && (e.videoWidth || e.naturalWidth), h = e && (e.videoHeight || e.naturalHeight); if (!w || (e.readyState != null && e.readyState < 2)) return null;
  const c = document.createElement('canvas'); c.width = 120; c.height = Math.max(8, Math.round(120 * h / w)); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(e, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data;
  const L = [], G = [0, 0, 0, 0]; let sat = 0, n = 0; for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], l = 0.299 * r + 0.587 * g + 0.114 * b, mx = Math.max(r, g, b), mn = Math.min(r, g, b); L.push(l); if (mx > 20) { sat += (mx - mn) / mx; n++; } if (l > 40 && l < 235 && mx - mn < 90) { const q = 1 - (mx - mn) / 110; G[0] += r * q; G[1] += g * q; G[2] += b * q; G[3] += q; } }
  L.sort((a, b) => a - b); const p = q => L[Math.floor((L.length - 1) * q)]; return { lo: p(0.02), mid: p(0.5), hi: p(0.98), sat: n ? sat / n : 0, gray: G[3] > 20 ? G.slice(0, 3).map(v => v / G[3]) : null };
}
export function autoValues(k) {
  const v = {}, d = cl((112 - k.mid) / 112, -0.6, 1); v.exp = Math.round(cl(d * 20, -10, 18)); if (d > 0.35) v.sh = Math.round(cl((d - 0.35) * 26, 0, 14)); if (d < -0.15) v.hi = Math.round(d * 26);
  v.wt = Math.round(cl((244 - k.hi) * 0.13, 0, 14)); if (k.lo > 14) v.bk = -Math.round(cl((k.lo - 10) * 0.22, 0, 12)); v.con = k.hi - k.lo < 150 ? 9 : 4; v.sat = Math.round(cl((0.36 - k.sat) * 34, -5, 12)); v.cla = 14; for (const q in v) if (!v[q]) delete v[q]; return v;
}
export function corrValues(k) {
  if (!k.gray) return {}; const [r, g, b] = k.gray, q = b / Math.max(1, r), t = q >= 1 ? (q - 1) / (0.47 + 0.76 * q) : -(1 - q) / (0.5 * 1 + 0.15 * q + 0.35), n = (g / Math.max(1, (r + b) / 2) - 1) / 0.165; const v = { temp: Math.round(cl(t * 50, -30, 30)), tint: Math.round(cl(n * 50, -35, 35)) }; for (const z in v) if (!v[z]) delete v[z]; return v;
}
