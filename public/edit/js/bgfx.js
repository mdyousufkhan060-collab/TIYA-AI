// 🔒 Dec 31 2026 15:20 (owner: the person stays, everything behind is blurred). Own file. "Blur background" effects: the person is found on the phone itself (vision.js), nothing is uploaded.
// The background is blurred WITHOUT the person in it, so there is no ghost around the head. No person in the picture → the middle stays sharp. A piece on the timeline or an effect of the clip.
import { fxRecipe } from './ccfx.js';
export const BGFX = { soft: 'Blur background', deep: 'Deep blur', bokeh: 'Bokeh lights', glow: 'Glow and blur', zoom: 'Zoom blur', side: 'Motion blur', bw: 'Black and white behind', bwblur: 'Grey blur', dusk: 'Evening blur', gold: 'Golden blur', rose: 'Pink dream', ocean: 'Blue blur', white: 'Bright studio', stroke: 'White line and blur', neon: 'Neon line and blur', big: 'Big shadow', pixel: 'Pixels behind', pop: 'Bright person' };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, KEYS = Object.keys(BGFX), made = new WeakMap(), seen = new Map();
export const bgKey = R => (R && R.s === 'Blur background' ? KEYS[Object.values(BGFX).indexOf(R.n)] : '');
/** the clip as it must be drawn now: with the background effect of the clip itself or of the piece above it */
export function bgItem(P, it, t, main) {
  if (!it || !it.media) return it; let k = bgKey(fxRecipe(it.effect)); if (!k && P && P.fxs && P.fxs.length && (main || P.clips.includes(it))) for (const x of P.fxs) if (!x.hd && x.fxk === 'effect' && t >= x.start && t < x.start + (x.out - x.in)) k = bgKey(fxRecipe(x.effect)) || k;
  if (!k) return it; let m = made.get(it); if (!m) made.set(it, m = {}); const sig = k + JSON.stringify(it.vis || 0); if (m.sig !== sig) { m.sig = sig; m.v = { ...(it.vis || {}), bgx: k }; } return { ...it, vis: m.v };
}
/** how much of the picture is a person (0..1); remembered with a little patience, so it does not jump */
function person(mask, W, H, id) {
  const c = mk(24, 24), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(mask, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i]; const v = n / 255 / 576, was = seen.get(id), on = was ? v > 0.012 : v > 0.03; seen.set(id, on); if (seen.size > 80) seen.clear(); if (on) return mask;
  const o = mk(W, H), q = o.getContext('2d'); q.save(); q.translate(W / 2, H * 0.48); q.scale(W * 0.42, H * 0.36); const r = q.createRadialGradient(0, 0, 0.55, 0, 0, 1); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(-2, -2, 4, 4); q.restore(); return o;
}
export function bgLook(g, base, mask0, k, id) {
  const W = base.width, H = base.height, q = Math.min(W, H) / 480, mask = person(mask0, W, H, id), real = mask === mask0, P = mk(W, H), pg = P.getContext('2d'); pg.drawImage(base, 0, 0); pg.globalCompositeOperation = 'destination-in'; pg.filter = `blur(${Math.max(0.6, q * 0.9)}px)`; pg.drawImage(mask, 0, 0, W, H);
  const s = 0.34, w = Math.round(W * s), h = Math.round(H * s), hole = mk(w, h), hg = hole.getContext('2d'); hg.drawImage(base, 0, 0, w, h); hg.globalCompositeOperation = 'destination-out'; hg.drawImage(mask, 0, 0, w, h); for (let i = 0; i < 8; i++) hg.drawImage(mask, Math.cos(i * 0.785) * 9 * q * s * 2, Math.sin(i * 0.785) * 9 * q * s * 2, w, h);
  const back = r => { const c = mk(w, h), x = c.getContext('2d'); x.globalCompositeOperation = 'destination-over'; for (const m of [1, 2, 4, 9]) { x.filter = `blur(${(r * q * s * m).toFixed(1)}px)`; for (let i = 0; i < (m > 1 ? 5 : 2); i++) x.drawImage(hole, 0, 0); } x.filter = `blur(${(r * q * s * 3).toFixed(1)}px)`; x.drawImage(base, 0, 0, w, h); return c; };
  const put = (r, f) => { g.save(); g.filter = f || 'none'; g.imageSmoothingQuality = 'high'; g.drawImage(back(r), -W * 0.01, -H * 0.01, W * 1.02, H * 1.02); g.restore(); }, light = (c, a, x, y, r) => { const z = g.createRadialGradient(W * x, H * y, 0, W * x, H * y, Math.max(W, H) * r); z.addColorStop(0, `rgba(${c},${a})`); z.addColorStop(1, `rgba(${c},0)`); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = z; g.fillRect(0, 0, W, H); g.restore(); };
  const flat = col => { const c = mk(W, H), x = c.getContext('2d'); x.drawImage(P, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, W, H); return c; }, ring = (c, r, n = 18) => { if (real) for (let i = 0; i < n; i++) g.drawImage(c, Math.cos(i / n * 6.283) * r, Math.sin(i / n * 6.283) * r); };
  g.drawImage(base, 0, 0); let pf = '';
  switch (k) {
    case 'soft': put(9, 'saturate(1.08)'); break; case 'deep': put(20, 'saturate(1.12)'); break;
    case 'bokeh': put(14, 'saturate(1.15) brightness(1.02)'); g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 20; i++) { const a = Math.abs(Math.sin(i * 91.7) * 437.5) % 1, b = Math.abs(Math.sin(i * 47.3) * 125.4) % 1, r = (12 + (i * 7) % 26) * q; g.globalAlpha = 0.1 + (i % 4) * 0.05; g.fillStyle = ['#ffdca8', '#ffb3c8', '#a9d4ff', '#fff2cf'][i % 4]; g.beginPath(); g.arc(a * W, b * H * 0.85, r, 0, 7); g.fill(); } g.restore(); break;
    case 'glow': put(12, 'saturate(1.2) brightness(1.08)'); light('255,225,190', 0.3, 0.5, 0.3, 0.6); g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.55; g.filter = `blur(${14 * q}px)`; ring(flat('#ffe6c8'), 6 * q, 8); g.restore(); break;
    case 'zoom': { put(7); const c = back(5); g.save(); g.translate(W / 2, H * 0.45); for (let i = 1; i <= 14; i++) { const z = 1 + i * 0.022; g.globalAlpha = 1 / (i + 1); g.drawImage(c, -W / 2 * z, -H * 0.45 * z, W * z, H * z); } g.restore(); break; }
    case 'side': { put(7); const c = back(4); g.save(); for (let i = 1; i <= 16; i++) { g.globalAlpha = 1 / (i + 1); g.drawImage(c, (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 6 * q - W * 0.05, 0, W * 1.1, H); } g.restore(); break; }
    case 'bw': g.save(); g.filter = 'grayscale(1) contrast(1.05) brightness(1.04)'; g.drawImage(base, 0, 0); g.restore(); break; case 'bwblur': put(12, 'grayscale(1) brightness(1.05)'); break;
    case 'dusk': put(12, 'brightness(.66) saturate(1.2)'); light('120,110,255', 0.26, 0.1, 0.2, 0.7); light('255,150,90', 0.24, 0.95, 0.8, 0.6); break;
    case 'gold': put(11, 'saturate(1.15) sepia(.18)'); light('255,196,96', 0.42, 0.9, 0.12, 0.75); light('255,150,90', 0.2, 0.05, 0.85, 0.6); break;
    case 'rose': put(12, 'saturate(1.12) brightness(1.05)'); light('255,130,185', 0.4, 0.08, 0.2, 0.7); light('190,140,255', 0.34, 0.95, 0.75, 0.7); break;
    case 'ocean': put(12, 'saturate(1.12)'); light('80,180,255', 0.38, 0.05, 0.15, 0.7); light('90,240,220', 0.26, 0.95, 0.85, 0.65); break;
    case 'white': put(18, 'brightness(1.12) saturate(.75)'); g.save(); g.globalAlpha = 0.52; g.fillStyle = '#fbfaf8'; g.fillRect(0, 0, W, H); g.restore(); break;
    case 'stroke': put(12, 'saturate(1.1)'); g.save(); ring(flat('#fff'), 5 * q); g.restore(); break;
    case 'neon': put(13, 'brightness(.72) saturate(1.2)'); g.save(); g.globalCompositeOperation = 'screen'; g.filter = `blur(${12 * q}px)`; ring(flat('#ff4f9a'), 8 * q, 8); g.filter = `blur(${3 * q}px)`; ring(flat('#5ad1ff'), 5 * q, 10); g.filter = 'none'; g.globalCompositeOperation = 'source-over'; ring(flat('#fff'), 2.2 * q, 14); g.restore(); break;
    case 'big': put(12, 'brightness(.9)'); if (real) { g.save(); g.globalAlpha = 0.45; g.filter = `blur(${5 * q}px)`; g.drawImage(P, -W * 0.3, -H * 0.36, W * 1.6, H * 1.6); g.restore(); } break;
    case 'pixel': { const c = mk(Math.max(8, Math.round(W / (15 * q))), Math.max(8, Math.round(H / (15 * q)))); c.getContext('2d').drawImage(back(3), 0, 0, c.width, c.height); g.save(); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, W, H); g.restore(); break; }
    case 'pop': put(10, 'saturate(.7) brightness(.86)'); pf = 'saturate(1.16) contrast(1.04) brightness(1.05)'; break;
  }
  g.save(); if (pf) g.filter = pf; g.drawImage(P, 0, 0); g.restore();
}
