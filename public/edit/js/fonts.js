// MY ROSE BD Editing — font library (owner, Dec 24 2026: "বাংলা যত ধরনের ফন্ট আছে ততগুলো এবং ইংরেজি").
// 23 Bangla + 80 English fonts. Only fonts whose licence allows sharing them: Google Fonts (SIL OFL) and the classic free
// Bangla Unicode fonts (OFL / GPL: Kalpurush, SolaimanLipi, Siyam Rupali, Mukti…). Licences are in /edit/fonts/lib/licenses.
// Paid or unclear-licence fonts (Nikosh, SutonnyMJ, Li… fonts etc.) are NOT included.
// Files load only when a font is used (CSS @font-face), so the editor stays fast.

export const BN_FONTS = [
  ['Hind Siliguri', 'Hind Siliguri', 'Sans'], ['Noto Sans Bengali', 'Noto Sans', 'Sans'], ['Anek Bangla', 'Anek Bangla', 'Sans'], ['Baloo Da 2', 'Baloo Da', 'Round'],
  ['Mina', 'Mina', 'Sans'], ['Atma', 'Atma', 'Fun'], ['Galada', 'Galada', 'Script'], ['Tiro Bangla', 'Tiro Bangla', 'Serif'], ['Noto Serif Bengali', 'Noto Serif', 'Serif'],
  ['Kalpurush', 'Kalpurush', 'Serif'], ['SolaimanLipi', 'SolaimanLipi', 'Classic'], ['Siyam Rupali', 'Siyam Rupali', 'Classic'], ['AdorshoLipi', 'AdorshoLipi', 'Classic'],
  ['Ekushey Lohit', 'Ekushey Lohit', 'Classic'], ['AponaLohit', 'Apona Lohit', 'Classic'], ['Bangla', 'Bangla', 'Classic'], ['BenSen', 'BenSen', 'Classic'],
  ['BenSen Handwriting', 'BenSen Handwriting', 'Script'], ['Mukti', 'Mukti', 'Classic'], ['Mukti Narrow', 'Mukti Narrow', 'Classic'], 
  ['Sagar', 'Sagar', 'Classic'],
];
const EN = ['Poppins', 'Montserrat', 'Roboto', 'Open Sans', 'Lato', 'Inter', 'Raleway', 'Nunito', 'Rubik', 'Work Sans', 'Josefin Sans', 'Quicksand', 'Ubuntu', 'Kanit', 'Exo 2', 'Signika', 'Fredoka', 'Comfortaa', 'Baloo 2',
  'Oswald', 'Bebas Neue', 'Anton', 'Teko', 'Barlow Condensed', 'Staatliches', 'Archivo Black', 'Passion One', 'Russo One', 'Black Ops One', 'Bowlby One SC', 'Titan One', 'Lilita One', 'Luckiest Guy', 'Bangers', 'Chewy', 'Concert One', 'Londrina Solid', 'Patua One', 'Alfa Slab One', 'Ultra', 'Rye',
  'Playfair Display', 'Merriweather', 'DM Serif Display', 'Abril Fatface', 'Cinzel', 'Cormorant Garamond', 'Zilla Slab',
  'Lobster', 'Pacifico', 'Dancing Script', 'Great Vibes', 'Satisfy', 'Sacramento', 'Allura', 'Parisienne', 'Cookie', 'Yellowtail', 'Kaushan Script', 'Courgette', 'Playball', 'Marck Script', 'Caveat', 'Indie Flower', 'Shadows Into Light', 'Permanent Marker', 'Amatic SC',
  'Orbitron', 'Audiowide', 'Oxanium', 'Righteous', 'Monoton', 'Bungee', 'Bungee Shade', 'Faster One', 'Press Start 2P', 'Creepster', 'Special Elite', 'Courier Prime', 'Space Mono'];
const ENCAT = f => (EN.indexOf(f) < 19 ? 'Sans' : EN.indexOf(f) < 41 ? 'Display' : EN.indexOf(f) < 48 ? 'Serif' : EN.indexOf(f) < 67 ? 'Script' : 'Fun');
export const EN_FONTS = EN.map(f => [f, f, ENCAT(f)]);
export const isBnFont = f => BN_FONTS.some(x => x[0] === f);

import { loadMyFonts } from './myfonts.js';
// the font files are described in /edit/fonts/fonts-lib.css and fonts-lib2.css (605 more, Dec 24 2026), added once
let linked = null;
export function linkFonts() {
  if (linked || typeof document === 'undefined') return linked || Promise.resolve();
  linked = Promise.all([...['/edit/fonts/fonts-lib.css?v=1', '/edit/fonts/fonts-lib2.css?v=1'].map(h => new Promise(res => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; l.onload = l.onerror = () => res(); document.head.appendChild(l); })), loadMyFonts()]);
  return linked;
}
const asked = new Set();
/** make sure a font can be drawn on the canvas; redraws the preview once it has arrived */
export function wantFont(fam, weight = 700) {
  if (!fam || typeof document === 'undefined' || !document.fonts) return;
  const key = fam + weight; if (asked.has(key)) return;
  asked.add(key);
  const spec = `${weight} 40px "${fam}"`;
  linkFonts().then(() => document.fonts.load(spec, 'অআকখa')).then(() => import('./player.js').then(p => p.refresh && p.refresh())).catch(() => {});
}
/** load every font a project uses (before export, so the first frame is right) */
export async function ensureFonts(texts) {
  await linkFonts();
  const fams = new Set(); for (const t of texts || []) if (t && t.font) fams.add(`${(t.wa && t.wa.w) || t.weight || 700} 40px "${t.font}"`), t.tp && t.tp.f2 && fams.add(`700 40px "${t.tp.f2}"`);
  await Promise.all([...fams].map(s => document.fonts.load(s, 'অআকখa').catch(() => {})));
}
