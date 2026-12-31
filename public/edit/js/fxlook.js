// 🔒 Dec 31 2026 15:10 (owner: "ইফেক্ট দিলে ভিডিও লাল হয়ে যায়, কালো হয়ে যায়"). Own file. How a named effect looks. One rule: the video keeps its own colours and its own black.
// An effect only ADDS light (bloom from the bright places, coloured light at the edges, beams, sparks, fine grain) and movement; no flat coat of colour, no hard contrast,
// never more than a light shade in the corners. Everything is counted from the time, so preview = finished video. Used by render.js for every "x:" effect.
const has = (s, re) => re.test(s), TAU = Math.PI * 2, rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const PAL = [ // light at the edges: two colours that go together
  [/rainbow|prism|colou?r|disco|spectrum|holo|hologra|trippy|psyche/, 'rainbow'], [/red|crimson|blood|demon|devil|lava|flame|fire|burn/, [[255, 96, 60], [255, 190, 90]]], [/pink|rose|peach|sakura|candy|valentin|love|heart|kiss/, [[255, 120, 180], [190, 130, 255]]],
  [/blue|cyan|teal|aqua|ice|icy|frost|snow|winter|ocean|sea|water|rain|cyber|digital|tech/, [[80, 190, 255], [150, 130, 255]]], [/green|toxic|emerald|mint|lime|matrix|jade|forest/, [[110, 240, 170], [90, 200, 255]]], [/gold|yellow|sun|amber|honey|warm|autumn|orange|summer|christmas|xmas|new year/, [[255, 200, 100], [255, 140, 90]]],
  [/purple|violet|lilac|galaxy|nebula|cosmic|space|lavender|star/, [[170, 120, 255], [90, 170, 255]]], [/silver|chrome|metal|white|light|flash/, [[235, 240, 255], [180, 210, 255]]],
];
const SEC = { Party: 'rainbow', 'New Year': [[255, 200, 100], [255, 120, 170]], Celebrate: [[255, 180, 110], [255, 120, 190]], Light: [[255, 215, 150], [255, 160, 110]], Sparkle: [[255, 215, 160], [255, 170, 210]], Retro: [[255, 180, 110], [255, 120, 100]], Dark: [[90, 130, 220], [150, 100, 220]], Glitch: [[80, 200, 255], [255, 110, 190]], Hallucination: 'rainbow', Graffiti: 'rainbow', 'Glowing lines': [[90, 200, 255], [200, 120, 255]], Superpowers: [[90, 200, 255], [170, 120, 255]] };
const cache = new Map();
/** what this effect is made of */
export function lookOf(R) {
  if (cache.has(R)) return cache.get(R); const n = R.n.toLowerCase(), b = R.b, o = { f: 'contrast(1.03) saturate(1.1)', bloom: 0.42, leak: null, la: 0.46, grain: 0, scan: 0, vig: 0, rays: 0, split: 0, flash: 0, bars: 0, soft: 0 };
  let p = null; for (const [re, c] of PAL) if (has(n, re)) { p = c; break; } o.leak = p || SEC[R.s] || PAL[2 + [...n].reduce((a, c) => a + c.charCodeAt(0), 0) % 6][1]; // every effect has its own pair of colours
  if (has(n, /\bbw\b|b&w|mono|noir|gr[ae]y/)) { o.f = 'grayscale(1) contrast(1.05) brightness(1.06)'; o.leak = null; o.grain = 0.1; }
  else if (has(n, /negative|invert/)) { o.f = 'invert(.88) hue-rotate(180deg) saturate(1.1)'; o.leak = null; o.bloom = 0; }
  else if (b === 'oldfilm' || R.s === 'Retro') { o.f = 'sepia(.16) saturate(1.12) contrast(1.02) brightness(1.03)'; o.grain = 0.16; if (!p) o.leak = SEC.Retro; }
  if (b === 'vhs') { o.scan = 0.05; o.split = 0.0035; o.grain = 0.12; } if (b === 'rgb') o.split = 0.009; if (b === 'glitch') { o.split = 0.005; o.jump = 1; }
  if (b === 'neonfx') { o.bloom = 0.7; o.la = 0.6; o.f = 'saturate(1.2) contrast(1.02)'; } if (b === 'dream' || b === 'blurin') { o.bloom = 0.55; o.soft = 1; o.f = 'saturate(1.08) brightness(1.03)'; }
  if (b === 'vignette' || R.s === 'Dark') { o.vig = 0.32; o.bloom = 0.42; o.f = 'saturate(1.04) contrast(1.02)'; if (!p) o.leak = SEC.Dark; }
  if (b === 'flash') o.flash = 0.5; if (b === 'letterbox') o.bars = 0.075; if (b === 'bwflash' && !has(n, /negative|invert/)) o.bwf = 1;
  if (has(n, /light|ray|beam|sun|spotlight|laser|shine|lumin|radian|tyndall/)) o.rays = 0.3; if (has(n, /bokeh|bubble|dream|haze|romant/)) o.bok = 1;
  if (!o.leak && !o.bloom) o.la = 0; cache.set(R, o); return o;
}
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let small = null, ch = null, noise = null; const spr = new Map();
/** a soft round light, painted once */
function dot(col) { const k = col.join(); if (spr.has(k)) return spr.get(k); const c = mk(64, 64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(${k},1)`); q.addColorStop(0.35, `rgba(${k},.45)`); q.addColorStop(1, `rgba(${k},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); if (spr.size > 60) spr.clear(); spr.set(k, c); return c; }
function grainTile() { if (noise) return noise; noise = mk(256, 256); const g = noise.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (rnd(i) + rnd(i + 0.5) - 1) * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return noise; }
const hsl = h => { const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (0.62 - 0.36 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; };

/** red, green and blue a little apart: only the edges get colour, the picture itself stays as it is. pic = [el, sx, sy, sw, sh] */
export function splitDraw(ctx, pic, bw, bh, off, filt) {
  const m = ctx.getTransform(), k = Math.min(1.5, Math.hypot(m.a, m.b) || 1), w = Math.max(8, Math.min(1920, Math.round(bw * k))), h = Math.max(8, Math.min(1920, Math.round(bh * k)));
  if (!ch) ch = [mk(8, 8), mk(8, 8)]; const [A, B] = ch.map(c => { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c.getContext('2d'); }); B.globalCompositeOperation = 'source-over'; B.fillStyle = '#000'; B.fillRect(0, 0, w, h);
  for (const [col, d] of [['#f00', -1], ['#0f0', 0], ['#00f', 1]]) { A.globalCompositeOperation = 'source-over'; A.filter = filt || 'none'; A.clearRect(0, 0, w, h); A.drawImage(...pic, d * off * w - off * w, 0, w + 2 * off * w, h); A.filter = 'none'; A.globalCompositeOperation = 'multiply'; A.fillStyle = col; A.fillRect(0, 0, w, h); B.globalCompositeOperation = 'lighter'; B.drawImage(A.canvas, 0, 0); }
  ctx.filter = 'none'; ctx.drawImage(B.canvas, -bw / 2, -bh / 2, bw, bh);
}
/** everything that is laid over the picture */
export function lookOver(ctx, R, L, lt, bw, bh, pic, parts) {
  const x0 = -bw / 2, y0 = -bh / 2, S = Math.min(bw, bh), ga = ctx.globalAlpha; ctx.save(); ctx.filter = 'none'; ctx.beginPath(); ctx.rect(x0, y0, bw, bh); ctx.clip();
  if (L.bloom) { // the bright places glow: a dark video becomes rich, its black stays black
    const w = Math.max(16, Math.round(bw / 6)), h = Math.max(16, Math.round(bh / 6)); if (!small) small = mk(w, h); if (small.width !== w || small.height !== h) { small.width = w; small.height = h; } const g = small.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.filter = `${/grayscale/.test(L.f) ? 'grayscale(1) ' : ''}contrast(1.35) saturate(1.25) blur(${Math.max(1, S / 6 / 42).toFixed(1)}px)`; g.clearRect(0, 0, w, h); g.drawImage(...pic, 0, 0, w, h); g.filter = 'none';
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = ga * L.bloom * (0.88 + 0.12 * Math.sin(lt * 2.2)); ctx.drawImage(small, x0, y0, bw, bh); if (L.soft) { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = ga * 0.35; ctx.drawImage(small, x0, y0, bw, bh); }
  }
  if (L.leak) { // coloured light comes in from the edges, the middle stays clean
    const c = L.leak === 'rainbow' ? [hsl((lt * 50) % 360), hsl((lt * 50 + 130) % 360), hsl((lt * 50 + 240) % 360)] : [L.leak[0], L.leak[1], L.leak[0]], q = bh > bw ? 1 : 1.25; ctx.globalCompositeOperation = 'screen';
    [[-0.52, -0.34 + 0.1 * Math.sin(lt * 0.7), 0.95], [0.54, 0.22 + 0.14 * Math.sin(lt * 0.55 + 2), 1.05], [0.3 * Math.sin(lt * 0.4), 0.56, 0.7]].forEach(([x, y, r], i) => { const z = S * r * q, a = L.la * (0.75 + 0.25 * Math.sin(lt * (1.1 + i * 0.3) + i * 2)); ctx.globalAlpha = ga * a; ctx.drawImage(dot(c[i]), x * bw - z, y * bh - z, z * 2, z * 2); });
  }
  if (L.rays) { ctx.globalCompositeOperation = 'screen'; ctx.save(); ctx.translate(x0 - bw * 0.1, y0 - bh * 0.1); const w = Math.hypot(bw, bh) * 1.25; for (let i = 0; i < 6; i++) { const a = 0.5 + i * 0.13 + 0.05 * Math.sin(lt * 0.5 + i * 1.7), al = L.rays * (0.35 + 0.65 * Math.abs(Math.sin(lt * 0.6 + i * 2.1))) * 0.5, g = ctx.createLinearGradient(0, 0, w * Math.cos(a), w * Math.sin(a)), c = L.leak && L.leak !== 'rainbow' ? L.leak[0] : [255, 236, 200]; g.addColorStop(0, `rgba(${c},${al.toFixed(3)})`); g.addColorStop(1, `rgba(${c},0)`); ctx.globalAlpha = ga; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); const d = 0.035 + 0.03 * rnd(i); ctx.lineTo(w * Math.cos(a - d), w * Math.sin(a - d)); ctx.lineTo(w * Math.cos(a + d), w * Math.sin(a + d)); ctx.fill(); } ctx.restore(); }
  if (L.bok) { ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 16; i++) { const r = S * (0.03 + 0.06 * rnd(i)), x = x0 + ((rnd(i + 9) * bw + lt * 9 * (rnd(i + 3) - 0.5) + bw) % bw), y = y0 + ((rnd(i + 20) * bh - lt * S * 0.02 * (0.4 + rnd(i + 5)) + bh * 9) % bh); ctx.globalAlpha = ga * 0.3 * (0.4 + 0.6 * Math.abs(Math.sin(lt * 0.8 + i))); ctx.drawImage(dot(Array.isArray(L.leak) ? L.leak[i % 2] : [255, 225, 190]), x - r, y - r, r * 2, r * 2); } }
  const P = [R.b, R.p].filter(k => ['snow', 'hearts', 'confetti', 'stars', 'sparkle'].includes(k)); for (const k of new Set(P)) bits(ctx, k, lt, bw, bh, ga, L);
  if (L.grain) { const z = grainTile(), k = Math.max(1, S / 900), dx = Math.floor(rnd(Math.floor(lt * 14)) * 200), dy = Math.floor(rnd(Math.floor(lt * 14) + 7) * 200); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = ga * L.grain; ctx.save(); ctx.translate(x0 - dx, y0 - dy); ctx.scale(k, k); ctx.fillStyle = ctx.createPattern(z, 'repeat'); ctx.fillRect(0, 0, (bw + 220) / k, (bh + 220) / k); ctx.restore(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = ga;
  if (L.scan) { ctx.fillStyle = `rgba(255,255,255,${L.scan})`; const st = Math.max(3, bh / 260); for (let y = y0; y < -y0; y += st * 2) ctx.fillRect(x0, y, bw, st * 0.7); const y = y0 + ((lt * 0.17) % 1.2 - 0.1) * bh, g = ctx.createLinearGradient(0, y, 0, y + bh * 0.07); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x0, y, bw, bh * 0.07); }
  if (L.vig) { const g = ctx.createRadialGradient(0, 0, S * 0.42, 0, 0, Math.hypot(bw, bh) / 2); g.addColorStop(0, 'rgba(8,8,20,0)'); g.addColorStop(1, `rgba(8,8,20,${L.vig})`); ctx.fillStyle = g; ctx.fillRect(x0, y0, bw, bh); }
  if (L.flash) { const f = Math.max(0, 1 - (lt % 1) * 5); if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${(L.flash * f).toFixed(2)})`; ctx.fillRect(x0, y0, bw, bh); } }
  if (L.bars) { ctx.fillStyle = '#000'; ctx.fillRect(x0, y0, bw, bh * L.bars); ctx.fillRect(x0, -y0 - bh * L.bars, bw, bh * L.bars); }
  ctx.restore();
}
const HEART = typeof Path2D !== 'undefined' ? new Path2D('M0 .9C-1.6-.2-1-1.1-.45-1.05C-.15-1 0-.75 0-.6C0-.75.15-1 .45-1.05C1-1.1 1.6-.2 0 .9Z') : null, CONF = ['#ff5d8f', '#ffd166', '#4dd9a6', '#5ab8ff', '#b388ff', '#ffffff'];
function bits(ctx, k, lt, bw, bh, ga, L) {
  const S = Math.min(bw, bh), N = k === 'confetti' ? 54 : k === 'sparkle' || k === 'stars' ? 34 : 40, warm = Array.isArray(L.leak) ? L.leak[0].map(v => Math.round(v * 0.45 + 140)) : [255, 236, 205];
  for (let i = 0; i < N; i++) {
    const a = rnd(i + 1), b = rnd(i + 51), c = rnd(i + 101), near = 0.5 + c * c * 1.6; let x = -bw / 2 + a * bw, y;
    if (k === 'sparkle' || k === 'stars') { y = -bh / 2 + b * bh; const tw = Math.pow(Math.max(0, Math.sin(lt * (1.6 + c * 2.4) + i * 2.3)), 2), r = S * 0.016 * near * (0.5 + tw); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = ga * tw * 0.85; ctx.drawImage(dot(warm), x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2); ctx.globalAlpha = ga * tw; ctx.fillStyle = '#fff'; ctx.beginPath(); const R = r * 2.1; for (let j = 0; j < 8; j++) { const q = j * Math.PI / 4, z = j % 2 ? R * 0.13 : j % 4 ? R * 0.62 : R; ctx.lineTo(x + Math.sin(q) * z, y - Math.cos(q) * z); } ctx.fill(); continue; }
    const sp = (0.07 + c * 0.12) * bh * (k === 'confetti' ? 1.6 : 1), span = bh * 1.12, up = k === 'hearts'; y = (b * span + lt * sp) % span; y = up ? bh / 2 + bh * 0.06 - y : -bh / 2 - bh * 0.06 + y; x += Math.sin(lt * 1.1 + i) * S * 0.025; ctx.globalCompositeOperation = 'source-over';
    if (k === 'snow') { const r = S * 0.009 * near; ctx.globalAlpha = ga * (0.35 + 0.5 * c); ctx.drawImage(dot([255, 255, 255]), x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2); }
    else if (k === 'hearts') { const r = S * 0.014 * near; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(lt + i) * 0.35); ctx.scale(r, r); ctx.globalAlpha = ga * 0.85 * Math.min(1, (0.5 + y / bh) * 2 + 0.25); ctx.fillStyle = ['#ff5d8f', '#ff8fb3', '#ff3d73'][i % 3]; ctx.fill(HEART); ctx.restore(); }
    else { const r = S * 0.008 * near; ctx.save(); ctx.translate(x, y); ctx.rotate(lt * (1 + c * 2) + i); ctx.scale(1, Math.cos(lt * 4 + i * 1.3)); ctx.globalAlpha = ga * 0.95; ctx.fillStyle = CONF[i % 6]; if (i % 3) ctx.fillRect(-r, -r * 0.55, r * 2, r * 1.1); else { ctx.beginPath(); ctx.arc(0, 0, r * 0.75, 0, TAU); ctx.fill(); } ctx.restore(); }
  }
}
/** CSS for the small tile: the same idea without counting */
export function lookTile(R) { const L = lookOf(R), c = Array.isArray(L.leak) ? L.leak : [[255, 110, 190], [80, 200, 255]]; return { css: L.f, tint: L.leak ? `radial-gradient(circle at 0 18%,rgba(${c[0]},.6),transparent 58%),radial-gradient(circle at 100% 72%,rgba(${c[1]},.6),transparent 60%)` : '' }; }
