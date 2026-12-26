// 🔒 Dec 26 2026 15:53. Own file. Computer: guide lines and rulers over the picture, and colour scopes. Only a help for the eye, never in the finished video.
import { on, S, canvasSize } from './store.js';
import { el } from './deskui.js';

const KEY = 'mrbd-guides', cfg = { rul: false, grid: false, mid: false, safe: false, scope: '', ...(() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } })() };
let host, cv, gd, sc, small, last = 0, late = 0;
const put = (k, v) => { cfg[k] = v; try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch { /* private window */ } lines(); scope(true); };
export const guideMenu = () => [['Rulers', 'rul'], ['Grid 3 × 3', 'grid'], ['Center lines', 'mid'], ['Safe zone', 'safe']].map(([n, k]) => [n, '', () => put(k, !cfg[k]), { on: cfg[k] }]);
export const scopeMenu = () => [['Off', ''], ['Histogram', 'hist'], ['Waveform', 'wave'], ['RGB parade', 'par'], ['Vectorscope', 'vec']].map(([n, k]) => [n, '', () => put('scope', k), { on: cfg.scope === k }]);
export function initGuides() {
  host = document.getElementById('stage'); cv = document.getElementById('cv'); gd = el('canvas', 'gd'); sc = el('canvas', 'gs'); gd.setAttribute('aria-hidden', 'true'); sc.setAttribute('aria-hidden', 'true'); sc.width = 256; sc.height = 132; host.append(gd, sc);
  new ResizeObserver(lines).observe(cv); new ResizeObserver(lines).observe(host); on(w => { if (['time', 'edit', 'live', 'project', 'select'].includes(w)) scope(); if (w === 'project') lines(); }); lines(); scope();
}
const pc = () => window.matchMedia('(min-width:900px)').matches;
function lines() {
  if (!gd) return; const any = cfg.rul || cfg.grid || cfg.mid || cfg.safe; gd.style.display = any && pc() ? 'block' : 'none'; if (!any || !pc()) return;
  const d = window.devicePixelRatio || 1, w = host.clientWidth, h = host.clientHeight, a = cv.getBoundingClientRect(), b = host.getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top, W = a.width, H = a.height, g = gd.getContext('2d'); gd.width = w * d; gd.height = h * d; g.scale(d, d);
  const L = (x0, y0, x1, y1, c = 'rgba(255,255,255,.75)') => { for (const [q, z] of [['rgba(0,0,0,.45)', 2.5], [c, 1]]) { g.strokeStyle = q; g.lineWidth = z; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } };
  if (cfg.grid) for (const k of [1 / 3, 2 / 3]) { L(x + W * k, y, x + W * k, y + H); L(x, y + H * k, x + W, y + H * k); } if (cfg.mid) { L(x + W / 2, y, x + W / 2, y + H, '#ff4d6d'); L(x, y + H / 2, x + W, y + H / 2, '#ff4d6d'); }
  if (cfg.safe) { const tall = H > W, q = tall ? [0.05, 0.12, 0.16, 0.2] : [0.05, 0.05, 0.05, 0.05], l = x + W * q[0], t = y + H * q[1], r = x + W * (1 - q[2]), m = y + H * (1 - q[3]); g.fillStyle = 'rgba(225,29,72,.16)'; g.beginPath(); g.rect(x, y, W, H); g.rect(l, t, r - l, m - t); g.fill('evenodd'); g.setLineDash([6, 5]); L(l, t, r, t); L(r, t, r, m); L(r, m, l, m); L(l, m, l, t); g.setLineDash([]); }
  if (cfg.rul) { const s = getComputedStyle(document.body), ink = s.getPropertyValue('--fg') || '#fff', pan = s.getPropertyValue('--lane') || '#111', k = S.P ? W / canvasSize(S.P, 1080)[0] : 1, step = [10, 20, 50, 100, 200, 500].find(q => q * k > 34) || 1000; g.fillStyle = pan; g.fillRect(0, 0, w, 15); g.fillRect(0, 0, 15, h); g.fillStyle = g.strokeStyle = ink; g.lineWidth = 0.7; g.font = '8px Poppins,sans-serif'; g.beginPath(); for (let i = -Math.ceil((x - 15) / k / step); x + i * step * k < w; i++) { const p = x + i * step * k; if (p < 15) continue; g.moveTo(p, 5); g.lineTo(p, 15); g.fillText(i * step, p + 2, 8); } for (let i = -Math.ceil((y - 15) / k / step); y + i * step * k < h; i++) { const p = y + i * step * k; if (p < 15) continue; g.moveTo(5, p); g.lineTo(15, p); g.save(); g.translate(8, p + 2); g.rotate(Math.PI / 2); g.fillText(i * step, 0, 0); g.restore(); } g.stroke(); }
}
function scope(now) {
  if (!sc) return; const on = cfg.scope && pc() && S.P; sc.style.display = on ? 'block' : 'none'; if (!on || document.hidden) return; const t = performance.now(); if (!now && t - last < 140) { clearTimeout(late); late = setTimeout(() => scope(true), 150); return; } last = t;
  small = small || document.createElement('canvas'); const w = 160, h = Math.max(20, Math.round(160 * cv.height / Math.max(1, cv.width) / 2)), G = sc.width, B = sc.height; small.width = w; small.height = h; const x = small.getContext('2d', { willReadFrequently: true }); let d; try { x.drawImage(cv, 0, 0, w, h); d = x.getImageData(0, 0, w, h).data; } catch { return; }
  const g = sc.getContext('2d'), I = g.createImageData(G, B), o = I.data, dot = (px, py, r, gr, b, a) => { const i = ((py | 0) * G + (px | 0)) * 4; if (i < 0 || i >= o.length) return; o[i] = Math.min(255, o[i] + r * a); o[i + 1] = Math.min(255, o[i + 1] + gr * a); o[i + 2] = Math.min(255, o[i + 2] + b * a); };
  for (let i = 0; i < o.length; i += 4) { o[i] = o[i + 1] = 14; o[i + 2] = 16; o[i + 3] = 255; } const k = cfg.scope, Y = v => (B - 5) - v / 255 * (B - 10);
  for (let q = 0; q <= 4; q++) for (let p = 0; p < G; p += 2) dot(p, k === 'vec' ? B * q / 4 : Y(q * 63.75), 60, 60, 66, 1);
  if (k === 'hist') { const C = [0, 1, 2].map(() => new Float32Array(256)); for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) C[c][d[i + c]]++; const mx = Math.max(1, [...C[0].slice(2, 254), ...C[1].slice(2, 254), ...C[2].slice(2, 254)].sort((a, b) => b - a)[6]); for (let c = 0; c < 3; c++) for (let p = 0; p < G; p++) { const v = Math.min(1, C[c][Math.round(p / G * 255)] / mx) * (B - 6); for (let y = 0; y < v; y++) dot(p, B - 2 - y, c === 0 ? 210 : 25, c === 1 ? 190 : 25, c === 2 ? 230 : 25, 0.85); } }
  else for (let i = 0; i < d.length; i += 4) { const p = (i / 4) % w, r = d[i], gr = d[i + 1], b = d[i + 2]; if (k === 'wave') dot(p / w * G, Y(0.2126 * r + 0.7152 * gr + 0.0722 * b), 120, 235, 150, 0.35); else if (k === 'par') { const W3 = G / 3 - 4, q = p / w * W3; dot(2 + q, Y(r), 255, 60, 60, 0.4); dot(G / 3 + 2 + q, Y(gr), 60, 235, 90, 0.4); dot(G * 2 / 3 + 2 + q, Y(b), 80, 120, 255, 0.45); } else { const y = 0.2126 * r + 0.7152 * gr + 0.0722 * b; dot(G / 2 + (b - y) / 1.8556 / 255 * B * 0.95, B / 2 - (r - y) / 1.5748 / 255 * B * 0.95, 60 + r, 60 + gr, 60 + b, 0.3); } }
  g.putImageData(I, 0, 0);
}
