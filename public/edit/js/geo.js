// 🔒 Dec 25 2026 (owner 11:25). Own file. Where a clip stands in the video: used by Align, Position numbers and the mask handles.
import { S, media, canvasSize } from './store.js';
export function boxOf(it, kind) { // px of a 1080-wide project, before scale and turn
  const [W, H] = canvasSize(S.P, 1080), m = media.get(it.media) || {}, c = it.crop || { l: 0, t: 0, r: 0, b: 0 }, cw = (m.w || W) * (1 - c.l - c.r), ch = (m.h || H) * (1 - c.t - c.b); if (kind === 'overlay') return { W, H, w: W * 0.5, h: W * 0.5 * ch / cw };
  const k = it.fit === 'fill' ? Math.max(W / cw, H / ch) : Math.min(W / cw, H / ch); return { W, H, w: cw * k, h: ch * k };
}
export function align(it, kind, how) {
  const b = boxOf(it, kind), t = it.tf, s = t.scale || 1, a = (t.rot || 0) * Math.PI / 180, w0 = b.w * s, h0 = b.h * s * (t.sy || 1), w = Math.abs(w0 * Math.cos(a)) + Math.abs(h0 * Math.sin(a)), h = Math.abs(w0 * Math.sin(a)) + Math.abs(h0 * Math.cos(a)), x = (b.W - w) / 2 / b.W, y = (b.H - h) / 2 / b.H;
  if (how === 'l') t.x = -x; if (how === 'c') t.x = 0; if (how === 'r') t.x = x; if (how === 't') t.y = -y; if (how === 'm') t.y = 0; if (how === 'b') t.y = y;
}
