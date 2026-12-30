// 🔒 Dec 30 2026 14:05 (owner's two recordings: "সেম টু সেম … ১০০% কাজ করে"). The Resize page behind Crop, written again. The frame always fills the place; the PICTURE moves behind it:
// one finger = move, two fingers (or the mouse wheel) = bigger / smaller, corners and sides = another frame, which then grows to fill the place. Time bar, wheel to turn, the shapes, Reset. ✕ = as it was, ✓ = keep.
// Everything is drawn on ONE canvas that follows the size of its place by itself (before, on his phone, the frame was measured too early and stayed a small +).
// Works for videos, photos and layers, phone and computer. it.crop = { l, t, r, b, a } (cropgeo.js), the same as before.
import { S, media, change, clipDur, layout } from './store.js';
import * as player from './player.js';
import { srcOf } from './speedcurve.js';
import { zoomFor } from './cropgeo.js';
import { buzz } from './ending.js';

const I = (d, w = 20) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SH = [['Custom', 0], ['9:16', 9 / 16], ['16:9', 16 / 9], ['1:1', 1], ['4:3', 4 / 3], ['2:1', 2], ['5.8″', 9 / 19.5], ['2.35:1', 2.35], ['3:4', 3 / 4], ['1.85:1', 1.85], ['4:5', 4 / 5]];
const tm = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`, MIN = 0.05, PX = 7.6, lim = (v, a, b) => Math.max(a, Math.min(b, v)), num = v => (Number.isFinite(+v) ? +v : 0);
let pg = null; export const cropOpen = () => !!pg;

export function openCrop(it) {
  const m = media.get(it.media); if (pg || !m) return; player.pause();
  const img = m.kind === 'image', dur = img ? 0 : clipDur(it), o0 = it.crop || {}, c = { l: num(o0.l), t: num(o0.t), r: num(o0.r), b: num(o0.b), a: num(o0.a) }; if (1 - c.l - c.r < MIN || 1 - c.t - c.b < MIN) Object.assign(c, { l: 0, t: 0, r: 0, b: 0 });
  let w = m.w || 16, h = m.h || 9, shape = 0, el = null, vid = null, V = null, anim = 0;
  const W0 = () => 1 - c.l - c.r, H0 = () => 1 - c.t - c.b; { const k = W0() * w / (H0() * h), hit = (c.l || c.r || c.t || c.b) && SH.find(x => x[1] && Math.abs(x[1] / k - 1) < 0.012); if (hit) shape = hit[1]; }
  pg = document.createElement('div'); pg.id = 'rzpg'; pg.setAttribute('role', 'dialog'); pg.setAttribute('aria-label', 'Resize');
  pg.innerHTML = `<div class="rz-h"><button class="rz-x" aria-label="Close without saving">${I('<path d="M5 5l14 14M19 5L5 19"/>', 22)}</button><b>Resize</b><button class="rz-ok" aria-label="Save">${I('<path d="M4 12.5l5.5 5.5L20 7"/>', 24)}</button></div>
    <div class="rz-s"><canvas aria-label="Move the picture with one finger, make it bigger with two"></canvas></div>
    <div class="rz-t"${img ? ' hidden' : ''}><span>00:00</span><div><input type="range" min="0" max="1000" step="1" value="0" aria-label="Time"><i></i></div><span>${tm(dur)}</span></div>
    <div class="rz-b"><div class="rz-r"><b>Rotate</b><output>0°</output></div><div class="rz-w" role="slider" tabindex="0" aria-label="Rotate" aria-valuemin="-45" aria-valuemax="45"><canvas></canvas></div><b class="rz-l">Aspect ratio</b><div class="rz-z"></div><button class="rz-0">${I('<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 11v6M14 11v6"/>', 17)}Reset</button></div>`;
  document.body.appendChild(pg); const q = s => pg.querySelector(s), st = q('.rz-s'), cv = q('.rz-s canvas'), g = cv.getContext('2d'), wh = q('.rz-w'), wc = q('.rz-w canvas'), wx = wc.getContext('2d'), out = q('output');

  // ---- places: the picture lies in its own pixels (w × h, turned about its middle); V = { s, x, y } puts it on the screen
  let CW = 0, CH = 0, D = 1;
  const goal = () => { const fw = W0() * w, fh = H0() * h, s = Math.min((CW - 6) / fw, (CH - 6) / fh); return { s, x: CW / 2 - (c.l * w + fw / 2) * s, y: CH / 2 - (c.t * h + fh / 2) * s }; };
  const box = () => ({ x: V.x + c.l * w * V.s, y: V.y + c.t * h * V.s, w: W0() * w * V.s, h: H0() * h * V.s });
  function glide() { cancelAnimationFrame(anim); const a = { ...V }, t0 = performance.now(), f = t => { const k = Math.min(1, (t - t0) / 240), e = 1 - (1 - k) ** 3, z = goal(); V = { s: a.s + (z.s - a.s) * e, x: a.x + (z.x - a.x) * e, y: a.y + (z.y - a.y) * e }; paint(); if (k < 1 && pg) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); }
  const stay = () => { cancelAnimationFrame(anim); V = goal(); draw(); }; let raf = 0; const draw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (pg) paint(); }); };
  function size() { const a = st.clientWidth, b = st.clientHeight, ww = wh.clientWidth; if (!a || !b) return; D = Math.min(2.5, window.devicePixelRatio || 1); CW = a; CH = b; cv.width = Math.round(a * D); cv.height = Math.round(b * D); wc.width = Math.round(ww * D); wc.height = Math.round(44 * D); V = goal(); paint(); }
  function paint() {
    if (!CW || !pg) return; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, CW, CH); const F = box();
    if (el) { const z = zoomFor(c, w, h) * V.s; g.save(); if (Math.min(c.l, c.t, c.r, c.b) < 0) { g.beginPath(); g.rect(V.x, V.y, w * V.s, h * V.s); g.clip(); } g.translate(V.x + w * V.s / 2, V.y + h * V.s / 2); g.rotate(c.a * Math.PI / 180); g.scale(z, z); g.imageSmoothingQuality = 'high'; try { g.drawImage(el, -w / 2, -h / 2, w, h); } catch { /* not ready yet */ } g.restore(); }
    g.fillStyle = hand ? 'rgba(0,0,0,.38)' : 'rgba(0,0,0,.55)'; g.beginPath(); g.rect(0, 0, CW, CH); g.rect(F.x, F.y, F.w, F.h); g.fill('evenodd');
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1; g.beginPath(); for (const k of [1 / 3, 2 / 3]) { g.moveTo(F.x + F.w * k, F.y); g.lineTo(F.x + F.w * k, F.y + F.h); g.moveTo(F.x, F.y + F.h * k); g.lineTo(F.x + F.w, F.y + F.h * k); } g.stroke(); g.lineWidth = 1.5; g.strokeRect(F.x, F.y, F.w, F.h);
    g.fillStyle = '#fff'; const L = Math.min(20, F.w / 3, F.h / 3), T = 4, X = F.x, Y = F.y, R = F.x + F.w, B = F.y + F.h, r = (x, y, a, b) => g.fillRect(x, y, a, b); // corners and the middle of the sides
    r(X - 2, Y - 2, L, T); r(X - 2, Y - 2, T, L); r(R + 2 - L, Y - 2, L, T); r(R - 2, Y - 2, T, L); r(X - 2, B - 2, L, T); r(X - 2, B + 2 - L, T, L); r(R + 2 - L, B - 2, L, T); r(R - 2, B + 2 - L, T, L);
    const mx = X + F.w / 2, my = Y + F.h / 2; r(mx - L, Y - 2, L * 2, T); r(mx - L, B - 2, L * 2, T); r(X - 2, my - L, T, L * 2); r(R - 2, my - L, T, L * 2);
    out.textContent = Math.round(c.a) + '°'; wh.setAttribute('aria-valuenow', Math.round(c.a)); const ww = wc.width / D, mid = ww / 2; wx.setTransform(D, 0, 0, D, 0, 0); wx.clearRect(0, 0, ww, 44); wx.textAlign = 'center'; wx.font = '500 10.5px Poppins,sans-serif'; const col = getComputedStyle(pg).color;
    for (let v = -45; v <= 45; v++) { const p = mid + (v - c.a) * PX; if (p < 0 || p > ww) continue; const big = v % 10 === 0, fade = Math.min(1, Math.min(p, ww - p) / 46); wx.fillStyle = col; wx.globalAlpha = (big ? 0.9 : 0.42) * fade; wx.fillRect(p - 0.6, big ? 7 : 8, 1.2, big ? 12 : 10); if (big) { wx.globalAlpha = 0.6 * fade; wx.fillText(Math.abs(v) + '°', p, 37); } }
    wx.globalAlpha = 1; wx.fillStyle = '#e11d48'; wx.fillRect(mid - 1, 2, 2, 23);
  }
  // ---- shapes: a picture pixel counts, so 1:1 is really a square
  // 🔒 Dec 30 2026 14:29 (owner: "ছোট করলে ছোট হয় … পর্দার ভিতরে"): the picture may be smaller than the frame and stays so; then l, t, r, b are below 0 (empty room round it), and the whole picture stays inside the frame
  const span = W => [Math.min(0, 1 - W), Math.max(0, 1 - W)];
  function put(cx, cy, W, H) { c.l = lim(cx - W / 2, ...span(W)); c.t = lim(cy - H / 2, ...span(H)); c.r = 1 - c.l - W; c.b = 1 - c.t - H; }
  function setShape(r) { shape = r; if (!r) return stay(); const k = r * h / w; let W = 1, H = W / k; if (H > 1) { H = 1; W = k; } put(c.l + W0() / 2, c.t + H0() / 2, W, H); glide(); }

  // ---- fingers
  const P = new Map(); let hand = null, last = null;
  const where = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  const near = p => { const F = box(), z = 26, L = Math.abs(p.x - F.x) < z, R = Math.abs(p.x - F.x - F.w) < z, T = Math.abs(p.y - F.y) < z, B = Math.abs(p.y - F.y - F.h) < z, ix = p.x > F.x - z && p.x < F.x + F.w + z, iy = p.y > F.y - z && p.y < F.y + F.h + z; if ((L || R) && (T || B)) return (T ? 't' : 'b') + (L ? 'l' : 'r'); const mx = Math.abs(p.x - F.x - F.w / 2) < 34, my = Math.abs(p.y - F.y - F.h / 2) < 34; if (ix && mx && (T || B)) return T ? 't' : 'b'; if (iy && my && (L || R)) return L ? 'l' : 'r'; return ''; };
  const zoomAt = (f, px, py) => { const F = box(), W = W0(), H = H0(), big = Math.min(5 / W, 5 / H), k = lim(1 / f, MIN / Math.min(W, H), big), u = lim((px - F.x) / F.w, 0, 1), v = lim((py - F.y) / F.h, 0, 1), nW = W * k, nH = H * k; const X = c.l + W * u - nW * u, Y = c.t + H * v - nH * v; put(X + nW / 2, Y + nH / 2, nW, nH); stay(); };
  const down = (id, p) => { P.set(id, p); cancelAnimationFrame(anim); if (P.size === 2 && hand && hand.c && hand.k !== 'move') Object.assign(c, hand.c); V = goal(); if (P.size === 2) { const [a, b] = [...P.values()]; hand = { k: 'two' }; last = { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; } else if (P.size === 1) hand = { k: near(p) || 'move', p, c: { ...c }, s: V.s }; draw(); };
  st.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return; if (!P.has(e.pointerId)) { if (e.pointerType === 'mouse') st.style.cursor = { tl: 'nwse-resize', br: 'nwse-resize', tr: 'nesw-resize', bl: 'nesw-resize', l: 'ew-resize', r: 'ew-resize', t: 'ns-resize', b: 'ns-resize' }[V ? near(where(e)) : ''] || 'grab'; return; } move(e.pointerId, where(e)); });
  const move = (id, p) => {
    const was = P.get(id); P.set(id, p); if (!hand) return;
    const slide = (dx, dy) => { const W = W0(), H = H0(); put(c.l + W / 2 - dx / V.s / w, c.t + H / 2 - dy / V.s / h, W, H); };
    if (hand.k === 'two') { if (P.size < 2) return; const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; slide(x - last.x, y - last.y); if (last.d > 8 && d > 8) zoomAt(d / last.d, x, y); else stay(); last = { d, x, y }; return; }
    if (hand.k === 'move') { slide(p.x - was.x, p.y - was.y); return stay(); }
    // a corner or a side: the side across stays; the picture stands still until the finger is lifted
    const o = hand.c, k = hand.k, dx = (p.x - hand.p.x) / hand.s / w, dy = (p.y - hand.p.y) / hand.s / h, L = k.includes('l'), R = k.includes('r'), T = k[0] === 't', B = k[0] === 'b', kr = shape ? shape * h / w : 0, oW = 1 - o.l - o.r, oH = 1 - o.t - o.b;
    let W = oW + (L ? -dx : R ? dx : 0), H = oH + (T ? -dy : B ? dy : 0);
    if (kr) { const side = k.length === 1; if (side && (T || B)) W = H * kr; else if (side) H = W / kr; else if (Math.abs(dx * w) > Math.abs(dy * h)) H = W / kr; else W = H * kr; const cx = side && (T || B) ? o.l + oW / 2 : null, cy = side && (L || R) ? o.t + oH / 2 : null, mW = Math.max(oW, cx != null ? 2 * Math.min(cx, 1 - cx) : L ? 1 - o.r : 1 - o.l), mH = Math.max(oH, cy != null ? 2 * Math.min(cy, 1 - cy) : T ? 1 - o.b : 1 - o.t); W = lim(W, MIN, Math.min(mW, mH * kr)); H = W / kr; c.l = cx != null ? cx - W / 2 : L ? 1 - o.r - W : o.l; c.t = cy != null ? cy - H / 2 : T ? 1 - o.b - H : o.t; }
    else { W = lim(W, MIN, Math.max(oW, L ? 1 - o.r : 1 - o.l)); H = lim(H, MIN, Math.max(oH, T ? 1 - o.b : 1 - o.t)); c.l = L ? 1 - o.r - W : o.l; c.t = T ? 1 - o.b - H : o.t; }
    c.r = 1 - c.l - W; c.b = 1 - c.t - H; draw();
  };
  const up = id => { if (!P.delete(id)) return; const k = hand && hand.k; if (P.size === 1 && k === 'two') { hand = { k: 'move' }; snap(); return; } if (P.size) return; hand = null; if (k && k !== 'move' && k !== 'two') glide(); else stay(); };
  // almost exactly full (3 in 100) → exactly full, so no thin black line is left by mistake
  const snap = () => { for (const q of [Math.max(W0(), H0()), Math.min(W0(), H0())]) if (q !== 1 && Math.abs(q - 1) < 0.03) { const W = W0() / q, H = H0() / q; put(c.l + W0() / 2, c.t + H0() / 2, W, H); return glide(); } };
  st.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; e.preventDefault(); try { st.setPointerCapture(e.pointerId); } catch { /* gone */ } down(e.pointerId, where(e)); }); for (const n of ['pointerup', 'pointercancel']) st.addEventListener(n, e => e.pointerType !== 'touch' && up(e.pointerId));
  // fingers: the browser's own list of touches is used, so no finger is ever lost or counted twice (Dec 30 2026 14:22: two fingers did nothing on his phone). The second finger may lie beside the picture.
  const touch = e => { const l = [...e.touches].filter(t => P.has(t.identifier) || P.size || st.contains(t.target)).slice(0, 2), on = new Set(l.map(t => t.identifier)); if (!l.length && !P.size) return; if (e.cancelable) e.preventDefault(); for (const id of [...P.keys()]) if (!on.has(id)) up(id); for (const t of l) { const q = where(t); if (P.has(t.identifier)) { const o = P.get(t.identifier); if (o.x !== q.x || o.y !== q.y) move(t.identifier, q); } else down(t.identifier, q); } };
  for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) pg.addEventListener(n, touch, { passive: false });
  st.addEventListener('wheel', e => { e.preventDefault(); const p = where(e); zoomAt(e.deltaY < 0 ? 1.08 : 1 / 1.08, p.x, p.y); }, { passive: false });

  // ---- the wheel
  let r = null; const turn = v => { v = lim(v, -45, 45); const z = Math.abs(v) < 0.7; if (z && Math.round(c.a) !== 0) buzz(15); c.a = z ? 0 : Math.round(v * 10) / 10; draw(); };
  wh.addEventListener('pointerdown', e => { r = { x: e.clientX, a: c.a }; wh.setPointerCapture(e.pointerId); }); wh.addEventListener('pointermove', e => { if (r) turn(r.a - (e.clientX - r.x) / PX); }); const ru = () => { r = null; }; wh.addEventListener('pointerup', ru); wh.addEventListener('pointercancel', ru);
  wh.addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); e.stopPropagation(); turn(c.a + s); } });

  const z = q('.rz-z'), marks = () => [...z.children].forEach((b, i) => { const y = SH[i][1] === shape; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); });
  for (const [n, v] of SH) { const b = document.createElement('button'), k = v ? 17 / Math.max(v, 1 / v) : 0; b.innerHTML = `<span>${v ? `<i style="width:${v >= 1 ? 17 : k}px;height:${v >= 1 ? k : 17}px"></i>` : I('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M10 14l4-4"/>', 19)}</span><small>${n}</small>`; b.onclick = () => { setShape(v); marks(); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }; z.appendChild(b); } marks();
  q('.rz-0').onclick = () => { Object.assign(c, { l: 0, t: 0, r: 0, b: 0, a: 0 }); shape = 0; marks(); glide(); };

  // ---- the picture itself, not the finished one: its own silent player, opened where the playhead stands
  const real = () => { const a = el.videoWidth || el.naturalWidth, b = el.videoHeight || el.naturalHeight; if (a && b) { w = a; h = b; } if (CW) { V = goal(); draw(); } };
  if (img) { el = m.img; if (el) real(); } else {
    const l = layout(S.P).find(x => x.clip.id === it.id), t0 = lim(S.t - (l ? l.start : it.start || 0), 0, Math.max(0, dur - 0.05)); let next = null; vid = document.createElement('video'); vid.muted = true; vid.playsInline = true; vid.preload = 'auto'; vid.src = m.url;
    const at = t => { vid.currentTime = lim(srcOf(it, t), 0, Math.max(0, (m.dur || 1) - 0.05)); }; vid.addEventListener('loadeddata', () => { if (!pg) return; el = vid; real(); at(t0); }, { once: true }); vid.addEventListener('seeked', () => { draw(); if (next != null) { const t = next; next = null; at(t); } });
    const rg = q('.rz-t input'), tip = q('.rz-t i'), mark = () => { const k = rg.value / 10; rg.style.setProperty('--p', k + '%'); tip.textContent = tm(rg.value / 1000 * dur); tip.style.left = `calc(9px + (100% - 18px) * ${k / 100})`; }; rg.value = dur ? t0 / dur * 1000 : 0; mark();
    rg.oninput = () => { mark(); tip.classList.add('on'); const t = rg.value / 1000 * dur; if (vid.seeking) next = t; else at(t); }; rg.onchange = () => tip.classList.remove('on');
    if (vid.readyState < 2) { const e = player.frameOf(it); if (e && (e.videoWidth || 0) && e.readyState > 1) { el = e; real(); } } // the picture the editor shows already, until this one is open
  }
  const ro = new ResizeObserver(size); ro.observe(st); ro.observe(wh);
  const close = () => { if (!pg) return; ro.disconnect(); cancelAnimationFrame(anim); removeEventListener('popstate', close); if (vid) { vid.removeAttribute('src'); vid.load(); } pg.remove(); pg = null; player.refresh(); }, leave = () => { if (history.state && history.state.crop) history.back(); else close(); };
  q('.rz-x').onclick = leave; q('.rz-ok').onclick = () => { const f = v => Math.round(v * 1e4) / 1e4 || 0, n = { l: f(c.l), t: f(c.t), r: f(c.r), b: f(c.b) }; if (c.a) n.a = c.a; if (JSON.stringify(n) !== JSON.stringify(it.crop)) change(() => { it.crop = n; }); leave(); };
  pg.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') leave(); }); // the editor's own keys rest while this page is open
  addEventListener('popstate', close); history.pushState({ ...(history.state || {}), crop: true }, ''); size(); q('.rz-ok').focus({ preventScroll: true });
}
