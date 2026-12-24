// MY ROSE BD Editing — CapCut's Transitions (owner, Dec 24 2026): all 2,687 names in CapCut's 16 sections (cctransdata.js).
// CapCut's own transition files can't be copied, so every name runs our own look, picked from its words
// (Slide → push, Glitch → RGB bands, Swirl → twist, Polaroid → photo card, Snow → snowfall …) plus its section.
// An id is  t:<section>:<index>. The clip before keeps it in clip.trans.type (the old keys still work in render.js).
import { TR_RAW } from './cctransdata.js';

export const TR_SECTIONS = TR_RAW.map(([n, s]) => ({ n, names: s.split('|') }));
export const trIds = si => TR_SECTIONS[si].names.map((_, i) => `t:${si}:${i}`);
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// ---------- name → look ----------
const RULES = [
  [/b\.?duck|ducky/i, 'bounce'],
  [/glitch|rgb|vhs|signal|static|\btv\b|crt|error|scanline|noise|bug|data|digital|led|cmy|frequency|decod|channel|remix|tape/i, 'glitch'],
  [/pixel|mosaic|low-res|8-bit|tetris|voxel|lego|binning/i, 'pixel'],
  [/zoom.*blur|blur.*zoom|radial blur|radial rush|speed blur|motion blur/i, 'zoomblur'],
  [/blur|defocus|smear|fuzz|haze|dof|bokeh|focus|smudge|clarity|dazed|woozy/i, 'blur'],
  [/swirl|vortex|twirl|spiral|whirl|hypno|rotary|twist|wormhole|helix|orbit/i, 'swirl'],
  [/ripple|wave|wavy|liquid|melt|water|fluid|jelly|slime|warp|bend|bulge|morph|elastic|rubber|squish|pinch|tidal|wobble|gum|fisheye|concave|convex|mercury|ocean|puddle|drip/i, 'wave'],
  [/cube|box|dice/i, 'cube'],
  [/shatter|shard|break|crack|fracture|scatter|explo|explod|smash|crystal|glass/i, 'shatter'],
  [/tile|grid|panel|block|quarter|checker|puzzle|patch|board|plank|brick|slat/i, 'tiles'],
  [/page|book|fold|origami|peel|curl|crease|unroll|scroll up|roll up/i, 'fold'],
  [/polaroid|photo|album|card|frame|print|gallery|snapshot|stack|deck|feed|note|calendar|odometer|playlist|evidence|wall/i, 'card'],
  [/flip|turn|tumble|tilt|swing|sway|pivot|rolodex|domino/i, 'flip'],
  [/spin|rotat|roll|carousel|clockwise|wind up|wheel/i, 'spin'],
  [/heart|love|valentine|hearty/i, 'heart'],
  [/star/i, 'star'],
  [/diamond|rhombus|triangle/i, 'diamond'],
  [/hex|honeyc|beehive|hexagon/i, 'hex'],
  [/clock|radial|fan|timer|countd/i, 'clock'],
  [/circle|iris|ring|round|orb|lens|aperture|bubble|portal|hole|dot|egg|balloon|coin|sphere|globe|planet|moon|sun\b/i, 'circle'],
  [/blind|strip|stripe|bar\b|bars|line|band|comb|shutter|venetian|ribbon|lanes|column|chevron|zigzag|sawtooth|jagged/i, 'blinds'],
  [/split|open|door|curtain|zipper|tear|rip|torn|cut|slice|slash|halved|middle/i, 'split'],
  [/smoke|cloud|fog|mist|dust|burn|fire|flame|ember|heat|lava|inferno|phoenix|thermal|molten|ash|soot/i, 'burn'],
  [/brush|paint|ink|stroke|scribble|doodle|crayon|graffiti|splash|splat|wisp|feather|petal|floral|flower|daisy|lotus|bloom|blossom/i, 'ink'],
  [/wipe|sweep|swipe|reveal|uncover|cover|erase/i, 'wipe'],
  [/flash|light|glow|shine|flare|leak|neon|bright|lumin|beam|laser|strobe|blink|spark|glitter|dazzle|bling|whiteout|aurora|prism|chroma|rainbow|radiant|divine|godly|halo/i, 'flash'],
  [/zoom out|pull out|back|away|shrink|exit|inhale|suction|distant/i, 'zoomout'],
  [/zoom|pull|push|dive|tunnel|crash|impact|slam|punch|press|enlarge|expand|inflate|pop|burst|blast|hit|snap|clap|knock|surge|quake/i, 'zoom'],
  [/shake|tremor|jitter|bounce|vibrat|buzz|tremble|jolt|rumble/i, 'shake'],
  [/whip|swoosh|dash|rush|fast|speed|velocity|turbo|rapid|quick|fling|slingshot|flick/i, 'whip'],
  [/slide|scroll|pan\b|move|shift|left|right|\bup\b|down|drop|fall|rise|lift|fly|float|drift|glide|walk|run|race|enter|jump/i, 'slide'],
  [/black|dark|night|shadow|dim|gothic|haunted|hallow/i, 'dipblack'],
  [/white|snow|frost|ice|pale|winter/i, 'dipwhite'],
  [/fade|dissolve|cross|mix|overlap|blend|ghost|echo|superimpose|soft|layer|veil|clone|matte|wash|haze|gradual/i, 'dissolve'],
];
const SEC_KIND = { Classic: 'dissolve', 'New Year': 'flash', Overlay: 'dissolve', Light: 'flash', Camera: 'zoom', '3D': 'flip', Blur: 'blur', Basic: 'slide', Slide: 'card', Glitch: 'glitch', Distortion: 'wave', Mask: 'ink', Ducky: 'bounce' };
const ALL_KINDS = ['dissolve', 'slide', 'whip', 'zoom', 'zoomout', 'spin', 'flip', 'cube', 'card', 'wipe', 'ink', 'circle', 'blinds', 'split', 'tiles', 'shatter', 'glitch', 'pixel', 'blur', 'swirl', 'wave', 'flash', 'burn', 'shake', 'fold', 'clock', 'heart', 'star', 'diamond'];
// classic CapCut names that mean exactly one look
const EXACT = {
  left: ['slide', 'L'], right: ['slide', 'R'], up: ['slide', 'U'], down: ['slide', 'D'], 'wipe right': ['wipe', 'R'], 'wipe left': ['wipe', 'L'], 'wipe up': ['wipe', 'U'], 'wipe down': ['wipe', 'D'],
  'black fade': ['dipblack'], 'white flash': ['dipwhite'], mix: ['dissolve'], blur: ['blur'], strobe: ['flash'], 'slight jitter': ['shake'], 'spin clockwise': ['spin'], 'center enlarge': ['zoom'], 'screen swap': ['slide', 'L'],
  slide: ['slide', 'L'], open: ['split', 'H'], split: ['split', 'V'], 'tilt switch': ['flip'], flip: ['flip'], 'flip ii': ['flip', 'V'], superimpose: ['dissolve'], 'cube face': ['cube'], 'backward fall': ['zoomout'],
  'open vertically': ['split', 'V'], 'overlap fade': ['dissolve'], '3d flip': ['flip'], 'circle 2': ['circle'], 'clock wipe': ['clock'], '180 wipe': ['clock'], circle: ['circle'], heart: ['heart'], squeeze: ['split', 'H'], 'christmas tree': ['diamond'], star: ['star'],
  'cross fade': ['dissolve'], dissolve: ['dissolve'], 'soft dissolve': ['dissolve'], 'gradual fade': ['dissolve'], shake: ['shake'], pulse: ['zoom'],
};
const COLORS = [[/red|crimson|blood/i, '#ff2d3d'], [/pink|rose|magen|candy/i, '#ff4fa3'], [/purple|violet|lilac/i, '#9b5cff'], [/blue|cyan|aqua|ice|frost|snow/i, '#38bdf8'], [/green|lime|mint/i, '#22e07a'],
  [/gold|golden|yellow|sun|honey/i, '#ffc531'], [/orange|fire|flame|ember|heat|lava|warm|burn/i, '#ff7a1a'], [/neon/i, '#00f0ff'], [/rainbow|prism|spectr|chroma|hue|iridesc/i, 'rainbow'], [/black|dark|night/i, '#000000'], [/white|pale/i, '#ffffff']];
const EXTRA = [[/snow|winter|xmas|christmas|frost|ice|santa|sleigh|reind/i, 'snow'], [/confetti|party|celebr|new.?year|firework|balloon|gift|countdown/i, 'confetti'], [/heart|love|valentine/i, 'hearts'],
  [/sparkle|glitter|star|twinkle|dazzle|bling|gold|magic|fairy|divine/i, 'sparkle'], [/fire|flame|ember|burn|lava|inferno|phoenix/i, 'fire'], [/leak|flare|glow|sun|lumin|radiant|warm|light/i, 'leak'],
  [/rgb|chroma|prism|spectr|rainbow|cmy|neon/i, 'rgb'], [/scan|\btv\b|crt|vhs|static|signal/i, 'scan'], [/flash|strobe|blink|snap|bright|whiteout|shock|impact|slam/i, 'flash'], [/smoke|fog|mist|dust|cloud|ash/i, 'smoke'], [/film|projector|retro|vintage|old|analog/i, 'film']];

const CACHE = new Map();
export function trRecipe(id) {
  if (!id || typeof id !== 'string' || !id.startsWith('t:')) return null;
  if (CACHE.has(id)) return CACHE.get(id);
  const [, si, i] = id.split(':'), S = TR_SECTIONS[+si]; if (!S) return null;
  const n = S.names[+i]; if (n == null) return null;
  const low = n.toLowerCase(), h = hash(S.n + '|' + n);
  let k = null, dir = null;
  const ex = EXACT[low];
  if (ex) { k = ex[0]; dir = ex[1] || null; }
  if (!k) for (const [re, kk] of RULES) if (re.test(n)) { k = kk; break; }
  if (!k) k = SEC_KIND[S.n] || ALL_KINDS[h % ALL_KINDS.length];
  if (!dir) dir = /left|leftward/i.test(n) ? 'L' : /right/i.test(n) ? 'R' : /\bup\b|rise|lift|scroll up/i.test(n) ? 'U' : /down|drop|fall/i.test(n) ? 'D' : /vertic/i.test(n) ? 'V' : /horizo/i.test(n) ? 'H' : 'LRUD'[(h >>> 3) % 4];
  let col = null; for (const [re, c] of COLORS) if (re.test(n)) { col = c; break; }
  const ex2 = []; for (const [re, e] of EXTRA) if (re.test(n) || (e === 'snow' && S.n === 'New Year' && h % 3 === 0) || (e === 'confetti' && S.n === 'New Year' && h % 3 === 1)) ex2.push(e);
  const R = { id, n, s: S.n, k, dir, col, ex: ex2.slice(0, 3), v: (h >>> 7) % 1000 / 1000, ease: (h >>> 11) % 2 ? 2 : 0 };
  CACHE.set(id, R);
  return R;
}
export const trName = id => { const R = trRecipe(id); return R ? R.n : ''; };

// tile animation class for the panel
const TILE = { dissolve: 'fade', dipblack: 'dipb', dipwhite: 'dipw', slide: 'slide', whip: 'slide', bounce: 'bounce', zoom: 'zoom', zoomout: 'zoomout', zoomblur: 'zoom', spin: 'spin', flip: 'flip', cube: 'flip', card: 'card', wipe: 'wipe', ink: 'circle', circle: 'circle', heart: 'circle', star: 'circle', diamond: 'circle', hex: 'circle', clock: 'wipe', blinds: 'blinds', split: 'split', tiles: 'blinds', shatter: 'zoomout', glitch: 'glitch', pixel: 'glitch', blur: 'blur', swirl: 'spin', wave: 'blur', flash: 'flash', burn: 'flash', shake: 'shake', fold: 'flip' };
export function trTile(id) { const R = trRecipe(id); if (!R) return { anim: 'fade', dir: 'L' }; return { anim: TILE[R.k] || 'fade', dir: R.dir.length === 1 ? R.dir : 'L', col: R.col }; }

// ---------- drawing ----------
const BUF = [];
function buf(i, W, H) {
  let c = BUF[i];
  if (!c) { c = BUF[i] = document.createElement('canvas'); c._x = c.getContext('2d'); }
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  return c;
}
const E = [p => p, p => 1 - Math.pow(1 - p, 3), p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const dirV = d => ({ L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1], H: [-1, 0], V: [0, -1] }[d] || [-1, 0]);
function shapePath(c, kind, W, H, r) {
  const cx = W / 2, cy = H / 2;
  c.beginPath();
  if (kind === 'circle') c.arc(cx, cy, r, 0, Math.PI * 2);
  else if (kind === 'diamond') { c.moveTo(cx, cy - r); c.lineTo(cx + r, cy); c.lineTo(cx, cy + r); c.lineTo(cx - r, cy); c.closePath(); }
  else if (kind === 'hex') { for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); }
  else if (kind === 'star') { for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath(); }
  else if (kind === 'heart') { const s = r; c.moveTo(cx, cy + s * 0.75); c.bezierCurveTo(cx - s * 1.2, cy - s * 0.05, cx - s * 0.55, cy - s * 0.95, cx, cy - s * 0.4); c.bezierCurveTo(cx + s * 0.55, cy - s * 0.95, cx + s * 1.2, cy - s * 0.05, cx, cy + s * 0.75); c.closePath(); }
}
const tintOf = (R, fb) => (R.col && R.col !== 'rainbow' ? R.col : fb);

/** Draw one CapCut-style transition. draw(c, l) paints a clip's whole frame onto canvas c. Returns false if not ours. */
export function drawCCTrans(ctx, draw, A, B, p0, W, H, id) {
  const R = trRecipe(id); if (!R) return false;
  const p = E[R.ease](clamp(p0)), mid = Math.sin(Math.PI * clamp(p0));
  const a = buf(0, W, H), b = buf(1, W, H), ax = a._x, bx = b._x;
  ax.setTransform(1, 0, 0, 1, 0, 0); bx.setTransform(1, 0, 0, 1, 0, 0);
  ax.clearRect(0, 0, W, H); bx.clearRect(0, 0, W, H);
  draw(ax, A); draw(bx, B);
  const [vx, vy] = dirV(R.dir), M = Math.min(W, H), D = Math.hypot(W, H);
  ctx.save();
  const img = (c, x = 0, y = 0, s = 1, rot = 0, al = 1, f) => {
    ctx.save(); ctx.globalAlpha = al; if (f) ctx.filter = f;
    ctx.translate(W / 2 + x, H / 2 + y); if (rot) ctx.rotate(rot); if (s !== 1) ctx.scale(s, s);
    ctx.drawImage(c, -W / 2, -H / 2); ctx.restore();
  };
  const clipB = path => { ctx.drawImage(a, 0, 0); ctx.save(); path(ctx); ctx.clip(); ctx.drawImage(b, 0, 0); ctx.restore(); };
  switch (R.k) {
    case 'dissolve': ctx.drawImage(a, 0, 0); img(b, 0, 0, 1, 0, p); break;
    case 'dipblack': case 'dipwhite': {
      if (p0 < 0.5) ctx.drawImage(a, 0, 0); else ctx.drawImage(b, 0, 0);
      ctx.globalAlpha = mid; ctx.fillStyle = R.k === 'dipblack' ? '#000' : '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; break;
    }
    case 'slide': img(a, vx * p * W, vy * p * H); img(b, -vx * (1 - p) * W, -vy * (1 - p) * H); break;
    case 'whip': {
      const x = vx * W, y = vy * H;
      for (let j = 0; j < 5; j++) { const q = clamp(p + (j - 2) * 0.03 * mid); img(a, x * q, y * q, 1, 0, j === 2 ? 1 : 0.25 * mid); img(b, -x * (1 - q), -y * (1 - q), 1, 0, j === 2 ? 1 : 0.25 * mid); }
      break;
    }
    case 'bounce': { const q = p0 < 1 ? 1 - Math.abs(Math.cos(p0 * Math.PI * 2.5)) * (1 - p0) : 1; ctx.drawImage(a, 0, 0); img(b, 0, -(1 - clamp(p * 1.15)) * H * 0.9 * (1 - q * 0.2), 1); break; }
    case 'zoom': img(a, 0, 0, 1 + p * 0.8, 0, 1 - p); for (let j = 0; j < 3; j++) img(b, 0, 0, 1.8 - p * 0.8 + j * 0.05 * mid, 0, j ? 0.25 * mid * p : p); break;
    case 'zoomout': img(b, 0, 0, 1.25 - 0.25 * p); img(a, 0, 0, 1 - p * 0.7, 0, 1 - p); break;
    case 'zoomblur': { img(a, 0, 0, 1 + p * 0.6, 0, 1 - p); for (let j = 0; j < 6; j++) img(b, 0, 0, 1 + (1 - p) * 0.6 + j * 0.04 * mid, 0, j ? 0.18 * mid : p); break; }
    case 'spin': img(a, 0, 0, Math.max(0.05, 1 - p), p * Math.PI * (vx >= 0 ? 1 : -1), 1 - p * 0.6); img(b, 0, 0, Math.max(0.05, p), -(1 - p) * Math.PI * (vx >= 0 ? 1 : -1), p); break;
    case 'flip': case 'cube': case 'fold': {
      const vert = R.dir === 'U' || R.dir === 'D' || R.dir === 'V';
      if (R.k === 'cube') {
        const s1 = 1 - p, s2 = p;
        ctx.save(); ctx.translate(vert ? 0 : -W * p * 0, 0);
        ctx.save(); ctx.translate(vert ? 0 : W * (1 - s1) * (vx >= 0 ? 1 : 0) * 0, 0);
        if (vert) { ctx.drawImage(a, 0, 0, W, H, 0, H * p, W, H * s1); ctx.drawImage(b, 0, 0, W, H, 0, 0, W, H * s2); }
        else { ctx.drawImage(a, 0, 0, W, H, W * p, 0, W * s1, H); ctx.drawImage(b, 0, 0, W, H, 0, 0, W * s2, H); }
        ctx.restore(); ctx.restore();
        ctx.fillStyle = `rgba(0,0,0,${0.45 * mid})`; if (vert) ctx.fillRect(0, H * p, W, H * s1 * 0.3); else ctx.fillRect(W * p, 0, W * s1 * 0.3, H);
      } else if (R.k === 'fold') {
        ctx.drawImage(b, 0, 0); const s = 1 - p;
        if (vert) ctx.drawImage(a, 0, 0, W, H, 0, 0, W, H * s); else ctx.drawImage(a, 0, 0, W, H, 0, 0, W * s, H);
        const g = vert ? ctx.createLinearGradient(0, H * s - H * 0.12, 0, H * s) : ctx.createLinearGradient(W * s - W * 0.15, 0, W * s, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.55 * mid})`); ctx.fillStyle = g; ctx.fillRect(0, 0, vert ? W : W * s, vert ? H * s : H);
      } else {
        const s = Math.abs(Math.cos(p * Math.PI)), c = p < 0.5 ? a : b;
        ctx.save(); ctx.filter = 'blur(' + Math.round(M / 40) + 'px) brightness(.35)'; ctx.drawImage(c, 0, 0); ctx.restore();
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(vert ? 1 : Math.max(0.01, s), vert ? Math.max(0.01, s) : 1); ctx.drawImage(c, -W / 2, -H / 2); ctx.restore();
        ctx.fillStyle = `rgba(0,0,0,${0.5 * (1 - s)})`; ctx.fillRect(0, 0, W, H);
      }
      break;
    }
    case 'card': {
      ctx.drawImage(a, 0, 0); ctx.fillStyle = `rgba(0,0,0,${0.35 * p})`; ctx.fillRect(0, 0, W, H);
      const s = 0.62 + 0.38 * p, bw = W * s, bh = H * s, pad = M * 0.035 * (1 - p), rot = (1 - p) * (vx >= 0 ? -0.35 : 0.35) * (R.v > 0.5 ? 1 : -1);
      ctx.save(); ctx.translate(W / 2 - vx * (1 - p) * W * 0.9, H / 2 - vy * (1 - p) * H * 0.9); ctx.rotate(rot);
      ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = M * 0.05 * (1 - p); ctx.fillStyle = '#fff';
      ctx.fillRect(-bw / 2 - pad, -bh / 2 - pad, bw + pad * 2, bh + pad * 2.6 * (1 - p) + pad * 2 * p); ctx.shadowColor = 'transparent';
      ctx.drawImage(b, -bw / 2, -bh / 2, bw, bh); ctx.restore(); break;
    }
    case 'wipe': {
      const e = p * (R.dir === 'U' || R.dir === 'D' || R.dir === 'V' ? H : W);
      clipB(c => { c.beginPath(); if (R.dir === 'R' || R.dir === 'H') c.rect(0, 0, e, H); else if (R.dir === 'L') c.rect(W - e, 0, e, H); else if (R.dir === 'D') c.rect(0, 0, W, e); else c.rect(0, H - e, W, e); });
      ctx.save(); ctx.globalAlpha = mid; ctx.strokeStyle = tintOf(R, '#ffffff'); ctx.lineWidth = M * 0.012; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = M * 0.04; ctx.beginPath();
      if (R.dir === 'R' || R.dir === 'H') { ctx.moveTo(e, 0); ctx.lineTo(e, H); } else if (R.dir === 'L') { ctx.moveTo(W - e, 0); ctx.lineTo(W - e, H); } else if (R.dir === 'D') { ctx.moveTo(0, e); ctx.lineTo(W, e); } else { ctx.moveTo(0, H - e); ctx.lineTo(W, H - e); }
      ctx.stroke(); ctx.restore(); break;
    }
    case 'ink': case 'burn': {
      const n = 14; clipB(c => { c.beginPath(); for (let j = 0; j < n; j++) { const x = rnd(j + R.v * 50) * W, y = rnd(j * 3.1 + R.v * 70) * H, r = clamp(p * 1.3 - rnd(j * 7) * 0.3) * D * 0.42; if (r > 0) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); } } });
      if (R.k === 'burn') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let j = 0; j < n; j++) { const x = rnd(j + R.v * 50) * W, y = rnd(j * 3.1 + R.v * 70) * H, r = clamp(p * 1.3 - rnd(j * 7) * 0.3) * D * 0.42; if (r > 4) { const g = ctx.createRadialGradient(x, y, r * 0.85, x, y, r * 1.08); g.addColorStop(0, 'rgba(255,120,20,0)'); g.addColorStop(0.6, `rgba(255,140,30,${0.8 * mid})`); g.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.08, 0, Math.PI * 2); ctx.fill(); } } ctx.restore(); }
      break;
    }
    case 'circle': case 'heart': case 'star': case 'diamond': case 'hex': {
      const r = p * D * (R.k === 'heart' ? 0.95 : R.k === 'star' ? 0.9 : 0.62);
      clipB(c => shapePath(c, R.k, W, H, r));
      ctx.save(); ctx.globalAlpha = mid; shapePath(ctx, R.k, W, H, r); ctx.strokeStyle = tintOf(R, R.k === 'heart' ? '#ff4fa3' : '#ffffff'); ctx.lineWidth = M * 0.012; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = M * 0.05; ctx.stroke(); ctx.restore(); break;
    }
    case 'clock': clipB(c => { c.beginPath(); c.moveTo(W / 2, H / 2); c.arc(W / 2, H / 2, D, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); c.closePath(); }); break;
    case 'blinds': {
      const vert = R.dir === 'L' || R.dir === 'R' || R.dir === 'H', n = 6 + Math.floor(R.v * 8);
      clipB(c => { c.beginPath(); for (let j = 0; j < n; j++) { const q = clamp(p * 1.5 - (j / n) * 0.5); if (vert) c.rect(j * W / n, 0, W / n * q + 1, H); else c.rect(0, j * H / n, W, H / n * q + 1); } }); break;
    }
    case 'split': {
      ctx.drawImage(b, 0, 0); const vert = R.dir === 'U' || R.dir === 'D' || R.dir === 'V', o = p * (vert ? H : W) * 0.5;
      ctx.save(); ctx.beginPath(); if (vert) ctx.rect(0, -o, W, H / 2); else ctx.rect(-o, 0, W / 2, H); ctx.clip(); ctx.drawImage(a, vert ? 0 : -o, vert ? -o : 0); ctx.restore();
      ctx.save(); ctx.beginPath(); if (vert) ctx.rect(0, H / 2 + o, W, H / 2); else ctx.rect(W / 2 + o, 0, W / 2, H); ctx.clip(); ctx.drawImage(a, vert ? 0 : o, vert ? o : 0); ctx.restore(); break;
    }
    case 'tiles': {
      ctx.drawImage(a, 0, 0); const nx = 4 + Math.floor(R.v * 3), ny = Math.round(nx * H / W), tw = W / nx, th = H / ny;
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
        const q = clamp(p * 1.8 - rnd(x * 13 + y * 7 + R.v * 9) * 0.8); if (q <= 0) continue;
        ctx.save(); ctx.translate(x * tw + tw / 2, y * th + th / 2); ctx.scale(q, q); ctx.drawImage(b, x * tw, y * th, tw, th, -tw / 2, -th / 2, tw + 1, th + 1); ctx.restore();
      }
      break;
    }
    case 'shatter': {
      ctx.drawImage(b, 0, 0); const nx = 6, ny = Math.round(nx * H / W), tw = W / nx, th = H / ny;
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
        const k = rnd(x * 5 + y * 11), q = clamp(p * 1.3 - k * 0.3); if (q >= 1) continue;
        const dx = (x + 0.5 - nx / 2) / nx, dy = (y + 0.5 - ny / 2) / ny;
        ctx.save(); ctx.globalAlpha = 1 - q; ctx.translate(x * tw + tw / 2 + dx * W * q * 1.4, y * th + th / 2 + dy * H * q * 1.4 + q * q * H * 0.2); ctx.rotate((k - 0.5) * q * 3); ctx.scale(1 - q * 0.4, 1 - q * 0.4);
        ctx.drawImage(a, x * tw, y * th, tw, th, -tw / 2, -th / 2, tw + 1, th + 1); ctx.restore();
      }
      break;
    }
    case 'glitch': {
      const c = p0 < 0.5 ? a : b; ctx.drawImage(c, 0, 0);
      if (mid > 0.05) {
        const seed = Math.floor(p0 * 24), bands = 7;
        for (let j = 0; j < bands; j++) { const y = rnd(seed * 31 + j) * H, h = (0.02 + rnd(seed + j * 3) * 0.08) * H, dx = (rnd(seed * 7 + j) - 0.5) * W * 0.25 * mid; ctx.drawImage(c, 0, y, W, h, dx, y, W, h); }
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.55 * mid;
        ctx.filter = 'sepia(1) saturate(8) hue-rotate(-50deg)'; ctx.drawImage(c, -M * 0.02 * mid, 0);
        ctx.filter = 'sepia(1) saturate(8) hue-rotate(150deg)'; ctx.drawImage(c, M * 0.02 * mid, 0); ctx.restore();
      }
      break;
    }
    case 'pixel': {
      const c = p0 < 0.5 ? a : b, s = Math.max(1, Math.round(2 + mid * 46)), sw = Math.max(2, Math.round(W / s)), sh = Math.max(2, Math.round(H / s));
      const t = buf(2, sw, sh), tx = t._x; tx.imageSmoothingEnabled = true; tx.clearRect(0, 0, sw, sh); tx.drawImage(c, 0, 0, sw, sh);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(t, 0, 0, W, H); ctx.imageSmoothingEnabled = true; break;
    }
    case 'blur': { const r = (mid * 34 * H / 1920).toFixed(1); img(a, 0, 0, 1 + mid * 0.04, 0, 1, `blur(${r}px)`); img(b, 0, 0, 1 + mid * 0.04, 0, p, `blur(${r}px)`); break; }
    case 'swirl': {
      const c = p0 < 0.5 ? a : b, rings = 14, ang = mid * Math.PI * 1.6 * (vx >= 0 ? 1 : -1);
      ctx.drawImage(c, 0, 0);
      for (let j = rings; j >= 1; j--) { const r = (j / rings) * D * 0.55; ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2); ctx.clip(); ctx.translate(W / 2, H / 2); ctx.rotate(ang * (1 - j / rings)); ctx.drawImage(c, -W / 2, -H / 2); ctx.restore(); }
      break;
    }
    case 'wave': {
      const c = p0 < 0.5 ? a : b, n = 48, sh = H / n, amp = mid * W * 0.08;
      ctx.drawImage(c, 0, 0);
      for (let j = 0; j < n; j++) { const dx = Math.sin(j * 0.45 + p0 * 14) * amp; ctx.drawImage(c, 0, j * sh, W, sh + 1, dx, j * sh, W, sh + 1); }
      break;
    }
    case 'flash': {
      ctx.drawImage(a, 0, 0); img(b, 0, 0, 1, 0, p);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 * mid; ctx.drawImage(p0 < 0.5 ? a : b, 0, 0); ctx.restore();
      ctx.save(); const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, D * 0.6); const col = tintOf(R, '#ffffff');
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.globalAlpha = 0.85 * Math.pow(mid, 2); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); break;
    }
    case 'shake': { const j = mid * M * 0.04, s = Math.floor(p0 * 30); img(a, (rnd(s) - 0.5) * j, (rnd(s + 9) - 0.5) * j, 1 + mid * 0.05, 0, 1 - p); img(b, (rnd(s + 3) - 0.5) * j, (rnd(s + 5) - 0.5) * j, 1 + mid * 0.05, 0, p); break; }
    default: ctx.drawImage(a, 0, 0); img(b, 0, 0, 1, 0, p);
  }
  ctx.restore();
  // ---- extras on top (strongest in the middle) ----
  if (R.col === 'rainbow' && mid > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.5 * mid; const g = ctx.createLinearGradient(0, 0, W, H); ['#ff004c', '#ffb800', '#2bff88', '#00b3ff', '#b04cff'].forEach((c, i) => g.addColorStop(i / 4, c)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  else if (R.col && !/#000000|#ffffff/.test(R.col) && !['circle', 'wipe', 'heart', 'star', 'diamond', 'hex', 'flash'].includes(R.k) && mid > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.7 * mid; ctx.fillStyle = R.col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  for (const e of R.ex) extra(ctx, e, p0, mid, W, H, M, R);
  return true;
}

function extra(ctx, e, p, mid, W, H, M, R) {
  if (mid < 0.02) return;
  ctx.save();
  if (e === 'snow') { ctx.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const x = (rnd(i) * W + Math.sin(p * 6 + i) * M * 0.03) % W, y = ((rnd(i + 99) + p * 0.9) % 1) * H, r = (1 + rnd(i + 7) * 3) * M / 540; ctx.globalAlpha = mid * (0.5 + rnd(i + 3) * 0.5); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); } }
  else if (e === 'confetti') { const cols = ['#ff2d55', '#ffcc00', '#22d3ee', '#a855f7', '#22c55e']; for (let i = 0; i < 50; i++) { const x = rnd(i) * W, y = ((rnd(i + 50) + p * 1.2) % 1) * H, s = M * (0.008 + rnd(i + 5) * 0.01); ctx.globalAlpha = mid; ctx.fillStyle = cols[i % 5]; ctx.save(); ctx.translate(x, y); ctx.rotate(p * 10 + i); ctx.fillRect(-s, -s / 2, s * 2, s); ctx.restore(); } }
  else if (e === 'hearts') { ctx.fillStyle = '#ff4f8b'; for (let i = 0; i < 16; i++) { const x = rnd(i) * W, y = H - ((rnd(i + 40) + p) % 1) * H * 1.1, s = M * (0.02 + rnd(i + 2) * 0.03); ctx.globalAlpha = mid * 0.9; ctx.beginPath(); ctx.moveTo(x, y + s * 0.35); ctx.bezierCurveTo(x - s * 1.1, y - s * 0.3, x - s * 0.5, y - s, x, y - s * 0.45); ctx.bezierCurveTo(x + s * 0.5, y - s, x + s * 1.1, y - s * 0.3, x, y + s * 0.35); ctx.fill(); } }
  else if (e === 'sparkle') { ctx.fillStyle = '#fff6c2'; ctx.shadowColor = '#ffd84d'; ctx.shadowBlur = M * 0.02; for (let i = 0; i < 24; i++) { const x = rnd(i) * W, y = rnd(i + 30) * H, s = M * (0.006 + rnd(i + 3) * 0.018) * (0.4 + 0.6 * Math.abs(Math.sin(p * 9 + i))); ctx.globalAlpha = mid; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-s / 4, -s * 2, s / 2, s * 4); ctx.fillRect(-s * 2, -s / 4, s * 4, s / 2); ctx.restore(); } }
  else if (e === 'fire') { ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(0, H, 0, H * 0.3); g.addColorStop(0, 'rgba(255,90,0,.95)'); g.addColorStop(0.5, 'rgba(255,170,30,.5)'); g.addColorStop(1, 'rgba(255,200,60,0)'); ctx.globalAlpha = mid; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  else if (e === 'leak') { ctx.globalCompositeOperation = 'screen'; const x = W * (0.1 + p * 0.8), g = ctx.createRadialGradient(x, H * 0.3, 0, x, H * 0.3, M * 0.9); const c = R.col && R.col !== 'rainbow' && R.col !== '#000000' ? R.col : '#ffb050'; g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = 0.75 * mid; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  else if (e === 'rgb') { /* colour split is drawn by the glitch look; here a soft rainbow edge */ ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.25 * mid; ctx.fillStyle = '#ff0050'; ctx.fillRect(0, 0, W * 0.04, H); ctx.fillStyle = '#00e0ff'; ctx.fillRect(W * 0.96, 0, W * 0.04, H); }
  else if (e === 'scan') { ctx.globalAlpha = 0.35 * mid; ctx.fillStyle = '#000'; const step = Math.max(3, Math.round(H / 240)); for (let y = 0; y < H; y += step * 2) ctx.fillRect(0, y, W, step); }
  else if (e === 'flash') { ctx.globalAlpha = Math.max(0, 1 - Math.abs(p - 0.5) * 5) * 0.9; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); }
  else if (e === 'smoke') { for (let i = 0; i < 10; i++) { const x = rnd(i) * W, y = rnd(i + 20) * H, r = M * (0.25 + rnd(i + 4) * 0.35) * (0.6 + p * 0.6), g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(235,235,240,.55)'); g.addColorStop(1, 'rgba(235,235,240,0)'); ctx.globalAlpha = mid; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); } }
  else if (e === 'film') { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.35 * mid; ctx.fillStyle = '#c9a26a'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.5 * mid; ctx.fillStyle = '#111'; for (let i = 0; i < 4; i++) { const x = rnd(Math.floor(p * 20) + i) * W; ctx.fillRect(x, 0, Math.max(1, W / 540), H); } }
  ctx.restore();
}
