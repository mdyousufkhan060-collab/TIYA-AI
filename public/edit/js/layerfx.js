// 🔒 Dec 25 2026 (owner 11:25). Own file. A clip that is see-through somewhere (Mask, Chroma key) or mixed with what lies under it (Blend) is painted
// on its own sheet first and then laid on the video. Also the Velocity effects, which follow the speed of the clip.
import { maskCanvas } from './masks.js';
import { keyMask } from './grade.js';
import { rateOf, beatsOf } from './speedcurve.js';

export const BLENDS = { none: 'Default', lighten: 'Brighten', screen: 'Screen', darken: 'Darken', overlay: 'Overlay', 'hard-light': 'Hard light', 'soft-light': 'Soft light', 'color-burn': 'Color burn', linearburn: 'Linear burn', 'color-dodge': 'Color dodge', multiply: 'Multiply' };
const hasMask = it => !!(it.masks && it.masks.length && !it.maskOff);
export const needSheet = it => hasMask(it) || !!(it.key && it.key.on) || !!(it.blend && it.blend !== 'none');
const pool = []; let deep = 0;
const sheet = (i, w, h) => { const c = pool[i] || (pool[i] = document.createElement('canvas')); w = Math.round(w); h = Math.round(h); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, w, h); return x; };
export function onSheet(ctx, it, W, H, paint) {
  const n = deep * 3, x = sheet(n, W, H); deep++; try { x.save(); paint(x); x.restore(); } finally { deep--; }
  const b = it.blend && it.blend !== 'none' ? it.blend : 'source-over';
  if (b !== 'linearburn') { ctx.save(); ctx.globalCompositeOperation = b; ctx.drawImage(x.canvas, 0, 0); ctx.restore(); return; }
  // Linear burn = under + over − 1. Turned around it is a plain sum, which a canvas can do
  const u = sheet(n + 1, W, H); u.filter = 'invert(1)'; const t = ctx.getTransform(); u.drawImage(ctx.canvas, -t.e, -t.f); u.globalCompositeOperation = 'lighter'; u.drawImage(x.canvas, 0, 0);
  ctx.save(); ctx.filter = 'invert(1)'; ctx.drawImage(u.canvas, 0, 0); ctx.restore();
}
/** cut the painted picture to its mask. ctx stands in the middle of the picture, box w × h; el = the picture as it came */
export function cutOut(ctx, it, el, src, w, h) {
  const m = hasMask(it), k = it.key && it.key.on; if (!m && !k) return;
  ctx.save(); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'destination-in';
  if (k) { const c = keyMask(it, el, w / Math.max(0.05, 1 - src.l - src.r)); if (c) ctx.drawImage(c, c.width * src.l, c.height * src.t, c.width * (1 - src.l - src.r), c.height * (1 - src.t - src.b), -w / 2, -h / 2, w, h); }
  if (m) ctx.drawImage(maskCanvas(it.masks, w, h), -w / 2, -h / 2, w, h);
  ctx.restore();
}
export const VELO = { none: 'None', flash: 'Flash', blurshake: 'Blur shake', fadeblur: 'Fade blur', retrozoom: 'Retro zoom', rainbow: 'Rainbow' };
/** what a Velocity effect does at this moment → { dx, dy, s, f, white } */
export function velocity(it, lt, px) {
  const v = it.velo; if (!v || v === 'none') return null; const r = rateOf(it, lt), a = Math.abs(Math.log2(Math.max(0.1, r))), k = Math.min(1, a / 2.2); let d = 9; for (const b of beatsOf(it)) if (lt >= b) d = Math.min(d, lt - b);
  const hit = Math.exp(-d / 0.16), o = { dx: 0, dy: 0, s: 1, f: '', white: 0 };
  if (v === 'flash') { o.white = 0.85 * hit; o.s = 1 + 0.05 * hit; }
  else if (v === 'blurshake') { const q = Math.max(hit, k * 0.8); o.dx = Math.sin(lt * 61) * 0.02 * q; o.dy = Math.cos(lt * 47) * 0.016 * q; o.s = 1 + 0.05 * q; o.f = ` blur(${(q * 9 * px).toFixed(1)}px)`; }
  else if (v === 'fadeblur') { o.f = ` blur(${(Math.max(hit, k * 0.7) * 16 * px).toFixed(1)}px) brightness(${(1 + 0.35 * hit).toFixed(2)})`; o.s = 1 + 0.03 * k; }
  else if (v === 'retrozoom') { o.s = 1 + 0.22 * Math.max(hit, k * 0.6); o.f = ` sepia(${(0.55 * Math.max(0.35, k)).toFixed(2)}) contrast(1.1)`; }
  else if (v === 'rainbow') { o.f = ` hue-rotate(${Math.round(lt * 220 * Math.max(0.25, k)) % 360}deg) saturate(${(1 + 0.8 * Math.max(0.3, k)).toFixed(2)})`; o.s = 1 + 0.04 * hit; }
  return o;
}
