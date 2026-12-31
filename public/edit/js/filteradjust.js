// 🔒 Dec 25 2026 (owner 14:01: "Adjust inside Filters must not open other bars; Adjust and Video quality must work properly"). Own file.
// Filters · Adjust · Video quality stay on top. Below: one row of round icons, and under it only the chosen tool.
// Same numbers as the clip panel's Adjust (it.gr), so both places always show the same.
import { S } from './store.js';
import * as player from './player.js';
import { el, num, note, edit, section, seg, now, unfold, clearLive } from './pui.js';
import { basic, hsl, curves, wheel, ROWS, PRE, presets } from './paneladjust.js';
import { qualityRow, flickerRow, job } from './panelmore.js';
import { gradeReady } from './grade.js';
import { makeSmooth, dropSmooth, canSlow } from './slowmo.js';
import { rateOf } from './speedcurve.js';
import { clipDur, layout } from './store.js';
import { runOn, toast } from './tools.js';

const cp = v => JSON.parse(JSON.stringify(v)), I = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const G = {
  pre: '<path d="M6 4h12v16l-6-4-6 4z"/>', auto: '<circle cx="12" cy="12" r="9"/><path d="M12 6l1.6 4.4L18 12l-4.4 1.6L12 18l-1.6-4.4L6 12l4.4-1.6z"/>', match: '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>', corr: '<path d="M4 20l9-9M11 7l6 6M14 4l6 6-3 3-6-6z"/>', lut: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  temp: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z"/><path d="M12 9v8"/>', tint: '<path d="M12 3c4 5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2-6 6-11z"/>', sat: '<path d="M12 3c4 5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2-6 6-11z"/><path d="M12 3v17a6 6 0 0 0 6-6c0-3.4-2-6-6-11z" fill="currentColor"/>',
  exp: '<rect x="4" y="4" width="16" height="16"/><path d="M4 20L20 4M7 8.5h4M9 6.5v4M13.5 16h4"/>', con: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>', hi: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M12 8h6.8M12 12h8M12 16h6.8"/>', sh: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M5.2 8H12M4 12h8M5.2 16H12"/>', wt: '<rect x="4" y="4" width="16" height="16"/><path d="M8 8l2 8 2-6 2 6 2-8"/>', bk: '<rect x="4" y="4" width="16" height="16" fill="currentColor"/>', bri: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
  shp: '<path d="M12 4l9 15H3z"/>', cla: '<path d="M12 4l9 15H3z"/><path d="M12 4v15"/>', par: '<path d="M6 6h.1M12 6h.1M18 6h.1M9 10h.1M15 10h.1M6 14h.1M12 14h.1M18 14h.1M9 18h.1M15 18h.1" stroke-width="2.6"/>', fade: '<path d="M4 7h16M4 12h11M4 17h6"/>', vig: '<rect x="3" y="5" width="18" height="14"/><ellipse cx="12" cy="12" rx="6" ry="4.5"/>',
  hsl: '<circle cx="12" cy="8.5" r="5"/><circle cx="8.5" cy="14.5" r="5"/><circle cx="15.5" cy="14.5" r="5"/>', cv: '<rect x="4" y="4" width="16" height="16"/><path d="M4 20C10 19 9 6 20 4"/>', wh: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M4.6 7.8l14.8 8.4M19.4 7.8L4.6 16.2"/>',
  hq: '<rect x="3" y="5" width="18" height="14"/><path d="M7 15V9M7 12h3.4M10.4 9v6M14 9v6h1.2a2.8 2.8 0 0 0 0-6z"/>', dn: '<rect x="4" y="4" width="16" height="16"/><path d="M8 8h.1M12 8h.1M16 8h.1M8 12h.1M12 12h.1M16 12h.1M8 16h.1M12 16h.1M16 16h.1" stroke-width="2.2"/>', stab: '<rect x="7" y="4" width="10" height="16"/><path d="M3 8v8M21 8v8"/>', flow: '<rect x="3" y="7" width="7" height="10"/><rect x="14" y="7" width="7" height="10"/><path d="M11 12h2"/>', flk: '<path d="M13 3L6 13h5l-1 8 8-11h-5.5z"/>',
};
export { G, I }; // looksheet.js draws with the same signs
const cur = { a: 'auto', q: 'hq' }, off = g => g.off || {};

/** icons + the chosen tool; T: { key: { n, on(), show(host, again), auto } } */
function board(b, T, which) {
  b.classList.add('fa'); const row = el('div', 'fp-icons fa-ic'), host = el('div', 'pu fa-t'), bt = {}; b.append(row, host);
  const dots = () => { for (const k in bt) { bt[k].classList.toggle('a', k === cur[which]); bt[k].classList.toggle('ch', !!T[k].on()); } };
  const show = () => { const k = cur[which]; clearLive(); host.innerHTML = ''; T[k].show(host, () => { if (host.isConnected) show(); }); dots(); };
  const pick = async k => { cur[which] = k; show(); const c = T[k].auto && !T[k].on() && host.querySelector('.pu-ck:not(.on)'); if (c) c.click(); };
  for (const k in T) { const q = el('button', 'fp-ic', `<span class="c">${I(G[k])}</span>${T[k].n}<i></i>`); q.dataset.k = k; q.onclick = () => pick(k); bt[k] = q; row.appendChild(q); }
  if (!T[cur[which]]) cur[which] = Object.keys(T)[0]; show(); const a = bt[cur[which]]; requestAnimationFrame(() => { if (a.isConnected && row.scrollWidth > row.clientWidth) row.scrollLeft = a.offsetLeft - row.clientWidth / 2 + 38; });
  host.addEventListener('change', () => setTimeout(dots)); host.addEventListener('click', () => setTimeout(dots, 60)); host.addEventListener('pointerup', () => setTimeout(dots, 60)); return { show, dots };
}
function foot(b, onReset, more) { const f = el('div', 'fp-bot fa-ft'), r = el('button', 'fp-reset', I('<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/>') + 'Reset'); r.onclick = onReset; f.append(r, el('span', 'sp')); for (const [n, fn] of more) { const q = el('button', 'pu-btn', n); q.onclick = fn; f.appendChild(q); } b.appendChild(f); }
const wrap = it0 => { const it = () => now(it0.id) || it0, kind = S.P.clips.some(c => c.id === it0.id) ? 'clip' : 'overlay', start = () => { const l = layout(S.P).find(x => x.clip.id === it0.id); return l ? l.start : it().start || 0; }; return { it, kind, start, again: () => {} }; };
const others = id => [...S.P.clips, ...S.P.overlays].filter(c => c.id !== id && c.media);
const OLD = ['br', 'ct', 'sat', 'warm', 'hl', 'fade', 'sharp', 'vig', 'blur'];

export function adjustBoard(it0, b) {
  if (!gradeReady()) return note(b, 'This device cannot show colour adjustments. Try Chrome on another phone or computer.');
  const A = wrap(it0), it = A.it, g = () => it().gr || {}, put = o => { it().gr = { ...it().gr, ...o }; }, part = (k, id) => (h, again) => { unfold(id); basic(h, A, again, g, put, k); }, page = (f, id) => (h, again) => { unfold(id); f(h, A, again, g, put); }, T = {};
  if (presets().length) T.pre = { n: 'Presets', on: () => false, show: part('pre') };
  T.auto = { n: 'Auto adjust', auto: true, on: () => g().auto && g().auto.on, show: part('auto', 'j-auto') };
  T.match = { n: 'Color match', auto: true, on: () => it().adj && it().adj.match, show: part('match', 'Color match') };
  T.corr = { n: 'Color correction', auto: true, on: () => g().corr && g().corr.on, show: part('corr', 'j-corr') };
  T.lut = { n: 'LUT', on: () => g().lut && !off(g()).lut, show: part('lut', 'j-lut') };
  for (const [, r] of ROWS) for (const [k, n, mn, mx, gr] of r) T[k] = { n, on: () => g()[k] && !off(g()).adj, show: h => num(h, { l: n, get: () => g()[k] || 0, set: v => put({ [k]: v, off: { ...off(g()), adj: false } }), min: mn, max: mx, def: 0, grad: gr }) };
  T.hsl = { n: 'HSL', on: () => g().hsl && Object.values(g().hsl).some(v => v && v.some(Boolean)), show: page(hsl, 'j-hsl') };
  T.cv = { n: 'Curves', on: () => g().cv && Object.values(g().cv).some(p => p && (p.length > 2 || p[0][1] || p[1][1] !== 1)), show: page(curves, 'j-cv') };
  T.wh = { n: 'Color wheel', on: () => g().wh && ['sh', 'mid', 'hi', 'ofs'].some(k => g().wh[k] && g().wh[k].some(Boolean)), show: page(wheel, 'j-wh') };
  if (it0.kind === 'fx') for (const k of ['auto', 'match', 'corr']) delete T[k]; // these look at one video; a piece lies over all of them
  const B = board(b, T, 'a'), a = it().adj || {}; if (OLD.some(k => a[k]) && !a.match) note(b, 'This clip still has settings from the old sliders. Reset takes them away.');
  const keep = q => { const o = {}; for (const k of ['hq', 'dn', 'mask']) if (q && q[k]) o[k] = q[k]; return o; }, mine = () => { const q = cp(g()); for (const k of ['hq', 'dn', 'mask']) delete q[k]; return q; };
  foot(b, () => { edit(() => { it().gr = keep(it().gr); if (it().adj) { for (const k of OLD) it().adj[k] = 0; delete it().adj.match; } }); toast('Adjust is back to normal'); B.show(); }, [
    ['Save as preset', () => { const q = mine(); if (!Object.keys(q).some(k => k !== 'off' && q[k])) return toast('Change something first'); const L = presets(), n = 'Preset ' + (L.length + 1); L.push({ n, g: q }); try { localStorage.setItem(PRE, JSON.stringify(L.slice(-40))); } catch (e) { return toast('No room to save'); } toast(n + ' saved'); cur.a = 'pre'; b.innerHTML = ''; adjustBoard(it(), b); }],
    ['Apply to all', () => { edit(() => { for (const c of others(it().id)) c.gr = { ...cp(mine()), ...keep(c.gr) }; }); toast('Applied to all clips'); }]].slice(0, it0.kind === 'fx' ? 1 : 2));
}

const LV = { min: 'Less crop', std: 'Recommended', max: 'Most stable' };
export function qualityBoard(it0, b) {
  const A = wrap(it0), it = A.it, g = () => it().gr || {}, img = it().type === 'image', T = {}, can = () => gradeReady() || (toast('This device cannot do this'), false);
  T.hq = { n: 'Enhance quality', auto: true, on: () => g().hq, show: (h, again) => { unfold('Enhance quality'); qualityRow(h, A, again); } };
  T.dn = { n: 'Reduce image noise', auto: true, on: () => g().dn, show: (h, again) => {
    unfold('Reduce image noise'); const L = () => (g().dn >= 65 ? 'Strong' : 'Weak'), s = section(h, { t: 'Reduce image noise', on: () => !!g().dn, set: q => { if (q && !can()) return; edit(() => { it().gr = { ...g(), dn: q ? 45 : 0 }; if (it().adj) it().adj.dn = 0; }); again(); } });
    if (g().dn) { seg(s, ['Weak', 'Strong'], L, n => { edit(() => { it().gr = { ...g(), dn: n === 'Strong' ? 85 : 45 }; }); again(); }); num(s, { l: 'Strength', get: () => g().dn || 0, set: v => { it().gr = { ...g(), dn: v }; }, min: 0, max: 100 }); } note(s, 'Smooths the grain of dark videos and keeps the edges sharp.'); } };
  if (!img) {
    T.stab = { n: 'Stabilize', auto: true, on: () => it().stab, show: (h, again) => {
      unfold('Stabilize'); const s = section(h, { t: 'Stabilize', on: () => !!it().stab, set: async () => { await runOn('stabilize', it()); again(); } }), k = () => LV[(it().stab && it().stab.lv) || 'std'];
      if (it().stab) seg(s, Object.values(LV), k, n => edit(() => { it().stab = { ...it().stab, lv: Object.keys(LV).find(x => LV[x] === n) }; })); note(s, 'Takes away the shake of the hand. The more stable, the more the edges are cut.'); } };
    T.flow = { n: 'Optical flow', on: () => it().slowm, show: (h, again) => flowRow(h, A, again) };
    T.flk = { n: 'Remove flickers', auto: true, on: () => it().flk && it().flk.on, show: (h, again) => { unfold('v-flk'); flickerRow(h, A, again); note(h, 'Takes away the blinking of lamps and screens.'); } };
  }
  const B = board(b, T, 'q');
  foot(b, () => { if (it().slowm) dropSmooth(it()); edit(() => { it().gr = { ...g(), hq: 0, dn: 0 }; if (it().adj) it().adj.dn = 0; delete it().stab; if (it().flk) it().flk = { ...it().flk, on: false }; }); toast('Video quality is back to normal'); B.show(); }, [['Apply to all', () => { edit(() => { for (const c of others(it().id)) c.gr = { ...c.gr, hq: g().hq || 0, dn: g().dn || 0 }; }); toast('Enhance quality and Reduce image noise applied to all clips'); }]]);
}
/** more pictures in a second: 30 → 60, and as many as a slowed clip needs */
function flowRow(h, A, again) {
  unfold('q-flow'); const it = A.it, slow = () => { const d = clipDur(it()); let m = 9; for (let i = 0; i <= 20; i++) m = Math.min(m, rateOf(it(), d * i / 20)); return m; }, s = section(h, { t: 'Optical flow', id: 'q-flow', on: () => !!it().slowm, set: async q => {
    if (!q) { dropSmooth(it()); return again(); } if (!canSlow()) return toast('This device cannot do this'); if (it().reverse) return toast('Turn Reverse off first'); if (it().out - it().in > 40) return toast('Use a part shorter than 40 seconds'); player.pause();
    const r = slow(), n = r > 0.92 ? 2 : Math.max(2, Math.min(8, Math.round(1 / r + 0.2))), z = await job(s, 'Making new pictures', (st, stop) => makeSmooth(it(), n, st, stop)); if (z !== true) return toast({ off: 'Stopped', device: 'This device cannot do this', open: 'Could not read the video' }[z] || 'It did not work. Try a shorter part'); toast(r > 0.92 ? '60 fps now. Choose 60 fps in the export settings' : 'The slow part is smooth now', 4000); again(); } });
  note(s, it().slowm ? 'New pictures are in. At normal speed choose 60 fps in the export settings to see them in the finished video.' : 'Makes new pictures between the real ones: 60 fps at normal speed, and slow parts do not stutter. Takes some time.');
}
