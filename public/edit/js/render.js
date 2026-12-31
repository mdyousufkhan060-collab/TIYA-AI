// MY ROSE BD Editing — draws one picture of the video at time t (used by the preview AND the export).
import { turned } from './cropgeo.js';
import { layout, clipDur } from './store.js';
import { drawPlate, drawSub } from './textplates.js';
import { drawTpl } from './tpldraw.js'; // 🔒 Dec 25 2026: text templates of 1-3 lines
import { vaJobs } from './vanimdata.js'; // 🔒 Dec 25 2026: clip animations (animpanel.js)
import { drawVA } from './vanim.js';
import { inState, comboState, textAnim, textPartState, newState } from './animlib.js';
import { genFilter } from './filtergen.js';
import { centerFor } from './vision.js';
import { applyFx } from './fxpiece.js'; import { paintOrder } from './lanes.js'; // 🔒 Dec 26 2026 15:42
import { srcOf } from './speedcurve.js'; // 🔒 Dec 25 2026: Adjust, Mask, Blend, Speed (grade.js, masks.js, layerfx.js)
import { gradeEl } from './grade.js';
import { needSheet, onSheet, cutOut, velocity } from './layerfx.js';
import { stabAt } from './stabilize.js';
import { cameraOf, followShift } from './clipmove.js'; // 🔒 Dec 25 2026: AI movement, Camera tracking, flicker, Tracking
import { ccFilter } from './ccfilters.js';
import { fxRecipe, fxMove } from './ccfx.js'; import { lookOf, lookOver, splitDraw } from './fxlook.js'; // 🔒 Dec 31 2026 15:10: an effect never spoils the picture
import { drawImgSticker } from './stickerimg.js';
import { drawProSticker } from './prosticker.js';
import { drawCCTrans } from './cctrans.js';
import { drawWA } from './textfx.js';
import { tapState, tapLoop, tapText, tapPartState } from './textanimpro.js'; // Dec 24 2026: PRO text animations
import { drawTextOv } from './textoverlay.js';
import { caseText, alignX, underline, drawCurved } from './textstyle2.js'; // Dec 24 2026: CapCut-style text panel
import { wantFont } from './fonts.js';
import { kfItem } from './keyframes.js'; // Dec 24 2026 // Dec 24 2026: CapCut-style text effects (word art) // Dec 24 2026: CapCut transitions // Dec 24 2026: PRO motion stickers // Dec 24 2026: 15,000+ picture stickers // Dec 24 2026: CapCut effects
export const getFilter = k => FILTERS[k] || genFilter(k) || ccFilter(k); // c: = CapCut-style names (ccfilters.js)
const BLUR = {};

export const FILTERS = {
  none: { n: 'None', f: '' },
  // Featured
  vivid: { n: 'Vivid', f: 'saturate(1.45) contrast(1.1)', c: 'Featured' },
  fresh: { n: 'Fresh', f: 'brightness(1.08) saturate(1.2) contrast(1.05)', c: 'Featured' },
  clear: { n: 'Clear', f: 'contrast(1.15) saturate(1.1) brightness(1.04)', c: 'Featured' },
  glow: { n: 'Glow', f: 'brightness(1.15) contrast(.95) saturate(1.15)', c: 'Featured' },
  hdcam: { n: 'HD Cam', f: 'contrast(1.22) saturate(1.18) brightness(1.02)', c: 'Featured', t: 'rgba(40,90,255,.10)', m: 'soft-light' },
  crystal: { n: 'Crystal', f: 'brightness(1.1) contrast(1.12) saturate(.95)', c: 'Featured', t: 'rgba(180,220,255,.16)', m: 'soft-light' },
  porcelain: { n: 'Porcelain', f: 'brightness(1.16) contrast(.94) saturate(.82)', c: 'Featured', t: 'rgba(255,235,240,.18)', m: 'screen' },
  cinedark: { n: 'Cinematic Dark', f: 'contrast(1.25) brightness(.88) saturate(.9)', c: 'Featured', t: 'rgba(0,60,80,.22)', m: 'soft-light' },
  // Life
  soft: { n: 'Soft', f: 'contrast(.9) brightness(1.08) saturate(.95)', c: 'Life' },
  sunny: { n: 'Sunny', f: 'brightness(1.12) saturate(1.3) sepia(.12)', c: 'Life' },
  daily: { n: 'Daily', f: 'brightness(1.05) contrast(1.06) saturate(1.1)', c: 'Life' },
  breeze: { n: 'Breeze', f: 'brightness(1.08) saturate(1.05)', c: 'Life', t: 'rgba(120,200,255,.14)', m: 'soft-light' },
  picnic: { n: 'Picnic', f: 'saturate(1.25) brightness(1.06) sepia(.08)', c: 'Life', t: 'rgba(255,220,120,.12)', m: 'soft-light' },
  // Portrait
  natural: { n: 'Natural', f: 'brightness(1.05) saturate(1.08)', c: 'Portrait' },
  rose: { n: 'Rose', f: 'saturate(1.2) hue-rotate(-12deg) brightness(1.04)', c: 'Portrait' },
  ivory: { n: 'Ivory', f: 'brightness(1.12) contrast(.92) saturate(.85) sepia(.08)', c: 'Portrait' },
  radiant: { n: 'Radiant', f: 'brightness(1.12) saturate(1.12) contrast(1.02)', c: 'Portrait', t: 'rgba(255,180,150,.16)', m: 'soft-light' },
  peach: { n: 'Peach', f: 'brightness(1.08) saturate(1.1)', c: 'Portrait', t: 'rgba(255,170,130,.22)', m: 'soft-light' },
  blush: { n: 'Blush', f: 'brightness(1.1) contrast(.96)', c: 'Portrait', t: 'rgba(255,120,170,.18)', m: 'soft-light' },
  // Landscape
  green: { n: 'Green', f: 'saturate(1.35) hue-rotate(-6deg) contrast(1.05)', c: 'Landscape' },
  sky: { n: 'Sky', f: 'saturate(1.25) hue-rotate(8deg) contrast(1.08)', c: 'Landscape' },
  sunset: { n: 'Sunset', f: 'sepia(.35) saturate(1.5) hue-rotate(-15deg) contrast(1.05)', c: 'Landscape' },
  ocean: { n: 'Ocean', f: 'saturate(1.3) contrast(1.08)', c: 'Landscape', t: 'rgba(0,140,220,.20)', m: 'soft-light' },
  forest: { n: 'Forest', f: 'saturate(1.2) contrast(1.1) brightness(.97)', c: 'Landscape', t: 'rgba(30,120,60,.18)', m: 'soft-light' },
  // Warm
  warm: { n: 'Warm', f: 'sepia(.25) saturate(1.2) hue-rotate(-8deg)', c: 'Warm' },
  hdsun: { n: 'HD Sunlight', f: 'brightness(1.1) contrast(1.1) saturate(1.2)', c: 'Warm', t: 'rgba(255,170,60,.18)', m: 'soft-light' },
  honey: { n: 'Honey', f: 'saturate(1.15) brightness(1.05)', c: 'Warm', t: 'rgba(255,190,80,.26)', m: 'soft-light' },
  amber: { n: 'Amber', f: 'sepia(.3) saturate(1.3) contrast(1.06)', c: 'Warm', t: 'rgba(255,140,0,.14)', m: 'overlay' },
  wheat: { n: 'Matte Wheat', f: 'contrast(.88) brightness(1.08) saturate(.9) sepia(.2)', c: 'Warm' },
  // Cool
  cool: { n: 'Cool', f: 'saturate(1.1) hue-rotate(12deg) brightness(1.03)', c: 'Cool' },
  ice: { n: 'Ice', f: 'brightness(1.1) saturate(.85) contrast(1.05)', c: 'Cool', t: 'rgba(140,200,255,.24)', m: 'soft-light' },
  mint: { n: 'Mint', f: 'brightness(1.06) saturate(1.05)', c: 'Cool', t: 'rgba(80,230,190,.18)', m: 'soft-light' },
  blue: { n: 'Blue Hour', f: 'contrast(1.1) brightness(.96)', c: 'Cool', t: 'rgba(40,80,220,.24)', m: 'soft-light' },
  // Night
  night: { n: 'Night', f: 'brightness(.85) contrast(1.2) hue-rotate(20deg) saturate(.9)', c: 'Night' },
  neon: { n: 'Neon', f: 'saturate(1.8) contrast(1.2) hue-rotate(-20deg)', c: 'Night' },
  citylight: { n: 'City Light', f: 'contrast(1.2) saturate(1.3) brightness(1.02)', c: 'Night', t: 'rgba(255,60,160,.14)', m: 'soft-light' },
  moon: { n: 'Moonlight', f: 'brightness(.9) contrast(1.15) saturate(.7)', c: 'Night', t: 'rgba(60,90,200,.25)', m: 'soft-light' },
  // Food
  tasty: { n: 'Tasty', f: 'saturate(1.5) brightness(1.06) sepia(.1) contrast(1.08)', c: 'Food' },
  fresh2: { n: 'Fresh Food', f: 'saturate(1.35) brightness(1.08) contrast(1.06)', c: 'Food' },
  bakery: { n: 'Bakery', f: 'saturate(1.15) brightness(1.08)', c: 'Food', t: 'rgba(255,190,110,.2)', m: 'soft-light' },
  spicy: { n: 'Spicy', f: 'saturate(1.6) contrast(1.12)', c: 'Food', t: 'rgba(255,60,0,.12)', m: 'soft-light' },
  // Retro
  vintage: { n: 'Vintage', f: 'sepia(.55) contrast(.95) brightness(1.05)', c: 'Retro' },
  s70: { n: '70s', f: 'sepia(.4) saturate(1.4) hue-rotate(-10deg) contrast(.9)', c: 'Retro' },
  polaroid: { n: 'Polaroid', f: 'contrast(.85) brightness(1.1) sepia(.2) saturate(1.1)', c: 'Retro' },
  fade: { n: 'Fade', f: 'contrast(.82) brightness(1.1) saturate(.8)', c: 'Retro' },
  y2k: { n: 'Early 2000s', f: 'contrast(1.15) saturate(1.3) brightness(1.05)', c: 'Retro', t: 'rgba(200,120,255,.14)', m: 'soft-light' },
  ccd: { n: 'CCD', f: 'contrast(1.18) saturate(1.2) brightness(1.08)', c: 'Retro', t: 'rgba(120,255,200,.1)', m: 'soft-light' },
  // Film
  film: { n: 'Film', f: 'contrast(1.1) sepia(.18) saturate(1.15)', c: 'Film' },
  kodak: { n: 'Gold 200', f: 'contrast(1.08) saturate(1.2) sepia(.15)', c: 'Film', t: 'rgba(255,200,90,.14)', m: 'soft-light' },
  fuji: { n: 'Fuji', f: 'contrast(1.06) saturate(1.1)', c: 'Film', t: 'rgba(60,180,140,.14)', m: 'soft-light' },
  portra: { n: 'Portra', f: 'contrast(.95) brightness(1.06) saturate(1.05)', c: 'Film', t: 'rgba(255,170,140,.14)', m: 'soft-light' },
  // Movies
  drama: { n: 'Drama', f: 'contrast(1.35) saturate(.85) brightness(.95)', c: 'Movies' },
  teal: { n: 'Teal & Orange', f: 'contrast(1.15) saturate(1.25) hue-rotate(-5deg) sepia(.15)', c: 'Movies' },
  cinema: { n: 'Cinema', f: 'contrast(1.2) saturate(.9) brightness(.95) sepia(.1)', c: 'Movies' },
  matrix: { n: 'Matrix', f: 'hue-rotate(60deg) saturate(.8) contrast(1.15)', c: 'Movies' },
  bollywood: { n: 'Bollywood', f: 'saturate(1.45) contrast(1.12) brightness(1.04)', c: 'Movies', t: 'rgba(255,120,40,.12)', m: 'soft-light' },
  // Mono
  bw: { n: 'B&W', f: 'grayscale(1) contrast(1.1)', c: 'Mono' },
  noir: { n: 'Noir', f: 'grayscale(1) contrast(1.45) brightness(.9)', c: 'Mono' },
  silver: { n: 'Silver', f: 'grayscale(1) brightness(1.15) contrast(.9)', c: 'Mono' },
  newsprint: { n: 'Newsprint', f: 'grayscale(1) contrast(1.6) brightness(1.05)', c: 'Mono' },
  // Creamy
  cream: { n: 'Creamy', f: 'brightness(1.1) saturate(.9) sepia(.15) contrast(.92)', c: 'Creamy' },
  milk: { n: 'Milk Tea', f: 'brightness(1.1) contrast(.9) saturate(.85)', c: 'Creamy', t: 'rgba(230,200,170,.22)', m: 'soft-light' },
  latte: { n: 'Latte', f: 'brightness(1.06) contrast(.92) sepia(.22)', c: 'Creamy' },
  vanilla: { n: 'Vanilla', f: 'brightness(1.14) contrast(.9) saturate(.9)', c: 'Creamy', t: 'rgba(255,245,220,.2)', m: 'screen' },
  // Mobile
  iphone: { n: 'Phone Pro', f: 'contrast(1.1) saturate(1.15) brightness(1.05)', c: 'Mobile' },
  selfie: { n: 'Selfie', f: 'brightness(1.12) contrast(.96) saturate(1.08)', c: 'Mobile', t: 'rgba(255,200,200,.12)', m: 'soft-light' },
  hdr: { n: 'HDR', f: 'contrast(1.3) saturate(1.3) brightness(1.02)', c: 'Mobile' },
  dslr: { n: 'DSLR', f: 'contrast(1.14) saturate(1.06)', c: 'Mobile', t: 'rgba(0,0,0,.08)', m: 'soft-light' },
};
export const EFFECT_CATS = {
  Basic: { slowzoom: 'Slow zoom', zoomout: 'Zoom out', pulse: 'Pulse', beatzoom: 'Beat zoom', shake: 'Shake', mirror: 'Mirror' },
  Light: { flash: 'Flash', roseglow: 'Rose glow', neonfx: 'Neon', sparkle: 'Sparkle', vignette: 'Vignette' },
  Party: { snow: 'Snow', hearts: 'Hearts', confetti: 'Confetti', stars: 'Stars' },
  Glitch: { glitch: 'Glitch', rgb: 'RGB split', vhs: 'VHS' },
  Retro: { oldfilm: 'Old film', bwflash: 'B&W flash', letterbox: 'Cinema bars' },
  Blur: { dream: 'Dream', blurin: 'Blur in' },
};
export const EFFECTS = Object.assign({ none: 'None' }, ...Object.values(EFFECT_CATS));
export const ANIMS = { none: 'None', fade: 'Fade', zoomin: 'Zoom in', zoomout: 'Zoom out', slideL: 'Slide left', slideR: 'Slide right', slideU: 'Slide up', slideD: 'Slide down', spin: 'Spin', pop: 'Pop' };
export const TEXT_ANIMS = { ...ANIMS, type: 'Typewriter' };
export const TRANS_CATS = {
  Basic: { fade: 'Fade', black: 'Black fade', white: 'White flash', blur: 'Blur' },
  Slide: { slideL: 'Slide left', slideR: 'Slide right', slideU: 'Slide up', slideD: 'Slide down' },
  Zoom: { zoom: 'Zoom in', zoomout: 'Zoom out', spin: 'Spin' },
  Mask: { wipe: 'Wipe right', wipeL: 'Wipe left', wipeU: 'Wipe up', circle: 'Circle', diamond: 'Diamond', heart: 'Heart', blinds: 'Blinds' },
  Glitch: { glitch: 'Glitch', flashzoom: 'Flash zoom' },
};
export const TRANSITIONS = Object.assign({ none: 'None' }, ...Object.values(TRANS_CATS));
export const COMBOS = { none: 'None', rock: 'Rock', bounce: 'Bounce', breathe: 'Breathe', swing: 'Swing', float: 'Float', wobble: 'Wobble' };
export const MASKS = { none: 'None', circle: 'Circle', square: 'Square', bandH: 'Band', bandV: 'Column', heart: 'Heart' };

const ease = p => p < 0 ? 0 : p > 1 ? 1 : 1 - Math.pow(1 - p, 3);

function applyAnim(type, p, s) {
  switch (type) {
    case 'fade': s.alpha *= p; break;
    case 'zoomin': s.scale *= 0.6 + 0.4 * p; s.alpha *= p; break;
    case 'zoomout': s.scale *= 1.4 - 0.4 * p; s.alpha *= p; break;
    case 'slideL': s.dx -= (1 - p); break;
    case 'slideR': s.dx += (1 - p); break;
    case 'slideU': s.dy += (1 - p); break;
    case 'slideD': s.dy -= (1 - p); break;
    case 'spin': s.rot -= (1 - p) * 180; s.scale *= Math.max(0.01, p); break;
    case 'pop': s.scale *= p < 0.7 ? Math.max(0.01, p / 0.7 * 1.1) : 1.1 - (p - 0.7) / 0.3 * 0.1; s.alpha *= Math.min(1, p * 2); break;
    case 'type': s.chars = p; break;
  }
}
export function animState(anim, lt, dur) {
  const s = newState();
  if (!anim) return s;
  const d = Math.min(anim.dur || 0.5, dur / 2);
  if (anim.in && anim.in !== 'none' && lt < d && !tapState(anim.in, lt / d, s) && !inState(anim.in, lt / d, s)) applyAnim(anim.in, ease(lt / d), s);
  if (anim.out && anim.out !== 'none' && lt > dur - d && !tapState(anim.out, (dur - lt) / d, s) && !inState(anim.out, (dur - lt) / d, s)) applyAnim(anim.out, ease((dur - lt) / d), s);
  if (anim.combo && anim.combo !== 'none' && (tapLoop(anim.combo, lt, s, anim.speed || 1) || comboState(anim.combo, lt, s))) return s;
  const w = lt * Math.PI * 2;
  switch (anim.combo) {
    case 'rock': s.rot += Math.sin(w * 0.8) * 6; break;
    case 'bounce': s.dy -= Math.abs(Math.sin(w * 0.9)) * 0.03; break;
    case 'breathe': s.scale *= 1 + Math.sin(w * 0.6) * 0.05; break;
    case 'swing': s.rot += Math.sin(w * 0.5) * 12; break;
    case 'float': s.dy += Math.sin(w * 0.4) * 0.015; s.dx += Math.cos(w * 0.3) * 0.008; break;
    case 'wobble': s.scale *= 1 + Math.sin(w * 1.6) * 0.025; s.rot += Math.sin(w * 1.2) * 3; break;
  }
  return s;
}
// flip / squash / tilt from the animation library
function shapeTf(ctx, a) {
  if (a.sx !== 1 || a.sy !== 1) ctx.scale(Math.abs(a.sx) < 0.002 ? 0.002 : a.sx, Math.abs(a.sy) < 0.002 ? 0.002 : a.sy);
  if (a.skew) ctx.transform(1, 0, Math.tan(a.skew * Math.PI / 180), 1, 0, 0);
}

export function filterString(it, pxScale = 1) {
  const a = it.adj || {};
  let f = '';
  if (a.br) f += ` brightness(${(1 + a.br * 0.6).toFixed(3)})`;
  if (a.ct) f += ` contrast(${(1 + a.ct * 0.8).toFixed(3)})`;
  if (a.sat) f += ` saturate(${Math.max(0, 1 + a.sat).toFixed(3)})`;
  if (a.warm > 0) f += ` sepia(${(a.warm * 0.35).toFixed(3)}) hue-rotate(${(-a.warm * 8).toFixed(1)}deg)`;
  if (a.warm < 0) f += ` hue-rotate(${(-a.warm * 18).toFixed(1)}deg) saturate(${(1 - a.warm * 0.1).toFixed(3)})`;
  if (a.blur) f += ` blur(${(a.blur * 18 * pxScale).toFixed(1)}px)`;
  if (a.dn) f += ` blur(${(a.dn * 1.4 * pxScale + 0.2).toFixed(2)}px) contrast(${(1 + a.dn * 0.08).toFixed(3)})`;
  if (a.sharp) f += ` contrast(${(1 + a.sharp * 0.18).toFixed(3)}) saturate(${(1 + a.sharp * 0.05).toFixed(3)})`;
  if (a.hl) f += ` brightness(${(1 + a.hl * 0.12).toFixed(3)}) contrast(${(1 - a.hl * 0.08).toFixed(3)})`;
  if (a.fade) f += ` contrast(${(1 - a.fade * 0.3).toFixed(3)}) brightness(${(1 + a.fade * 0.1).toFixed(3)})`;
  return f.trim();
}

function maskPath(ctx, mask, w, h) {
  ctx.beginPath();
  const m = Math.min(w, h);
  if (mask === 'circle') ctx.arc(0, 0, m / 2, 0, Math.PI * 2);
  else if (mask === 'square') ctx.rect(-m / 2, -m / 2, m, m);
  else if (mask === 'bandH') ctx.rect(-w / 2, -h * 0.2, w, h * 0.4);
  else if (mask === 'bandV') ctx.rect(-w * 0.2, -h / 2, w * 0.4, h);
  else if (mask === 'heart') {
    const s = m / 2;
    ctx.moveTo(0, s * 0.75);
    ctx.bezierCurveTo(-s * 1.2, -s * 0.05, -s * 0.55, -s * 0.95, 0, -s * 0.4);
    ctx.bezierCurveTo(s * 0.55, -s * 0.95, s * 1.2, -s * 0.05, 0, s * 0.75);
  } else ctx.rect(-w / 2, -h / 2, w, h);
  ctx.clip();
}

function srcSize(el) {
  return [el.videoWidth || el.naturalWidth || el.width || 1, el.videoHeight || el.naturalHeight || el.height || 1];
}

// draws a video/photo item. mod = changes from a transition {alpha,dx,dy,scale,rot,clip}
// 🔒 Dec 25 2026: a clip with a new Animation is painted still on its own canvas, then moved / cut / lit (vanim.js)
const STILL = { in: 'none', out: 'none', combo: 'none' };
export function drawMedia(ctx, it, el, W, H, lt, dur, isOverlay, mod = {}, boxes) {
  if (el && needSheet(it)) return onSheet(ctx, it, W, H, c => paintMedia(c, it, el, W, H, lt, dur, isOverlay, mod, boxes));
  return paintMedia(ctx, it, el, W, H, lt, dur, isOverlay, mod, boxes);
}
function paintMedia(ctx, it, el, W, H, lt, dur, isOverlay, mod, boxes) {
  const J = el && vaJobs(it.anim, lt, dur); if (!J) return drawStill(ctx, it, el, W, H, lt, dur, isOverlay, mod, boxes);
  const [sw, sh] = srcSize(el); if (sw < 2) return;
  const k = kfItem(it, lt), c = k.crop || { l: 0, t: 0, r: 0, b: 0 }, tf = k.tf || {}, cw = Math.max(2, sw * (1 - c.l - c.r)), ch = Math.max(2, sh * (1 - c.t - c.b)), z = tf.scale || 1;
  const f = isOverlay ? W * 0.5 / cw : k.fit === 'fill' ? Math.max(W / cw, H / ch) : Math.min(W / cw, H / ch), bw = cw * f * z, bh = ch * f * z, cx = W / 2 + (tf.x || 0) * W, cy = H / 2 + (tf.y || 0) * H;
  const G = isOverlay ? { w: bw, h: bh, X: bw, Y: bh, CW: Math.ceil(Math.min(bw * 2.2, W * 1.8)), CH: Math.ceil(Math.min(bh * 2.2, H * 1.8)) } : { w: Math.min(bw, W), h: Math.min(bh, H), X: W, Y: H, CW: Math.round(W), CH: Math.round(H), ox: cx, oy: cy };
  if (isOverlay) { G.ox = G.CW / 2; G.oy = G.CH / 2; } const x0 = cx - G.ox, y0 = cy - G.oy, still = { ...it, anim: STILL };
  drawVA(ctx, x0, y0, b => { b.translate(-x0, -y0); drawStill(b, still, el, W, H, lt, dur, isOverlay, mod, boxes); }, G, J);
}
function drawStill(ctx, it, el, W, H, lt, dur, isOverlay, mod = {}, boxes) {
  if (!el) return;
  it = kfItem(it, lt); // keyframes
  const [sw, sh] = srcSize(el);
  if (sw < 2) return;
  if (it.crop && it.crop.a) el = turned(it, el, sw, sh); // 🔒 Dec 30 2026: turned inside the crop (cropgeo.js)
  const c = it.crop || { l: 0, t: 0, r: 0, b: 0 };
  const sx = sw * c.l, sy = sh * c.t, cw = Math.max(2, sw * (1 - c.l - c.r)), ch = Math.max(2, sh * (1 - c.t - c.b));
  let bw, bh;
  if (isOverlay) { bw = W * 0.5; bh = bw * ch / cw; }
  else { const k = it.fit === 'fill' ? Math.max(W / cw, H / ch) : Math.min(W / cw, H / ch); bw = cw * k; bh = ch * k; }
  const a = animState(it.anim, lt, dur);
  const tf = it.tf || {};
  let scale = (tf.scale || 1) * a.scale * (mod.scale || 1), dx = a.dx * W + (mod.dx || 0), dy = a.dy * H + (mod.dy || 0);
  if (it.stab) { const st = srcOf(it, lt); const [sx2, sy2] = stabAt(it.stab, st); scale *= { min: 1.04, max: 1.14 }[it.stab.lv] || 1.08; dx += sx2 * bw * scale; dy += sy2 * bh * scale; }
  if (!isOverlay && it.vis && it.vis.reframe) { const c = centerFor(it); if (c) { const mx = Math.max(0, (bw - W) / 2), my = Math.max(0, (bh - H) / 2); dx += Math.max(-mx, Math.min(mx, (0.5 - c[0]) * bw)); dy += Math.max(-my, Math.min(my, (0.5 - c[1]) * bh)); } }
  const CM = it.cmv || it.cam || it.flk ? cameraOf(it, lt, dur, bw, bh, W, H, scale, c, el) : null; if (CM) { dx += CM.dx; dy += CM.dy; scale *= CM.s; }
  const R = fxRecipe(it.effect); // Dec 24 2026: CapCut effect names (ccfx.js) run on the effects below
  const e = R ? R.b : (it.effect || 'none'), prog = dur > 0 ? lt / dur : 0;
  const NL = R && !R.bg ? lookOf(R) : null; if (NL && (e === 'shake' || e === 'rgb')) scale *= 1.03; // no black edge while it shakes
  if (e === 'slowzoom') scale *= 1 + 0.15 * prog;
  if (e === 'zoomout') scale *= 1.15 - 0.15 * prog;
  if (e === 'pulse') scale *= 1 + 0.035 * Math.abs(Math.sin(lt * Math.PI * 2));
  if (e === 'shake' || e === 'rgb') { dx += Math.sin(lt * 41) * 0.012 * W; dy += Math.cos(lt * 33) * 0.01 * H; }
  if (e === 'beatzoom') scale *= 1 + 0.08 * Math.max(0, 1 - (lt % 0.5) * 6);
  if (R && R.mo) { const [ms, mdx] = fxMove(R, lt, prog, W); scale *= ms; dx += mdx; }
  const pxScale = H / 1920, raw = el, VE = velocity(it, lt, pxScale); if (VE) { dx += VE.dx * W; dy += VE.dy * H; scale *= VE.s; }
  el = gradeEl(it, el, lt, bw * scale * sw / cw, c); const gx = (el.videoWidth || el.naturalWidth || el.width) / sw, gsx = sx * gx, gsy = sy * gx, gcw = cw * gx, gch = ch * gx;
  let filt = filterString(it, pxScale) + (VE ? VE.f : '') + (CM ? CM.f : '');
  if (a.blur > 0.01) filt += ' blur(' + (a.blur * 22 * pxScale).toFixed(1) + 'px)';
  const pre = (getFilter(it.filter) || FILTERS.none).f;
  if (NL) { filt += ' ' + NL.f; if (NL.bwf && Math.floor(lt * 2) % 2 === 1) filt += ' grayscale(1)'; }
  else if (e === 'dream') filt += ' blur(' + (2 * pxScale).toFixed(1) + 'px) brightness(1.1) saturate(1.2)';
  if (!R && e === 'oldfilm') filt += ' sepia(.6) contrast(1.1)';
  if (!R && e === 'bwflash' && Math.floor(lt * 2) % 2 === 1) filt += ' grayscale(1)';
  if (!R && e === 'neonfx') filt += ' saturate(1.7) contrast(1.15) brightness(1.08)';
  if (!R && e === 'vhs') filt += ' saturate(1.3) contrast(1.1) sepia(.15)';
  if (e === 'blurin') { const bb = Math.max(0, 1 - lt / 1.2); if (bb > 0) filt += ' blur(' + (bb * 24 * pxScale).toFixed(1) + 'px)'; }

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, (it.opacity ?? 1) * a.alpha * (mod.alpha ?? 1)));
  if (mod.clip) mod.clip(ctx);
  const cx = W / 2 + (tf.x || 0) * W + dx, cy = H / 2 + (tf.y || 0) * H + dy;
  ctx.translate(cx, cy);
  ctx.rotate(((tf.rot || 0) + a.rot + (mod.rot || 0) + (CM ? CM.r : 0)) * Math.PI / 180);
  ctx.scale(scale * (tf.flip ? -1 : 1), scale * (tf.sy || 1) * (tf.flipV ? -1 : 1));
  shapeTf(ctx, a);
  if (it.mask && it.mask !== 'none') maskPath(ctx, it.mask, bw, bh);
  const FT = getFilter(it.filter);
  const draw = (f) => {
    ctx.filter = f || 'none'; ctx.drawImage(el, gsx, gsy, gcw, gch, -bw / 2, -bh / 2, bw, bh);
    // Motion blur: soft streaks along the picture's movement direction
    if (it.mblur > 0.01) { const ga = ctx.globalAlpha, ang = (it.mblurAng || 0) * Math.PI / 180, L = it.mblur * Math.max(bw, bh) * 0.018; for (let j = 1; j <= 4; j++) for (const sg of [-1, 1]) { ctx.globalAlpha = ga * 0.14; ctx.drawImage(el, gsx, gsy, gcw, gch, -bw / 2 + Math.cos(ang) * L * j * sg, -bh / 2 + Math.sin(ang) * L * j * sg, bw, bh); } ctx.globalAlpha = ga; }
    const withF = FT && f && pre && f.includes(pre);
    // Portrait blur + Beauty glow use one small blurred copy (made at quarter size, so it stays fast)
    if (withF && (FT.pb || FT.gl)) {
      const q = 4, ow = Math.max(8, Math.round(bw / q)), oh = Math.max(8, Math.round(bh / q));
      if (!BLUR.c) { BLUR.c = document.createElement('canvas'); BLUR.x = BLUR.c.getContext('2d'); }
      if (BLUR.c.width !== ow || BLUR.c.height !== oh) { BLUR.c.width = ow; BLUR.c.height = oh; }
      const r = FT.pb ? (6 + 10 * FT.pb) * Math.max(ow, oh) / 1080 * q / q * 1.0 : Math.max(ow, oh) / 260;
      BLUR.x.filter = f + ' blur(' + Math.max(0.6, FT.pb ? (6 + 10 * FT.pb) * Math.max(bw, bh) / 1080 / q : Math.max(bw, bh) / 260 / q).toFixed(2) + 'px)';
      BLUR.x.clearRect(0, 0, ow, oh); BLUR.x.drawImage(el, gsx, gsy, gcw, gch, 0, 0, ow, oh); BLUR.x.filter = 'none';
      if (FT.pb) for (const [k, al] of [[1, 0.4], [1.14, 0.7], [1.3, 1]]) {
        ctx.save(); ctx.beginPath(); ctx.rect(-bw / 2, -bh / 2, bw, bh); ctx.ellipse(0, -bh * 0.04, bw * 0.3 * k, bh * 0.36 * k, 0, 0, Math.PI * 2); ctx.clip('evenodd');
        ctx.filter = 'none'; ctx.globalAlpha *= al * FT.pb; ctx.drawImage(BLUR.c, -bw / 2, -bh / 2, bw, bh); ctx.restore();
      }
      if (FT.gl) { ctx.save(); ctx.globalAlpha *= FT.gl; ctx.globalCompositeOperation = 'lighten'; ctx.filter = 'brightness(1.12)'; ctx.drawImage(BLUR.c, -bw / 2, -bh / 2, bw, bh); ctx.restore(); }
    }
    // soft colour layer
    if (withF && FT.t) { ctx.save(); ctx.filter = 'none'; ctx.globalCompositeOperation = FT.m || 'soft-light'; ctx.fillStyle = FT.t; ctx.fillRect(-bw / 2, -bh / 2, bw, bh); ctx.restore(); }
  };
  if (e === 'mirror') {
    ctx.save(); ctx.beginPath(); ctx.rect(-bw / 2, -bh / 2, bw / 2, bh); ctx.clip(); draw((filt + ' ' + pre).trim()); ctx.restore();
    ctx.save(); ctx.scale(-1, 1); ctx.beginPath(); ctx.rect(-bw / 2, -bh / 2, bw / 2, bh); ctx.clip(); draw((filt + ' ' + pre).trim()); ctx.restore();
  } else if (pre && (it.filterAmt ?? 1) < 1) {
    draw(filt); const ga = ctx.globalAlpha; ctx.globalAlpha = ga * (it.filterAmt ?? 1); draw((filt + ' ' + pre).trim()); ctx.globalAlpha = ga;
  } else if (e === 'glitch' && (!NL || pre) && (Math.floor(lt * 8) % 3 === 0)) {
    // glitch: picture cut into strips that jump sideways
    const n = 7, f = (filt + ' ' + pre).trim();
    for (let i = 0; i < n; i++) {
      const r = Math.sin((Math.floor(lt * 12) + 1) * 12.9898 + i * 78.233) * 43758.5453, off = ((r % 1) - 0.5) * bw * 0.08;
      ctx.save(); ctx.beginPath(); ctx.rect(-bw / 2, -bh / 2 + bh * i / n, bw, bh / n + 1); ctx.clip(); ctx.translate(off, 0); draw(f); ctx.restore();
    }
  } else if (NL && NL.split && !pre && !(it.mblur > 0.01)) { // clean colour edges, the picture itself keeps its colours
    const beat = NL.jump ? (Math.floor(lt * 8) % 3 === 0 ? 2.2 : 0.7) : 0.75 + 0.25 * Math.sin(lt * 9); splitDraw(ctx, [el, gsx, gsy, gcw, gch], bw, bh, NL.split * beat, filt.trim());
  } else if (e === 'rgb') {
    const f = (filt + ' ' + pre).trim(), o = bw * 0.012; draw(f);
    const ga = ctx.globalAlpha; ctx.globalAlpha = ga * 0.35; ctx.globalCompositeOperation = 'screen';
    ctx.save(); ctx.translate(-o, 0); draw((f + ' sepia(1) saturate(6) hue-rotate(-50deg)').trim()); ctx.restore();
    ctx.save(); ctx.translate(o, 0); draw((f + ' sepia(1) saturate(6) hue-rotate(150deg)').trim()); ctx.restore();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = ga;
  } else draw((filt + ' ' + pre).trim());
  ctx.filter = 'none';
  if (!R && e === 'vhs') { ctx.fillStyle = 'rgba(0,0,0,.18)'; const st = Math.max(2, bh / 160); for (let y = -bh / 2; y < bh / 2; y += st * 2) ctx.fillRect(-bw / 2, y, bw, st); }
  if (!R && e === 'letterbox') { ctx.fillStyle = '#000'; ctx.fillRect(-bw / 2, -bh / 2, bw, bh * 0.11); ctx.fillRect(-bw / 2, bh / 2 - bh * 0.11, bw, bh * 0.11); }
  if (!R && (e === 'snow' || e === 'hearts' || e === 'confetti' || e === 'stars' || e === 'sparkle')) particles(ctx, e, lt, bw, bh);
  const vig = Math.max((it.adj && it.adj.vig) || 0, !R && e === 'vignette' ? 0.75 : 0);
  if (vig > 0) {
    const g = ctx.createRadialGradient(0, 0, Math.min(bw, bh) * 0.25, 0, 0, Math.hypot(bw, bh) / 2);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + (0.85 * vig).toFixed(2) + ')');
    ctx.fillStyle = g; ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
  }
  if (!R && e === 'flash') { const f = Math.max(0, 1 - (lt % 1) * 5); if (f > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * f).toFixed(2) + ')'; ctx.fillRect(-bw / 2, -bh / 2, bw, bh); } }
  if (!R && e === 'roseglow') { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(225,29,72,.22)'; ctx.fillRect(-bw / 2, -bh / 2, bw, bh); ctx.globalCompositeOperation = 'source-over'; }
  if (!R && e === 'oldfilm') {
    const seed = Math.floor(lt * 12);
    ctx.fillStyle = 'rgba(40,30,20,.35)';
    for (let i = 0; i < 3; i++) { const x = ((Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1 + 1) % 1; ctx.fillRect(-bw / 2 + x * bw, -bh / 2, Math.max(1, bw * 0.002), bh); }
  }
  if (NL) lookOver(ctx, R, NL, lt, bw, bh, [el, gsx, gsy, gcw, gch]);
  if (VE && VE.white > 0.01) { ctx.fillStyle = `rgba(255,255,255,${VE.white.toFixed(2)})`; ctx.fillRect(-bw / 2, -bh / 2, bw, bh); }
  if (needSheet(it)) cutOut(ctx, it, raw, c, bw, bh);
  ctx.restore();
  if (boxes && isOverlay) boxes[it.id] = { cx, cy, w: bw * scale, h: bh * scale * (tf.sy || 1) };
}

// falling / twinkling particles, the same at the same time (so preview = export)
function particles(ctx, e, lt, bw, bh) {
  const N = e === 'sparkle' ? 26 : 46, cols = ['#e11d48', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#fff'];
  ctx.save();
  for (let i = 0; i < N; i++) {
    const r1 = ((Math.sin(i * 91.7) * 43758.5) % 1 + 1) % 1, r2 = ((Math.sin(i * 47.3) * 12543.1) % 1 + 1) % 1, r3 = ((Math.sin(i * 13.1) * 9631.7) % 1 + 1) % 1;
    const sz = Math.min(bw, bh) * (0.008 + r3 * 0.018);
    let x = -bw / 2 + r1 * bw, y;
    if (e === 'sparkle' || e === 'stars') { y = -bh / 2 + r2 * bh; const tw = (Math.sin(lt * (3 + r3 * 4) + i) + 1) / 2; ctx.globalAlpha = tw; }
    else { const sp = (0.12 + r3 * 0.2) * bh; y = -bh / 2 + ((r2 * bh + lt * sp) % (bh + sz * 4)) - sz * 2; x += Math.sin(lt * 1.5 + i) * sz * 2; ctx.globalAlpha = 0.9; }
    ctx.fillStyle = e === 'confetti' ? cols[i % cols.length] : e === 'hearts' ? '#ff4d7d' : '#fff';
    if (e === 'hearts') { ctx.font = `${(sz * 3).toFixed(0)}px sans-serif`; ctx.fillText('❤', x, y); }
    else if (e === 'confetti') { ctx.save(); ctx.translate(x, y); ctx.rotate(lt * 3 + i); ctx.fillRect(-sz, -sz / 2, sz * 2, sz); ctx.restore(); }
    else if (e === 'stars' || e === 'sparkle') { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-sz / 3, -sz * 1.4, sz / 1.5, sz * 2.8); ctx.fillRect(-sz * 1.4, -sz / 3, sz * 2.8, sz / 1.5); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(x, y, sz, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

// ---------- text & stickers ----------
const wrapCache = new Map();
function wrapLines(ctx, text, maxW) {
  const key = ctx.font + '|' + maxW + '|' + text;
  if (wrapCache.has(key)) return wrapCache.get(key);
  const out = [];
  for (const para of String(text).split('\n')) {
    const words = para.split(' '); let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
    }
    out.push(line);
  }
  if (wrapCache.size > 400) wrapCache.clear();
  wrapCache.set(key, out);
  return out;
}
export function drawText(ctx, it, W, H, lt, boxes) {
  it = kfItem(it, lt); // keyframes
  if (it.pro && drawProSticker(ctx, it, W, H, lt, boxes, animState, shapeTf)) return; // Dec 24 2026: PRO motion stickers
  if ((it.img || it.lottie) && drawImgSticker(ctx, it, W, H, lt, boxes, animState, shapeTf)) return; // Dec 24 2026: picture stickers
  if (it.tp) return drawTpl(ctx, it, W, H, lt, boxes, animState, shapeTf); // 🔒 Dec 25 2026
  const a = animState(it.anim, lt, it.dur);
  const px = (it.size || 80) * H / 1920 * a.scale;
  if (px < 1) return;
  const fam = it.kind === 'sticker' ? '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif' : `"${it.font || 'Hind Siliguri'}","Hind Siliguri","Poppins",sans-serif`;
  ctx.save();
  ctx.font = `${it.italic ? 'italic ' : ''}${(it.wa && it.wa.w) || it.weight || 700} ${px.toFixed(1)}px ${fam}`;
  if (it.kind !== 'sticker') wantFont(it.font, (it.wa && it.wa.w) || it.weight || 700);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let text = caseText(it.text || '', it.tcase);
  if (a.chars < 1) text = Array.from(text).slice(0, Math.floor(Array.from(text).length * a.chars)).join('');
  const lines = wrapLines(ctx, text, W * 0.88);
  const lh = px * 1.28 * (1 + (it.lineH || 0));
  const widths = lines.map(l => ctx.measureText(l).width);
  const bw = Math.max(1, ...widths), bh = lh * lines.length;
  const cx = (it.x ?? 0.5) * W + a.dx * W, cy = (it.y ?? 0.5) * H + a.dy * H;
  ctx.globalAlpha = Math.max(0, Math.min(1, (it.opacity ?? 1) * a.alpha));
  ctx.translate(cx, cy); ctx.rotate(((it.rot || 0) + a.rot) * Math.PI / 180);
  shapeTf(ctx, a);
  if (a.blur > 0.01) ctx.filter = 'blur(' + (a.blur * 14 * H / 1920).toFixed(1) + 'px)';
  const pad = px * 0.35;
  let info = null;
  if ((it.plate && it.plate.type && it.plate.type !== 'none') || it.sub) info = drawPlate(ctx, it, bw, bh, px, W);
  if (it.bg) { ctx.fillStyle = it.bg; ctx.fillRect(-bw / 2 - pad, -bh / 2 - pad * 0.6, bw + pad * 2, bh + pad * 1.2); }
  { const trk = (it.spacing || 0) + (a.track || 0); if (trk) { try { ctx.letterSpacing = (trk * px).toFixed(1) + 'px'; } catch (e) {} } }
  if (it.wa) { /* word art draws its own glow/shadow */ }
  else if (it.glow) { ctx.shadowColor = it.glow; ctx.shadowBlur = px * 0.45; }
  else if (it.shadow) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = px * 0.18; ctx.shadowOffsetY = px * 0.05; }
  const dx0 = info ? info.dx : 0;
  const OVG = { it, lines, lh, bw, bh, px, dx0, lt, W, H }; drawTextOv(ctx, 'back', OVG);
  const TA = it.anim && it.anim.in ? (textAnim(it.anim.in) || tapText(it.anim.in)) : null;
  if (TA && lt < 30) {
    // letter by letter / word by word / line by line (PRO presets can change a part's text, colour, glow and mask it)
    let idx = 0; const span = Math.max(0.2, it.anim.dur || 0.5);
    const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
    const split = l => (TA.mode === 'Line' ? [l] : TA.mode === 'W' ? l.split(/(\s+)/) : (seg ? Array.from(seg.segment(l), x => x.segment) : Array.from(l)));
    const total = lines.reduce((n, l) => n + split(l).filter(x => x.trim()).length, 0);
    let cur = null;
    lines.forEach((l, i) => {
      const y = -bh / 2 + lh * (i + 0.5);
      const parts = split(l);
      let x = dx0 - ctx.measureText(l).width / 2 + alignX(it, ctx.measureText(l).width, bw), acc = '';
      for (const part of parts) {
        const w0 = ctx.measureText(acc).width; acc += part; const w1 = ctx.measureText(acc).width;
        if (!part.trim()) continue;
        const ps = newState();
        if (TA.pro) tapPartState(it.anim.in, lt, span, idx++, ps, { n: total, part, ox: (x + (w0 + w1) / 2) / (W * 0.25), oy: y / (H * 0.25), it }); else textPartState(it.anim.in, lt, span, idx++, ps);
        if (ps.alpha <= 0.001) continue;
        const txt = ps.txt != null ? ps.txt : part;
        ctx.save(); const ga = ctx.globalAlpha; ctx.globalAlpha = ga * Math.max(0, Math.min(1, ps.alpha));
        if (ps.mask) { ctx.beginPath(); ctx.rect(x + w0 - px * 0.1, y - lh / 2, (w1 - w0) + px * 0.2, lh); ctx.clip(); }
        ctx.translate(x + (w0 + w1) / 2 + ps.dx * W * 0.25, y + ps.dy * H * 0.25); ctx.rotate(ps.rot * Math.PI / 180); ctx.scale(ps.scale, ps.scale); shapeTf(ctx, ps);
        if (ps.blur > 0.01) ctx.filter = 'blur(' + (ps.blur * 10 * H / 1920).toFixed(1) + 'px)';
        if (ps.box) { ctx.save(); ctx.shadowColor = 'transparent'; ctx.fillStyle = ps.box; const bw2 = ctx.measureText(txt).width; ctx.fillRect(-bw2 / 2 - px * 0.14, -px * 0.6, bw2 + px * 0.28, px * 1.2); ctx.restore(); }
        if (it.wa && !ps.col) drawWA(ctx, it.wa, txt, 0, 0, px, lt); else {
        if (ps.glow) { ctx.shadowColor = ps.glow; ctx.shadowBlur = px * 0.4; }
        if (it.stroke && it.strokeW) { ctx.lineJoin = 'round'; ctx.lineWidth = px * it.strokeW; ctx.strokeStyle = it.stroke; ctx.strokeText(txt, 0, 0); }
        ctx.fillStyle = ps.col || it.color || '#fff'; ctx.fillText(txt, 0, 0); }
        ctx.restore();
        cur = [x + w1, y];
      }
    });
    if (TA.cursor && cur && Math.floor(lt * 2.2) % 2 === 0) { ctx.save(); ctx.fillStyle = it.color || '#fff'; ctx.fillRect(cur[0] + px * 0.06, cur[1] - px * 0.5, Math.max(2, px * 0.07), px); ctx.restore(); }
  } else lines.forEach((l, i) => {
    const y = -bh / 2 + lh * (i + 0.5), xx = dx0 + alignX(it, widths[i], bw);
    const one = (t, x0, y0) => {
      if (it.wa) { drawWA(ctx, it.wa, t, x0, y0, px, lt); return; }
      if (it.stroke && it.strokeW) { ctx.lineJoin = 'round'; ctx.lineWidth = px * it.strokeW; ctx.strokeStyle = it.stroke; ctx.strokeText(t, x0, y0); }
      ctx.fillStyle = it.color || '#fff'; ctx.fillText(t, x0, y0);
      if (it.glow) ctx.fillText(t, x0, y0);
    };
    if (it.curve && Math.abs(it.curve) > 0.02) drawCurved(ctx, l, xx, y, px, it.curve, one); else one(l, xx, y);
    if (it.underline && !(it.curve && Math.abs(it.curve) > 0.02)) underline(ctx, it, xx, y, widths[i], px);
  });
  drawTextOv(ctx, 'front', OVG);
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  if (info) drawSub(ctx, it, info, px);
  ctx.restore();
  if (boxes) boxes[it.id] = { cx, cy, w: bw + pad * 2, h: bh + pad * 1.2 };
}

function coverDraw(ctx, el, W, H, filter) {
  const [sw, sh] = srcSize(el); if (sw < 2) return;
  const k = Math.max(W / sw, H / sh) * 1.1;
  ctx.save(); ctx.filter = filter; ctx.drawImage(el, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k); ctx.restore();
}

// main entry. getEl(item) -> HTMLVideoElement/HTMLImageElement ready at the right time.
export function drawFrame(ctx, P, t, W, H, getEl, opts = {}) {
  const boxes = opts.boxes || null;
  ctx.save();
  ctx.fillStyle = P.bg || '#000'; ctx.fillRect(0, 0, W, H);
  const L = layout(P).filter(l => t >= l.start && t < l.end + (opts.final && l.i === P.clips.length - 1 ? 0.001 : 0));
  const one = (l, mod) => {
    if (l.clip.hd) return; // hidden with the eye of its track (PC, Dec 25 2026)
    const el = getEl(l.clip);
    if (P.bgMode === 'blur' && el && (mod.alpha ?? 1) > 0.02) { ctx.save(); ctx.globalAlpha = mod.alpha ?? 1; coverDraw(ctx, el, W, H, `blur(${Math.round(40 * H / 1920)}px) brightness(.8)`); ctx.restore(); }
    drawMedia(ctx, l.clip, el, W, H, t - l.start, l.dur, false, mod, null);
  };
  if (L.length >= 2) {
    const A = L[0], B = L[1];
    const p = Math.max(0, Math.min(1, (t - B.start) / (B.transIn || 0.001)));
    const type = A.clip.trans ? A.clip.trans.type : 'fade';
    switch (type) {
      case 'black': case 'white': {
        if (p < 0.5) one(A, { alpha: 1 - p * 2 }); else one(B, { alpha: p * 2 - 1 });
        ctx.save(); ctx.globalAlpha = 1 - Math.abs(p - 0.5) * 2; ctx.fillStyle = type === 'black' ? '#000' : '#fff';
        ctx.fillRect(0, 0, W, H); ctx.restore(); break;
      }
      case 'slideL': one(A, { dx: -p * W }); one(B, { dx: (1 - p) * W }); break;
      case 'slideR': one(A, { dx: p * W }); one(B, { dx: -(1 - p) * W }); break;
      case 'slideU': one(A, { dy: -p * H }); one(B, { dy: (1 - p) * H }); break;
      case 'slideD': one(A, { dy: p * H }); one(B, { dy: -(1 - p) * H }); break;
      case 'zoom': one(A, { scale: 1 + p * 0.5, alpha: 1 - p }); one(B, { scale: 1.5 - p * 0.5, alpha: p }); break;
      case 'zoomout': one(A, { scale: 1 - p * 0.4, alpha: 1 - p }); one(B, { scale: 0.6 + p * 0.4, alpha: p }); break;
      case 'blur': ctx.save(); ctx.filter = `blur(${(Math.sin(p * Math.PI) * 30 * H / 1920).toFixed(1)}px)`; one(A, { alpha: 1 - p }); one(B, { alpha: p }); ctx.restore(); break;
      case 'wipe': one(A, {}); one(B, { clip: c => { c.beginPath(); c.rect(0, 0, W * p, H); c.clip(); } }); break;
      case 'wipeL': one(A, {}); one(B, { clip: c => { c.beginPath(); c.rect(W * (1 - p), 0, W * p, H); c.clip(); } }); break;
      case 'wipeU': one(A, {}); one(B, { clip: c => { c.beginPath(); c.rect(0, H * (1 - p), W, H * p); c.clip(); } }); break;
      case 'diamond': one(A, {}); one(B, { clip: c => { const r = (W + H) * p; c.beginPath(); c.moveTo(W / 2, H / 2 - r); c.lineTo(W / 2 + r, H / 2); c.lineTo(W / 2, H / 2 + r); c.lineTo(W / 2 - r, H / 2); c.closePath(); c.clip(); } }); break;
      case 'heart': one(A, {}); one(B, { clip: c => { const s0 = Math.max(W, H) * 1.3 * p; c.beginPath(); c.moveTo(W / 2, H / 2 + s0 * 0.75); c.bezierCurveTo(W / 2 - s0 * 1.2, H / 2 - s0 * 0.05, W / 2 - s0 * 0.55, H / 2 - s0 * 0.95, W / 2, H / 2 - s0 * 0.4); c.bezierCurveTo(W / 2 + s0 * 0.55, H / 2 - s0 * 0.95, W / 2 + s0 * 1.2, H / 2 - s0 * 0.05, W / 2, H / 2 + s0 * 0.75); c.clip(); } }); break;
      case 'blinds': one(A, {}); one(B, { clip: c => { c.beginPath(); const n = 8, h = H / n; for (let i = 0; i < n; i++) c.rect(0, i * h, W, h * p); c.clip(); } }); break;
      case 'glitch': { const j = Math.sin(p * 40) * W * 0.03 * Math.sin(p * Math.PI); if (p < 0.5) one(A, { dx: j }); else one(B, { dx: -j }); break; }
      case 'flashzoom': { if (p < 0.5) one(A, { scale: 1 + p }); else one(B, { scale: 1.5 - (p - 0.5) }); ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.abs(p - 0.5) * 4); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); break; }
      case 'circle': one(A, {}); one(B, { clip: c => { c.beginPath(); c.arc(W / 2, H / 2, Math.hypot(W, H) / 2 * p, 0, Math.PI * 2); c.clip(); } }); break;
      case 'spin': one(A, { alpha: 1 - p }); one(B, { rot: (1 - p) * -90, scale: Math.max(0.05, p), alpha: p }); break;
      default: {
        // Dec 24 2026: CapCut transition names (cctrans.js) — each clip's frame is painted on its own canvas first
        const onC = (c, l) => { const el = getEl(l.clip); c.fillStyle = P.bg || '#000'; c.fillRect(0, 0, W, H); if (P.bgMode === 'blur' && el) coverDraw(c, el, W, H, `blur(${Math.round(40 * H / 1920)}px) brightness(.8)`); drawMedia(c, l.clip, el, W, H, t - l.start, l.dur, false, {}, null); };
        if (String(type).startsWith('t:') && drawCCTrans(ctx, onC, A, B, p, W, H, type)) break;
        one(A, {}); one(B, { alpha: p });
      }
    }
  } else if (L.length === 1) one(L[0], {});

  // an item that follows a thing in the clip under it is painted further along (clipmove.js)
  const led = (x, paint) => { const k = x.trk && followShift(P, layout(P), x, t, W, H, q => { const e = getEl(q); if (!e) return null; const z = srcSize(e); return z[0] > 1 ? z : null; }); if (!k) return paint(); ctx.save(); ctx.translate(k[0], k[1]); paint(); ctx.restore(); if (boxes && boxes[x.id]) { boxes[x.id].cx += k[0]; boxes[x.id].cy += k[1]; } };
  if (P.fxs && P.fxs.length) applyFx(ctx, P, t, W, H, false, drawMedia); // effect pieces of the main video (fxpiece.js)
  for (const [k, o] of paintOrder(P)) { // lanes.js: a lower lane is in front
    if (k === 'text') { if (!o.hd && t >= o.start && t < o.start + o.dur) led(o, () => drawText(ctx, o, W, H, t - o.start, boxes)); continue; }
    const d = clipDur(o);
    if (!o.hd && t >= o.start && t < o.start + d) led(o, () => drawMedia(ctx, o, getEl(o), W, H, t - o.start, d, true, {}, boxes));
  }
  if (P.fxs && P.fxs.length) applyFx(ctx, P, t, W, H, true, drawMedia);
  ctx.restore();
}
