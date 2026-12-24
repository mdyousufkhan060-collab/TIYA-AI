// MY ROSE BD Editing — Text effects (word art) laid out like CapCut's Text › Text effects (owner, Dec 24 2026).
// CapCut's 22 sections in CapCut's order; CapCut shows its effects as pictures without names, and its files can't be copied,
// so every tile here is our own word-art style made in code (fill colours / gradient, 1–2 outlines, glow, 3D depth, box,
// texture, small decorations like snow caps, holly, sparkles, flames, drips). 40 styles per section.
// A text item keeps its style in  it.wa  = { f:[colours], gd:'v'|'h', s1:[colour,width], s2:[colour,width], gl, ex:[colour,depth],
// bx, tx, dc, w }. render.js calls drawWA() for each line.

export const WA_SECTIONS = ['PRO', 'Trending', 'Christmas', 'New Year', 'Classic', 'NEW', 'Hits', 'Ducky', 'Animation', 'Food', 'Textile Art', 'Manuscript', 'Metal', 'Glow', 'Textured', 'Mono', 'Blue', 'Red', 'Yellow', 'Multicolor', 'Green', 'Pink', 'Purple'];
export const WA_PER = 40;

const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hsl = (h, s, l) => `hsl(${Math.round(h)},${Math.round(s)}%,${Math.round(l)}%)`;
const pick = (r, a) => a[Math.floor(r() * a.length)];

const FAM = {
  Blue: [200, 235], Red: [350, 12], Yellow: [42, 58], Green: [100, 150], Pink: [320, 345], Purple: [262, 292],
};
const LOOKS = ['solid', 'grad', 'outline', 'double', 'neon', 'extrude', 'box', 'sticker', 'chrome', 'shadow'];

function base(r, hue, sat = 85) {
  const look = pick(r, LOOKS), L = 50 + r() * 15;
  const c1 = hsl(hue, sat, L), c2 = hsl(hue + (r() - 0.5) * 40, sat, L - 18), dark = hsl(hue, sat * 0.8, 14), light = hsl(hue, 90, 92);
  const s = { f: [c1], w: 900 };
  switch (look) {
    case 'grad': s.f = [hsl(hue, sat, 72), c1, c2]; s.s1 = [dark, 0.07]; break;
    case 'outline': s.f = ['#ffffff']; s.s1 = [c1, 0.1]; break;
    case 'double': s.s1 = ['#ffffff', 0.08]; s.s2 = [c2, 0.18]; break;
    case 'neon': s.f = [light]; s.gl = c1; s.s1 = [c1, 0.035]; break;
    case 'extrude': s.s1 = [dark, 0.06]; s.ex = [dark, 0.09]; break;
    case 'box': s.f = ['#ffffff']; s.bx = c1; break;
    case 'sticker': s.s1 = [dark, 0.07]; s.s2 = ['#ffffff', 0.2]; break;
    case 'chrome': s.f = [light, c1, dark, c1]; s.s1 = ['#111', 0.05]; break;
    case 'shadow': s.f = [c1]; s.ex = ['rgba(0,0,0,.55)', 0.06]; break;
    default: s.s1 = ['#000000', 0.06];
  }
  return s;
}


// ---------- PRO: hand-made professional looks (owner, Dec 24 2026 "ক্যাপ কার্ড এর মত প্রফেশনাল") ----------
// extra fields: hl gloss highlight, is inner shade, ls [colour,length] long shadow, sp [[colour,dx,dy]…] offset copies,
// gs [colours] gradient outline, hg moving rainbow, gt glitch, dsh [colour,blur,dy] soft drop shadow
const PRO = [
  { f: ['#ffffff', '#d7dde4', '#7d8792', '#f4f6f8', '#8d96a0'], s1: ['#1a1d21', 0.05], ex: ['#0c0e10', 0.1], hl: 1, dsh: ['rgba(0,0,0,.6)', 0.25, 0.12] }, // chrome 3D
  { f: ['#fff7cf', '#ffd45a', '#b67d0b', '#ffe9a0', '#9a6400'], s1: ['#3a2500', 0.05], ex: ['#241600', 0.1], hl: 1, dc: 'sparkle', dsh: ['rgba(0,0,0,.6)', 0.25, 0.12] }, // luxury gold
  { f: ['#ffffff'], gl: '#ff2bd6', s1: ['#ff2bd6', 0.04], s2: ['#4b00ff', 0.09], w: 900 }, // neon pink tube
  { f: ['#e9fdff'], gl: '#00e5ff', s1: ['#00d2ff', 0.04], dsh: ['rgba(0,229,255,.6)', 0.6, 0] }, // ice neon
  { f: ['#ffe14d', '#ff7a00', '#ff1f00'], s1: ['#4a0b00', 0.06], dc: 'flame', dsh: ['rgba(255,80,0,.6)', 0.4, 0] }, // fire
  { f: ['#ffffff', '#bff4ff', '#58c7ff'], s1: ['#0a3d6b', 0.05], s2: ['#ffffff', 0.14], hl: 1, dc: 'snow' }, // frozen
  { f: ['#ffffff'], sp: [['#ff2a6d', -0.05, 0], ['#05d9e8', 0.05, 0]], w: 900 }, // RGB split
  { f: ['#ffffff'], gt: 1, sp: [['#ff004c', -0.03, 0], ['#00f0ff', 0.03, 0]] }, // glitch
  { f: ['#ff5ec4', '#7b5cff', '#00d4ff'], gd: 'h', s1: ['#ffffff', 0.06], hg: 1, hl: 1 }, // holographic
  { f: ['#fffb96'], sp: [['#ff6ad5', 0.06, 0.06], ['#8c1eff', 0.12, 0.12]], s1: ['#2b0050', 0.04] }, // retro 80s
  { f: ['#ffffff'], ls: ['rgba(20,20,30,.55)', 0.55], s1: ['#111', 0.04] }, // long shadow
  { f: ['#ff3b30'], ls: ['#7a0a05', 0.45], s1: ['#ffffff', 0.05] }, // long shadow red
  { f: ['rgba(0,0,0,0)'], gs: ['#ff5f6d', '#ffc371'], s1: ['#ff5f6d', 0.06] }, // gradient outline only
  { f: ['rgba(0,0,0,0)'], s1: ['#ffffff', 0.04], gl: '#ffffff' }, // white line glow
  { f: ['#111111'], s1: ['#ffffff', 0.07], s2: ['#111111', 0.15], dsh: ['rgba(0,0,0,.5)', 0.2, 0.1] }, // stamp black
  { f: ['#ffde00'], s1: ['#111111', 0.08], ex: ['#111111', 0.12], sp: [['#ff2d55', 0.1, 0.1]] }, // comic pop
  { f: ['#ffffff', '#ffe5f1'], s1: ['#ff4f9a', 0.08], s2: ['#ffffff', 0.17], ex: ['#d1176a', 0.08], dc: 'hearts' }, // cute pink
  { f: ['#7cffb0', '#18c964'], s1: ['#03351a', 0.06], gl: '#3dff8a', hl: 1 }, // toxic green
  { f: ['#f8f1e3'], is: 1, bx: '#2b1d14', w: 800 }, // vintage label
  { f: ['#ffffff', '#cfd8ff'], s1: ['#1b2bff', 0.05], ex: ['#0a1170', 0.11], hl: 1 }, // blue 3D
  { f: ['#ff9a9e', '#fad0c4', '#fbc2eb'], s1: ['#ffffff', 0.08], dsh: ['rgba(255,120,160,.5)', 0.4, 0.06], hl: 1 }, // pastel glossy
  { f: ['#ffffff'], bx: '#e11d48', dsh: ['rgba(0,0,0,.45)', 0.25, 0.12] }, // red label pro
  { f: ['#111111'], bx: '#ffd400', dsh: ['rgba(0,0,0,.45)', 0.25, 0.12] }, // yellow label
  { f: ['#ffffff'], s1: ['#000000', 0.04], dsh: ['rgba(0,0,0,.85)', 0.5, 0.05] }, // cinema subtitle
  { f: ['#e8e8e8', '#9e9e9e'], is: 1, ex: ['#3a3a3a', 0.06], s1: ['#202020', 0.03] }, // emboss stone
  { f: ['#00ffd5', '#0078ff'], gd: 'h', s1: ['#001a33', 0.06], gl: '#00c3ff' }, // cyber
  { f: ['#ff004c', '#ff7b00', '#ffe600', '#00d26a', '#0091ff', '#8b00ff'], gd: 'h', s1: ['#ffffff', 0.07], s2: ['#111111', 0.14], hg: 1 }, // rainbow pro
  { f: ['#ffd1a6', '#c06c2b', '#5a2a0a'], s1: ['#ffffff', 0.06], s2: ['#5a2a0a', 0.14], dc: 'drip' }, // caramel
  { f: ['#ffffff'], gl: '#ffb300', s1: ['#ffb300', 0.03], dc: 'sparkle' }, // gold glow
  { f: ['#3a0ca3', '#7209b7', '#f72585'], s1: ['#ffffff', 0.06], ex: ['#240046', 0.1], hl: 1 }, // purple bold
  { f: ['#d4fc79', '#96e6a1'], s1: ['#14532d', 0.07], s2: ['#ffffff', 0.15] }, // fresh mint
  { f: ['#ffffff'], sp: [['#111', 0.04, 0.04]], s1: ['#111', 0.03] }, // offset print
  { f: ['#141414'], gl: '#ff1e1e', s1: ['#ff1e1e', 0.04] }, // dark red neon
  { f: ['#fdfbfb', '#ebedee'], s1: ['#c9a227', 0.05], s2: ['#fff8dc', 0.11], dsh: ['rgba(0,0,0,.4)', 0.3, 0.1], dc: 'stars' }, // wedding
  { f: ['#00c6ff', '#0072ff'], s1: ['#ffffff', 0.06], ls: ['rgba(0,40,90,.6)', 0.4] }, // ocean long
  { f: ['#ff512f', '#dd2476'], gd: 'h', s1: ['#ffffff', 0.05], dsh: ['rgba(221,36,118,.55)', 0.45, 0.08], hl: 1 }, // sunset pop
  { f: ['#ffffff'], s1: ['#111', 0.09], s2: ['#ffde59', 0.19], ex: ['#111', 0.08] }, // youtube thumbnail
  { f: ['#fff200'], s1: ['#000', 0.1], ex: ['#000', 0.1], dsh: ['rgba(0,0,0,.7)', 0.3, 0.15] }, // thumbnail yellow
  { f: ['#ffffff', '#ffd6e0'], gl: '#ff7aa2', hl: 1, dc: 'hearts' }, // love glow
  { f: ['#b8c6db', '#f5f7fa'], s1: ['#3f4c6b', 0.05], hg: 1, hl: 1, dc: 'sparkle' }, // silver holo
];

// ---------- PRO, part 2: 40 more looks (owner, Dec 24 2026 "আরো প্রফেশনাল টেক্সট ইফেক্ট আর নাম দাও") ----------
PRO.push(
  { f: ['#fffdf5', '#f6d36b', '#c08a1e', '#fff1b0', '#8a5a0a'], s1: ['#ffffff', 0.04], s2: ['#5b3a00', 0.1], ex: ['#2b1a00', 0.08], hl: 1, dc: 'sparkle' }, // Royal Gold
  { f: ['#f7f7f7', '#a8b0b8', '#ffffff', '#6e7780'], gd: 'h', s1: ['#2a2f35', 0.05], hl: 1, dsh: ['rgba(0,0,0,.55)', 0.3, 0.1] }, // Brushed Steel
  { f: ['#ffe8f4', '#ff9ccf', '#ff5fae'], s1: ['#ffffff', 0.06], s2: ['#ff2e93', 0.13], hl: 1, dsh: ['rgba(255,46,147,.5)', 0.4, 0.05] }, // Bubblegum
  { f: ['#ffffff'], gl: '#a855f7', s1: ['#a855f7', 0.035], s2: ['#22d3ee', 0.08] }, // Violet Neon
  { f: ['#e9ffe9'], gl: '#22ff66', s1: ['#22ff66', 0.035], dsh: ['rgba(34,255,102,.5)', 0.6, 0] }, // Matrix Green
  { f: ['#fff3c4'], gl: '#ffb400', s1: ['#ff7a00', 0.035], s2: ['#5a1a00', 0.09] }, // Amber Neon
  { f: ['#111111'], s1: ['#ffffff', 0.05], ls: ['rgba(0,0,0,.45)', 0.6], dsh: ['rgba(0,0,0,.4)', 0.2, 0.06] }, // Black Long
  { f: ['#ffffff'], bx: '#111111', sp: [['#ffd400', 0.04, 0]] }, // News Bar
  { f: ['#ffffff'], bx: '#0057ff', dsh: ['rgba(0,0,0,.45)', 0.25, 0.12] }, // Blue Label
  { f: ['#ffffff'], bx: '#16a34a', dsh: ['rgba(0,0,0,.45)', 0.25, 0.12] }, // Green Label
  { f: ['#1a1a1a'], bx: '#ffffff', dsh: ['rgba(0,0,0,.4)', 0.3, 0.1] }, // White Label
  { f: ['#ffffff'], bx: '#ff2d55', sp: [['#111111', 0.06, 0.06]] }, // Sale Tag
  { f: ['#ff3b30', '#b30000'], s1: ['#ffffff', 0.08], s2: ['#111111', 0.16], ex: ['#111111', 0.1], dc: 'flame' }, // Hot Deal
  { f: ['#ffe600'], s1: ['#e11d48', 0.08], s2: ['#ffffff', 0.17], ex: ['#7f1d1d', 0.08], dc: 'stars' }, // Mega Sale
  { f: ['#ffffff', '#e0f2ff'], s1: ['#0ea5e9', 0.07], s2: ['#ffffff', 0.15], ex: ['#075985', 0.08] }, // Sky Sticker
  { f: ['#fef3c7', '#fbbf24'], s1: ['#78350f', 0.07], s2: ['#fffbeb', 0.16], ex: ['#451a03', 0.08] }, // Honey Sticker
  { f: ['#00f5d4', '#00bbf9', '#9b5de5'], gd: 'h', s1: ['#0b0b1e', 0.06], gl: '#00f5d4', hl: 1 }, // Aurora
  { f: ['#f72585', '#7209b7', '#3a0ca3', '#4361ee', '#4cc9f0'], gd: 'h', hg: 1, s1: ['#ffffff', 0.05], dsh: ['rgba(114,9,183,.55)', 0.45, 0.06] }, // Galaxy
  { f: ['#ffecd2', '#fcb69f'], s1: ['#7c2d12', 0.05], hl: 1, dsh: ['rgba(124,45,18,.45)', 0.3, 0.1] }, // Peach Glossy
  { f: ['#e0c3fc', '#8ec5fc'], s1: ['#ffffff', 0.07], s2: ['#4338ca', 0.13], hl: 1 }, // Lavender Sky
  { f: ['#43e97b', '#38f9d7'], gd: 'h', s1: ['#064e3b', 0.06], ex: ['#022c22', 0.08], hl: 1 }, // Emerald 3D
  { f: ['#ff0844', '#ffb199'], s1: ['#ffffff', 0.06], ex: ['#7f0020', 0.09], hl: 1 }, // Ruby 3D
  { f: ['#ffffff', '#d9e4ff'], s1: ['#0a1a4a', 0.05], ex: ['#06102e', 0.12], hl: 1, dsh: ['rgba(0,0,0,.6)', 0.3, 0.15] }, // Movie Title
  { f: ['#f5f0e1'], s1: ['#3b2a1a', 0.03], dsh: ['rgba(0,0,0,.75)', 0.5, 0.04], w: 700 }, // Documentary
  { f: ['#ffffff'], s1: ['rgba(255,255,255,.35)', 0.1], dsh: ['rgba(0,0,0,.35)', 0.5, 0.08], w: 800 }, // Soft Glass
  { f: ['rgba(255,255,255,.85)', 'rgba(200,230,255,.55)'], s1: ['rgba(255,255,255,.9)', 0.03], gl: 'rgba(160,210,255,.9)', hl: 1 }, // Crystal
  { f: ['#2b2b2b', '#0a0a0a'], s1: ['#d4af37', 0.05], s2: ['#111', 0.1], dc: 'sparkle', hl: 1 }, // Black Gold
  { f: ['#ffffff'], sp: [['#00e5ff', -0.04, -0.03], ['#ff00e5', 0.04, 0.03]], gt: 1, s1: ['#111', 0.02] }, // Cyber Glitch
  { f: ['#ffffff'], sp: [['#ff2d55', 0.035, 0.035], ['#ffd400', 0.07, 0.07], ['#22d3ee', 0.105, 0.105]], s1: ['#111', 0.04] }, // Triple Pop
  { f: ['#ffd400'], sp: [['#111111', 0.08, 0.08]], s1: ['#111111', 0.06] }, // Bold Shadow
  { f: ['rgba(0,0,0,0)'], s1: ['#ffffff', 0.06], s2: ['#ff2d55', 0.14] }, // Double Outline
  { f: ['rgba(0,0,0,0)'], gs: ['#00c6ff', '#0072ff', '#a855f7'], s1: ['#00c6ff', 0.06], gl: '#3b82f6' }, // Blue Wire Glow
  { f: ['#ffffff', '#f1f5f9'], s1: ['#64748b', 0.04], is: 1, dsh: ['rgba(15,23,42,.35)', 0.35, 0.1] }, // Clean Minimal
  { f: ['#0f172a'], s1: ['#f8fafc', 0.05], dsh: ['rgba(255,255,255,.6)', 0.4, 0] }, // Dark Halo
  { f: ['#ffd6a5', '#ff9f1c', '#e85d04'], s1: ['#3b1702', 0.06], ex: ['#3b1702', 0.1], hl: 1, dc: 'sparkle' }, // Bronze Award
  { f: ['#ffffff'], tx: 'noise', bx: '#7c2d12', w: 800 }, // Craft Label
  { f: ['#e63946', '#ffffff'], tx: 'candy', s1: ['#7f1d1d', 0.07], s2: ['#ffffff', 0.15] }, // Candy Stripe
  { f: ['#2563eb', '#1e3a8a'], tx: 'dots', s1: ['#ffffff', 0.07], ex: ['#0b1a4a', 0.08] }, // Pop Dots
  { f: ['#a3e635', '#65a30d'], s1: ['#1a2e05', 0.06], s2: ['#ecfccb', 0.14], dc: 'drip' }, // Slime
  { f: ['#ffffff', '#fde68a'], gl: '#facc15', s1: ['#a16207', 0.04], dc: 'stars', hl: 1 }, // Star Shine
);
export const PRO_NAMES = ['Chrome 3D', 'Luxury Gold', 'Neon Pink', 'Ice Neon', 'Fire', 'Frozen', 'RGB Split', 'Glitch', 'Holographic', 'Retro 80s', 'Long Shadow', 'Long Shadow Red', 'Gradient Outline', 'Line Glow', 'Black Stamp', 'Comic Pop', 'Cute Pink', 'Toxic Green', 'Vintage Label', 'Blue 3D', 'Pastel Glossy', 'Red Label', 'Yellow Label', 'Cinema Subtitle', 'Stone Emboss', 'Cyber', 'Rainbow Pro', 'Caramel', 'Gold Glow', 'Purple Bold', 'Fresh Mint', 'Offset Print', 'Dark Red Neon', 'Wedding', 'Ocean Long', 'Sunset Pop', 'YouTube Thumbnail', 'Thumbnail Yellow', 'Love Glow', 'Silver Holo'].concat(['Royal Gold', 'Brushed Steel', 'Bubblegum', 'Violet Neon', 'Matrix Green', 'Amber Neon', 'Black Long', 'News Bar', 'Blue Label', 'Green Label', 'White Label', 'Sale Tag', 'Hot Deal', 'Mega Sale', 'Sky Sticker', 'Honey Sticker', 'Aurora', 'Galaxy', 'Peach Glossy', 'Lavender Sky', 'Emerald 3D', 'Ruby 3D', 'Movie Title', 'Documentary', 'Soft Glass', 'Crystal', 'Black Gold', 'Cyber Glitch', 'Triple Pop', 'Bold Shadow', 'Double Outline', 'Blue Wire Glow', 'Clean Minimal', 'Dark Halo', 'Bronze Award', 'Craft Label', 'Candy Stripe', 'Pop Dots', 'Slime', 'Star Shine']);
/** how many looks a section has (PRO = 80, others 40) and the PRO look's name */
export const waCount = sec => (sec === 'PRO' ? PRO.length : WA_PER);
export const waName = (sec, i) => (sec === 'PRO' ? PRO_NAMES[i] || '' : '');

const CACHE = new Map();
/** style i of a section */
export function waStyle(sec, i) {
  const key = sec + ':' + i;
  if (CACHE.has(key)) return CACHE.get(key);
  const r = rng(hash(key));
  let s;
  const H = () => r() * 360;
  if (sec === 'PRO') { s = { w: 900, ...PRO[i % PRO.length] }; CACHE.set(key, s); return s; }
  if (FAM[sec]) { const [a, b] = FAM[sec]; let h = a + r() * (((b - a + 360) % 360) || 30); s = base(r, h % 360); }
  else switch (sec) {
    case 'Christmas': {
      const pal = pick(r, [['#e31b23', '#ffffff'], ['#1f8a3b', '#ffffff'], ['#ffffff', '#e31b23'], ['#ffd54a', '#a3122a'], ['#ffffff', '#1d6fe0']]);
      s = { f: [pal[0]], s1: [pal[1], 0.07], w: 900 };
      if (r() < 0.5) s.s2 = ['#0b3d1f', 0.17];
      if (r() < 0.35) s.tx = 'candy';
      s.dc = pick(r, ['snow', 'holly', 'sparkle', 'snow', 'lights', null]); break;
    }
    case 'New Year': {
      const k = Math.floor(r() * 4);
      s = k === 0 ? { f: ['#fff1b8', '#ffc531', '#b67a12'], s1: ['#5a3a00', 0.05], w: 900, dc: 'sparkle' }
        : k === 1 ? { f: ['#ffffff'], bx: pick(r, ['#d0102a', '#111111', '#f6e7c1']), w: 900, dc: r() < 0.5 ? 'confetti' : null }
          : k === 2 ? { f: ['#ff3b3b'], s1: ['#ffffff', 0.08], s2: ['#7a0010', 0.16], w: 900, dc: 'confetti' }
            : { f: ['#ffd24d'], gl: '#ff9a1f', s1: ['#6b3f00', 0.03], w: 900, dc: 'sparkle' };
      break;
    }
    case 'Classic': {
      const k = Math.floor(r() * 6);
      s = [{ f: ['#ffffff'], s1: ['#000000', 0.08] }, { f: ['#ffffff'], ex: ['rgba(0,0,0,.6)', 0.05] }, { f: ['#111111'], s1: ['#ffffff', 0.1] },
        { f: [pick(r, ['#ffe600', '#ff4d4d', '#2fd0ff', '#ffffff'])], s1: ['#000000', 0.09], ex: ['#000000', 0.06] }, { f: ['#ffffff'], bx: pick(r, ['#111111', '#e11d48', '#f5d0a9']) },
        { f: ['#ffffff'], gl: pick(r, ['#00e5ff', '#ffffff', '#ff4d9d']) }][k];
      s.w = 900; break;
    }
    case 'Ducky': s = { f: [pick(r, ['#ffd31a', '#ffb000', '#ffe56b'])], s1: [pick(r, ['#ff7a00', '#6b3a00', '#ffffff']), 0.08], s2: [r() < 0.5 ? '#ffffff' : '#ff7a00', 0.17], ex: r() < 0.5 ? ['#c25b00', 0.07] : null, w: 900, dc: r() < 0.4 ? 'hearts' : null }; break;
    case 'Animation': { const h = H(); s = { f: [hsl(h, 95, 62), hsl(h + 30, 95, 52)], s1: ['#1a1a1a', 0.08], s2: ['#ffffff', 0.18], ex: ['#1a1a1a', 0.08], w: 900, dc: r() < 0.3 ? 'stars' : null }; break; }
    case 'Food': { const pal = pick(r, [['#7a3e1d', '#4a2410'], ['#ff6f91', '#c2185b'], ['#fff3d6', '#c88a3a'], ['#ffb300', '#a0522d'], ['#8bc34a', '#33691e']]); s = { f: [pal[0], pal[1]], s1: ['#ffffff', 0.07], s2: [pal[1], 0.15], w: 900, dc: r() < 0.6 ? 'drip' : 'sparkle' }; break; }
    case 'Textile Art': { const h = H(); s = { f: [hsl(h, 70, 70), hsl(h, 60, 55)], s1: [hsl(h, 50, 30), 0.06], s2: ['#ffffff', 0.13], tx: pick(r, ['knit', 'dots', 'stripes', 'check']), w: 900 }; break; }
    case 'Manuscript': s = { f: [pick(r, ['#2b1d0e', '#1a1a1a', '#5a1a1a', '#0e2a4a'])], bx: pick(r, ['#f4e7c5', '#fffaf0', '#efe0b9']), w: 700, serif: true, ex: r() < 0.3 ? ['rgba(0,0,0,.25)', 0.03] : null }; break;
    case 'Metal': { const gold = r() < 0.45; s = gold ? { f: ['#fff6c8', '#f2c14e', '#8a5a00', '#ffe08a', '#a86f00'], s1: ['#3d2600', 0.05], ex: ['#2b1b00', 0.07], w: 900 } : { f: ['#ffffff', '#c9ced6', '#5e6670', '#e8ebef', '#6b737d'], s1: ['#1b1e22', 0.05], ex: ['#111418', 0.07], w: 900 }; if (r() < 0.3) s.dc = 'sparkle'; break; }
    case 'Glow': { const h = H(); s = { f: [r() < 0.5 ? '#ffffff' : hsl(h, 100, 85)], gl: hsl(h, 100, 55), s1: [hsl(h, 100, 60), 0.03], w: 900 }; if (r() < 0.4) s.s2 = [hsl(h + 40, 100, 50), 0.09]; break; }
    case 'Textured': { const h = H(); s = { f: [hsl(h, 75, 60), hsl(h + 20, 75, 45)], s1: ['#111', 0.06], tx: pick(r, ['noise', 'dots', 'stripes', 'check', 'knit']), w: 900 }; if (r() < 0.4) s.ex = ['#111', 0.06]; break; }
    case 'Mono': { const k = Math.floor(r() * 5); s = [{ f: ['#ffffff'], s1: ['#000', 0.08] }, { f: ['#111111'], s1: ['#fff', 0.08] }, { f: ['#ffffff', '#9a9a9a'], ex: ['#222', 0.07] }, { f: ['#ffffff'], gl: '#ffffff' }, { f: ['#ffffff'], bx: '#111111' }][k]; s.w = 900; if (r() < 0.3) s.tx = 'noise'; break; }
    case 'Multicolor': s = { f: ['#ff3b5c', '#ffb800', '#2bd96b', '#22a7ff', '#a34dff'], gd: 'h', s1: [pick(r, ['#ffffff', '#111111']), 0.07], s2: r() < 0.5 ? ['#111111', 0.15] : null, w: 900, dc: r() < 0.3 ? 'stars' : null }; break;
    default: { // Trending · NEW · Hits — a mix of every look
      const h = H(); s = base(r, h, 80 + r() * 20);
      if (r() < 0.25) s.dc = pick(r, ['sparkle', 'flame', 'stars', 'hearts', 'drip']);
      if (r() < 0.12) s.tx = pick(r, ['noise', 'stripes', 'dots']);
    }
  }
  CACHE.set(key, s);
  return s;
}

// ---------- drawing ----------
let OFF = null;
function off(w, h) {
  if (!OFF) { OFF = document.createElement('canvas'); OFF._x = OFF.getContext('2d'); }
  if (OFF.width < w || OFF.height < h) { OFF.width = Math.max(OFF.width, w); OFF.height = Math.max(OFF.height, h); }
  return OFF;
}
function texture(c, kind, w, h, px) {
  c.save(); c.globalCompositeOperation = 'source-atop';
  if (kind === 'stripes' || kind === 'candy') { c.fillStyle = kind === 'candy' ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.28)'; const s = px * 0.22; c.translate(w / 2, h / 2); c.rotate(-0.6); for (let x = -w; x < w; x += s * 2) c.fillRect(x, -h, s, h * 2); }
  else if (kind === 'dots') { c.fillStyle = 'rgba(255,255,255,.4)'; const s = px * 0.16; for (let y = s; y < h; y += s * 2) for (let x = s + ((y / s / 2) % 2) * s; x < w; x += s * 2) { c.beginPath(); c.arc(x, y, s * 0.45, 0, Math.PI * 2); c.fill(); } }
  else if (kind === 'check') { c.fillStyle = 'rgba(0,0,0,.18)'; const s = px * 0.18; for (let y = 0; y < h; y += s) for (let x = ((y / s) % 2) * s; x < w; x += s * 2) c.fillRect(x, y, s, s); }
  else if (kind === 'knit') { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(1, px * 0.03); const s = px * 0.14; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + s / 2, y + s); c.lineTo(x + s, y); c.stroke(); } }
  else if (kind === 'noise') { for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.25)'; const x = ((i * 97.13) % 1) * w, y = ((i * 57.71) % 1) * h; c.fillRect((Math.sin(i * 12.9) * 0.5 + 0.5) * w, (Math.cos(i * 7.7) * 0.5 + 0.5) * h, px * 0.04 + 1, px * 0.04 + 1); void x; void y; } }
  c.restore();
}
function deco(ctx, kind, x, y, tw, px, lt) {
  const L = x - tw / 2, R = x + tw / 2, T = y - px * 0.45;
  ctx.save();
  if (kind === 'snow') { ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = px * 0.05; ctx.beginPath(); for (let k = 0; k <= 8; k++) { const xx = L + (tw * k) / 8; const rr = px * (0.07 + 0.04 * ((k * 37) % 3) / 2); ctx.moveTo(xx + rr, T - px * 0.06); ctx.arc(xx, T - px * 0.06, rr, 0, Math.PI * 2); } ctx.fill(); }
  else if (kind === 'holly') { for (const sx of [L - px * 0.05, R + px * 0.05]) { ctx.fillStyle = '#1f8a3b'; for (const a of [-0.6, 0.6]) { ctx.save(); ctx.translate(sx, T); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, -px * 0.14, px * 0.07, px * 0.16, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } ctx.fillStyle = '#e31b23'; ctx.beginPath(); ctx.arc(sx, T, px * 0.07, 0, Math.PI * 2); ctx.fill(); } }
  else if (kind === 'lights') { const cols = ['#ff3b3b', '#ffd400', '#2bd96b', '#22a7ff']; ctx.strokeStyle = '#1b4d2a'; ctx.lineWidth = px * 0.03; ctx.beginPath(); ctx.moveTo(L, T); ctx.quadraticCurveTo(x, T + px * 0.15, R, T); ctx.stroke(); for (let k = 0; k < 7; k++) { const u = k / 6, xx = L + tw * u, yy = T + Math.sin(u * Math.PI) * px * 0.075; ctx.fillStyle = cols[k % 4]; ctx.shadowColor = cols[k % 4]; ctx.shadowBlur = px * 0.15 * (0.6 + 0.4 * Math.sin(lt * 6 + k)); ctx.beginPath(); ctx.ellipse(xx, yy + px * 0.06, px * 0.04, px * 0.06, 0, 0, Math.PI * 2); ctx.fill(); } }
  else if (kind === 'sparkle' || kind === 'stars') { ctx.fillStyle = kind === 'sparkle' ? '#fff6c2' : '#ffe14d'; ctx.shadowColor = '#ffd84d'; ctx.shadowBlur = px * 0.2; for (const [u, v, k] of [[-0.05, -0.55, 0.16], [1.03, -0.4, 0.12], [0.75, 0.62, 0.1], [0.15, 0.55, 0.08]]) { const s = px * k * (0.7 + 0.3 * Math.sin(lt * 5 + u * 9)); ctx.save(); ctx.translate(L + tw * u, y + px * v); ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? s * 0.25 : s, a = j * Math.PI / 4; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); } }
  else if (kind === 'flame') { for (let k = 0; k < 5; k++) { const xx = L + tw * (0.1 + k * 0.2), fl = Math.sin(lt * 10 + k) * px * 0.03, g = ctx.createLinearGradient(0, T + px * 0.1, 0, T - px * 0.45); g.addColorStop(0, '#ff2a00'); g.addColorStop(0.6, '#ffb300'); g.addColorStop(1, 'rgba(255,240,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(xx - px * 0.12, T + px * 0.1); ctx.quadraticCurveTo(xx - px * 0.1, T - px * 0.15, xx + fl, T - px * 0.42); ctx.quadraticCurveTo(xx + px * 0.12, T - px * 0.12, xx + px * 0.12, T + px * 0.1); ctx.fill(); } }
  else if (kind === 'hearts') { ctx.fillStyle = '#ff4f8b'; for (const [u, v, k] of [[-0.06, -0.45, 0.14], [1.05, -0.3, 0.11]]) { const s = px * k, xx = L + tw * u, yy = y + px * v; ctx.beginPath(); ctx.moveTo(xx, yy + s * 0.35); ctx.bezierCurveTo(xx - s * 1.1, yy - s * 0.3, xx - s * 0.5, yy - s, xx, yy - s * 0.45); ctx.bezierCurveTo(xx + s * 0.5, yy - s, xx + s * 1.1, yy - s * 0.3, xx, yy + s * 0.35); ctx.fill(); } }
  else if (kind === 'drip') { ctx.fillStyle = '#5a2d0c'; const B = y + px * 0.38; for (let k = 0; k < 6; k++) { const xx = L + tw * (0.08 + k * 0.17), len = px * (0.12 + ((k * 53) % 7) / 25); ctx.beginPath(); ctx.moveTo(xx - px * 0.05, B - px * 0.05); ctx.lineTo(xx - px * 0.04, B + len); ctx.arc(xx, B + len, px * 0.045, Math.PI, 0, true); ctx.lineTo(xx + px * 0.05, B - px * 0.05); ctx.fill(); } }
  else if (kind === 'confetti') { const cols = ['#ff2d55', '#ffcc00', '#22d3ee', '#a855f7', '#22c55e']; for (let k = 0; k < 10; k++) { const xx = L - px * 0.2 + ((k * 0.37) % 1) * (tw + px * 0.4), yy = y + (((k * 0.61) % 1) - 0.5) * px * 1.5; ctx.fillStyle = cols[k % 5]; ctx.save(); ctx.translate(xx, yy); ctx.rotate(k + lt * 2); ctx.fillRect(-px * 0.04, -px * 0.02, px * 0.08, px * 0.04); ctx.restore(); } }
  ctx.restore();
}

/** Draw one line of text with a word-art style, centred at (x, y). ctx font/align must already be set. */
export function drawWA(ctx, s, text, x, y, px, lt = 0) {
  if (!text) return;
  const tw = ctx.measureText(text).width;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  if (s.bx) { const p = px * 0.22; ctx.shadowColor = 'transparent'; ctx.fillStyle = s.bx; ctx.fillRect(x - tw / 2 - p, y - px * 0.62, tw + p * 2, px * 1.24); }
  if (s.dsh) { ctx.save(); ctx.shadowColor = s.dsh[0]; ctx.shadowBlur = px * s.dsh[1]; ctx.shadowOffsetY = px * s.dsh[2]; ctx.fillStyle = s.dsh[0]; ctx.fillText(text, x, y); ctx.restore(); }
  if (s.ls) { ctx.fillStyle = s.ls[0]; const n = Math.max(2, Math.round(s.ls[1] * px / 2)); ctx.globalAlpha = 0.5; for (let k = n; k >= 1; k--) ctx.fillText(text, x + k * 2, y + k * 2); ctx.globalAlpha = 1; }
  if (s.sp) for (const [c, dx, dy] of s.sp) { let jx = dx * px, jy = dy * px; if (s.gt) { const q = Math.floor(lt * 12); jx *= 1 + 2.5 * Math.abs(Math.sin(q * 7.1)); jy += (Math.sin(q * 3.3) * 0.02) * px; } ctx.fillStyle = c; ctx.fillText(text, x + jx, y + jy); }
  // 3D depth
  if (s.ex) { const d = Math.max(1, Math.round(s.ex[1] * px)); ctx.fillStyle = s.ex[0]; ctx.strokeStyle = s.ex[0]; for (let k = d; k >= 1; k--) { if (s.s2) { ctx.lineWidth = px * s.s2[1]; ctx.strokeText(text, x + k * 0.7, y + k); } else if (s.s1) { ctx.lineWidth = px * s.s1[1]; ctx.strokeText(text, x + k * 0.7, y + k); } ctx.fillText(text, x + k * 0.7, y + k); } }
  if (s.s2) { ctx.lineWidth = px * s.s2[1]; ctx.strokeStyle = s.s2[0]; ctx.strokeText(text, x, y); }
  if (s.s1) { ctx.lineWidth = px * s.s1[1]; if (s.gs) { const g = ctx.createLinearGradient(x - tw / 2, 0, x + tw / 2, 0); s.gs.forEach((c, k) => g.addColorStop(k / Math.max(1, s.gs.length - 1), c)); ctx.strokeStyle = g; } else ctx.strokeStyle = s.s1[0]; if (s.gl) { ctx.shadowColor = s.gl; ctx.shadowBlur = px * 0.35; } ctx.strokeText(text, x, y); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; }
  // fill (gradient / texture) — painted on a small canvas so the pattern stays inside the letters
  const f = s.f || ['#ffffff'];
  if (f.length === 1 && !s.tx && !s.hl && !s.is && !s.hg) {
    ctx.fillStyle = f[0];
    if (s.gl) { ctx.shadowColor = s.gl; ctx.shadowBlur = px * 0.5; ctx.fillText(text, x, y); ctx.shadowBlur = px * 0.2; }
    ctx.fillText(text, x, y);
  } else {
    const w = Math.ceil(tw + px * 0.4), h = Math.ceil(px * 1.6), c = off(w, h), cx = c._x;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, c.width, c.height);
    cx.font = ctx.font; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    try { cx.letterSpacing = ctx.letterSpacing || '0px'; } catch (e) {}
    let g;
    if (f.length === 1) g = f[0];
    else if (s.hg) { const sh = ((lt * 0.35) % 1) * tw * 2; g = cx.createLinearGradient(w / 2 - tw / 2 - sh, 0, w / 2 + tw * 1.5 - sh, 0); const n = f.length; for (let k = 0; k <= n * 2; k++) g.addColorStop(k / (n * 2), f[k % n]); }
    else { g = s.gd === 'h' ? cx.createLinearGradient(w / 2 - tw / 2, 0, w / 2 + tw / 2, 0) : cx.createLinearGradient(0, h / 2 - px * 0.45, 0, h / 2 + px * 0.45); f.forEach((col, k) => g.addColorStop(k / (f.length - 1), col)); }
    cx.fillStyle = g; cx.fillText(text, w / 2, h / 2);
    if (s.tx) texture(cx, s.tx, w, h, px);
    if (s.hl) { cx.save(); cx.globalCompositeOperation = 'source-atop'; const g2 = cx.createLinearGradient(0, h / 2 - px * 0.5, 0, h / 2 + px * 0.05); g2.addColorStop(0, 'rgba(255,255,255,.75)'); g2.addColorStop(0.55, 'rgba(255,255,255,.15)'); g2.addColorStop(0.56, 'rgba(255,255,255,0)'); cx.fillStyle = g2; cx.fillRect(0, 0, w, h); cx.restore(); }
    if (s.is) { cx.save(); cx.globalCompositeOperation = 'source-atop'; cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillText(text, w / 2 + px * 0.03, h / 2 + px * 0.04); cx.globalCompositeOperation = 'source-atop'; cx.fillStyle = 'rgba(255,255,255,.35)'; cx.fillText(text, w / 2 - px * 0.03, h / 2 - px * 0.04); cx.restore(); }
    if (s.gl) { ctx.shadowColor = s.gl; ctx.shadowBlur = px * 0.45; }
    ctx.drawImage(c, 0, 0, w, h, x - w / 2, y - h / 2, w, h);
  }
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
  if (s.dc) deco(ctx, s.dc, x, y, tw, px, lt);
  ctx.restore();
}
