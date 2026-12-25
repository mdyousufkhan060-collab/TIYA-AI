// 🔒 Dec 25 2026 10:36 (owner: many more templates, Bangla and English). Own file.
// Text templates made of 1-3 lines, each with its own size, letters and colour, plus drawn parts (frames, ribbons, bursts, underlines…).
// All drawn by our own code. The user types in the normal text box: one line per row. it.tp = { l: layout, f2, p: [main, second, dark, light] }.
import { wantFont } from './fonts.js';
import { drawWA } from './textfx.js';
import { BN_SECTIONS, POOLS } from './tplwords.js';

// colours: main · second · dark · light
const PAL = ['ffffff ff2d55 111111 fff1f3', 'facc15 111111 111111 ffffff', 'ffffff 2563eb 0b1b3a e0edff', 'ff4d00 ffd166 2b1200 fff4e0', '22c55e ffffff 052e16 dcfce7', 'ffffff 7c3aed 1e1040 ede9fe', 'ff5fa2 ffe14d 4a0d2b fff0f7', '00e5ff ff3df0 0a0f1f e6fbff', 'f5d28a 9a6b1f 1c1407 fff8e6', 'ffffff 0f766e 042f2e ccfbf1', 'e11d48 ffffff 30060f ffe4e9', 'fde68a dc2626 3b0a0a fffbeb', 'c7f464 1f2937 111827 f7fee7', 'ffffff f97316 2a1205 ffedd5', '93c5fd ffffff 0c2340 eff6ff', 'ffb4a2 6d2e46 2d1120 fff1ec', 'ffffff 111111 111111 f3f4f6', 'ffe14d 2563eb 0b1b3a ffffff', 'a7f3d0 065f46 022c22 ecfdf5', 'f472b6 312e81 1e1b4b fdf2f8', 'ffffff 16a34a 052e16 f0fdf4', 'fb7185 fef08a 3f0a18 fff7ed', 'd4af37 ffffff 14110a fffaf0', '38bdf8 facc15 082f49 f0f9ff'].map(s => s.split(' ').map(x => '#' + x));
const EN2 = [['Anton', 'Poppins'], ['Lilita One', 'Fredoka'], ['Bebas Neue', 'Montserrat'], ['Pacifico', 'Quicksand'], ['Archivo Black', 'Inter'], ['Playfair Display', 'Lato'], ['Bangers', 'Poppins'], ['Lobster', 'Josefin Sans'], ['Black Ops One', 'Oswald'], ['Abril Fatface', 'Raleway'], ['Titan One', 'Baloo 2'], ['Permanent Marker', 'Caveat'], ['Righteous', 'Rubik'], ['Alfa Slab One', 'Roboto'], ['Dancing Script', 'Cormorant Garamond'], ['Luckiest Guy', 'Nunito'], ['Cinzel', 'Lato'], ['Oswald', 'Dancing Script'], ['Bungee', 'Space Mono'], ['Kaushan Script', 'Work Sans'], ['Passion One', 'Kanit'], ['DM Serif Display', 'Great Vibes'], ['Russo One', 'Exo 2'], ['Montserrat', 'Satisfy']];
const BN2 = [['Hind Siliguri', 'Hind Siliguri'], ['Baloo Da 2', 'Hind Siliguri'], ['Galada', 'Hind Siliguri'], ['Anek Bangla', 'Anek Bangla'], ['Noto Serif Bengali', 'Hind Siliguri'], ['Atma', 'Baloo Da 2'], ['Mina', 'Hind Siliguri'], ['Tiro Bangla', 'Noto Sans Bengali'], ['Hind Siliguri', 'Galada'], ['Noto Sans Bengali', 'Tiro Bangla'], ['Anek Bangla', 'Atma'], ['Kalpurush', 'Hind Siliguri']];

// rows: size · colour (a main, b second, k dark, w light) · options: x box colour · o outline colour · h shadow · r turn · d side step (− left) · g gap · s second font · t wide letters · n hollow letters
const R = s => s.split(' ').map(q => { const [z, c, o = ''] = q.split(','); const r = { z: +z, c }; for (const m of o.matchAll(/([a-z])(-?[\d.]+|[A-Z])?/g)) r[m[1]] = m[2] == null ? 1 : /[A-Z]/.test(m[2]) ? m[2].toLowerCase() : +m[2]; return r; });
const LAY = [
  ['.42,b,st1.5 1.5,a,oKh .42,w,s', ''], ['.4,k,sxB 1.6,a,oK .4,w,s', ''], ['.4,w,st1 1.4,k,xA .4,w,s', ''], ['.42,w,s 1.5,w,xBr-4 .42,a,s', ''], ['.4,a,st2 1.3,w .38,a,s', 'frame'], ['.38,b,s 1.4,k .38,k,s', 'panel'], ['.42,a,s 1.3,w .4,w,s', 'pill'], ['.4,w,st1 1.5,a .4,w,s', 'lines'],
  ['.45,b,sr-5 1.6,a,oKr-5 .45,w,sr-5', 'swash'], ['.4,k,s 1.3,k .4,k,s', 'burst'], ['.4,w,s 1.3,w .4,w,s', 'circle'], ['.42,a,s 1.3,w .4,a,s', 'brackets'], ['.4,b,s 1.5,a,n .4,w,s', ''], ['.42,w,sd-1 1.4,a,d-1 .42,w,sd-1', 'bar'], ['.4,w,s 1.2,w .36,w,s', 'ribbon'], ['.4,k,s 1.25,k .36,k,s', 'bubble'],
  ['.36,k,s 1.3,k .36,k,s', 'ticket'], ['.38,a,st1 1.2,a .38,a,st1', 'stamp'], ['.4,w,s 1.5,a,h .4,w,s', 'wave'], ['.5,b,s 1.5,a,oK .4,k,sxW', ''], ['.42,w,sxK 1.4,k,xAg.02 .42,w,sxKg.02', ''], ['.4,w,s 1.4,w .4,w,s', 'glow'], ['.36,w,st3 1.2,w,t.6 .36,w,st3', 'thin'], ['.42,a,s 1.35,w,h .42,a,s', 'quote'],
  ['.4,k,s 1.4,k .4,k,s', 'tape'], ['.42,w,s 1.5,a,h .42,w,s', 'stars'], ['.4,w,s 1.35,w .4,w,s', 'split'], ['.42,a,s 1.4,a,oKr-3 .4,w,sxB', 'rays'], ['.4,w,s 1.3,w .36,a,s', 'slant'], ['.4,b,st1 1.45,b,oW .4,b,s', ''], ['.42,a,s 1.5,w,oB .42,a,s', ''], ['.4,w,s 1.4,a .4,w,s', 'arrow'],
  ['.4,w,s 1.35,w .4,w,s', 'heart'], ['.44,w,sr3 1.4,k,xAr-3 .44,w,sr3', ''], ['.4,a,s 1.25,w .36,w,s', 'film'], ['.4,k,s 1.3,k .36,k,s', 'note'], ['.4,w,sxB 1.5,a,h .36,w,s', 'under'], ['.42,w,s 1.35,w .4,w,s', 'double'], ['.38,w,sd-1 1.25,w,d-1 .36,a,sd-1', 'lower'], ['.4,k,sd-1 1.2,k,d-1 .36,k,sd-1', 'lower2'],
  ['.4,w,s 1.4,a,n .4,w,s', 'echo'], ['.42,b,s 1.5,w,oKh .4,k,sxA', 'dots'], ['.4,w,s 1.3,w .36,w,s', 'hex'], ['.4,a,s 1.35,w .36,a,s', 'leaf'], ['.42,k,s 1.3,w,xK .4,k,s', 'panelA'], ['.4,w,s 1.35,w .4,w,s', 'search'], ['.4,w,s 1.25,w .36,w,s', 'phone'], ['.42,w,s 1.4,a,oK .4,w,s', 'crown'],
  ['.4,w,s 1.4,w .4,w,s', 'brush'], ['.4,a,st1 1.35,a .4,a,s', 'neon'], ['.42,w,s 1.4,w,h .42,w,s', 'corner'], ['.36,w,s 1.35,k,xW .36,w,sxB', 'stack'],
].map(([r, d]) => ({ rows: R(r), deco: d }));
export const TPL_LAYOUTS = LAY.length;
const MOVE = ['pop', 'up', 'side', 'zoom', 'drop', 'turn'];
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const isBn = s => /[\u0980-\u09FF]/.test(s);

// ---------- words are always readable: too close to what is behind them → dark or white ----------
const lum = x => { const m = /^#(..)(..)(..)$/.exec(x || ''); if (!m) return 0.5; const [r, g, b] = m.slice(1).map(v => { const n = parseInt(v, 16) / 255; return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (x, y) => { const p = lum(x), q = lum(y); return (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05); };
const behind = (d, [a, b, k, l]) => ({ panel: a, panelA: a, pill: k, burst: a, circle: b === '#ffffff' ? k : b, ribbon: b === '#ffffff' ? '#e11d48' : b, bubble: a === '#ffffff' ? l : a, ticket: a, tape: a, split: k, slant: k, film: '#0b0b0b', note: a === '#ffffff' ? '#fff7b0' : a, lower: k, lower2: l, hex: k, phone: k, stack: k, heart: b === '#ffffff' || b === '#111111' ? '#e11d48' : b, brush: b === '#ffffff' ? k : b }[d] || '');
const clear = (col, bg, dark) => (bg ? (ratio(col, bg) >= 2.8 ? col : ratio(dark, bg) > ratio('#ffffff', bg) ? dark : '#ffffff') : lum(col) < 0.22 ? '#ffffff' : col);
// ---------- drawing ----------
const poly = (c, a) => { c.beginPath(); a.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); };
/** parts behind (and around) the words. w,h = size of the words, u = one unit (the big letter's size), q = 0→1 as it arrives */
function deco(c, d, w, h, u, [a, b, k, l], q, t) {
  const p = u * 0.38, W = w + p * 2, H = h + p * 1.5, x = -W / 2, y = -H / 2, lw = Math.max(1, u * 0.055), S = (f, col) => { c[f + 'Style'] = col; };
  c.save(); c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; const grow = f => { c.save(); c.scale(q, 1); f(); c.restore(); };
  switch (d) {
    case 'frame': S('stroke', a); c.setLineDash([(W + H) * 2 * q, (W + H) * 2]); c.strokeRect(x, y, W, H); break;
    case 'panel': S('fill', a); grow(() => c.fillRect(x, y, W, H)); break;
    case 'panelA': S('fill', a); grow(() => c.fillRect(x, y, W, H)); S('stroke', k); c.strokeRect(x + lw * 2, y + lw * 2, W - lw * 4, H - lw * 4); break;
    case 'pill': S('fill', k); grow(() => { rr(c, x - p * 0.6, y, W + p * 1.2, H, H / 2); c.fill(); }); S('stroke', a); rr(c, x - p * 0.6, y, W + p * 1.2, H, H / 2); c.globalAlpha *= q; c.stroke(); break;
    case 'lines': S('stroke', b); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-w / 2 * q, s * (h / 2 + p * 0.45)); c.lineTo(w / 2 * q, s * (h / 2 + p * 0.45)); c.stroke(); } break;
    case 'swash': S('stroke', b); c.lineWidth = lw * 2; c.beginPath(); c.moveTo(-w / 2, h / 2 + p * 0.35); c.quadraticCurveTo(-w * 0.1, h / 2 - p * 0.05, -w / 2 + w * q, h / 2 + p * 0.1); c.stroke(); break;
    case 'burst': { const n = 22, r0 = Math.hypot(w, h) / 2 + p * 0.3; S('fill', a); c.rotate(t * 0.12); c.scale(q, q * Math.max(0.62, Math.min(1, (h + p * 3) / (w + p)))); c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r0 * 1.02 : r0 * 1.2, g = i * Math.PI / n; c[i ? 'lineTo' : 'moveTo'](Math.cos(g) * r, Math.sin(g) * r); } c.closePath(); c.fill(); break; }
    case 'circle': { const r = Math.hypot(w, h) / 2 + p * 0.25; S('fill', b === '#ffffff' ? k : b); c.beginPath(); c.arc(0, 0, r * q, 0, 7); c.fill(); S('stroke', a); c.beginPath(); c.arc(0, 0, r * q * 0.94, 0, 7); c.stroke(); break; }
    case 'brackets': S('stroke', b === '#111111' ? a : b); c.lineWidth = lw * 1.7; for (const s of [-1, 1]) { const X = s * W / 2 * (1.25 - 0.25 * q); c.beginPath(); c.moveTo(X - s * p * 0.6, y); c.lineTo(X, y); c.lineTo(X, y + H); c.lineTo(X - s * p * 0.6, y + H); c.stroke(); } break;
    case 'bar': S('fill', b === '#111111' ? a : b); c.fillRect(x + p * 0.35, -H / 2 * q, lw * 2.6, H * q); break;
    case 'ribbon': { const e = p * 1.1; S('fill', k); for (const s of [-1, 1]) { poly(c, [[s * (W / 2 - e * 0.4), y + p * 0.4], [s * (W / 2 + e) * q, y + p * 0.4], [s * (W / 2 + e * 0.5) * q, p * 0.2], [s * (W / 2 + e) * q, y + H + p * 0.4], [s * (W / 2 - e * 0.4), y + H + p * 0.4]]); c.fill(); } S('fill', b === '#ffffff' ? '#e11d48' : b); grow(() => c.fillRect(x, y, W, H)); break; }
    case 'bubble': S('fill', a === '#ffffff' ? l : a); c.scale(q, q); rr(c, x, y, W, H, u * 0.5); c.fill(); poly(c, [[x + W * 0.2, y + H - 2], [x + W * 0.14, y + H + p], [x + W * 0.38, y + H - 2]]); c.fill(); break;
    case 'ticket': { const n = Math.max(4, Math.round(H / (u * 0.24))); S('fill', a); c.scale(q, 1); c.beginPath(); c.moveTo(x, y); c.lineTo(x + W, y); for (let i = 0; i < n; i++) c.arc(x + W, y + H * (i + 0.5) / n, H / n * 0.32, -Math.PI / 2, Math.PI / 2, true); c.lineTo(x + W, y + H); c.lineTo(x, y + H); for (let i = n - 1; i >= 0; i--) c.arc(x, y + H * (i + 0.5) / n, H / n * 0.32, Math.PI / 2, -Math.PI / 2, true); c.closePath(); c.fill(); S('stroke', k); c.setLineDash([lw * 2, lw * 2]); c.lineWidth = lw * 0.6; c.strokeRect(x + p * 0.5, y + p * 0.25, W - p, H - p * 0.5); break; }
    case 'stamp': c.scale(2 - q, 2 - q); S('stroke', a); c.lineWidth = lw * 1.8; rr(c, x, y, W, H, u * 0.14); c.stroke(); c.lineWidth = lw * 0.7; rr(c, x + lw * 2.4, y + lw * 2.4, W - lw * 4.8, H - lw * 4.8, u * 0.1); c.stroke(); break;
    case 'wave': S('stroke', b); c.lineWidth = lw * 1.5; c.beginPath(); for (let i = 0; i <= 40 * q; i++) { const X = -w / 2 + w * i / 40; c[i ? 'lineTo' : 'moveTo'](X, h / 2 + p * 0.4 + Math.sin(i * 0.9 + t * 4) * u * 0.06); } c.stroke(); break;
    case 'glow': { const g = c.createRadialGradient(0, 0, 0, 0, 0, W * 0.62); g.addColorStop(0, b + 'dd'); g.addColorStop(1, b + '00'); c.globalAlpha *= q; S('fill', g); c.scale(1, Math.min(1, H * 1.5 / W)); c.fillRect(-W, -W, W * 2, W * 2); break; }
    case 'thin': S('stroke', a); c.lineWidth = lw * 0.5; c.strokeRect(-W / 2 * q, y, W * q, H); break;
    case 'quote': S('fill', b === '#111111' ? a : b); c.font = `900 ${u * 2.2}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha *= q * 0.95; c.fillText('“', x + u * 0.1, y + u * 0.55); c.fillText('”', x + W - u * 0.1, y + H + u * 0.35); break;
    case 'tape': S('fill', a); grow(() => { c.beginPath(); const n = 9; c.moveTo(x, y); c.lineTo(x + W, y); for (let i = 0; i <= n; i++) c.lineTo(x + W + (i % 2 ? p * 0.18 : 0), y + H * i / n); for (let i = n; i >= 0; i--) c.lineTo(x - (i % 2 ? p * 0.18 : 0), y + H * i / n); c.fill(); }); break;
    case 'stars': case 'dots': for (let i = 0; i < 12; i++) { const g = i / 12 * Math.PI * 2 + 0.3, X = Math.cos(g) * (W / 2 + u * 0.12), Y = Math.sin(g) * (H / 2 + u * 0.18), z = u * (0.05 + rnd(i) * 0.08) * q * (0.75 + 0.25 * Math.sin(t * 4 + i)); S('fill', i % 2 ? b : a); if (d === 'dots') { c.beginPath(); c.arc(X, Y, z, 0, 7); c.fill(); } else { c.save(); c.translate(X, Y); c.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? z * 0.4 : z * 1.7, e = j * Math.PI / 4; c[j ? 'lineTo' : 'moveTo'](Math.cos(e) * r, Math.sin(e) * r); } c.fill(); c.restore(); } } break;
    case 'split': S('fill', b === '#ffffff' ? k : b); c.fillRect(x, y, W * q, H / 2); S('fill', k); c.fillRect(x + W * (1 - q), 0, W * q, H / 2); break;
    case 'rays': S('fill', a); c.globalAlpha *= 0.28 * q; for (let i = 0; i < 18; i++) { const g = i / 18 * Math.PI * 2 + t * 0.15, r = W * 0.62; poly(c, [[0, 0], [Math.cos(g - 0.08) * r, Math.sin(g - 0.08) * r], [Math.cos(g + 0.08) * r, Math.sin(g + 0.08) * r]]); c.fill(); } break;
    case 'slant': { const e = p * 0.9; S('fill', a === '#ffffff' ? b : a); c.save(); c.translate(lw * 2.5, lw * 2.5); poly(c, [[x + e, y], [x + W + e, y], [x + W - e, y + H], [x - e, y + H]]); c.fill(); c.restore(); S('fill', k); poly(c, [[x + e, y], [x + e + W * q, y], [x - e + W * q, y + H], [x - e, y + H]]); c.fill(); break; }
    case 'arrow': S('stroke', b === '#111111' ? a : b); c.lineWidth = lw * 1.6; { const Y = h / 2 + p * 0.3 + Math.sin(t * 6) * u * 0.05; for (const s of [0, 1]) { c.globalAlpha *= s ? 0.6 : q; c.beginPath(); c.moveTo(-u * 0.22, Y + s * u * 0.18); c.lineTo(0, Y + u * 0.17 + s * u * 0.18); c.lineTo(u * 0.22, Y + s * u * 0.18); c.stroke(); } } break;
    case 'heart': { const s = Math.max(W, H * 1.15) * 0.62 * q * (1 + 0.02 * Math.sin(t * 6)); S('fill', b === '#ffffff' || b === '#111111' ? '#e11d48' : b); c.beginPath(); c.moveTo(0, s * 0.92); c.bezierCurveTo(-s * 1.75, -s * 0.15, -s * 0.85, -s * 1.25, 0, -s * 0.5); c.bezierCurveTo(s * 0.85, -s * 1.25, s * 1.75, -s * 0.15, 0, s * 0.92); c.fill(); break; }
    case 'film': S('fill', '#0b0b0b'); grow(() => { c.fillRect(x, y - p * 0.5, W, H + p); S('fill', '#f4f4f4'); const n = Math.round(W / (u * 0.3)); for (let i = 0; i < n; i++) for (const Y of [y - p * 0.32, y + H + p * 0.08]) c.fillRect(x + W * (i + 0.28) / n, Y, W / n * 0.44, p * 0.24); }); break;
    case 'note': c.rotate(-0.035); S('fill', 'rgba(0,0,0,.25)'); c.fillRect(x + lw * 2, y + lw * 3, W, H); S('fill', a === '#ffffff' ? '#fff7b0' : a); grow(() => c.fillRect(x, y, W, H)); S('fill', 'rgba(255,255,255,.65)'); c.fillRect(-u * 0.4, y - u * 0.13, u * 0.8, u * 0.26); break;
    case 'under': S('fill', b === '#111111' ? a : b); c.fillRect(-w / 2, h / 2 + p * 0.15, w * q, lw * 2.4); break;
    case 'double': S('stroke', a); c.strokeRect(x, y, W * q, H); S('stroke', b === '#111111' ? l : b); c.strokeRect(x + lw * 2.6, y + lw * 2.6, W * q, H); break;
    case 'lower': S('fill', k); c.fillRect(x, y, W * q, H); S('fill', a); c.fillRect(x, y, lw * 3.2, H); S('fill', b === '#111111' ? a : b); c.fillRect(x, y + H, W * q, lw * 1.6); break;
    case 'lower2': S('fill', l); c.fillRect(x, y, W * q, H); S('fill', b === '#ffffff' ? k : b); poly(c, [[x + W * q, y], [x + W * q + p, y], [x + W * q + p * 0.3, y + H], [x + W * q, y + H]]); c.fill(); break;
    case 'hex': { const e = H * 0.45 * q; S('fill', k); poly(c, [[x * q - e, 0], [x * q, y], [-x * q, y], [-x * q + e, 0], [-x * q, y + H], [x * q, y + H]]); c.fill(); S('stroke', a); c.stroke(); break; }
    case 'leaf': S('fill', a); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const g = (-0.9 + i * 0.36), X = s * (W / 2 + u * 0.1 + Math.cos(g) * u * 0.22), Y = Math.sin(g) * H * 0.55; c.save(); c.translate(X, Y); c.rotate(s * (g + 0.7)); c.scale(q, q); c.beginPath(); c.ellipse(0, 0, u * 0.17, u * 0.07, 0, 0, 7); c.fill(); c.restore(); } break;
    case 'search': S('fill', 'rgba(255,255,255,.18)'); rr(c, x, y, W, H, H / 2); c.fill(); S('stroke', l); rr(c, x, y, W, H, H / 2); c.stroke(); c.lineWidth = lw * 1.2; c.beginPath(); c.arc(x + W - p * 0.75, 0, u * 0.13, 0, 7); c.moveTo(x + W - p * 0.75 + u * 0.1, u * 0.1); c.lineTo(x + W - p * 0.75 + u * 0.22, u * 0.22); c.stroke(); break;
    case 'phone': S('fill', k); rr(c, x, y - p * 0.6, W, H + p * 1.2, u * 0.28); c.fill(); S('stroke', a); rr(c, x, y - p * 0.6, W, H + p * 1.2, u * 0.28); c.stroke(); S('fill', a); c.fillRect(-u * 0.3, y - p * 0.32, u * 0.6, lw); break;
    case 'crown': S('fill', '#facc15'); { const Y = -h / 2 - u * 0.12 - (1 - q) * u, z = u * 0.42; poly(c, [[-z, Y], [-z * 1.15, Y - z * 0.9], [-z * 0.5, Y - z * 0.45], [0, Y - z * 1.15], [z * 0.5, Y - z * 0.45], [z * 1.15, Y - z * 0.9], [z, Y]]); c.fill(); } break;
    case 'brush': S('fill', b === '#ffffff' ? k : b); for (let i = 0; i < 7; i++) { const Y = y + H * i / 7, e = (rnd(i) - 0.3) * p * 1.2, f = (rnd(i + 9) - 0.3) * p * 1.2; c.fillRect(x - e, Y, (W + e + f) * q, H / 7 + 1.5); } break;
    case 'neon': S('stroke', a); c.shadowColor = a; c.shadowBlur = u * 0.35; c.globalAlpha *= q * (Math.sin(t * 31) > 0.96 ? 0.5 : 1); rr(c, x, y, W, H, u * 0.18); c.stroke(); c.stroke(); break;
    case 'corner': S('fill', a); for (const [sx, sy] of [[-1, -1], [1, 1]]) { poly(c, [[sx * W / 2, sy * H / 2], [sx * (W / 2 - u * 0.8 * q), sy * H / 2], [sx * W / 2, sy * (H / 2 - u * 0.8 * q)]]); c.fill(); } break;
    case 'stack': S('fill', b === '#ffffff' ? k : b); c.fillRect(x + lw * 4, y + lw * 4, W * q, H); S('fill', k); c.fillRect(x, y, W * q, H); break;
  }
  c.restore();
}
const back = p => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2)), out = p => 1 - Math.pow(1 - Math.max(0, Math.min(1, p)), 3);
/** draws a template text; st = its In / Out / Loop state, shapeTf from render.js */
export function drawTpl(ctx, it, W, H, lt, boxes, animState, shapeTf) {
  const A = animState(it.anim, lt, it.dur), u = (it.size || 90) * H / 1920 * A.scale; if (u < 1) return; const tp = it.tp, L = LAY[tp.l % LAY.length], [, b, k, l] = tp.p, a = it.color || tp.p[0], pal = [a, b, k, l], C = { a, b, k, w: l };
  const words = String(it.text || '').split('\n').map(x => x.trim()).filter(Boolean), main = 1; if (!words.length) words.push(' ');
  const rows = words.length === 1 ? [{ ...L.rows[main], w: words[0], m: 1 }] : words.length === 2 ? [{ ...L.rows[1], w: words[0], m: 1 }, { ...L.rows[2], w: words[1] }] : words.map((w, i) => ({ ...L.rows[Math.min(i, 2)], w, m: i === 1 }));
  wantFont(it.font, 800); if (tp.f2) wantFont(tp.f2, 700);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const up = s => (it.tcase === 'upper' ? s.toUpperCase() : it.tcase === 'lower' ? s.toLowerCase() : s);
  const font = r => `${it.italic ? 'italic ' : ''}${r.s ? 700 : it.weight || 800} ${(u * r.z).toFixed(1)}px "${r.s ? tp.f2 || it.font : it.font}","Hind Siliguri","Poppins",sans-serif`, sp = r => { try { ctx.letterSpacing = (((r.t || 0) * 0.09 + (it.spacing || 0)) * u * r.z).toFixed(1) + 'px'; } catch (e) { /* old browser */ } };
  let w = 0, h = 0; for (const r of rows) { r.w = up(r.w); ctx.font = font(r); sp(r); r.wd = ctx.measureText(r.w).width; } // a long line gets smaller, so it always fits
  for (const r of rows) { const mx = W * 0.8; if (r.wd > mx) { r.z *= mx / r.wd; r.wd = mx; } r.p = r.x ? u * r.z * 0.22 : 0; r.h = u * r.z * (isBn(r.w) ? 1.32 : 1.12) * (1 + (it.lineH || 0)) + (r.x ? u * r.z * 0.12 : 0); w = Math.max(w, r.wd + r.p * 2); h += r.h + (r.g == null ? 0.08 : r.g) * u; }
  const cx = (it.x ?? 0.5) * W + A.dx * W, cy = (it.y ?? 0.5) * H + A.dy * H; ctx.globalAlpha = Math.max(0, Math.min(1, (it.opacity ?? 1) * A.alpha)); ctx.translate(cx, cy); ctx.rotate(((it.rot || 0) + A.rot) * Math.PI / 180); shapeTf(ctx, A); if (A.blur > 0.01) ctx.filter = 'blur(' + (A.blur * 14 * H / 1920).toFixed(1) + 'px)';
  const still = it.anim == null, t = still ? 1.5 : lt; if (L.deco) deco(ctx, L.deco, w, h, u, pal, still ? 1 : Math.max(0.001, out(t / 0.45)), t);
  let y = -h / 2; rows.forEach((r, i) => {
    const q = still ? 1 : (t - 0.12 - i * 0.13) / 0.42, e = tp.m === 'pop' || tp.m === 'turn' ? back(q) : out(q), cyy = y + r.h / 2; y += r.h + (r.g == null ? 0.08 : r.g) * u; if (e <= 0) return; ctx.save(); const n = 1 - e; ctx.globalAlpha *= Math.min(1, Math.max(0, q * 2.2));
    ctx.translate(r.d ? r.d * (w - r.wd) / 2 : it.align === 'left' ? -(w - r.wd) / 2 : it.align === 'right' ? (w - r.wd) / 2 : 0, cyy); if (r.r) ctx.rotate(r.r * Math.PI / 180);
    if (tp.m === 'up') ctx.translate(0, n * u * 0.8); else if (tp.m === 'side') ctx.translate((i % 2 ? 1 : -1) * n * u * 1.6, 0); else if (tp.m === 'drop') ctx.translate(0, -n * u); else if (tp.m === 'turn') { ctx.rotate(n * -0.35); ctx.scale(e, e); } else if (tp.m === 'zoom') ctx.scale(1 + n * 0.9, 1 + n * 0.9); else ctx.scale(e, e);
    ctx.font = font(r); sp(r); const px = u * r.z, dy = isBn(r.w) ? px * 0.04 : px * 0.04;
    if (r.x) { ctx.fillStyle = C[r.x] || a; ctx.fillRect(-r.wd / 2 - r.p, -r.h / 2, r.wd + r.p * 2, r.h); }
    if (it.wa && r.m) drawWA(ctx, it.wa, r.w, 0, dy, px, lt); else {
      const bg = r.x ? C[r.x] : behind(L.deco, pal), own = r.m && r.c === 'a' && it.color && it.color !== tp.p[0], raw = C[r.c] || a, col = own || (r.o && !bg) ? raw : clear(raw, bg, k); if (r.h && r.h !== 1 && L.rows[main].h && r.m) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = px * 0.12; ctx.shadowOffsetY = px * 0.05; } else if (!r.x && !L.deco) { ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = px * 0.1; }
      if (L.deco === 'neon' || (it.glow && r.m)) { ctx.shadowColor = it.glow || a; ctx.shadowBlur = px * 0.35; } if (L.deco === 'echo' && r.m) { ctx.lineWidth = px * 0.02; ctx.strokeStyle = a; for (const o of [2, 1]) { ctx.globalAlpha *= 0.6; ctx.strokeText(r.w, 0, dy + px * 0.16 * o); } ctx.globalAlpha = Math.max(0, Math.min(1, (it.opacity ?? 1) * A.alpha)); }
      const so = it.stroke && it.strokeW && r.m ? [it.stroke, it.strokeW] : r.o ? [ratio(C[r.o] || k, col) > 1.9 ? C[r.o] || k : lum(col) > 0.4 ? k : '#ffffff', 0.13] : null; if (r.n) { ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1, px * 0.035); ctx.strokeStyle = col; ctx.strokeText(r.w, 0, dy); } else { if (so) { ctx.lineJoin = 'round'; ctx.lineWidth = px * so[1]; ctx.strokeStyle = so[0]; ctx.strokeText(r.w, 0, dy); ctx.shadowColor = 'transparent'; } ctx.fillStyle = col; ctx.fillText(r.w, 0, dy); }
    } ctx.restore();
  });
  ctx.restore(); if (boxes) boxes[it.id] = { cx, cy, w: w + u * 0.9, h: h + u * 0.7 };
}

// ---------- the list ----------
const PER_EN = 72, PER_BN = 96, bnAt = new Map(BN_SECTIONS.map(s => [s[0], s[1]]));
export const newTplCount = name => (bnAt.has(name) ? PER_BN : POOLS[name] ? PER_EN : 0);
const HOT = { '3D': 1, Kaomoji: 1 };
/** new template number i of a section (own = the section's words from texttpldata.js) */
export function newTpl(name, i, own = []) {
  const s = [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7), bn = bnAt.get(name); let lines;
  if (bn) lines = bn[i % bn.length]; else { const en = own.filter(w => !isBn(w)), [u, d] = POOLS[name]; lines = [u[(i + Math.floor(i / en.length)) % u.length], en[i % en.length], d[(i * 3 + Math.floor(i / 5)) % d.length]]; }
  const l = (i + s) % LAY.length, pi = (i * 5 + Math.floor(i / LAY.length) * 7 + s) % PAL.length, [f, f2] = bn ? BN2[(i * 5 + s) % BN2.length] : HOT[name] ? ['Poppins', 'Poppins'] : EN2[(i * 7 + s) % EN2.length], big = lines[1];
  return { text: lines.join('\n'), font: f, weight: 800, size: big.length > 16 ? 84 : big.length > 10 ? 104 : 130, color: PAL[pi][0], x: 0.5, y: 0.5, tp: { l, f2, p: PAL[pi], m: MOVE[(i + s) % MOVE.length] } };
}
