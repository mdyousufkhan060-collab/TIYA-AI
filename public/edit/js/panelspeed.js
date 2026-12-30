// 🔒 Dec 25 2026 (owner 11:25). Own file. Speed tab: Standard · Curve · Velocity effects.
import { S, layout, clipDur, snapshot, scheduleSave, emit } from './store.js';
import * as player from './player.js';
import { CURVES, hasCurve, usedAt } from './speedcurve.js';
import { VELO, velocity } from './layerfx.js';
import { el, num, seg, toggle, note, edit, follow, section } from './pui.js';
import { smoothRow } from './panelmore.js'; // 🔒 Dec 25 2026

const TICK = [0.1, 1, 2, 5, 10, 100]; // the marks of the slider, equally far from each other
const toS = v => { for (let i = 1; i < 6; i++) if (v <= TICK[i]) return (i - 1 + (v - TICK[i - 1]) / (TICK[i] - TICK[i - 1])) / 5; return 1; };
const fromS = s => { const i = Math.min(4, Math.floor(s * 5)), v = TICK[i] + (TICK[i + 1] - TICK[i]) * (s * 5 - i); return Math.abs(v - 1) < 0.03 ? 1 : v < 10 ? +v.toFixed(2) : Math.round(v * 10) / 10; };
const startOf = it => { const l = layout(S.P).find(x => x.clip.id === it.id); return l ? l.start : it.start || 0; };
let tab = 'Standard';
export function speedTab(b, A) {
  const names = A.kind === 'audio' ? ['Standard', 'Curve'] : ['Standard', 'Curve', 'Velocity effects']; if (!names.includes(tab)) tab = 'Standard';
  seg(b, names, () => tab, n => { tab = n; draw(); }); const h = el('div'); b.appendChild(h);
  const draw = () => { h.innerHTML = ''; ({ Standard: standard, Curve: curve, 'Velocity effects': velo })[tab](h, A, draw); }; draw();
}
function standard(b, A, again) {
  const it = A.it, len = it().out - it().in; if (hasCurve(it())) note(b, 'A speed curve is on. Moving the slider here removes the curve.');
  const wrap = el('div', 'sp-std'); b.appendChild(wrap); const off = () => { if (it().sc) delete it().sc; };
  const a = num(wrap, { l: 'Speed', get: () => (hasCurve(it()) ? len / clipDur(it()) : it().speed || 1), set: v => { off(); it().speed = +(+v).toFixed(3); d._draw(); }, min: 0.1, max: 100, step: 0.1, jump: 0.1, dec: 2, unit: 'x', def: 1, toS, fromS, done: () => again() });
  a.querySelector('.pu-r').insertAdjacentHTML('beforeend', `<div class="sp-tk">${TICK.map(t => `<i>${t}x</i>`).join('')}</div>`);
  const d = num(wrap, { l: `Duration <small>${len.toFixed(1)}s →</small>`, a: 'Duration', noSlider: true, get: () => clipDur(it()), set: v => { off(); it().speed = Math.max(0.1, Math.min(100, len / v)); a._draw(); }, min: 0.05, max: 36000, step: 0.1, dec: 1, unit: 's', done: () => again() });
  toggle(b, 'Change audio pitch', 'On: the voice goes up and down with the speed. Off: the voice stays as it is.', () => !!it().pitch, v => edit(() => { it().pitch = v; }));
  smoothRow(b, A, again);
  const r = el('button', 'pu-btn', 'Reset'); r.onclick = () => { edit(() => { off(); it().speed = 1; it().pitch = false; }); again(); }; const f = el('div', 'pu-foot'); f.appendChild(r); b.appendChild(f);
}
const Y = v => (v >= 1 ? 0.5 - (v - 1) / 18 : 0.5 + (1 - v) / 1.8), V = y => (y <= 0.5 ? 1 + (0.5 - y) * 18 : 1 - (y - 0.5) * 1.8); // 10x on top, 1x in the middle, 0.1x below
/** the line as it is drawn: soft from point to point */
const speedAtX = (sc, x) => { const p = sc.p; let i = 1; while (i < p.length - 1 && x > p[i][0]) i++; const a = p[i - 1], b = p[i], u = Math.max(0, Math.min(1, (x - a[0]) / Math.max(1e-6, b[0] - a[0]))); return a[1] + (b[1] - a[1]) * u * u * (3 - 2 * u); };
const path = (sc, W, H, n = 60) => { let s = ''; for (let i = 0; i <= n; i++) s += `${i ? 'L' : 'M'}${(i / n * W).toFixed(1)} ${(Y(speedAtX(sc, i / n)) * H).toFixed(1)}`; return s; };
function curve(b, A, again) {
  const it = A.it, g = el('div', 'sp-g'); b.appendChild(g); const cur = () => (hasCurve(it()) ? it().sc.n : 'none');
  for (const [k, c] of [['none', { n: 'None' }], ...Object.entries(CURVES)]) {
    const t = el('button', cur() === k ? 'a' : '', `<span>${k === 'none' ? '<i class="ap-no"></i>' : `<svg viewBox="0 0 60 60"><path class="g" d="M4 15H56M4 30H56M4 45H56"/><path d="${k === 'custom' ? 'M12 20H48M12 30H48M12 40H48M22 17v6M38 27v6M26 37v6' : path({ p: c.p }, 52, 56)}" ${k === 'custom' ? '' : 'transform="translate(4 2)"'}/></svg>`}</span>${c.n}`);
    t.onclick = () => { edit(() => { if (k === 'none') delete it().sc; else { it().sc = { n: k, p: c.p.map(q => [...q]) }; it().speed = 1; } }); again(); if (k !== 'none') A.play(startOf(it()), Math.min(6, clipDur(it()))); }; g.appendChild(t);
  }
  if (cur() === 'none') return note(b, 'Choose a curve. The clip goes fast and slow by itself, and the timeline shows the new length at once.');
  const len = it().out - it().in, W = 330, H = 132, bx = el('div', 'sp-e', `<div class="t"><b>Duration</b><span>${fmt(len)}</span><i></i><strong></strong></div><svg viewBox="-8 -4 ${W + 16} ${H + 8}" preserveAspectRatio="none"><path class="g" d="M0 0H${W}M0 ${H}H${W}"/><path class="g d" d="M0 ${H / 4}H${W}M0 ${H * 0.75}H${W}"/><path class="g m" d="M0 ${H / 2}H${W}"/><path class="c"/><path class="h"/></svg><span class="y1">10x</span><span class="y2">1x</span><span class="y3">0.1x</span><div class="pts"></div><div class="v"></div><div class="b"><button class="ad"></button><span class="sp"></span><button class="rs">Reset</button></div>`);
  b.appendChild(bx); const sv = bx.querySelector('svg'), P = bx.querySelector('.pts'), say = bx.querySelector('.v'), ad = bx.querySelector('.ad'), area = () => { const r = sv.getBoundingClientRect(), k = r.width / (W + 16), m = r.height / (H + 8); return { x: r.left + 8 * k, y: r.top + 4 * m, w: W * k, h: H * m, r }; };
  const headX = () => { const l = S.t - startOf(it()); return l < 0 || l > clipDur(it()) ? -1 : usedAt(it(), l) / len; }, near = () => { const x = headX(); return it().sc.p.findIndex(q => Math.abs(q[0] - x) < 0.025); };
  const paint = () => {
    if (!hasCurve(it())) return; const sc = it().sc, x = Math.max(0, Math.min(1, headX())); sv.querySelector('.c').setAttribute('d', path(sc, W, H, 110)); sv.querySelector('.h').setAttribute('d', headX() < 0 ? '' : `M${x * W} -4V${H + 4}`); bx.querySelector('strong').textContent = fmt(clipDur(it()));
    P.innerHTML = ''; sc.p.forEach((q, i) => { const d = el('button', i === near() ? 'on' : ''); d.style.left = (8 + q[0] * W) / (W + 16) * 100 + '%'; d.style.top = (4 + Y(q[1]) * H) / (H + 8) * 100 + '%'; d.setAttribute('aria-label', q[1].toFixed(1) + 'x'); d.dataset.i = i; P.appendChild(d); });
    const i = near(), end = i === 0 || i === sc.p.length - 1; ad.textContent = i >= 0 ? '− Delete point' : '+ Add point'; ad.disabled = end || headX() < 0;
  };
  let drag = null; P.addEventListener('pointerdown', e => { const i = e.target.dataset.i; if (i == null) return; e.preventDefault(); snapshot(); drag = +i; P.setPointerCapture(e.pointerId); });
  P.addEventListener('pointermove', e => { if (drag == null) return; const a = area(), p = it().sc.p.map(q => [...q]), n = p.length; let v = Math.max(0.1, Math.min(10, V((e.clientY - a.y) / a.h))); if (Math.abs(v - 1) < 0.12) v = 1; p[drag][1] = +v.toFixed(2); if (drag > 0 && drag < n - 1) p[drag][0] = +Math.max(p[drag - 1][0] + 0.02, Math.min(p[drag + 1][0] - 0.02, (e.clientX - a.x) / a.w)).toFixed(4); it().sc = { n: it().sc.n, p }; say.textContent = v.toFixed(1) + 'x'; say.classList.add('on'); paint(); emit('live'); });
  for (const ev of ['pointerup', 'pointercancel']) P.addEventListener(ev, () => { if (drag == null) return; drag = null; say.classList.remove('on'); scheduleSave(); emit('edit'); player.refresh(); paint(); });
  ad.onclick = () => { const i = near(), x = headX(); edit(() => { const p = it().sc.p.map(q => [...q]); if (i > 0 && i < p.length - 1) p.splice(i, 1); else if (i < 0 && x > 0) { p.push([+x.toFixed(4), +speedAtX(it().sc, x).toFixed(2)]); p.sort((a, c) => a[0] - c[0]); } it().sc = { n: it().sc.n, p }; }); paint(); };
  bx.querySelector('.rs').onclick = () => { edit(() => { it().sc = { n: it().sc.n, p: CURVES[it().sc.n].p.map(q => [...q]) }; }); paint(); }; paint(); follow(paint);
}
export const SPEED = { normal: standard, curve, velo }; // 🔒 Dec 30 2026: the phone opens them one by one (phonebars.js)
const fmt = s => (s >= 60 ? `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}` : s.toFixed(1) + 's');
let pic = null;
function velo(b, A, again) {
  const it = A.it, h = section(b, { t: 'Velocity effects', reset: () => { edit(() => { delete it().velo; }); again(); } }), g = el('div', 'sp-g'); h.appendChild(g);
  const cvs = []; for (const [k, n] of Object.entries(VELO)) { const t = el('button', (it().velo || 'none') === k ? 'a' : '', `<span>${k === 'none' ? '<i class="ap-no"></i>' : '<canvas width="120" height="120"></canvas>'}</span>${n}`); t.onclick = () => { edit(() => { if (k === 'none') delete it().velo; else it().velo = k; }); again(); if (k !== 'none') A.play(startOf(it()), Math.min(5, clipDur(it()))); }; g.appendChild(t); if (k !== 'none') cvs.push([k, t.querySelector('canvas')]); }
  if (!hasCurve(it())) note(b, 'Works best with a speed curve: the effect hits each time the speed changes. Without a curve it plays once at the start.');
  if (!pic) { pic = new Image(); pic.src = '/edit/img/models/train.jpg?v=1'; } const f = { in: 0, out: 6, sc: { p: CURVES.hero.p } };
  const tick = t => { if (!g.isConnected) return; requestAnimationFrame(tick); if (!pic.complete || Math.floor(t / 33) === tick.l) return; tick.l = Math.floor(t / 33); const lt = t / 1000 % clipDur(f); for (const [k, c] of cvs) { const x = c.getContext('2d'), q = velocity({ ...f, velo: k }, lt, 0.35); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none'; x.fillStyle = '#000'; x.fillRect(0, 0, 120, 120); x.translate(60 + q.dx * 120, 60 + q.dy * 120); x.scale(q.s, q.s); x.filter = q.f.trim() || 'none'; x.drawImage(pic, -60, -60, 120, 120); x.filter = 'none'; if (q.white > 0.01) { x.fillStyle = `rgba(255,255,255,${q.white})`; x.fillRect(-60, -60, 120, 120); } } }; requestAnimationFrame(tick);
}
