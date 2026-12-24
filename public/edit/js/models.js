// MY ROSE BD Editing — the two sample people on every preview tile (owner's own pictures, Dec 24 2026):
// a woman and a man, cut out once (img/models/*-cut.png) and placed on a background that suits each filter section.
const BG = {
  day: ['Featured', 'NEW', 'Hits', 'Life', 'Landscape', 'Nature', 'Seasons', 'Pet'],
  warm: ['Warm Filter', 'Retro', 'Film', 'Movies', 'Food', 'Wedding', 'Islamic'],
  night: ['Night', 'Party'],
  studio: ['Portrait', 'Beauty', 'Selfie', 'Creamy', 'Photo Booth', 'CCD'],
  cool: ['Cool Filter', 'Winter Day', 'Mono', 'Tools', 'Alternative', 'Sports', 'News', 'Shop'],
  festive: ['Christmas', 'New Year'],
};
const MAP = {};
for (const [b, cats] of Object.entries(BG)) for (const c of cats) MAP[c] = b;
const clean = s => String(s || '').replace(/[^\w ]/g, '').trim();
export function modelPic(cat, man) { return `/edit/img/models/${man ? 'm' : 'w'}-${MAP[clean(cat)] || 'day'}.jpg`; }
export const WOMAN_CUT = '/edit/img/models/w-cut.png', MAN_CUT = '/edit/img/models/m-cut.png';
