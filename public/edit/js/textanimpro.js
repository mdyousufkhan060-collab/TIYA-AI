// MY ROSE BD Editing — PRO text animations (owner, Dec 24 2026, plan OK 15:33).
// Presets in the style of Animate.css, Animista, AnimXYZ, Colorion text effects and Webflow text reveals. Their CSS is not
// copied: each move is rebuilt as maths on our canvas, so the panel tile, the preview, the timeline and the export are the same.
// Ids start with  p:  — In / Out use the whole-text moves (Out plays them backwards), Combo uses the attention loops,
// and text items can also use the letter / word / line presets (typing, wave, mask reveal, scramble, glitch, neon, gradient).
//
// Preset fields: id, n (name), cat, src (style source), dur (suggested s), ease, stagger (s between letters/words),
// mode (L letters · W words · Line lines), kind ('in' whole · 'loop' attention · 'part' per letter/word/line).

import { IN2, LOOP2, PART2 } from './textanimpro2.js';
import { CAP_PART } from './captanim.js'; // caption word highlight (Dec 24 2026) // part 2 (Dec 24 2026): Hover.dev, React Bits, Magic UI, GSAP, titles
const c1 = 1.70158, c3 = c1 + 1;
const EZ = {
  linear: p => p, out: p => 1 - Math.pow(1 - p, 3), inOut: p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  back: p => 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2),
  bounce: p => { const n = 7.5625, d = 2.75; if (p < 1 / d) return n * p * p; if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75; if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375; return n * (p -= 2.625 / d) * p + 0.984375; },
  elastic: p => (p === 0 ? 0 : p === 1 ? 1 : Math.pow(2, -10 * p) * Math.sin((p * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
  expo: p => (p === 1 ? 1 : 1 - Math.pow(2, -10 * p)),
};
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const fade = (s, p, k = 1.6) => { s.alpha *= cl(p * k); };

// ---------- whole text: entrances (Out = the same backwards) ----------
const IN = [
  // Animate.css style
  ['bounceIn', 'Bounce In', 'Animate.css', 0.75, (p, s) => { s.scale *= Math.max(0.01, p < 0.2 ? 0.3 + p * 4.5 : p < 0.4 ? 1.2 - (p - 0.2) * 1.5 : p < 0.6 ? 0.9 + (p - 0.4) * 0.65 : p < 0.8 ? 1.03 - (p - 0.6) * 0.15 : 1); fade(s, p, 2); }],
  ['bounceInUp', 'Bounce In Up', 'Animate.css', 0.8, (p, s) => { s.dy += (1 - EZ.bounce(p)) * 0.5; fade(s, p, 3); }],
  ['bounceInDown', 'Bounce In Down', 'Animate.css', 0.8, (p, s) => { s.dy -= (1 - EZ.bounce(p)) * 0.5; fade(s, p, 3); }],
  ['bounceInLeft', 'Bounce In Left', 'Animate.css', 0.8, (p, s) => { s.dx -= (1 - EZ.bounce(p)) * 0.6; fade(s, p, 3); }],
  ['bounceInRight', 'Bounce In Right', 'Animate.css', 0.8, (p, s) => { s.dx += (1 - EZ.bounce(p)) * 0.6; fade(s, p, 3); }],
  ['fadeIn', 'Fade In', 'Animate.css', 0.5, (p, s) => { s.alpha *= EZ.out(p); }],
  ['fadeInUp', 'Fade In Up', 'Animate.css', 0.6, (p, s) => { s.dy += (1 - EZ.out(p)) * 0.08; s.alpha *= EZ.out(p); }],
  ['fadeInDown', 'Fade In Down', 'Animate.css', 0.6, (p, s) => { s.dy -= (1 - EZ.out(p)) * 0.08; s.alpha *= EZ.out(p); }],
  ['fadeInLeft', 'Fade In Left', 'Animate.css', 0.6, (p, s) => { s.dx -= (1 - EZ.out(p)) * 0.12; s.alpha *= EZ.out(p); }],
  ['fadeInRight', 'Fade In Right', 'Animate.css', 0.6, (p, s) => { s.dx += (1 - EZ.out(p)) * 0.12; s.alpha *= EZ.out(p); }],
  ['fadeInUpBig', 'Fade In Up Big', 'Animate.css', 0.7, (p, s) => { s.dy += (1 - EZ.out(p)) * 0.6; s.alpha *= EZ.out(p); }],
  ['zoomIn', 'Zoom In', 'Animate.css', 0.5, (p, s) => { s.scale *= 0.3 + 0.7 * EZ.out(p); s.alpha *= cl(p * 2); }],
  ['zoomInUp', 'Zoom In Up', 'Animate.css', 0.7, (p, s) => { const q = EZ.back(p); s.scale *= Math.max(0.05, 0.1 + 0.9 * q); s.dy += (1 - q) * 0.4; s.alpha *= cl(p * 2); }],
  ['zoomInDown', 'Zoom In Down', 'Animate.css', 0.7, (p, s) => { const q = EZ.back(p); s.scale *= Math.max(0.05, 0.1 + 0.9 * q); s.dy -= (1 - q) * 0.4; s.alpha *= cl(p * 2); }],
  ['backInUp', 'Back In Up', 'Animate.css', 0.8, (p, s) => { const a = cl(p / 0.8), b = cl((p - 0.8) / 0.2); s.dy += (1 - EZ.out(a)) * 0.6; s.scale *= 0.7 + 0.3 * EZ.out(b); s.alpha *= 0.7 + 0.3 * a;  s.alpha *= cl(p * 8);}],
  ['backInDown', 'Back In Down', 'Animate.css', 0.8, (p, s) => { const a = cl(p / 0.8), b = cl((p - 0.8) / 0.2); s.dy -= (1 - EZ.out(a)) * 0.6; s.scale *= 0.7 + 0.3 * EZ.out(b); s.alpha *= 0.7 + 0.3 * a;  s.alpha *= cl(p * 8);}],
  ['backInLeft', 'Back In Left', 'Animate.css', 0.8, (p, s) => { const a = cl(p / 0.8), b = cl((p - 0.8) / 0.2); s.dx -= (1 - EZ.out(a)) * 0.7; s.scale *= 0.7 + 0.3 * EZ.out(b); s.alpha *= 0.7 + 0.3 * a;  s.alpha *= cl(p * 8);}],
  ['backInRight', 'Back In Right', 'Animate.css', 0.8, (p, s) => { const a = cl(p / 0.8), b = cl((p - 0.8) / 0.2); s.dx += (1 - EZ.out(a)) * 0.7; s.scale *= 0.7 + 0.3 * EZ.out(b); s.alpha *= 0.7 + 0.3 * a;  s.alpha *= cl(p * 8);}],
  ['flipInX', 'Flip In X', 'Animate.css', 0.7, (p, s) => { s.sy *= Math.cos((1 - EZ.back(p)) * Math.PI / 2); s.alpha *= cl(p * 2); }],
  ['flipInY', 'Flip In Y', 'Animate.css', 0.7, (p, s) => { s.sx *= Math.cos((1 - EZ.back(p)) * Math.PI / 2); s.alpha *= cl(p * 2); }],
  ['lightSpeedInRight', 'Light Speed In Right', 'Animate.css', 0.6, (p, s) => { const q = EZ.out(p); s.dx += (1 - q) * 0.8; s.skew -= (1 - q) * 30 - (p > 0.6 && p < 0.85 ? 8 * Math.sin((p - 0.6) / 0.25 * Math.PI) : 0); s.alpha *= cl(p * 2); }],
  ['lightSpeedInLeft', 'Light Speed In Left', 'Animate.css', 0.6, (p, s) => { const q = EZ.out(p); s.dx -= (1 - q) * 0.8; s.skew += (1 - q) * 30; s.alpha *= cl(p * 2); }],
  ['rotateIn', 'Rotate In', 'Animate.css', 0.7, (p, s) => { s.rot -= (1 - EZ.out(p)) * 200; s.alpha *= EZ.out(p); }],
  ['rotateInDownLeft', 'Rotate In Down Left', 'Animate.css', 0.7, (p, s) => { const r = 1 - EZ.out(p); s.rot -= r * 45; s.dx -= r * 0.08; s.dy -= r * 0.06; s.alpha *= EZ.out(p); }],
  ['rotateInUpRight', 'Rotate In Up Right', 'Animate.css', 0.7, (p, s) => { const r = 1 - EZ.out(p); s.rot -= r * 90; s.dx += r * 0.08; s.dy += r * 0.06; s.alpha *= EZ.out(p); }],
  ['rollIn', 'Roll In', 'Animate.css', 0.8, (p, s) => { const r = 1 - EZ.out(p); s.dx -= r * 0.6; s.rot -= r * 120; s.alpha *= EZ.out(p); }],
  ['jackInTheBox', 'Jack In The Box', 'Animate.css', 0.9, (p, s) => { s.scale *= Math.max(0.1, 0.1 + 0.9 * EZ.out(p)); s.rot += p < 0.5 ? 30 * (1 - p * 2) : p < 0.7 ? -10 * Math.sin((p - 0.5) / 0.2 * Math.PI) : 3 * Math.sin((p - 0.7) / 0.3 * Math.PI); s.alpha *= cl(p * 2); }],
  ['slideInUp', 'Slide In Up', 'Animate.css', 0.5, (p, s) => { s.dy += (1 - EZ.out(p)) * 0.6;  s.alpha *= cl(p * 8);}],
  ['slideInDown', 'Slide In Down', 'Animate.css', 0.5, (p, s) => { s.dy -= (1 - EZ.out(p)) * 0.6;  s.alpha *= cl(p * 8);}],
  ['slideInLeft', 'Slide In Left', 'Animate.css', 0.5, (p, s) => { s.dx -= (1 - EZ.out(p)) * 0.8;  s.alpha *= cl(p * 8);}],
  ['slideInRight', 'Slide In Right', 'Animate.css', 0.5, (p, s) => { s.dx += (1 - EZ.out(p)) * 0.8;  s.alpha *= cl(p * 8);}],
  // Animista style
  ['puffIn', 'Puff In Center', 'Animista', 0.7, (p, s) => { const q = EZ.out(p); s.scale *= 2 - q; s.blur += (1 - q) * 0.8; s.alpha *= q; }],
  ['slitInV', 'Slit In Vertical', 'Animista', 0.6, (p, s) => { s.sx *= Math.max(0.02, Math.abs(Math.cos((1 - EZ.out(p)) * Math.PI / 2))); s.scale *= 0.8 + 0.2 * p; s.alpha *= cl(p * 1.5); }],
  ['slitInH', 'Slit In Horizontal', 'Animista', 0.6, (p, s) => { s.sy *= Math.max(0.02, Math.abs(Math.cos((1 - EZ.out(p)) * Math.PI / 2))); s.scale *= 0.8 + 0.2 * p; s.alpha *= cl(p * 1.5); }],
  ['swingInTop', 'Swing In Top Fwd', 'Animista', 0.6, (p, s) => { s.sy *= Math.max(0.02, Math.cos((1 - EZ.back(p)) * Math.PI / 2)); s.dy -= (1 - p) * 0.03; s.alpha *= cl(p * 2); }],
  ['tiltInTR', 'Tilt In Fwd TR', 'Animista', 0.6, (p, s) => { const r = 1 - EZ.out(p); s.rot += r * 25; s.skew += r * 15; s.dx += r * 0.15; s.dy -= r * 0.12; s.alpha *= EZ.out(p); }],
  ['rollInBlurred', 'Roll In Blurred Left', 'Animista', 0.7, (p, s) => { const r = 1 - EZ.out(p); s.dx -= r * 0.7; s.rot -= r * 360; s.blur += r * 0.6; s.alpha *= EZ.out(p); }],
  ['scaleInCenter', 'Scale In Center', 'Animista', 0.5, (p, s) => { s.scale *= Math.max(0.01, EZ.out(p)); s.alpha *= cl(p * 2); }],
  ['scaleInHor', 'Scale In Hor Center', 'Animista', 0.5, (p, s) => { s.sx *= Math.max(0.01, EZ.out(p));  s.alpha *= cl(p * 8);}],
  ['scaleInVer', 'Scale In Ver Center', 'Animista', 0.5, (p, s) => { s.sy *= Math.max(0.01, EZ.out(p));  s.alpha *= cl(p * 8);}],
  ['bounceInFwd', 'Bounce In Fwd', 'Animista', 0.9, (p, s) => { s.scale *= Math.max(0.01, EZ.bounce(p)); s.alpha *= cl(p * 3); }],
  ['textFocusIn', 'Text Focus In', 'Animista', 0.9, (p, s) => { s.blur += (1 - EZ.out(p)) * 1.2; s.alpha *= EZ.out(p); }],
  ['focusInExpand', 'Focus In Expand', 'Animista', 0.9, (p, s) => { const q = EZ.out(p); s.blur += (1 - q) * 1.2; s.track += (q - 1) * 0.5; s.alpha *= q; }],
  ['trackingInExpand', 'Tracking In Expand', 'Animista', 0.8, (p, s) => { const q = EZ.out(p); s.track += (q - 1) * 0.5; s.alpha *= cl(p * 1.6); }],
  ['trackingInContract', 'Tracking In Contract', 'Animista', 0.8, (p, s) => { const q = EZ.out(p); s.track += (1 - q) * 0.8; s.alpha *= cl(p * 1.6); }],
  ['flickerIn', 'Flicker In', 'Animista', 1.0, (p, s) => { const steps = [0, 0, 1, 0, 1, 1, 0, 1, 1, 1]; s.alpha *= p >= 1 ? 1 : steps[Math.floor(p * 10)] * (0.6 + 0.4 * p); }],
  ['blurIn', 'Blur In', 'Animista', 0.6, (p, s) => { s.blur += (1 - EZ.out(p)) * 0.9; s.scale *= 1.15 - 0.15 * EZ.out(p); s.alpha *= cl(p * 1.6); }],
  // AnimXYZ style (composable: fade + small/big + up/down + rotate/flip/skew)
  ['xyzFadeUpSmall', 'XYZ Fade Up Small', 'AnimXYZ', 0.5, (p, s) => { const r = 1 - EZ.out(p); s.dy += r * 0.03; s.scale *= 1 - r * 0.1; s.alpha *= EZ.out(p); }],
  ['xyzDownBig', 'XYZ Down Big', 'AnimXYZ', 0.6, (p, s) => { const r = 1 - EZ.out(p); s.dy -= r * 0.25; s.alpha *= EZ.out(p); }],
  ['xyzRotateLeft', 'XYZ Rotate Left', 'AnimXYZ', 0.6, (p, s) => { const r = 1 - EZ.out(p); s.rot -= r * 30; s.alpha *= EZ.out(p); }],
  ['xyzFlipUp', 'XYZ Flip Up', 'AnimXYZ', 0.6, (p, s) => { s.sy *= Math.max(0.02, Math.cos((1 - EZ.out(p)) * Math.PI / 2)); s.dy += (1 - p) * 0.03; s.alpha *= EZ.out(p); }],
  ['xyzSkewRight', 'XYZ Skew Right', 'AnimXYZ', 0.6, (p, s) => { const r = 1 - EZ.out(p); s.skew += r * 25; s.dx += r * 0.08; s.alpha *= EZ.out(p); }],
  ['xyzSmallRotate', 'XYZ Small Rotate', 'AnimXYZ', 0.6, (p, s) => { const r = 1 - EZ.back(p); s.scale *= Math.max(0.05, 1 - r * 0.5); s.rot += r * 25; s.alpha *= cl(p * 2); }],
  ['xyzBigFade', 'XYZ Big Fade', 'AnimXYZ', 0.6, (p, s) => { const r = 1 - EZ.out(p); s.scale *= 1 + r * 0.6; s.alpha *= EZ.out(p); }],
];

// ---------- attention loops (Combo) ----------
const LOOP = [
  ['bounce', 'Bounce', 'Animate.css', 1.0, (q, s) => { if (q < 0.53) { const u = q / 0.53; s.dy -= Math.abs(Math.sin(u * Math.PI * 2)) * 0.03 * (1 - u * 0.6); } }],
  ['flash', 'Flash', 'Animate.css', 1.0, (q, s) => { s.alpha *= q < 0.25 || (q > 0.5 && q < 0.75) ? 1 : 0.15; }],
  ['pulse', 'Pulse', 'Animate.css', 1.0, (q, s) => { s.scale *= 1 + 0.06 * Math.sin(q * Math.PI); }],
  ['rubberBand', 'Rubber Band', 'Animate.css', 1.0, (q, s) => { const d = Math.exp(-q * 4) * Math.sin(q * Math.PI * 4) * 0.25; s.sx *= 1 + d; s.sy *= 1 - d; }],
  ['shakeX', 'Shake X', 'Animate.css', 1.0, (q, s) => { s.dx += Math.sin(q * Math.PI * 10) * 0.012 * (1 - q); }],
  ['shakeY', 'Shake Y', 'Animate.css', 1.0, (q, s) => { s.dy += Math.sin(q * Math.PI * 10) * 0.01 * (1 - q); }],
  ['headShake', 'Head Shake', 'Animate.css', 1.0, (q, s) => { if (q < 0.5) { const u = q / 0.5; s.dx += Math.sin(u * Math.PI * 4) * 0.01 * (1 - u); s.rot += Math.sin(u * Math.PI * 4) * -9 * (1 - u); } }],
  ['swing', 'Swing', 'Animate.css', 1.0, (q, s) => { s.rot += Math.sin(q * Math.PI * 4) * 15 * (1 - q); }],
  ['tada', 'Tada', 'Animate.css', 1.0, (q, s) => { if (q < 0.3) s.scale *= 0.9; else if (q < 0.9) { s.scale *= 1.1; s.rot += Math.sin(q * 40) * 3; } }],
  ['wobble', 'Wobble', 'Animate.css', 1.0, (q, s) => { const d = (1 - q) * Math.sin(q * Math.PI * 5); s.dx += d * 0.05; s.rot += d * -5; }],
  ['jello', 'Jello', 'Animate.css', 1.0, (q, s) => { s.skew += Math.exp(-q * 3) * Math.sin(q * Math.PI * 7) * 12; }],
  ['heartBeat', 'Heart Beat', 'Animate.css', 1.3, (q, s) => { const b = x => (x > 0 && x < 0.14 ? Math.sin(x / 0.14 * Math.PI) : 0); s.scale *= 1 + 0.3 * (b(q) + b(q - 0.28)); }],
  ['vibrate', 'Vibrate', 'Animista', 0.3, (q, s) => { const k = Math.floor(q * 6); s.dx += [0, -1, 1, -1, 1, 0][k] * 0.004; s.dy += [0, 1, -1, -1, 1, 0][k] * 0.003; }],
  ['flicker', 'Neon Flicker', 'Colorion', 2.0, (q, s) => { s.alpha *= (q > 0.1 && q < 0.13) || (q > 0.52 && q < 0.55) || (q > 0.57 && q < 0.6) ? 0.25 : 1; }],
  ['wiggle', 'Wiggle', 'Animista', 0.8, (q, s) => { s.rot += Math.sin(q * Math.PI * 2) * 4; }],
  ['floatY', 'Float', 'AnimXYZ', 2.0, (q, s) => { s.dy += Math.sin(q * Math.PI * 2) * 0.012; }],
  ['breathe', 'Breathe', 'Webflow', 2.4, (q, s) => { s.scale *= 1 + Math.sin(q * Math.PI * 2) * 0.04; }],
];

// ---------- letters / words / lines (text items) ----------
// fn(p, s, ctx) — p = 0..1 for this part (letters arrive one after another); ctx = { lt, i, n, part }
const GLY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@$%&অআকখগঘ';
const PART = [
  ['typing', 'Typewriter + Cursor', 'Colorion', 'L', 0.06, true, (p, s) => { s.alpha *= p > 0 ? 1 : 0; }],
  ['typingWords', 'Typewriter Words', 'Colorion', 'W', 0.22, true, (p, s) => { s.alpha *= p > 0 ? 1 : 0; }],
  ['waveLoop', 'Wave Loop', 'Colorion', 'L', 0.05, false, (p, s, c) => { s.alpha *= cl(p * 3); s.dy -= Math.sin(c.lt * 6 - c.i * 0.55) * 0.012; }],
  ['dropBounce', 'Letters Drop Bounce', 'Animista', 'L', 0.06, false, (p, s) => { s.dy -= (1 - EZ.bounce(p)) * 0.18; s.alpha *= cl(p * 4); }],
  ['lettersBlur', 'Letters Blur In', 'Animista', 'L', 0.05, false, (p, s) => { s.blur += (1 - EZ.out(p)) * 0.9; s.alpha *= EZ.out(p); }],
  ['lettersFlip', 'Letters Flip In', 'Animate.css', 'L', 0.06, false, (p, s) => { s.sx *= Math.max(0.02, Math.cos((1 - EZ.back(p)) * Math.PI / 2)); s.alpha *= cl(p * 2); }],
  ['lettersPop', 'Letters Zoom Pop', 'Animate.css', 'L', 0.05, false, (p, s) => { s.scale *= Math.max(0.01, EZ.back(p)); s.alpha *= cl(p * 2); }],
  ['lettersRotate', 'Letters Rotate In', 'Animate.css', 'L', 0.05, false, (p, s) => { s.rot -= (1 - EZ.out(p)) * 180; s.scale *= Math.max(0.01, EZ.out(p)); }],
  ['maskLetters', 'Letters Slide Up Mask', 'Webflow', 'L', 0.04, false, (p, s) => { s.mask = 1; s.dy += (1 - EZ.out(p)) * 0.06; }],
  ['maskWords', 'Words Slide Up Mask', 'Webflow', 'W', 0.12, false, (p, s) => { s.mask = 1; s.dy += (1 - EZ.out(p)) * 0.07; }],
  ['maskLines', 'Lines Reveal Mask', 'Webflow', 'Line', 0.18, false, (p, s) => { s.mask = 1; s.dy += (1 - EZ.expo(p)) * 0.08; }],
  ['wordsRise', 'Words Fade Rise', 'Webflow', 'W', 0.1, false, (p, s) => { s.dy += (1 - EZ.out(p)) * 0.03; s.alpha *= EZ.out(p); }],
  ['scramble', 'Scramble Decode', 'Colorion', 'L', 0.05, false, (p, s, c) => { if (p < 1 && c.part.trim()) s.txt = GLY[Math.floor((c.lt * 30 + c.i * 7) % GLY.length)]; s.alpha *= cl(p * 5 + 0.3); }],
  ['glitchLetters', 'Glitch Letters', 'Colorion', 'L', 0.03, false, (p, s, c) => { s.alpha *= cl(p * 3); const k = Math.floor(c.lt * 14 + c.i * 3); if (k % 9 === 0) { s.dx += 0.006; s.col = '#ff2a6d'; } else if (k % 11 === 0) { s.dx -= 0.006; s.col = '#05d9e8'; } }],
  ['neonLetters', 'Neon Flicker Letters', 'Colorion', 'L', 0.05, false, (p, s, c) => { const k = Math.floor(c.lt * 9 + c.i * 5) % 23; s.alpha *= cl(p * 3) * (k === 0 || k === 7 ? 0.2 : 1); s.col = '#e9fdff'; s.glow = '#00e5ff'; }],
  ['gradientSweep', 'Gradient Sweep', 'Colorion', 'L', 0.03, false, (p, s, c) => { s.alpha *= cl(p * 3); s.col = `hsl(${Math.round((c.i * 22 - c.lt * 160) % 360 + 360) % 360},95%,62%)`; }],
  ['rainbowLetters', 'Rainbow Letters', 'Colorion', 'L', 0.04, false, (p, s, c) => { s.alpha *= cl(p * 3); s.col = `hsl(${(c.i * 37) % 360},95%,60%)`; s.dy -= (1 - EZ.back(p)) * 0.03; }],
  ['highlightWords', 'Highlight Words', 'Webflow', 'W', 0.25, false, (p, s) => { s.col = p >= 1 ? '#ffd400' : '#ffffff'; s.alpha *= 0.5 + 0.5 * cl(p * 2); }],
  ['trackLetters', 'Letters Tracking In', 'Animista', 'L', 0.0, false, (p, s, c) => { const off = (c.i - (c.n - 1) / 2) * 0.012; s.dx += off * (1 - EZ.out(p)); s.alpha *= EZ.out(p); }],
  ['centerOut', 'Letters From Center', 'AnimXYZ', 'L', 0.0, false, (p, s, c) => { const d = Math.abs(c.i - (c.n - 1) / 2) / Math.max(1, c.n / 2); const q = cl(p * 1.6 - d * 0.6); s.alpha *= q; s.scale *= 0.6 + 0.4 * EZ.back(q); }],
  ['randomFade', 'Letters Random Fade', 'AnimXYZ', 'L', 0.0, false, (p, s, c) => { const r = ((c.i * 0.618) % 1); s.alpha *= cl(p * 2 - r); }],
  ['jellyLetters', 'Jelly Letters', 'Animate.css', 'L', 0.05, false, (p, s, c) => { s.alpha *= cl(p * 3); const d = Math.sin(c.lt * 8 - c.i * 0.7) * 0.12; s.sx *= 1 + d; s.sy *= 1 - d; }],
  ['shakyLetters', 'Shaky Letters', 'Animista', 'L', 0.03, false, (p, s, c) => { s.alpha *= cl(p * 3); s.dx += Math.sin(c.lt * 40 + c.i * 2) * 0.0025; s.dy += Math.cos(c.lt * 37 + c.i) * 0.0025; }],
  ['breatheLetters', 'Breathing Letters', 'Webflow', 'L', 0.05, false, (p, s, c) => { s.alpha *= cl(p * 3); s.scale *= 1 + Math.sin(c.lt * 4 - c.i * 0.5) * 0.08; }],
];

IN.push(...IN2); LOOP.push(...LOOP2); PART.push(...PART2, ...CAP_PART);
export const TAP_IN = IN.map(([k, n, src, dur, f]) => ({ id: 'p:' + k, n, src, dur, f, cat: 'PRO ' + src }));
export const TAP_LOOP = LOOP.map(([k, n, src, dur, f, gap]) => ({ id: 'p:' + k, n, src, dur, f, gap, cat: 'PRO ' + src }));
export const TAP_PART = PART.map(([k, n, src, mode, stagger, cursor, f]) => ({ id: 'p:' + k, n, src, mode, stagger, cursor, f, cat: 'PRO Text · ' + src }));
const BY = new Map([...TAP_IN, ...TAP_LOOP, ...TAP_PART].map(a => [a.id, a]));
export const TAP_COUNT = TAP_IN.length + TAP_LOOP.length + TAP_PART.length;
export const tapInfo = id => BY.get(id) || null;
const group = list => { const g = {}; for (const a of list) (g[a.cat] = g[a.cat] || {})[a.id] = a.n; return g; };
export const TAP_IN_CATS = () => group(TAP_IN);
export const TAP_OUT_CATS = () => { const g = {}; for (const a of TAP_IN) (g[a.cat] = g[a.cat] || {})[a.id] = a.n.replace(/\bIn\b/, 'Out').replace('Focus Out', 'Focus Out').replace(/ Fwd/, '') + (/\bIn\b/.test(a.n) ? '' : ' (out)'); return g; };
export const TAP_LOOP_CATS = () => group(TAP_LOOP);
export const TAP_PART_CATS = () => group(TAP_PART);

/** whole-text entrance / exit (p: 0 → 1 = arriving). Returns false if not ours. */
export function tapState(id, p, s) {
  const a = BY.get(id); if (!a || !TAP_IN.includes(a)) return false;
  if (s.track == null) s.track = 0;
  a.f(cl(p), s); return true;
}
/** attention loop at time t (seconds). Returns false if not ours. */
export function tapLoop(id, t, s, speed = 1) {
  const a = BY.get(id); if (!a || !TAP_LOOP.includes(a)) return false;
  const per = a.dur / speed + (a.gap != null ? a.gap : a.id === 'p:flicker' || a.id === 'p:floatY' || a.id === 'p:breathe' ? 0 : 0.6);
  const q = (t % per) / (a.dur / speed); if (q <= 1) a.f(q, s); return true;
}
/** text presets work letter by letter, word by word or line by line */
export function tapText(id) { const a = BY.get(id); return a && TAP_PART.includes(a) ? { mode: a.mode, stagger: a.stagger, cursor: a.cursor, pro: true } : null; }
export function tapPartState(id, lt, span, i, s, c) {
  const a = BY.get(id); if (!a || !TAP_PART.includes(a)) return false;
  const st = a.stagger * (span / 0.5);
  const p = a.cursor ? (lt >= i * st ? 1 : 0) : cl((lt - i * st) / Math.max(0.12, span));
  a.f(p, s, { lt, i, n: c ? c.n : 1, part: c ? c.part : '', ox: c && c.ox || 0, oy: c && c.oy || 0, it: c && c.it });
  return true;
}
/** reduced motion / weak phone: only the tiles in the panel stop moving (the video keeps its animation) */
export function calmTiles() {
  try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true; } catch (e) {}
  const n = navigator.hardwareConcurrency || 4, m = navigator.deviceMemory || 4;
  return n <= 2 || m <= 1;
}
