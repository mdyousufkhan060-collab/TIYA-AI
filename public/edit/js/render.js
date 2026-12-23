// MY ROSE BD Editing — draws one picture of the video at time t (used by the preview AND the export).
import { layout, clipDur } from './store.js';

export const FILTERS = {
  none: { n: 'None', f: '' },
  vivid: { n: 'Vivid', f: 'saturate(1.45) contrast(1.1)' },
  warm: { n: 'Warm', f: 'sepia(.25) saturate(1.2) hue-rotate(-8deg)' },
  cool: { n: 'Cool', f: 'saturate(1.1) hue-rotate(12deg) brightness(1.03)' },
  sunny: { n: 'Sunny', f: 'brightness(1.12) saturate(1.3) sepia(.12)' },
  rose: { n: 'Rose', f: 'saturate(1.2) hue-rotate(-12deg) brightness(1.04)' },
  film: { n: 'Film', f: 'contrast(1.1) sepia(.18) saturate(1.15)' },
  vintage: { n: 'Vintage', f: 'sepia(.55) contrast(.95) brightness(1.05)' },
  fade: { n: 'Fade', f: 'contrast(.82) brightness(1.1) saturate(.8)' },
  drama: { n: 'Drama', f: 'contrast(1.35) saturate(.85) brightness(.95)' },
  night: { n: 'Night', f: 'brightness(.85) contrast(1.2) hue-rotate(20deg) saturate(.9)' },
  bw: { n: 'B&W', f: 'grayscale(1) contrast(1.1)' },
  noir: { n: 'Noir', f: 'grayscale(1) contrast(1.45) brightness(.9)' },
};
export const EFFECTS = {
  none: 'None', slowzoom: 'Slow zoom', zoomout: 'Zoom out', pulse: 'Pulse', shake: 'Shake', flash: 'Flash',
  vignette: 'Vignette', dream: 'Dream', oldfilm: 'Old film', roseglow: 'Rose glow', bwflash: 'B&W flash', mirror: 'Mirror',
};
export const ANIMS = { none: 'None', fade: 'Fade', zoomin: 'Zoom in', zoomout: 'Zoom out', slideL: 'Slide left', slideR: 'Slide right', slideU: 'Slide up', slideD: 'Slide down', spin: 'Spin', pop: 'Pop' };
export const TEXT_ANIMS = { ...ANIMS, type: 'Typewriter' };
export const TRANSITIONS = { none: 'None', fade: 'Fade', black: 'Black', white: 'White flash', slideL: 'Slide', slideU: 'Slide up', zoom: 'Zoom', wipe: 'Wipe', circle: 'Circle', spin: 'Spin' };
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
  const s = { alpha: 1, scale: 1, dx: 0, dy: 0, rot: 0, chars: 1 };
  if (!anim) return s;
  const d = Math.min(anim.dur || 0.5, dur / 2);
  if (anim.in && anim.in !== 'none' && lt < d) applyAnim(anim.in, ease(lt / d), s);
  if (anim.out && anim.out !== 'none' && lt > dur - d) applyAnim(anim.out, ease((dur - lt) / d), s);
  return s;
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
export function drawMedia(ctx, it, el, W, H, lt, dur, isOverlay, mod = {}, boxes) {
  if (!el) return;
  const [sw, sh] = srcSize(el);
  if (sw < 2) return;
  const c = it.crop || { l: 0, t: 0, r: 0, b: 0 };
  const sx = sw * c.l, sy = sh * c.t, cw = Math.max(2, sw * (1 - c.l - c.r)), ch = Math.max(2, sh * (1 - c.t - c.b));
  let bw, bh;
  if (isOverlay) { bw = W * 0.5; bh = bw * ch / cw; }
  else { const k = it.fit === 'fill' ? Math.max(W / cw, H / ch) : Math.min(W / cw, H / ch); bw = cw * k; bh = ch * k; }
  const a = animState(it.anim, lt, dur);
  const tf = it.tf || {};
  let scale = (tf.scale || 1) * a.scale * (mod.scale || 1), dx = a.dx * W + (mod.dx || 0), dy = a.dy * H + (mod.dy || 0);
  const e = it.effect || 'none', prog = dur > 0 ? lt / dur : 0;
  if (e === 'slowzoom') scale *= 1 + 0.15 * prog;
  if (e === 'zoomout') scale *= 1.15 - 0.15 * prog;
  if (e === 'pulse') scale *= 1 + 0.035 * Math.abs(Math.sin(lt * Math.PI * 2));
  if (e === 'shake') { dx += Math.sin(lt * 41) * 0.012 * W; dy += Math.cos(lt * 33) * 0.01 * H; }
  const pxScale = H / 1920;
  let filt = filterString(it, pxScale);
  const pre = (FILTERS[it.filter] || FILTERS.none).f;
  if (e === 'dream') filt += ' blur(' + (2 * pxScale).toFixed(1) + 'px) brightness(1.1) saturate(1.2)';
  if (e === 'oldfilm') filt += ' sepia(.6) contrast(1.1)';
  if (e === 'bwflash' && Math.floor(lt * 2) % 2 === 1) filt += ' grayscale(1)';

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, (it.opacity ?? 1) * a.alpha * (mod.alpha ?? 1)));
  if (mod.clip) mod.clip(ctx);
  const cx = W / 2 + (tf.x || 0) * W + dx, cy = H / 2 + (tf.y || 0) * H + dy;
  ctx.translate(cx, cy);
  ctx.rotate(((tf.rot || 0) + a.rot + (mod.rot || 0)) * Math.PI / 180);
  ctx.scale(scale * (tf.flip ? -1 : 1), scale * (tf.flipV ? -1 : 1));
  if (it.mask && it.mask !== 'none') maskPath(ctx, it.mask, bw, bh);
  const draw = (f) => { ctx.filter = f || 'none'; ctx.drawImage(el, sx, sy, cw, ch, -bw / 2, -bh / 2, bw, bh); };
  if (e === 'mirror') {
    ctx.save(); ctx.beginPath(); ctx.rect(-bw / 2, -bh / 2, bw / 2, bh); ctx.clip(); draw((filt + ' ' + pre).trim()); ctx.restore();
    ctx.save(); ctx.scale(-1, 1); ctx.beginPath(); ctx.rect(-bw / 2, -bh / 2, bw / 2, bh); ctx.clip(); draw((filt + ' ' + pre).trim()); ctx.restore();
  } else if (pre && (it.filterAmt ?? 1) < 1) {
    draw(filt); const ga = ctx.globalAlpha; ctx.globalAlpha = ga * (it.filterAmt ?? 1); draw((filt + ' ' + pre).trim()); ctx.globalAlpha = ga;
  } else draw((filt + ' ' + pre).trim());
  ctx.filter = 'none';
  const vig = Math.max((it.adj && it.adj.vig) || 0, e === 'vignette' ? 0.75 : 0);
  if (vig > 0) {
    const g = ctx.createRadialGradient(0, 0, Math.min(bw, bh) * 0.25, 0, 0, Math.hypot(bw, bh) / 2);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + (0.85 * vig).toFixed(2) + ')');
    ctx.fillStyle = g; ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
  }
  if (e === 'flash') { const f = Math.max(0, 1 - (lt % 1) * 5); if (f > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * f).toFixed(2) + ')'; ctx.fillRect(-bw / 2, -bh / 2, bw, bh); } }
  if (e === 'roseglow') { ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(225,29,72,.22)'; ctx.fillRect(-bw / 2, -bh / 2, bw, bh); ctx.globalCompositeOperation = 'source-over'; }
  if (e === 'oldfilm') {
    const seed = Math.floor(lt * 12);
    ctx.fillStyle = 'rgba(40,30,20,.35)';
    for (let i = 0; i < 3; i++) { const x = ((Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1 + 1) % 1; ctx.fillRect(-bw / 2 + x * bw, -bh / 2, Math.max(1, bw * 0.002), bh); }
  }
  ctx.restore();
  if (boxes && isOverlay) boxes[it.id] = { cx, cy, w: bw * scale, h: bh * scale };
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
  const a = animState(it.anim, lt, it.dur);
  const px = (it.size || 80) * H / 1920 * a.scale;
  if (px < 1) return;
  const fam = it.kind === 'sticker' ? '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif' : `"${it.font || 'Hind Siliguri'}","Hind Siliguri","Poppins",sans-serif`;
  ctx.save();
  ctx.font = `${it.weight || 700} ${px.toFixed(1)}px ${fam}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let text = it.text || '';
  if (a.chars < 1) text = Array.from(text).slice(0, Math.floor(Array.from(text).length * a.chars)).join('');
  const lines = wrapLines(ctx, text, W * 0.88);
  const lh = px * 1.28;
  const widths = lines.map(l => ctx.measureText(l).width);
  const bw = Math.max(1, ...widths), bh = lh * lines.length;
  const cx = (it.x ?? 0.5) * W + a.dx * W, cy = (it.y ?? 0.5) * H + a.dy * H;
  ctx.globalAlpha = Math.max(0, Math.min(1, (it.opacity ?? 1) * a.alpha));
  ctx.translate(cx, cy); ctx.rotate(((it.rot || 0) + a.rot) * Math.PI / 180);
  const pad = px * 0.35;
  if (it.bg) { ctx.fillStyle = it.bg; ctx.fillRect(-bw / 2 - pad, -bh / 2 - pad * 0.6, bw + pad * 2, bh + pad * 1.2); }
  if (it.shadow) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = px * 0.18; ctx.shadowOffsetY = px * 0.05; }
  lines.forEach((l, i) => {
    const y = -bh / 2 + lh * (i + 0.5);
    if (it.stroke && it.strokeW) { ctx.lineJoin = 'round'; ctx.lineWidth = px * it.strokeW; ctx.strokeStyle = it.stroke; ctx.strokeText(l, 0, y); }
    ctx.fillStyle = it.color || '#fff'; ctx.fillText(l, 0, y);
  });
  ctx.restore();
  if (boxes) boxes[it.id] = { cx, cy, w: bw + pad * 2, h: bh + pad * 1.2 };
}

export function drawMark(ctx, W, H, logo) {
  const px = Math.max(10, H * 0.016);
  ctx.save();
  ctx.font = `600 ${px}px "Poppins","Hind Siliguri",sans-serif`;
  ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = px * 0.4;
  ctx.globalAlpha = 0.8; ctx.fillStyle = '#fff';
  const x = W - px * 1.2, y = H - px * 1.2;
  ctx.fillText('Made with MY ROSE BD Editing', x, y);
  if (logo && logo.complete) { const w = ctx.measureText('Made with MY ROSE BD Editing').width; ctx.drawImage(logo, x - w - px * 1.6, y - px * 1.25, px * 1.3, px * 1.3); }
  ctx.restore();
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
      case 'slideU': one(A, { dy: -p * H }); one(B, { dy: (1 - p) * H }); break;
      case 'zoom': one(A, { scale: 1 + p * 0.5, alpha: 1 - p }); one(B, { scale: 1.5 - p * 0.5, alpha: p }); break;
      case 'wipe': one(A, {}); one(B, { clip: c => { c.beginPath(); c.rect(0, 0, W * p, H); c.clip(); } }); break;
      case 'circle': one(A, {}); one(B, { clip: c => { c.beginPath(); c.arc(W / 2, H / 2, Math.hypot(W, H) / 2 * p, 0, Math.PI * 2); c.clip(); } }); break;
      case 'spin': one(A, { alpha: 1 - p }); one(B, { rot: (1 - p) * -90, scale: Math.max(0.05, p), alpha: p }); break;
      default: one(A, {}); one(B, { alpha: p });
    }
  } else if (L.length === 1) one(L[0], {});

  for (const o of P.overlays) {
    const d = clipDur(o);
    if (t >= o.start && t < o.start + d) drawMedia(ctx, o, getEl(o), W, H, t - o.start, d, true, {}, boxes);
  }
  for (const x of P.texts) if (t >= x.start && t < x.start + x.dur) drawText(ctx, x, W, H, t - x.start, boxes);
  if (P.mark && !opts.noMark) drawMark(ctx, W, H, opts.logo);
  ctx.restore();
}
