// 🔒 Dec 25 2026 (owner 11:25). Own file. Masks: Split · Filmstrip · Circle · Rectangle · Stars · Heart · Text · Brush · Pen.
// m = { k, x, y, r, w, h, f, rc, inv, t, s }  x,y = middle, away from the middle of the picture (parts of its short side) · w,h = size in parts of the
// short side · r = turn · f = feather 0…100 · rc = round corners 0…100 · inv = inside out · t = words · s = strokes / pen points.
export const MASK_KINDS = { split: 'Split', film: 'Filmstrip', circle: 'Circle', rect: 'Rectangle', star: 'Stars', heart: 'Heart', text: 'Text', brush: 'Brush', pen: 'Pen' };
export const newMask = k => ({ k, x: 0, y: 0, r: 0, w: k === 'text' ? 0.8 : 0.5, h: k === 'film' ? 0.35 : k === 'text' ? 0.3 : 0.5, f: 0, rc: 0, inv: false, ...(k === 'text' ? { t: 'TEXT' } : {}), ...(k === 'brush' || k === 'pen' ? { s: [], b: 12 } : {}) });
const pool = []; const sheet = (i, w, h) => { const c = pool[i] || (pool[i] = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.globalAlpha = 1; x.clearRect(0, 0, w, h); return x; };
function shape(c, m, w, h, U) {
  const a = m.w * U / 2, b = m.h * U / 2, far = (w + h) * 3; c.beginPath();
  if (m.k === 'split') c.rect(-far, 0, far * 2, far);
  else if (m.k === 'film') c.rect(-far, -b, far * 2, b * 2);
  else if (m.k === 'circle') c.ellipse(0, 0, a, b, 0, 0, Math.PI * 2);
  else if (m.k === 'rect') { const q = Math.min(a, b) * (m.rc || 0) / 100; if (q > 0.5) c.roundRect(-a, -b, a * 2, b * 2, q); else c.rect(-a, -b, a * 2, b * 2); }
  else if (m.k === 'star') { for (let i = 0; i < 10; i++) { const g = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 0.42 : 1; c[i ? 'lineTo' : 'moveTo'](Math.cos(g) * a * q, Math.sin(g) * b * q); } c.closePath(); }
  else if (m.k === 'heart') { c.moveTo(0, b); c.bezierCurveTo(-a * 1.7, -b * 0.1, -a * 0.9, -b * 1.35, 0, -b * 0.5); c.bezierCurveTo(a * 0.9, -b * 1.35, a * 1.7, -b * 0.1, 0, b); }
  else if (m.k === 'text') { c.textAlign = 'center'; c.textBaseline = 'middle'; const t = m.t || ' '; c.font = '800 100px "Poppins","Hind Siliguri",sans-serif'; const q = Math.min(a * 2 / Math.max(1, c.measureText(t).width), b * 2 / 105) * 100; c.font = `800 ${q.toFixed(1)}px "Poppins","Hind Siliguri",sans-serif`; c.fillText(t, 0, 0); return; }
  else if (m.k === 'pen') { const p = m.s || []; if (p.length < 3) return; p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * U, y * U)); c.closePath(); }
  else if (m.k === 'brush') { c.lineCap = c.lineJoin = 'round'; for (const s of m.s || []) { c.globalCompositeOperation = s.e ? 'destination-out' : 'source-over'; c.lineWidth = Math.max(1, s.b / 100 * U); c.beginPath(); s.p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * U, y * U)); if (s.p.length === 1) c.lineTo(s.p[0][0] * U + 0.1, s.p[0][1] * U); c.stroke(); } c.globalCompositeOperation = 'source-over'; return; }
  c.fill();
}
/** the masks of one picture as a canvas (solid = seen). slot keeps two at the same time apart */
export function maskCanvas(list, w, h, slot = 0) {
  const k = Math.min(1, 1280 / Math.max(w, h)), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)), U = Math.min(W, H), o = sheet(slot * 2, W, H);
  if (list.every(m => m.inv)) { o.fillStyle = '#fff'; o.fillRect(0, 0, W, H); }
  for (const m of [...list].sort((a, b) => !!a.inv - !!b.inv)) { // what is turned inside out is cut away last
    const c = sheet(slot * 2 + 1, W, H); c.fillStyle = c.strokeStyle = '#fff'; c.translate(W / 2 + m.x * U, H / 2 + m.y * U); c.rotate((m.r || 0) * Math.PI / 180); shape(c, m, W, H, U);
    o.save(); if (m.f > 0) o.filter = `blur(${(m.f / 100 * U * 0.16).toFixed(1)}px)`; o.globalCompositeOperation = m.inv ? 'destination-out' : 'source-over'; o.drawImage(c.canvas, 0, 0); o.restore();
  }
  return o.canvas;
}
