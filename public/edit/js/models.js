// MY ROSE BD Editing — sample pictures on every filter tile.
// Dec 24 2026 (owner): his two people (w-/m-<bg>.jpg, img/models/*-cut.png) PLUS 21 photos he sent (img/models/p/NN.jpg),
// mixed like CapCut: each section has its own set, the tiles take them in turn. Places/food/pet sections show scenes.
const P = n => `/edit/img/models/p/${String(n).padStart(2, '0')}.jpg`;
const OWN = (man, bg) => `/edit/img/models/${man ? 'm' : 'w'}-${bg}.jpg`;
const SETS = {
  day: { bg: 'day', p: [1, 6, 3, 21, 8, 2, 14, 15, 7, 12] },
  warm: { bg: 'warm', p: [15, 10, 14, 7, 8, 19, 12, 13] },
  night: { bg: 'night', p: [16, 17, 4, 19, 3] },
  studio: { bg: 'studio', p: [2, 1, 8, 19, 16, 21, 6] },
  cool: { bg: 'cool', p: [1, 3, 2, 16, 17, 7] },
  festive: { bg: 'festive', p: [17, 19, 8, 13] },
};
const SCENE = { Landscape: [22, 11, 9], 'Winter Day': [17, 's-winter'], Night: [16, 17, 4, 's-night'], Food: ['s-food'], Pet: ['s-pet'], Beach: [20, 13, 21, 's-beach'], Sundown: [4, 12, 15, 's-sundown'] };
const BG = {
  day: ['Featured', 'NEW', 'Hits', 'Life', 'Natural', 'Seasons', 'Action', 'Tools', 'Mobile'],
  warm: ['Warm Filter', 'Retro', 'Film', 'Movies', 'Wedding', 'Islamic', 'Finish', 'Photo Booth'],
  night: ['Party', 'Alternative', 'Early 2000s', 'Flash'],
  studio: ['Portrait', 'Beauty', 'Selfie', 'Creamy', 'CCD', 'Digital'],
  cool: ['Cool Filter', 'Mono', 'Sports', 'News', 'Shop'],
  festive: ['Christmas', 'New Year'],
};
const MAP = {};
for (const [b, cats] of Object.entries(BG)) for (const c of cats) MAP[c] = b;
const clean = s => String(s || '').replace(/[^\w ]/g, '').trim();
/** cat = section name, man = old alternate flag, i = tile number (pictures go round). */
export function modelPic(cat, man, i = 0) {
  const c = clean(cat);
  if (SCENE[c]) { const s = SCENE[c][i % SCENE[c].length]; return typeof s === 'number' ? P(s) : `/edit/img/models/${s}.jpg`; }
  const set = SETS[MAP[c] || 'day'];
  // every 4th tile is the owner's own woman / man, the rest are his photos
  if (i % 4 === 0) return OWN((i / 4) % 2 === 1, set.bg);
  const k = i - Math.floor(i / 4) - 1;
  return P(set.p[(k + c.length) % set.p.length]);
}
export const WOMAN_CUT = '/edit/img/models/w-cut.png', MAN_CUT = '/edit/img/models/m-cut.png';
