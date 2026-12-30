// 🔒 Dec 30 2026 13:19 (owner's screen recording). Crop with a turn: crop = { l, t, r, b, a }. a = degrees the picture is turned inside the frame; it grows just enough that no empty corner shows. Own file; render.js and croppage.js use it.
export function zoomFor(c, w, h) {
  if (!c.a) return 1; const q = c.a * Math.PI / 180, C = Math.cos(q), S = Math.sin(q), o = v => Math.max(0, v), X = [(o(c.l) - 0.5) * w, (0.5 - o(c.r)) * w], Y = [(o(c.t) - 0.5) * h, (0.5 - o(c.b)) * h] /* below 0 = empty room round the picture */; let z = 1;
  for (const x of X) for (const y of Y) z = Math.max(z, Math.abs(x * C + y * S) / (w / 2), Math.abs(-x * S + y * C) / (h / 2)); return z;
}
export function paintTurned(g, el, c, w, h, W, H) { const z = zoomFor(c, w, h); g.save(); g.clearRect(0, 0, W, H); g.translate(W / 2, H / 2); g.rotate((c.a || 0) * Math.PI / 180); g.scale(z, z); g.imageSmoothingQuality = 'high'; g.drawImage(el, -W / 2, -H / 2, W, H); g.restore(); }
const pool = new Map();
/** the source picture, already turned, as big as the source (long side at most 2560) */
export function turned(it, el, w, h) {
  const k = Math.min(1, 2560 / Math.max(w, h)), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)); let c = pool.get(it.id);
  if (!c) { if (pool.size > 3) pool.delete(pool.keys().next().value); c = document.createElement('canvas'); c._g = c.getContext('2d'); pool.set(it.id, c); } if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  paintTurned(c._g, el, it.crop, w, h, W, H); return c;
}
