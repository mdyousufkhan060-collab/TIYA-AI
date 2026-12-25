// 🔒 Dec 25 2026 (owner 13:00). Own file. Camera work on one clip, in the preview and in the finished video alike:
// AI movement (it.cmv) · Camera tracking (it.cam) · Remove flickers (it.flk) · a text, sticker or overlay that follows a thing (item.trk).
import { srcOf } from './speedcurve.js';
import { kfItem } from './keyframes.js';
export const MOVES = { none: 'None', pushin: 'Push in', pullout: 'Pull out', left: 'Pan left', right: 'Pan right', up: 'Tilt up', down: 'Tilt down', diag: 'Diagonal', orbit: 'Orbit', hand: 'Handheld', drift: 'Slow drift', breathe: 'Breathe', punch: 'Punch in', whip: 'Whip pan', dutch: 'Dutch turn', vertigo: 'Vertigo', reveal: 'Reveal' };
const ease = q => q * q * (3 - 2 * q);
/** kind of move, part of the clip 0…1, seconds, strength 0…1 → { x, y (parts of the picture), s, r (degrees) } */
export function moveAt(k, p, t, a) {
  const e = ease(Math.max(0, Math.min(1, p))), z = 1 + 0.34 * a, m = (z - 1) / 2 * 0.94, c = e * 2 - 1;
  switch (k) {
    case 'pushin': return { x: 0, y: 0, s: 1 + 0.5 * a * e, r: 0 }; case 'pullout': return { x: 0, y: 0, s: 1 + 0.5 * a * (1 - e), r: 0 };
    case 'left': return { x: c * m, y: 0, s: z, r: 0 }; case 'right': return { x: -c * m, y: 0, s: z, r: 0 }; case 'up': return { x: 0, y: c * m, s: z, r: 0 }; case 'down': return { x: 0, y: -c * m, s: z, r: 0 };
    case 'diag': return { x: -c * m, y: -c * m, s: z + 0.12 * a * e, r: 0 }; case 'orbit': { const g = t * 1.1; return { x: Math.cos(g) * m * 0.9, y: Math.sin(g) * m * 0.6, s: z, r: Math.sin(g) * 1.2 * a }; }
    case 'hand': return { x: (Math.sin(t * 2.1) + Math.sin(t * 3.7 + 1) * 0.6 + Math.sin(t * 7.3) * 0.18) * 0.012 * a, y: (Math.cos(t * 1.7) + Math.sin(t * 4.3) * 0.6 + Math.cos(t * 6.7) * 0.18) * 0.012 * a, s: 1 + 0.12 * a, r: (Math.sin(t * 1.3) + Math.sin(t * 2.9) * 0.5) * 0.6 * a };
    case 'drift': return { x: Math.sin(t * 0.5) * m * 0.7, y: Math.cos(t * 0.37) * m * 0.5, s: 1 + 0.26 * a + 0.05 * a * Math.sin(t * 0.4), r: 0 }; case 'breathe': return { x: 0, y: 0, s: 1 + 0.09 * a * (1 - Math.cos(t * 1.6)), r: 0 };
    case 'punch': { const q = Math.min(1, Math.max(0, p - 0.45) * 14); return { x: 0, y: 0, s: 1 + 0.1 * a * p + 0.42 * a * (1 - (1 - q) ** 3), r: 0 }; }
    case 'whip': { const q = Math.min(1, t / 0.35), w = (1 - q) ** 3; return { x: -w * m * 2 * 0.98 + m * 0.98, y: 0, s: z, r: 0 }; } case 'dutch': return { x: 0, y: 0, s: 1 + 0.3 * a, r: (e * 2 - 1) * 5 * a };
    case 'vertigo': return { x: 0, y: 0, s: 1 + 0.42 * a * Math.abs(c), r: 0 }; case 'reveal': return { x: 0, y: (1 - e) * -m, s: z + 0.35 * a * (1 - e), r: 0 };
  } return { x: 0, y: 0, s: 1, r: 0 };
}
/** the place of the followed thing at source second t → [x, y] parts of the whole picture */
export function pathAt(p, t) { const n = p.x.length, f = Math.max(0, Math.min(n - 1, (t - p.a) / p.step)), i = Math.floor(f), j = Math.min(n - 1, i + 1), k = f - i; return [p.x[i] + (p.x[j] - p.x[i]) * k, p.y[i] + (p.y[j] - p.y[i]) * k]; }
/** what the camera does with a clip now. bw × bh = the picture on the video before its size. → { dx, dy, s, r, f } or null */
export function cameraOf(it, lt, dur, bw, bh, W, H, scale, c, el) {
  let o = null; if (it.cmv && it.cmv.k !== 'none') { const m = moveAt(it.cmv.k, dur > 0 ? lt / dur : 0, lt, it.cmv.a ?? 0.6); o = { dx: m.x * bw * scale, dy: m.y * bh * scale, s: m.s, r: m.r, f: '' }; }
  if (it.cam && it.cam.p) {
    const z = it.cam.z || 1.4, q = pathAt(it.cam.p, srcOf(it, lt)), x = (q[0] - c.l) / (1 - c.l - c.r), y = (q[1] - c.t) / (1 - c.t - c.b), w = bw * scale * z, h = bh * scale * z, mx = Math.max(0, (w - Math.min(W, bw * scale)) / 2), my = Math.max(0, (h - Math.min(H, bh * scale)) / 2), k = it.cam.k ?? 1;
    const X = Math.max(-mx, Math.min(mx, (0.5 - x) * w * k)), Y = Math.max(-my, Math.min(my, (0.5 - y) * h * k)); o = o || { dx: 0, dy: 0, s: 1, r: 0, f: '' }; o.dx += X; o.dy += Y; o.s *= z;
  }
  if (el && it.flk && it.flk.on && it.flk.g) { const F = it.flk, i = Math.max(0, Math.min(F.g.length - 1, Math.round((srcOf(it, lt) - F.a) / F.step))), l = bright(el), k = l ? Math.max(0.6, Math.min(1.7, F.g[i] / l)) : 1; o = o || { dx: 0, dy: 0, s: 1, r: 0, f: '' }; if (Math.abs(k - 1) > 0.004) o.f = ` brightness(${k.toFixed(3)})`; }
  return o;
}
let tiny = null; function bright(el) { // how bright the picture is right now (so it does not matter which picture the phone shows)
  if (!tiny) { const c = document.createElement('canvas'); c.width = c.height = 48; tiny = c.getContext('2d', { willReadFrequently: true }); } try { tiny.drawImage(el, 0, 0, 48, 48); } catch (e) { return 0; } const d = tiny.getImageData(0, 0, 48, 48).data; let s = 0; for (let k = 0; k < d.length; k += 4) s += d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11; return s / 2304;
}
function spot(P, L, trk, t, W, H, size) { // where the followed thing stands on the video at second t
  const main = L.find(l => l.clip.id === trk.clip), ov = main ? null : P.overlays.find(o => o.id === trk.clip); if (!main && !ov) return null; const it0 = main ? main.clip : ov, lt = Math.max(0, t - (main ? main.start : ov.start)), it = kfItem(it0, lt), sz = size(it0); if (!sz) return null;
  const c = it.crop || { l: 0, t: 0, r: 0, b: 0 }, cw = sz[0] * (1 - c.l - c.r), ch = sz[1] * (1 - c.t - c.b), f = main ? (it.fit === 'fill' ? Math.max(W / cw, H / ch) : Math.min(W / cw, H / ch)) : W * 0.5 / cw, bw = cw * f, bh = ch * f, tf = it.tf || {}, q = pathAt(trk.p, srcOf(it0, lt));
  let s = tf.scale || 1, dx = 0, dy = 0; const o = cameraOf(it, lt, 1e9, bw, bh, W, H, s, c); if (o && it.cam) { dx = o.dx; dy = o.dy; s *= o.s; } const x = ((q[0] - c.l) / (1 - c.l - c.r) - 0.5) * bw * s * (tf.flip ? -1 : 1), y = ((q[1] - c.t) / (1 - c.t - c.b) - 0.5) * bh * s * (tf.sy || 1) * (tf.flipV ? -1 : 1), a = (tf.rot || 0) * Math.PI / 180;
  return [W / 2 + (tf.x || 0) * W + dx + x * Math.cos(a) - y * Math.sin(a), H / 2 + (tf.y || 0) * H + dy + x * Math.sin(a) + y * Math.cos(a)];
}
/** how far an item has moved with the thing it follows → [dx, dy] in px of the canvas */
export function followShift(P, L, item, t, W, H, size) { const k = item.trk; if (!k || !k.p) return null; const a = spot(P, L, k, k.t0, W, H, size), b = spot(P, L, k, t, W, H, size); return a && b ? [b[0] - a[0], b[1] - a[1]] : null; }
