// MY ROSE BD Editing — CapCut's effects (owner, Dec 24 2026): every Video effect and Body effect section and name from
// CapCut desktop (ccfxdata.js), in CapCut's order. CapCut's own effect files are theirs and can't be copied, so each name
// gets a working look built from our own effect engine (render.js): a base motion/light/particle effect chosen from the
// words in the name, plus a colour layer and a small colour change, so every tile does something that fits its name.
// Effect id: "x:<section>:<index>".
import { FX_RAW } from './ccfxdata.js';

import { lookTile } from './fxlook.js';
// 🔒 Dec 31 2026 15:20: our own section, last in the list (the numbers of the others never change), shown first in the panel (bgfx.js)
const BG_NAMES = 'Blur background|Deep blur|Bokeh lights|Glow and blur|Zoom blur|Motion blur|Black and white behind|Grey blur|Evening blur|Golden blur|Pink dream|Blue blur|Bright studio|White line and blur|Neon line and blur|Big shadow|Pixels behind|Bright person';
export const FX_SECTIONS = [...FX_RAW, ['V', 'Blur background', BG_NAMES], ['B', 'Blur background', BG_NAMES]].map(([g, n, names]) => ({ g, n, names: names.split('|') }));
export const fxIds = si => FX_SECTIONS[si].names.map((_, i) => `x:${si}:${i}`);
export const FX_GROUPS = { V: 'Video effects', B: 'Body effects' };

const has = (s, re) => re.test(s);
const RULES = [
  [/vhs|tape|cassette|analog|camcorder|crt|tv\b|retro tv/, 'vhs'],
  [/rgb|chrom|prism|offset|cmyk|spectrum/, 'rgb'],
  [/glitch|signal|error|static|pixel|data|matrix|corrupt|faulty|buffer|code|hack|cyber|digital|scan|monitor|loading|system|hud|tech/, 'glitch'],
  [/snow|frost|ice\b|icy|icicle|winter|flurr|blizzard|xmas|christmas|santa|sleigh|reindeer|pine/, 'snow'],
  [/heart|love|valentin|cupid|kiss|romant|smooch|lovers/, 'hearts'],
  [/confetti|firework|balloon|party|celebrat|streamer|ribbon|new year|count|gift|birthday|bday|popper|cork|bottle|horn/, 'confetti'],
  [/star/, 'stars'],
  [/sparkl|glitter|twinkl|bling|stardust|dust|fairy|shimmer|glint|diamond|gem|magic|firefly|particle|meteor|bubble|bokeh/, 'sparkle'],
  [/flash|strobe|blink|exposure|white out|shock/, 'flash'],
  [/shake|quake|jitter|tremor|bounce|wobble|rock|sway|swing|impact|punch|slam|smash|boom|crash|jolt|vibrat|hit/, 'shake'],
  [/beat|pulse|rhythm|bass|pump|throb|breath/, 'beatzoom'],
  [/zoom out|pull|back|shrink|collapse|close/, 'zoomout'],
  [/zoom|push|rush|lens|fisheye|dolly|tunnel|vortex|warp|portal|spin|spiral|orbit|rotat|twist|swirl|whirl|turn|roll|3d|cube|fly|flip/, 'slowzoom'],
  [/mirror|split|panel|grid|tile|clone|kaleido|twin|triple|four|nine|copy|collage|multi|duo|double|echo|stack|slice|doppel|replica/, 'mirror'],
  [/film|retro|vintage|old|aged|sepia|reel|grain|antique|nostalg|polaroid|70s|80s|90s|y2k|paper|print|halftone|newsp/, 'oldfilm'],
  [/b&w|\bbw\b|mono|noir|gray|grey|black|silhouette|negative|invert/, 'bwflash'],
  [/dark|shadow|horror|gothic|demon|devil|ghost|haunt|spooky|vampire|blood|skull|evil|halloween|wicked|creepy|wraith|soul/, 'vignette'],
  [/neon|glow|light|laser|led|halo|aura|beam|ray|lightning|electric|bolt|fire|flame|burn|radiat|spotlight|flare|shine|bright|sun|lumin/, 'neonfx'],
  [/blur|dream|haze|soft|fog|mist|smoke|cloud|fade|dissolve|melt|water|ripple|wave|liquid|fluid|drift|float/, 'dream'],
  [/cinema|movie|bars|letterbox|widescreen|theater|the end|intro|outro/, 'letterbox'],
];
const SEC_BASE = { Trending: 'pulse', 'New Year': 'confetti', Classic: 'dream', 'Magic cutout': 'mirror', NEW: 'pulse', Hits: 'beatzoom', 'B.Duck': 'stars', 'Intro & Outro': 'blurin', 'Wild Pics': 'mirror', Party: 'flash', Motion: 'slowzoom', '3D': 'slowzoom', 'AI Motion': 'slowzoom', Light: 'neonfx', Retro: 'oldfilm', Glitch: 'glitch', Distortion: 'dream', Decor: 'sparkle', Pet: 'hearts', Screen: 'vhs', Sparkle: 'sparkle', Texture: 'oldfilm', Comics: 'flash', Split: 'mirror', Graffiti: 'neonfx', Celebrate: 'confetti', Pro: 'neonfx', Clone: 'mirror', 'Glowing lines': 'neonfx', Stroke: 'neonfx', Hallucination: 'rgb', Superpowers: 'neonfx', Role: 'roseglow', Mood: 'pulse', Portrait: 'slowzoom', Mask: 'vignette', Selfie: 'roseglow', Dark: 'vignette', 'Funny faces': 'shake', Background: 'sparkle', Image: 'pulse' };
const SEC_F = { Retro: 'sepia(.3) contrast(1.05)', Texture: 'contrast(1.12) saturate(.88)', Comics: 'contrast(1.3) saturate(1.35)', Dark: 'contrast(1.15) brightness(.92) saturate(.85)', Party: 'saturate(1.25) contrast(1.06)', Graffiti: 'saturate(1.3)', Screen: 'contrast(1.08) saturate(.95)', Glitch: 'contrast(1.1)', Light: 'brightness(1.06)', Sparkle: 'brightness(1.05) saturate(1.1)', Selfie: 'brightness(1.08) saturate(1.05)' };
const COLORS = [
  [/rainbow|prism|colou?r|rgb|disco|spectrum|holo/, 'rainbow'],
  [/red|crimson|blood|demon|devil|fire|flame|burn|lava/, 'rgba(255,45,60,.26)'],
  [/pink|rose|peach|sakura|candy|valentin|love|heart/, 'rgba(255,90,170,.24)'],
  [/blue|cyan|teal|aqua|ice|icy|frost|snow|winter|ocean|sea|water/, 'rgba(50,150,255,.24)'],
  [/green|toxic|emerald|mint|lime|matrix|poison|jade/, 'rgba(40,220,120,.22)'],
  [/gold|yellow|sun|amber|honey|warm|autumn|orange/, 'rgba(255,185,40,.24)'],
  [/purple|violet|lilac|galaxy|nebula|cosmic|space|lavender/, 'rgba(160,80,255,.24)'],
  [/silver|chrome|metal|steel|white/, 'rgba(230,235,245,.18)'],
];
const SEC_COL = { Party: 'rainbow', Light: 'rgba(255,200,120,.16)', 'New Year': 'rgba(255,185,40,.18)', Celebrate: 'rgba(255,120,180,.16)', Graffiti: 'rainbow', Hallucination: 'rainbow', Dark: 'rgba(120,0,20,.22)', Glitch: 'rgba(60,200,255,.12)' };
const PARTS = [[/snow|frost|flurr|winter|xmas|christmas|blizzard/, 'snow'], [/heart|love|valentin|cupid/, 'hearts'], [/confetti|firework|party|celebrat|balloon/, 'confetti'], [/star/, 'stars'], [/sparkl|glitter|twinkl|bling|dust|fairy|shimmer|gem|diamond/, 'sparkle']];
const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
const CACHE = new Map();
/** The recipe for one CapCut effect id, or null for our older plain ids. */
export function fxRecipe(id) {
  if (!id || id[0] !== 'x' || id[1] !== ':') return null;
  if (CACHE.has(id)) return CACHE.get(id);
  const [, si, i] = id.split(':').map(Number), S = FX_SECTIONS[si]; if (!S || !S.names[i]) return null;
  const name = S.names[i], low = name.toLowerCase(), h = hash(name);
  if (S.n === 'Blur background') { const R = { n: name, s: S.n, g: S.g, b: 'none', p: null, t: null, mo: null, m: 'screen', f: '', bg: 1 }; CACHE.set(id, R); return R; }
  let b = null; for (const [re, k] of RULES) if (has(low, re)) { b = k; break; }
  if (!b) b = SEC_BASE[S.n] || 'pulse';
  let p = null; for (const [re, k] of PARTS) if (has(low, re) && k !== b) { p = k; break; }
  let t = null; for (const [re, c] of COLORS) if (has(low, re)) { t = c; break; }
  if (!t) t = SEC_COL[S.n] || null;
  const v = ((h % 7) - 3) * 0.02;
  const glow = b !== 'neonfx' && has(low, /neon|glow|light|laser|led|aura/) ? 'saturate(1.45) brightness(1.06)' : '';
  const mono = b !== 'bwflash' && has(low, /\bbw\b|b&w|mono|noir|gr[ae]y/) ? 'grayscale(1)' : '';
  const f = [(SEC_F[S.n] || ''), glow, mono, `contrast(${(1 + v).toFixed(2)})`].join(' ').replace(/\s+/g, ' ').trim();
  // Dec 24 2026 check: effects that only change colour got a gentle movement too, so every effect moves like CapCut's
  const STILL = ['neonfx', 'roseglow', 'vignette', 'mirror', 'dream', 'letterbox', 'vhs', 'glitch', 'oldfilm', 'blurin'];
  const mo = STILL.includes(b) ? ['zoom', 'breath', 'drift'][h % 3] : null;
  const neg = has(low, /negative|invert/) ? ' invert(.88) hue-rotate(180deg)' : '';
  const fx2 = neg + (b === 'glitch' ? ' contrast(1.12) saturate(1.15)' : b === 'blurin' ? ' brightness(1.05) saturate(1.08)' : '');
  const R = { n: name, s: S.n, g: S.g, b, p, t, mo, m: b === 'neonfx' || S.n === 'Light' ? 'screen' : 'soft-light', f: (f + fx2).trim() };
  CACHE.set(id, R);
  return R;
}
export const fxName = id => (fxRecipe(id) || {}).n || '';

/** Gentle movement for colour-only effects (called from render.js drawMedia). */
export function fxMove(R, lt, prog, W) {
  if (!R || !R.mo) return [1, 0];
  if (R.mo === 'zoom') return [1 + 0.08 * prog, 0];
  if (R.mo === 'breath') return [1.03 + 0.03 * Math.sin(lt * Math.PI * 1.6), 0];
  return [1.04, Math.sin(lt * 0.9) * 0.015 * W];
}

/** Extra drawing for a CapCut effect, after the picture (colour layer + extra particles). */
export function fxExtra(ctx, R, lt, bw, bh, particles) {
  if (R.t) {
    ctx.save(); ctx.filter = 'none'; ctx.globalCompositeOperation = R.m;
    ctx.globalAlpha *= 0.72 + 0.28 * Math.sin(lt * 3.1); // the colour layer breathes
    ctx.fillStyle = R.t === 'rainbow' ? `hsla(${Math.round((lt * 140) % 360)},90%,60%,.24)` : R.t;
    ctx.fillRect(-bw / 2, -bh / 2, bw, bh); ctx.restore();
  }
  if (R.p) particles(ctx, R.p, lt, bw, bh);
}

// tiles: a small sign of what the effect does, and a CSS look for the sample photo
const ICON = { pulse: '◉', beatzoom: '♫', slowzoom: '⊕', zoomout: '⊖', shake: '≋', mirror: '◧', flash: '✺', roseglow: '❀', neonfx: '✧', sparkle: '✦', vignette: '◐', snow: '❄', hearts: '❤', confetti: '🎉', stars: '★', glitch: '▦', rgb: '▤', vhs: '▭', oldfilm: '🎞', bwflash: '◑', letterbox: '▬', dream: '◌', blurin: '◍' };
const BASE_CSS = { neonfx: 'saturate(1.6) contrast(1.12) brightness(1.06)', oldfilm: 'sepia(.55) contrast(1.08)', bwflash: 'grayscale(1) contrast(1.1)', vhs: 'saturate(1.3) contrast(1.1) sepia(.12)', dream: 'blur(1.2px) brightness(1.1) saturate(1.15)', blurin: 'blur(1.6px) brightness(1.05)', vignette: 'contrast(1.12) brightness(.9)', roseglow: 'brightness(1.06) saturate(1.15)', glitch: 'contrast(1.2) saturate(1.2)', rgb: 'saturate(1.4) contrast(1.1)' };
const BGCSS = { 'Deep blur': 'blur(8px)', 'Black and white behind': 'grayscale(1)', 'Grey blur': 'blur(4px) grayscale(1)', 'Evening blur': 'blur(4px) brightness(.6)', 'Golden blur': 'blur(4px) sepia(.6) saturate(1.5)', 'Pink dream': 'blur(4px) hue-rotate(-60deg) saturate(1.3) brightness(1.1)', 'Blue blur': 'blur(4px) hue-rotate(150deg)', 'Bright studio': 'blur(6px) brightness(1.6) saturate(.4)', 'Pixels behind': 'blur(2px) contrast(1.3)', 'Bright person': 'blur(4px) brightness(.7)' };
export function fxTile(id) {
  const R = fxRecipe(id); if (!R) return null;
  if (R.bg) return { icon: '◎', css: BGCSS[R.n] || 'blur(4px)', tint: '', m: 'screen', anim: 'none', bg: 1 };
  const T = lookTile(R); return { icon: ICON[R.b] || '✦', css: T.css + (R.b === 'dream' ? ' brightness(1.05)' : ''), tint: T.tint, m: 'screen', anim: R.b };
}
