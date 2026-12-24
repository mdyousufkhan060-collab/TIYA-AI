// MY ROSE BD Editing — big filter library (5000+), made for each kind of video:
// section (kind of video) × look × tone × colour. Each filter is a colour recipe (CSS filter) + an optional
// soft colour layer + optional Beauty glow (smooth, fair skin) or Portrait blur (soft background around the middle).
// id: "g:<section>:<look>:<tone>:<tint>" — rebuilt from the id, so nothing big is stored.

const SECTIONS = [
  ['Portrait', [['Natural', 'brightness(1.05) saturate(1.06)'], ['Fair', 'brightness(1.13) contrast(.95) saturate(.94)', { gl: 0.25 }], ['Rosy', 'brightness(1.08) saturate(1.12) hue-rotate(-6deg)'], ['Soft', 'brightness(1.1) contrast(.9) saturate(.95)', { gl: 0.3 }], ['Studio', 'contrast(1.12) brightness(1.04) saturate(1.04)'], ['Bokeh', 'brightness(1.06) saturate(1.08)', { pb: 0.7 }]]],
  ['Beauty', [['Glow skin', 'brightness(1.12) contrast(.93) saturate(1.02)', { gl: 0.45 }], ['Fair face', 'brightness(1.18) contrast(.92) saturate(.9)', { gl: 0.35 }], ['Peach skin', 'brightness(1.1) saturate(1.08)', { gl: 0.3 }], ['Porcelain', 'brightness(1.16) contrast(.9) saturate(.8)', { gl: 0.4 }], ['Fresh face', 'brightness(1.1) saturate(1.15) contrast(1.02)', { gl: 0.25 }], ['Blur back', 'brightness(1.1) contrast(.95)', { gl: 0.3, pb: 0.8 }]]],
  ['Selfie', [['Daylight', 'brightness(1.1) saturate(1.1)'], ['Clear', 'contrast(1.12) saturate(1.08) brightness(1.04)'], ['Smooth', 'brightness(1.1) contrast(.94)', { gl: 0.3 }], ['Pop', 'saturate(1.3) contrast(1.08)'], ['Pastel', 'brightness(1.12) contrast(.88) saturate(.85)']]],
  ['Food', [['Tasty', 'saturate(1.45) brightness(1.06) contrast(1.08)'], ['Fresh', 'saturate(1.3) brightness(1.08) contrast(1.05)'], ['Bakery', 'saturate(1.15) brightness(1.08) sepia(.12)'], ['Spicy', 'saturate(1.6) contrast(1.12)'], ['Cafe', 'contrast(1.06) sepia(.18) saturate(1.1)']]],
  ['Travel', [['Vivid', 'saturate(1.4) contrast(1.1)'], ['Clear sky', 'saturate(1.25) hue-rotate(6deg) contrast(1.08)'], ['Golden', 'sepia(.25) saturate(1.35) brightness(1.05)'], ['Breeze', 'brightness(1.08) saturate(1.1) contrast(1.02)'], ['Explorer', 'contrast(1.15) saturate(1.15) brightness(.98)']]],
  ['Nature', [['Green', 'saturate(1.35) hue-rotate(-6deg) contrast(1.05)'], ['Forest', 'saturate(1.2) contrast(1.1) brightness(.96)'], ['Ocean', 'saturate(1.3) hue-rotate(8deg) contrast(1.08)'], ['Flower', 'saturate(1.45) brightness(1.06)'], ['Mist', 'brightness(1.1) contrast(.85) saturate(.9)']]],
  ['Sunset', [['Orange', 'sepia(.35) saturate(1.5) hue-rotate(-12deg)'], ['Pink sky', 'saturate(1.35) hue-rotate(-20deg) brightness(1.04)'], ['Dusk', 'brightness(.92) contrast(1.15) sepia(.25) saturate(1.3)'], ['Golden hour', 'sepia(.3) saturate(1.4) brightness(1.08)']]],
  ['Night', [['City', 'contrast(1.2) saturate(1.3) brightness(1.02)'], ['Neon', 'saturate(1.8) contrast(1.2) hue-rotate(-20deg)'], ['Moon', 'brightness(.9) contrast(1.15) saturate(.7) hue-rotate(15deg)'], ['Bright night', 'brightness(1.2) contrast(1.05) saturate(1.1)'], ['Street', 'contrast(1.25) saturate(1.1) brightness(.95)']]],
  ['Wedding', [['Ivory', 'brightness(1.12) contrast(.92) saturate(.85) sepia(.08)', { gl: 0.25 }], ['Golden', 'sepia(.22) saturate(1.2) brightness(1.08)', { gl: 0.2 }], ['Romance', 'brightness(1.1) saturate(1.1) hue-rotate(-8deg)', { gl: 0.3 }], ['Classic', 'contrast(1.1) sepia(.15) saturate(1.05)'], ['Dream', 'brightness(1.14) contrast(.88)', { gl: 0.45, pb: 0.5 }]]],
  ['Islamic', [['Noor', 'brightness(1.1) contrast(.95) saturate(.95)', { gl: 0.25 }], ['Desert', 'sepia(.3) saturate(1.2) contrast(1.05)'], ['Calm', 'brightness(1.05) contrast(.92) saturate(.85)'], ['Gold', 'sepia(.35) saturate(1.3) brightness(1.04)'], ['Night prayer', 'brightness(.92) contrast(1.12) saturate(.8)']]],
  ['Shop', [['Product', 'contrast(1.15) saturate(1.15) brightness(1.05)'], ['White clean', 'brightness(1.15) contrast(1.05) saturate(1.02)'], ['Fashion', 'contrast(1.18) saturate(.95) brightness(1.02)'], ['Bright sale', 'saturate(1.4) brightness(1.08) contrast(1.06)'], ['Luxury', 'contrast(1.2) brightness(.95) saturate(.9) sepia(.08)']]],
  ['Vlog', [['Daily', 'brightness(1.05) contrast(1.06) saturate(1.1)'], ['Bright', 'brightness(1.12) saturate(1.12)'], ['Clean', 'contrast(1.1) saturate(1.05)'], ['Warm vlog', 'sepia(.15) saturate(1.15) brightness(1.05)'], ['Cool vlog', 'saturate(1.05) hue-rotate(10deg) brightness(1.04)']]],
  ['Cinematic', [['Teal orange', 'contrast(1.15) saturate(1.25) sepia(.15) hue-rotate(-5deg)'], ['Dark film', 'contrast(1.28) brightness(.88) saturate(.9)'], ['Blockbuster', 'contrast(1.22) saturate(1.1)'], ['Drama', 'contrast(1.35) saturate(.85) brightness(.95)'], ['Indie', 'contrast(.92) brightness(1.05) saturate(.85) sepia(.1)']]],
  ['Moody', [['Fade', 'contrast(.82) brightness(1.08) saturate(.8)'], ['Dark', 'brightness(.85) contrast(1.2) saturate(.8)'], ['Blue mood', 'brightness(.95) saturate(.85) hue-rotate(14deg)'], ['Brown', 'sepia(.35) contrast(1.05) saturate(.9)'], ['Grey', 'saturate(.5) contrast(1.1)']]],
  ['Retro', [['70s', 'sepia(.4) saturate(1.4) hue-rotate(-10deg) contrast(.9)'], ['80s', 'saturate(1.5) contrast(1.15) hue-rotate(-15deg)'], ['90s', 'contrast(1.05) saturate(1.2) sepia(.12)'], ['Polaroid', 'contrast(.85) brightness(1.1) sepia(.2) saturate(1.1)'], ['VHS', 'saturate(1.3) contrast(1.1) sepia(.15) brightness(1.03)']]],
  ['Film', [['Gold 200', 'contrast(1.08) saturate(1.2) sepia(.15)'], ['Portra', 'contrast(.95) brightness(1.06) saturate(1.05)'], ['Fuji', 'contrast(1.06) saturate(1.1) hue-rotate(4deg)'], ['Cine', 'contrast(1.12) saturate(.95) sepia(.08)'], ['Slide film', 'contrast(1.2) saturate(1.35)']]],
  ['B&W', [['Classic', 'grayscale(1) contrast(1.1)'], ['Noir', 'grayscale(1) contrast(1.45) brightness(.9)'], ['Silver', 'grayscale(1) brightness(1.15) contrast(.9)'], ['Sepia', 'grayscale(1) sepia(.6)'], ['Ink', 'grayscale(1) contrast(1.7)']]],
  ['Anime', [['Bright toon', 'saturate(1.7) contrast(1.15) brightness(1.06)'], ['Pastel toon', 'saturate(1.2) brightness(1.15) contrast(.9)'], ['Sky toon', 'saturate(1.5) hue-rotate(8deg) brightness(1.05)'], ['Comic', 'contrast(1.4) saturate(1.4)']]],
  ['Party', [['Neon party', 'saturate(1.8) contrast(1.2) hue-rotate(-25deg)'], ['Disco', 'saturate(1.6) contrast(1.15) hue-rotate(25deg)'], ['Glow', 'brightness(1.15) saturate(1.4)', { gl: 0.35 }], ['Club', 'contrast(1.3) saturate(1.5) brightness(.95)']]],
  ['Sports', [['Action', 'contrast(1.25) saturate(1.2)'], ['Stadium', 'contrast(1.15) saturate(1.3) brightness(1.03)'], ['Sharp', 'contrast(1.3) saturate(1.05)'], ['Energy', 'saturate(1.5) contrast(1.15)']]],
  ['Seasons', [['Summer', 'brightness(1.1) saturate(1.35) sepia(.1)'], ['Winter', 'brightness(1.1) saturate(.8) hue-rotate(12deg)'], ['Rain', 'brightness(.94) contrast(1.1) saturate(.85) hue-rotate(10deg)'], ['Spring', 'brightness(1.08) saturate(1.25) hue-rotate(-4deg)'], ['Autumn', 'sepia(.3) saturate(1.35) hue-rotate(-12deg)']]],
  ['Kids', [['Happy', 'saturate(1.4) brightness(1.1)'], ['Candy', 'saturate(1.5) brightness(1.08) hue-rotate(-10deg)'], ['Soft baby', 'brightness(1.12) contrast(.9) saturate(.95)', { gl: 0.35 }], ['Play', 'saturate(1.3) contrast(1.08)']]],
  ['News', [['Clear news', 'contrast(1.1) saturate(1.02) brightness(1.03)'], ['Studio light', 'brightness(1.1) contrast(1.08)'], ['Report', 'contrast(1.15) saturate(.95)'], ['Live', 'contrast(1.12) saturate(1.1)']]],
  ['Mobile', [['Phone Pro', 'contrast(1.1) saturate(1.15) brightness(1.05)'], ['HDR', 'contrast(1.3) saturate(1.3) brightness(1.02)'], ['DSLR', 'contrast(1.14) saturate(1.06)', { pb: 0.6 }], ['Night mode', 'brightness(1.22) contrast(1.05) saturate(1.05)'], ['Selfie cam', 'brightness(1.12) contrast(.96)', { gl: 0.25 }]]],
];
const TONES = [['', ''], ['Light', 'brightness(1.08) contrast(.95)'], ['Deep', 'contrast(1.12) brightness(.95)'], ['Matte', 'contrast(.86) brightness(1.06)'], ['Vivid', 'saturate(1.2)'], ['Soft', 'contrast(.92) saturate(.92)'], ['Crisp', 'contrast(1.15) saturate(1.05)'], ['Faded', 'contrast(.8) brightness(1.1) saturate(.85)']];
const TINTS = [['', '', ''], ['Warm', 'rgba(255,170,60,.18)', 'soft-light'], ['Cool', 'rgba(70,150,255,.18)', 'soft-light'], ['Rose', 'rgba(255,90,150,.16)', 'soft-light'], ['Mint', 'rgba(60,220,170,.15)', 'soft-light'], ['Gold', 'rgba(255,200,80,.2)', 'soft-light'], ['Violet', 'rgba(150,90,255,.16)', 'soft-light'], ['Teal', 'rgba(0,170,170,.16)', 'soft-light'], ['Peach', 'rgba(255,160,120,.2)', 'soft-light'], ['Lilac', 'rgba(200,160,255,.18)', 'soft-light'], ['Amber', 'rgba(255,140,0,.12)', 'overlay'], ['Cream', 'rgba(255,240,210,.18)', 'screen']];
export const GEN_SECTIONS = SECTIONS.map(s => s[0]);
export const GEN_COUNT = SECTIONS.reduce((n, s) => n + s[1].length, 0) * TONES.length * TINTS.length;

const cache = new Map();
export function genFilter(id) {
  if (!id || id.charCodeAt(0) !== 103 || id[1] !== ':') return null; // "g:"
  if (cache.has(id)) return cache.get(id);
  const [, si, li, ti, ci] = id.split(':').map(Number);
  const S = SECTIONS[si], L = S && S[1][li], T = TONES[ti], C = TINTS[ci];
  if (!L || !T || !C) return null;
  const f = { n: niceName(si, li, ti, ci), look: [L[0], T[0], C[0]].filter(Boolean).join(' · '), f: (L[1] + ' ' + T[1]).trim(), c: S[0], ...(L[2] || {}) };
  if (C[1]) { f.t = C[1]; f.m = C[2]; }
  cache.set(id, f); return f;
}
// all ids of one section, best first (plain looks, then tones, then colours)
export function sectionIds(name) {
  const si = SECTIONS.findIndex(s => s[0] === name); if (si < 0) return [];
  const S = SECTIONS[si], out = [];
  for (let ci = 0; ci < TINTS.length; ci++) for (let ti = 0; ti < TONES.length; ti++) for (let li = 0; li < S[1].length; li++) out.push(`g:${si}:${li}:${ti}:${ci}`);
  return out;
}

// short pretty names like CapCut's ("Soft Luxury", "Pearly White", "Vivid 2")
const ADJ = ['Soft', 'Pearly', 'Sweet', 'Golden', 'Crystal', 'Velvet', 'Silky', 'Dewy', 'Warm', 'Cool', 'Misty', 'Lush', 'Bright', 'Calm', 'Fresh', 'Rosy', 'Honey', 'Ivory', 'Amber', 'Frost', 'Sunny', 'Dreamy', 'Classic', 'Urban', 'Royal', 'Pure', 'Gentle', 'Vivid', 'Moody', 'Silver', 'Coral', 'Mint', 'Lilac', 'Peach', 'Cocoa', 'Cherry', 'Ocean', 'Desert', 'Forest', 'Twilight', 'Morning', 'Evening', 'Holiday', 'Cinema', 'Retro', 'Neon', 'Blush', 'Cozy', 'Elegant', 'Radiant', 'Glossy', 'Matte', 'Smoky', 'Breezy', 'Tender', 'Bold', 'Clear', 'Shiny', 'Lucky', 'Magic'];
const NOUN = ['Luxury', 'White', 'Mist', 'Glow', 'Touch', 'Dream', 'Skin', 'Light', 'Sunshine', 'Bloom', 'Tea', 'Latte', 'Cream', 'Breeze', 'Wave', 'Sky', 'Coast', 'Garden', 'Petal', 'Rose', 'Pearl', 'Shine', 'Flash', 'Tide', 'Night', 'Dawn', 'Dusk', 'Story', 'Memory', 'Film', 'Day', 'Mood', 'Vibe', 'Tone', 'Look', 'Silk', 'Velvet', 'Honey', 'Lake', 'Snow', 'Spice', 'Candy', 'Sugar', 'Mocha', 'Ember', 'Gold', 'Crystal', 'Frost', 'Haze', 'Aura', 'Muse', 'Charm', 'Grace', 'Spark', 'Echo', 'Harbor', 'Valley', 'Street', 'Avenue', 'Season'];
let NAME_IX = null;
function niceName(si, li, ti, ci) {
  if (!NAME_IX) { NAME_IX = []; let n = 0; for (let a = 0; a < SECTIONS.length; a++) { NAME_IX[a] = []; for (let b = 0; b < SECTIONS[a][1].length; b++) { NAME_IX[a][b] = n; n += TONES.length * TINTS.length; } } }
  const i = NAME_IX[si][li] + ti * TINTS.length + ci;
  const k = (i * 7919) % (ADJ.length * NOUN.length), round = Math.floor(i / (ADJ.length * NOUN.length));
  const nm = ADJ[k % ADJ.length] + ' ' + NOUN[Math.floor(k / ADJ.length)];
  return round ? nm + ' ' + (round + 1) : nm;
}
// all filters whose colour layer is one of these tints (for "Cool Filter" / "Warm Filter")
export function byTint(tints, n) { const out = []; for (let ci of tints) for (let si = 0; si < SECTIONS.length && out.length < n; si++) for (let li = 0; li < SECTIONS[si][1].length && out.length < n; li++) for (let ti = 0; ti < TONES.length && out.length < n; ti += 2) out.push(`g:${si}:${li}:${ti}:${ci}`); return out; }
