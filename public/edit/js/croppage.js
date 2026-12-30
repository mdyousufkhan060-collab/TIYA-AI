// 🔒 Dec 30 2026 13:19 (owner's screen recording): Crop is a page of its own: the picture with a frame to pull (corners, sides, inside = move), a time bar, a wheel to turn it, the shapes, Reset. ✕ leaves everything as it was, ✓ keeps it.
// Works for videos, photos and layers, on the phone and the computer. Own file; tools.js opens it. it.crop = { l, t, r, b, a } (cropgeo.js).
import { media, change, clipDur } from './store.js';
import * as player from './player.js';
import { srcOf } from './speedcurve.js';
import { paintTurned } from './cropgeo.js';
import { buzz } from './ending.js';

const I = (d, w = 20) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SH = [['Free', 0], ['9:16', 9 / 16], ['16:9', 16 / 9], ['1:1', 1], ['4:5', 4 / 5], ['3:4', 3 / 4], ['4:3', 4 / 3], ['2:1', 2], ['2.35:1', 2.35], ['1.85:1', 1.85], ['5.8″', 9 / 19.5]];
const tm = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`, MIN = 0.06, PX = 7;
let pg = null; export const cropOpen = () => !!pg;

export function openCrop(it) {
  const m = media.get(it.media); if (pg || !m) return; player.pause();
  const c = { l: 0, t: 0, r: 0, b: 0, a: 0, ...it.crop }, w = m.w || 16, h = m.h || 9, img = m.kind === 'image', dur = img ? 0 : clipDur(it); let shape = 0, el = null, url = '';
  pg = document.createElement('div'); pg.id = 'croppg'; pg.setAttribute('role', 'dialog'); pg.setAttribute('aria-label', 'Crop');
  pg.innerHTML = `<div class="cp-h"><button class="x" aria-label="Close without saving">${I('<path d="M5 5l14 14M19 5L5 19"/>', 22)}</button><b>Crop</b><button class="ok" aria-label="Save the crop">${I('<path d="M4 12.5l5.5 5.5L20 7"/>', 24)}</button></div>
    <div class="cp-s"><canvas></canvas><div class="cp-f"><i class="g v1"></i><i class="g v2"></i><i class="g h1"></i><i class="g h2"></i>${['tl', 'tr', 'bl', 'br', 'l', 'r', 't', 'b'].map(k => `<span data-k="${k}" class="${k}"></span>`).join('')}</div></div>
    <div class="cp-t"${img ? ' hidden' : ''}><span>00:00</span><input type="range" min="0" max="1" step="0.001" value="0" aria-label="Time"><span>${tm(dur)}</span></div>
    <div class="cp-b"><div class="cp-r"><b>Rotate</b><output>0°</output></div><div class="cp-w" role="slider" tabindex="0" aria-label="Rotate" aria-valuemin="-45" aria-valuemax="45"><canvas></canvas><u></u></div><b class="cp-l">Shape</b><div class="cp-z"></div><button class="cp-0">${I('<path d="M4 4v6h6"/><path d="M5 10a8 8 0 1 1-1 5"/>', 16)}Reset</button></div>`;
  document.body.appendChild(pg); const q = s => pg.querySelector(s), cv = q('.cp-s canvas'), g = cv.getContext('2d'), fr = q('.cp-f'), st = q('.cp-s'), wh = q('.cp-w'), wc = q('.cp-w canvas'), wx = wc.getContext('2d'), out = q('output');
  let vw = 1, vh = 1;
  function size() { const W = st.clientWidth - 28, H = st.clientHeight - 24, k = Math.min(W / w, H / h), d = Math.min(2, devicePixelRatio || 1); vw = Math.max(20, w * k); vh = Math.max(20, h * k); cv.style.width = vw + 'px'; cv.style.height = vh + 'px'; cv.width = Math.round(vw * d); cv.height = Math.round(vh * d); wc.width = wh.clientWidth * d; wc.height = 44 * d; wc.style.width = wh.clientWidth + 'px'; wc.style.height = '44px'; draw(); }
  let raf = 0; const draw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (pg) paint(); }); };
  function paint() {
    if (el) paintTurned(g, el, c, w, h, cv.width, cv.height); const x = cv.offsetLeft, y = cv.offsetTop;
    fr.style.cssText = `left:${x + c.l * vw}px;top:${y + c.t * vh}px;width:${(1 - c.l - c.r) * vw}px;height:${(1 - c.t - c.b) * vh}px`;
    out.textContent = Math.round(c.a) + '°'; wh.setAttribute('aria-valuenow', Math.round(c.a)); const d = wc.width / (wh.clientWidth || 1), col = getComputedStyle(pg).color; wx.setTransform(d, 0, 0, d, 0, 0); wx.clearRect(0, 0, wh.clientWidth, 44); wx.fillStyle = col; wx.textAlign = 'center'; wx.font = '500 10px Poppins,sans-serif'; const mid = wh.clientWidth / 2;
    for (let v = -45; v <= 45; v++) { const p = mid + (v - c.a) * PX; if (p < -10 || p > wh.clientWidth + 10) continue; const big = v % 10 === 0; wx.globalAlpha = big ? 0.95 : 0.4; wx.fillRect(p - 0.75, 4, 1.5, big ? 16 : 11); if (big) { wx.globalAlpha = 0.6; wx.fillText(v + '°', p, 36); } }
  }
  // ---- the frame. A shape with a fixed side keeps it; a picture pixel counts, so 1:1 is really a square
  const ratio = () => (shape ? shape * h / w : 0); // width share / height share
  function setShape(r) { shape = r; if (!r) return draw(); const k = ratio(), W0 = 1 - c.l - c.r, H0 = 1 - c.t - c.b, mx = c.l + W0 / 2, my = c.t + H0 / 2; let W = 1, H = W / k; if (H > 1) { H = 1; W = k; } c.l = Math.max(0, Math.min(1 - W, mx - W / 2)); c.t = Math.max(0, Math.min(1 - H, my - H / 2)); c.r = 1 - c.l - W; c.b = 1 - c.t - H; draw(); }
  let d = null;
  st.addEventListener('pointerdown', e => { const k = e.target.dataset.k || (e.target === fr || e.target.classList.contains('g') ? 'm' : ''); if (!k || d) return; e.preventDefault(); d = { k, x: e.clientX, y: e.clientY, c: { ...c }, id: e.pointerId }; st.setPointerCapture(e.pointerId); pg.classList.add('mv'); });
  st.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; const dx = (e.clientX - d.x) / vw, dy = (e.clientY - d.y) / vh, o = d.c, k = d.k;
    if (k === 'm') { const X = Math.max(-o.l, Math.min(o.r, dx)), Y = Math.max(-o.t, Math.min(o.b, dy)); c.l = o.l + X; c.r = o.r - X; c.t = o.t + Y; c.b = o.b - Y; return draw(); }
    const L = k.includes('l'), R = k.includes('r'), T = k === 't' || k === 'tl' || k === 'tr', B = k === 'b' || k === 'bl' || k === 'br', kr = ratio();
    let W = 1 - o.l - o.r + (L ? -dx : R ? dx : 0), H = 1 - o.t - o.b + (T ? -dy : B ? dy : 0); const ax = L ? 1 - o.r : o.l, ay = T ? 1 - o.b : o.t, mW = L ? ax : 1 - ax, mH = T ? ay : 1 - ay; // the side across stays where it is
    if (kr) { if (!(L || R)) W = H * kr; else if (!(T || B)) H = W / kr; else if (Math.abs(dx) * vw > Math.abs(dy) * vh) H = W / kr; else W = H * kr; W = Math.max(MIN, Math.min(W, mW, mH * kr)); H = W / kr; } else { W = Math.max(MIN, Math.min(mW, W)); H = Math.max(MIN, Math.min(mH, H)); }
    if (L) { c.l = ax - W; c.r = o.r; } else { c.l = o.l; c.r = 1 - o.l - W; } if (T) { c.t = ay - H; c.b = o.b; } else { c.t = o.t; c.b = 1 - o.t - H; } draw();
  });
  const up = () => { d = null; pg && pg.classList.remove('mv'); }; st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  // ---- the wheel
  let r = null; const turn = v => { v = Math.max(-45, Math.min(45, v)); const z = Math.abs(v) < 0.7; if (z && Math.round(c.a) !== 0) buzz(15); c.a = z ? 0 : Math.round(v * 10) / 10; draw(); };
  wh.addEventListener('pointerdown', e => { r = { x: e.clientX, a: c.a }; wh.setPointerCapture(e.pointerId); pg.classList.add('mv'); }); wh.addEventListener('pointermove', e => { if (r) turn(r.a - (e.clientX - r.x) / PX); }); const ru = () => { r = null; pg && pg.classList.remove('mv'); }; wh.addEventListener('pointerup', ru); wh.addEventListener('pointercancel', ru);
  wh.addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); e.stopPropagation(); turn(c.a + s); } });
  // ---- shapes
  const z = q('.cp-z'), marks = () => [...z.children].forEach((b, i) => { b.classList.toggle('on', SH[i][1] === shape); b.setAttribute('aria-pressed', SH[i][1] === shape); });
  for (const [n, v] of SH) { const b = document.createElement('button'), k = v ? 20 / Math.max(v, 1 / v) : 0; b.innerHTML = `<span>${v ? `<i style="width:${v >= 1 ? 20 : k}px;height:${v >= 1 ? k : 20}px"></i>` : I('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>')}</span><small>${n}</small>`; b.onclick = () => { setShape(v); marks(); }; z.appendChild(b); } marks();
  q('.cp-0').onclick = () => { Object.assign(c, { l: 0, t: 0, r: 0, b: 0, a: 0 }); shape = 0; marks(); draw(); };
  // ---- the picture itself, not the finished one: its own player, silent
  if (img) { el = m.img; } else {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = m.url; const at = t => { v.currentTime = Math.max(0, Math.min((m.dur || 1) - 0.05, srcOf(it, t))); }; v.addEventListener('loadeddata', () => { el = v; at(0); draw(); }); v.addEventListener('seeked', draw); url = v;
    const rg = q('input'); let next = null; v.addEventListener('seeked', () => { if (next != null) { const t = next; next = null; at(t); } }); rg.oninput = () => { const t = rg.value * dur; q('.cp-t span').textContent = tm(t); if (v.seeking) next = t; else at(t); };
  }
  const close = () => { if (!pg) return; removeEventListener('resize', size); removeEventListener('popstate', close); if (url) { url.removeAttribute('src'); url.load(); } pg.remove(); pg = null; player.refresh(); }, leave = () => { if (history.state && history.state.crop) history.back(); else close(); };
  q('.x').onclick = leave; q('.ok').onclick = () => { const f = v => Math.max(0, Math.round(v * 1e4) / 1e4), n = { l: f(c.l), t: f(c.t), r: f(c.r), b: f(c.b) }; if (c.a) n.a = c.a; if (JSON.stringify(n) !== JSON.stringify(it.crop)) change(() => { it.crop = n; }); leave(); };
  pg.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') leave(); }); // the editor's own keys rest while this page is open addEventListener('resize', size); addEventListener('popstate', close); history.pushState({ ...(history.state || {}), crop: true }, ''); size(); requestAnimationFrame(size); q('.ok').focus({ preventScroll: true });
}
