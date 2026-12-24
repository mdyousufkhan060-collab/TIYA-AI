// MY ROSE BD Editing — PRO text animations, part 2 (owner, Dec 24 2026 15:46 "Ok").
// Looks in the style of Hover.dev, React Bits, Magic UI / Aceternity UI, GSAP SplitText / CodePen kinetic type and video title packs
// (lower thirds, credits, neon / retro / cinematic titles). Nothing is copied from those libraries or packs (no code, Lottie or
// video files): every move is our own canvas maths, so preview, timeline and export draw the same thing.
// Same tuple shapes as textanimpro.js:  IN2 [key, name, src, dur, f(p,s)] · LOOP2 [key, name, src, dur, f(q,s), gap]
// PART2 [key, name, src, mode, stagger, cursor, f(p,s,c)]  ·  OV2: extra drawing behind/over the text (bars, shine, sparkles).

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const c1 = 1.70158, c3 = c1 + 1;
const out = p => 1 - Math.pow(1 - p, 3);
const back = p => 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
const expo = p => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p));
const elastic = p => (p <= 0 ? 0 : p >= 1 ? 1 : Math.pow(2, -10 * p) * Math.sin((p * 10 - 0.75) * (2 * Math.PI) / 3) + 1);
const GLY = '!<>-_\\/[]{}=+*^?#ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
const glyph = (lt, i) => GLY[Math.floor(Math.abs(Math.sin(i * 12.9898 + Math.floor(lt * 24) * 78.233)) * 43758.5453) % GLY.length];

// ---------- whole text (In / Out) ----------
export const IN2 = [
  ['hvLift', 'Lift Up', 'Hover.dev', 0.6, (p, s) => { const q = back(p); s.dy += (1 - q) * 0.05; s.scale *= 0.92 + 0.08 * q; s.alpha *= cl(p * 2); }],
  ['hvUnderline', 'Underline Slide', 'Hover.dev', 0.8, (p, s) => { s.alpha *= cl(p * 2.5); }],
  ['hvFill', 'Fill Sweep', 'Hover.dev', 0.9, (p, s) => { s.alpha *= cl((p - 0.35) * 4); }],
  ['hvMarker', 'Highlight Marker', 'Hover.dev', 0.9, (p, s) => { s.alpha *= cl(p * 3); }],
  ['muBoxReveal', 'Box Reveal', 'Magic UI', 0.9, (p, s) => { s.alpha *= p > 0.5 ? 1 : 0; }],
  ['muBlurFade', 'Blur Fade', 'Magic UI', 0.7, (p, s) => { const q = out(p); s.blur += (1 - q) * 0.7; s.dy += (1 - q) * 0.03; s.alpha *= q; }],
  ['gsKinetic', 'Kinetic Punch', 'GSAP', 0.6, (p, s) => { const q = elastic(p); s.scale *= Math.max(0.01, 2.2 - 1.2 * q); s.alpha *= cl(p * 4); s.blur += (1 - cl(p * 2)) * 0.4; }],
  ['gsStretch', 'Stretch In', 'GSAP', 0.6, (p, s) => { const q = out(p); s.sx *= 1 + (1 - q) * 2.2; s.sy *= 0.3 + 0.7 * q; s.alpha *= cl(p * 3); }],
  ['lt1', 'Lower Third · Bar', 'Titles', 0.9, (p, s) => { const q = out(cl((p - 0.25) / 0.75)); s.dx -= (1 - q) * 0.06; s.alpha *= q; }],
  ['lt2', 'Lower Third · Split', 'Titles', 0.9, (p, s) => { const q = out(cl((p - 0.3) / 0.7)); s.dy += (1 - q) * 0.02; s.alpha *= q; }],
  ['lt3', 'Lower Third · Glass', 'Titles', 0.9, (p, s) => { s.alpha *= out(cl((p - 0.2) / 0.8)); }],
  ['lt4', 'Lower Third · News', 'Titles', 0.9, (p, s) => { const q = out(cl((p - 0.35) / 0.65)); s.dx += (1 - q) * 0.05; s.alpha *= q; }],
  ['neonTitle', 'Neon Title', 'Titles', 1.2, (p, s) => { const st = [0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 1]; s.alpha *= p >= 1 ? 1 : st[Math.floor(p * 12)]; }],
  ['retroTitle', 'Retro 80s Title', 'Titles', 0.9, (p, s) => { const q = back(p); s.scale *= Math.max(0.01, 0.6 + 0.4 * q); s.skew -= (1 - out(p)) * 15; s.alpha *= cl(p * 2); }],
  ['cineTitle', 'Cinematic Title', 'Titles', 1.6, (p, s) => { const q = out(p); s.track += (1 - q) * 0.35; s.blur += (1 - q) * 0.35; s.alpha *= q; s.scale *= 1.06 - 0.06 * q; }],
];

// ---------- attention loops (Combo) ----------
export const LOOP2 = [
  ['rbShiny', 'Shiny Text', 'React Bits', 2.4, () => {}, 0],
  ['muShimmer', 'Shimmer', 'Magic UI', 1.6, () => {}, 0],
  ['muSparkles', 'Sparkles', 'Aceternity', 2.0, () => {}, 0],
  ['rbGlitch', 'Glitch Text', 'React Bits', 1.2, (q, s) => { const k = Math.floor(q * 24); if (k % 7 === 0) { s.dx += 0.006; s.skew += 8; } else if (k % 11 === 0) { s.dx -= 0.006; s.sx *= 1.04; } }, 0],
  ['gsPunchLoop', 'Kinetic Pulse', 'GSAP', 1.0, (q, s) => { const b = Math.max(0, Math.sin(q * Math.PI * 2)); s.scale *= 1 + 0.12 * Math.pow(b, 6); }, 0],
  ['cpStretch', 'Stretch Glitch', 'CodePen', 1.4, (q, s) => { if (q > 0.7 && q < 0.82) { s.sx *= 1.6; s.sy *= 0.75; s.skew += 12; } }, 0],
  ['credits', 'Credits Roll', 'Titles', 8.0, (q, s) => { s.dy += 0.75 - q * 1.5; }, 0],
  ['ticker', 'News Ticker', 'Titles', 6.0, (q, s) => { s.dx += 0.9 - q * 1.8; }, 0],
];

// ---------- letters / words / lines ----------
// c = { lt, i, n, part, ox, oy }  (ox/oy: this part's offset from the text centre, in the same units as s.dx / s.dy)
// a word's place in the cycle: a = coming in (0→1), b = going out (0→1, while the next word comes in); null = not shown
const cycle = (c, T, E = 0.25) => { const n = Math.max(1, c.n); if (n <= 1) return { a: Math.min(1, c.lt / (T * E)), b: 0 }; const k = Math.floor(c.lt / T) % n, u = (c.lt % T) / T; if (c.i === k) return { a: Math.min(1, u / E), b: 0 }; if (c.lt >= T && c.i === (k - 1 + n) % n && u < E) return { a: 1, b: u / E }; return null; };
export const PART2 = [
  ['rbSplit', 'Split Text', 'React Bits', 'L', 0.04, false, (p, s) => { const q = out(p); s.dy += (1 - q) * 0.05; s.alpha *= q; }],
  ['rbBlurWords', 'Blur Text', 'React Bits', 'W', 0.12, false, (p, s) => { const q = out(p); s.blur += (1 - q) * 0.9; s.dy -= (1 - q) * 0.02; s.alpha *= q; }],
  ['rbRotate', 'Rotating Text', 'React Bits', 'W', 0, false, (p, s, c) => { const z = cycle(c, 1.4, 0.22); if (!z) { s.alpha = 0; return; } s.dx -= c.ox; s.dy -= c.oy; const { a, b } = z; s.dy += (1 - out(a)) * 0.03 - out(b) * 0.03; s.alpha *= out(a) * (1 - b); }],
  ['rbDecrypt', 'Decrypt Text', 'React Bits', 'L', 0.05, false, (p, s, c) => { if (p < 1 && c.part.trim()) { s.txt = glyph(c.lt, c.i); s.col = '#3dff8a'; } s.alpha *= p > 0 ? 1 : 0.35; }],
  ['muFlipWords', 'Flip Words', 'Aceternity', 'W', 0, false, (p, s, c) => { const z = cycle(c, 1.6); if (!z) { s.alpha = 0; return; } s.dx -= c.ox; s.dy -= c.oy; const { a, b } = z; s.sy *= Math.max(0.02, Math.cos((1 - back(a)) * Math.PI / 2)) * (1 - b * 0.98); s.blur += b * 0.5; s.alpha *= cl(a * 2) * (1 - b); }],
  ['muMorph', 'Morphing Text', 'Magic UI', 'W', 0, false, (p, s, c) => { const z = cycle(c, 1.8, 0.3); if (!z) { s.alpha = 0; return; } s.dx -= c.ox; s.dy -= c.oy; const { a, b } = z; s.blur += (1 - a) * 0.8 + b * 0.8; s.alpha *= a * (1 - b); }],
  ['muAurora', 'Aurora Text', 'Magic UI', 'L', 0.02, false, (p, s, c) => { s.alpha *= cl(p * 3); const h = 190 + 80 * Math.sin(c.lt * 1.6 + c.i * 0.35) + 40 * Math.sin(c.lt * 0.7 - c.i * 0.2); s.col = `hsl(${Math.round(h)},95%,64%)`; }],
  ['muHyper', 'Hyper Text', 'Magic UI', 'L', 0.035, false, (p, s, c) => { if (p < 1 && c.part.trim()) s.txt = glyph(c.lt, c.i + 3); }],
  ['muPullUp', 'Letter Pull Up', 'Magic UI', 'L', 0.05, false, (p, s) => { s.mask = 1; s.dy += (1 - back(p)) * 0.05; s.alpha *= cl(p * 3); }],
  ['muWordPull', 'Word Pull Up', 'Magic UI', 'W', 0.12, false, (p, s) => { const q = out(p); s.dy += (1 - q) * 0.04; s.alpha *= q; }],
  ['acTypeSmooth', 'Typewriter Smooth', 'Aceternity', 'L', 0.05, true, (p, s) => { s.alpha *= cl(p * 6); }],
  ['acGenerate', 'Text Generate', 'Aceternity', 'W', 0.16, false, (p, s) => { s.blur += (1 - cl(p * 1.5)) * 0.6; s.alpha *= cl(p * 1.4); }],
  ['hvLetterLift', 'Letter Lift', 'Hover.dev', 'L', 0.03, false, (p, s, c) => { s.alpha *= cl(p * 3); const w = Math.max(0, Math.sin(c.lt * 3 - c.i * 0.35)); s.dy -= Math.pow(w, 8) * 0.025; if (w > 0.97) s.col = '#ffd400'; }],
  ['gsChars', 'SplitText Chars', 'GSAP', 'L', 0.035, false, (p, s) => { const q = back(p); s.dy += (1 - q) * 0.06; s.rot += (1 - out(p)) * 35; s.alpha *= cl(p * 2.5); }],
  ['gsWords3D', 'SplitText Words 3D', 'GSAP', 'W', 0.1, false, (p, s) => { s.sy *= Math.max(0.02, Math.cos((1 - out(p)) * Math.PI / 2)); s.dy += (1 - out(p)) * 0.02; s.alpha *= cl(p * 2); }],
  ['gsLines', 'SplitText Lines', 'GSAP', 'Line', 0.22, false, (p, s) => { const q = expo(p); s.mask = 1; s.dy += (1 - q) * 0.08; s.rot += (1 - q) * 4; }],
  ['cpLiquid', 'Liquid Wave', 'CodePen', 'L', 0.03, false, (p, s, c) => { s.alpha *= cl(p * 3); const w = Math.sin(c.lt * 4 - c.i * 0.6); s.sy *= 1 + w * 0.18; s.sx *= 1 - w * 0.08; s.dy -= w * 0.006; }],
  ['cpElastic', 'Elastic Letters', 'CodePen', 'L', 0.045, false, (p, s) => { s.scale *= Math.max(0.01, elastic(p)); s.alpha *= cl(p * 4); }],
  ['cpCascade', 'Char Cascade', 'CodePen', 'L', 0.04, false, (p, s) => { const q = out(p); s.dy -= (1 - q) * 0.25; s.rot -= (1 - q) * 90; s.alpha *= cl(p * 2); }],
  ['wfScrollFade', 'Scroll Fade Lines', 'Webflow', 'Line', 0.3, false, (p, s) => { const q = out(p); s.dy += (1 - q) * 0.04; s.alpha *= 0.15 + 0.85 * q; }],
];

// ---------- extra drawing (bars, shine, sparkles). g = { it, lines, lh, bw, bh, px, dx0, lt, W, H } — ctx is at the text centre ----------
const gradText = (ctx, g, fill) => { ctx.fillStyle = fill; g.lines.forEach((l, i) => ctx.fillText(l, g.dx0, -g.bh / 2 + g.lh * (i + 0.5))); };
function shine(ctx, g, q, band, col) {
  const L = g.dx0 - g.bw / 2, x = L - g.bw * 0.4 + q * g.bw * 1.8, gr = ctx.createLinearGradient(x - g.px * band, 0, x + g.px * band, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save(); ctx.shadowColor = 'transparent'; gradText(ctx, g, gr); ctx.restore();
}
const bar = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
export const OV2 = {
  'p:hvUnderline': { back: (ctx, g, p) => { const q = out(cl((p - 0.2) / 0.8)); bar(ctx, g.dx0 - g.bw / 2, g.bh / 2 + g.px * 0.05, g.bw * q, Math.max(2, g.px * 0.08), g.it.color || '#ffffff'); } },
  'p:hvFill': { back: (ctx, g, p) => { const a = cl(p / 0.45), b = cl((p - 0.45) / 0.55), x0 = g.dx0 - g.bw / 2 - g.px * 0.3, w = g.bw + g.px * 0.6; const L = x0 + w * out(b), R = x0 + w * out(a); if (R > L) bar(ctx, L, -g.bh / 2 - g.px * 0.15, R - L, g.bh + g.px * 0.3, '#ff2d55'); } },
  'p:hvMarker': { back: (ctx, g, p) => { const q = out(cl(p / 0.7)); ctx.save(); ctx.globalAlpha *= 0.85; g.lines.forEach((l, i) => { const w = ctx.measureText(l).width, y = -g.bh / 2 + g.lh * (i + 0.5); bar(ctx, g.dx0 - w / 2 - g.px * 0.08, y - g.px * 0.05, (w + g.px * 0.16) * q, g.px * 0.5, '#ffd400'); }); ctx.restore(); } },
  'p:muBoxReveal': { front: (ctx, g, p) => { if (p >= 1) return; const x0 = g.dx0 - g.bw / 2 - g.px * 0.15, w = g.bw + g.px * 0.3, a = out(cl(p / 0.5)), b = out(cl((p - 0.5) / 0.5)); const L = x0 + w * b, R = x0 + w * a; if (R > L) { ctx.save(); ctx.shadowColor = 'transparent'; bar(ctx, L, -g.bh / 2 - g.px * 0.1, R - L, g.bh + g.px * 0.2, '#5046e5'); ctx.restore(); } } },
  'p:lt1': { back: (ctx, g, p) => { const q = out(cl(p / 0.6)), x0 = g.dx0 - g.bw / 2 - g.px * 0.6, w = g.bw + g.px * 1.0, h = g.bh + g.px * 0.4; bar(ctx, x0, -h / 2, (w) * q, h, 'rgba(10,12,20,.82)'); bar(ctx, x0 - g.px * 0.18, -h / 2, g.px * 0.18, h * out(cl(p / 0.35)), '#ff2d55'); } },
  'p:lt2': { back: (ctx, g, p) => { const a = out(cl(p / 0.5)), w = g.bw + g.px * 0.8, x0 = g.dx0 - w / 2; bar(ctx, g.dx0 - (w / 2) * a, -g.bh / 2 - g.px * 0.25, w * a, Math.max(2, g.px * 0.07), '#ffd400'); bar(ctx, g.dx0 - (w / 2) * a, g.bh / 2 + g.px * 0.18, w * a, Math.max(2, g.px * 0.07), '#ffd400'); void x0; } },
  'p:lt3': { back: (ctx, g, p) => { const q = out(cl(p / 0.6)), w = g.bw + g.px * 1.0, h = g.bh + g.px * 0.5; ctx.save(); ctx.globalAlpha *= q; bar(ctx, g.dx0 - w / 2, -h / 2, w, h, 'rgba(255,255,255,.16)'); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1, g.px * 0.03); ctx.strokeRect(g.dx0 - w / 2, -h / 2, w, h); bar(ctx, g.dx0 - w / 2, h / 2 - Math.max(2, g.px * 0.06), w * q, Math.max(2, g.px * 0.06), '#22d3ee'); ctx.restore(); } },
  'p:lt4': { back: (ctx, g, p) => { const q = out(cl(p / 0.5)), w = g.bw + g.px * 0.8, h = g.bh + g.px * 0.35, x0 = g.dx0 - w / 2; bar(ctx, x0, -h / 2, w * q, h, '#d90429'); const tw = g.px * 2.2; bar(ctx, x0 - tw, -h / 2, tw * out(cl(p / 0.3)), h, '#111111'); if (p > 0.3) { ctx.save(); ctx.font = `800 ${(g.px * 0.42).toFixed(1)}px Poppins,sans-serif`; ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'transparent'; ctx.fillText('LIVE', x0 - tw / 2, 0); ctx.restore(); } } },
  'p:neonTitle': { front: (ctx, g) => { ctx.save(); ctx.shadowColor = '#ff2bd6'; ctx.shadowBlur = g.px * 0.6; gradText(ctx, g, '#ffe6fb'); ctx.shadowBlur = g.px * 0.2; gradText(ctx, g, '#ffffff'); ctx.restore(); } },
  'p:retroTitle': { front: (ctx, g) => { ctx.save(); ctx.shadowColor = 'transparent'; const off = g.px * 0.06; ctx.globalAlpha *= 0.9; ctx.fillStyle = '#ff2bd6'; g.lines.forEach((l, i) => ctx.fillText(l, g.dx0 + off * 1.6, -g.bh / 2 + g.lh * (i + 0.5) + off * 1.6)); ctx.globalAlpha /= 0.9; const gr = ctx.createLinearGradient(0, -g.bh / 2, 0, g.bh / 2); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.48, '#ffb347'); gr.addColorStop(0.52, '#7b2ff7'); gr.addColorStop(1, '#00e5ff'); gradText(ctx, g, gr); ctx.restore(); } },
  'p:cineTitle': { back: (ctx, g, p) => { const q = out(cl((p - 0.3) / 0.7)), w = (g.bw + g.px * 1.2) * q; ctx.save(); ctx.globalAlpha *= 0.8; bar(ctx, g.dx0 - w / 2, -g.bh / 2 - g.px * 0.3, w, Math.max(1, g.px * 0.025), '#f5e6c8'); bar(ctx, g.dx0 - w / 2, g.bh / 2 + g.px * 0.27, w, Math.max(1, g.px * 0.025), '#f5e6c8'); ctx.restore(); } },
  'p:rbShiny': { loop: true, front: (ctx, g) => shine(ctx, g, (g.lt % 2.4) / 2.4, 0.9, 'rgba(255,255,255,.95)') },
  'p:muShimmer': { loop: true, front: (ctx, g) => shine(ctx, g, (g.lt % 1.6) / 1.6, 0.5, 'rgba(255,255,255,.75)') },
  'p:muSparkles': { loop: true, front: (ctx, g) => {
    ctx.save(); ctx.shadowColor = '#ffffff'; ctx.shadowBlur = g.px * 0.15;
    for (let k = 0; k < 18; k++) {
      const u = Math.abs(Math.sin(k * 91.7)) , v = Math.abs(Math.sin(k * 47.3)), ph = (g.lt * (0.6 + v * 0.8) + u) % 1, tw = Math.sin(ph * Math.PI);
      const x = g.dx0 - g.bw / 2 - g.px * 0.4 + u * (g.bw + g.px * 0.8), y = -g.bh / 2 - g.px * 0.4 + v * (g.bh + g.px * 0.8), r = g.px * (0.05 + 0.08 * v) * tw;
      if (r < 0.3) continue; ctx.fillStyle = k % 3 ? '#ffffff' : '#ffe58a'; ctx.beginPath();
      for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * 0.28 : r, a = j * Math.PI / 4; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
    } ctx.restore(); } },
};
