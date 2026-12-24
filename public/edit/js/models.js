// MY ROSE BD Editing — sample pictures on every filter tile (owner, Dec 24 2026):
// people sections show the owner's two people (a woman and a man, img/models/*-cut.png) on a background that suits the
// section; sections about places, food or pets show a matching picture with no person, like CapCut.
const SCENE = { Landscape: 'landscape', 'Winter Day': 'winter', Night: 'night', Food: 'food', Pet: 'pet', Beach: 'beach', Sundown: 'sundown' };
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
export function modelPic(cat, man) {
  const c = clean(cat);
  if (SCENE[c]) return `/edit/img/models/s-${SCENE[c]}.jpg`;
  return `/edit/img/models/${man ? 'm' : 'w'}-${MAP[c] || 'day'}.jpg`;
}
export const WOMAN_CUT = '/edit/img/models/w-cut.png', MAN_CUT = '/edit/img/models/m-cut.png';
