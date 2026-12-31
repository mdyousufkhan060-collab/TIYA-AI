// 🔒 Dec 25 2026 (owner 11:25). Own file. Adjust tab: Basic (Auto adjust, Color match, Color correction, LUT, Adjust) · HSL · Curves · Color wheel · Mask.
import { S, media } from './store.js';
import * as player from './player.js';
import { el, num, seg, section, note, edit, pickList, pickColor, toggle, IC, follow } from './pui.js';
import { BANDS, curveFn, wheelRGB, gradeReady } from './grade.js';
import { lookAt, autoValues, corrValues } from './autolook.js';
import { loadLuts, lutList, addLut } from './luts.js';
import { maskPanel } from './maskpanel.js';
import { hideMask } from './maskstage.js';
import { toast, pickFiles } from './tools.js';
import { snapshot, scheduleSave, emit } from './store.js';

let tab = 'Basic', band = 'r'; const cp = v => JSON.parse(JSON.stringify(v)); export const PRE = 'mrbd-adj-presets', presets = () => pres(); const pres = () => { try { return JSON.parse(localStorage.getItem(PRE) || '[]'); } catch (e) { return []; } };
export function adjustTab(b, A) {
  if (!gradeReady()) note(b, 'This device cannot show colour adjustments (no WebGL 2). Try Chrome on another phone or computer.');
  seg(b, ['Basic', 'HSL', 'Curves', 'Color wheel', 'Mask'], () => tab, n => { tab = n; draw(); }); const h = el('div'); b.appendChild(h); const it = A.it, g = () => it().gr || {}, put = o => { it().gr = { ...it().gr, ...o }; };
  const draw = () => { h.innerHTML = ''; if (tab !== 'Mask') hideMask(); ({ Basic: basic, HSL: hsl, Curves: curves, 'Color wheel': wheel, Mask: x => maskPanel(x, { A, title: 'adjust', get: () => g().mask, set: l => put({ mask: l.length ? l : undefined }), off: () => !!(g().off && g().off.mask), setOff: q => put({ off: { ...g().off, mask: q } }) }) })[tab](h, A, draw, g, put); }; draw();
  const f = el('div', 'pu-foot'), sv = el('button', 'pu-btn red', 'Save as preset'), al = el('button', 'pu-btn', 'Apply to all'); f.append(sv, al); b.appendChild(f);
  sv.onclick = () => { if (!it().gr) return toast('Change something first'); const a = pres(), n = 'Preset ' + (a.length + 1); const q = cp(it().gr); delete q.mask; a.push({ n, g: q }); try { localStorage.setItem(PRE, JSON.stringify(a.slice(-40))); } catch (e) { return toast('No room to save'); } toast(n + ' saved. It is in Adjust › Basic › Preset'); draw(); };
  al.onclick = () => { edit(P => { for (const c of [...P.clips, ...P.overlays]) if (c.id !== it().id) { if (it().gr) c.gr = cp(it().gr); else delete c.gr; } }); toast('Applied to all clips'); };
}
const offRow = (g, put, k) => ({ on: () => !(g().off && g().off[k]), set: q => edit(() => put({ off: { ...g().off, [k]: !q } })) });
export const ROWS = [['Color', [['temp', 'Temp', -50, 50, 'linear-gradient(90deg,#1d4ed8,#9ca3af,#facc15)'], ['tint', 'Tint', -50, 50, 'linear-gradient(90deg,#16a34a,#9ca3af,#c026d3)'], ['sat', 'Saturation', -50, 50, 'linear-gradient(90deg,#9ca3af,#b98a8a,#ef4444)']]], ['Lightness', [['exp', 'Exposure', -50, 50], ['con', 'Contrast', -50, 50], ['hi', 'Highlight', -50, 50], ['sh', 'Shadow', -50, 50], ['wt', 'Whites', -50, 50], ['bk', 'Blacks', -50, 50], ['bri', 'Brilliance', -50, 50]]], ['Effects', [['shp', 'Sharpen', 0, 100], ['cla', 'Clarity', 0, 100], ['par', 'Particles', 0, 100], ['fade', 'Fade', 0, 100], ['vig', 'Vignette', -50, 50]]]];
/** only = one part of the page, for Filters › Adjust (filteradjust.js) */
export function basic(b, A, again, g, put, only) {
  const it = A.it, ps = pres(); if (ps.length && (!only || only === 'pre')) { const r = el('div', 'mk-row'); r.appendChild(el('span', 'pu-l', 'Preset')); ps.forEach((p, i) => { const q = el('button', '', `${p.n}<i aria-label="Delete">✕</i>`); q.onclick = e => { if (e.target.tagName === 'I') { const a = pres(); a.splice(i, 1); localStorage.setItem(PRE, JSON.stringify(a)); return again(); } edit(() => { const m = g().mask; it().gr = cp(p.g); if (m) it().gr.mask = m; }); again(); }; r.appendChild(q); }); b.appendChild(r); }
  const old = it().adj || {}, had = ['br', 'ct', 'sat', 'warm', 'hl', 'fade', 'sharp', 'vig', 'blur', 'dn'].some(k => old[k]);
  if (had && !old.match && !only) { const r = el('div', 'pu-row', '<span class="pu-l"><b>Earlier adjustments</b><small>Made with the old sliders. They are still on.</small></span><button class="pu-btn">Remove</button>'); r.querySelector('button').onclick = () => { edit(() => { it().adj = { br: 0, ct: 0, sat: 0, warm: 0, blur: 0, vig: 0 }; }); again(); }; b.appendChild(r); }
  for (const [k, t, f, sub] of [['auto', 'Auto adjust', autoValues, 'Looks at the picture and sets light, contrast and colour by itself.'], ['match', 'Color match'], ['corr', 'Color correction', corrValues, 'Takes away a yellow, blue or green cast, so white is white.']]) {
    if (only && only !== k) continue;
    if (k === 'match') { const s = section(b, { t, on: () => !!old.match, set: async () => { await match(it()); again(); }, open: false }); note(s, 'Gives this clip the light and colour of the clip before it (or after it).'); continue; }
    const s = section(b, { t, id: 'j-' + k, on: () => !!(g()[k] && g()[k].on), open: !!(g()[k] && g()[k].on), set: q => { if (!q) { edit(() => put({ [k]: { ...g()[k], on: false } })); return again(); } const e = lookAt(it()); if (!e) return toast('Move the playhead onto the clip'); const v = f(e); if (!Object.keys(v).length) return toast(k === 'corr' ? 'The colours are already right' : 'The picture is already good'); edit(() => put({ [k]: { on: true, amt: 100, v } })); again(); } });
    if (g()[k] && g()[k].on) num(s, { l: 'Intensity', get: () => g()[k].amt, set: v => put({ [k]: { ...g()[k], amt: v } }), min: 0, max: 100, def: 100 }); note(s, sub);
  }
  if (only && only !== 'lut') return;
  const l = section(b, { t: 'LUT', id: 'j-lut', ...offRow(g, put, 'lut'), kf: false, reset: () => { edit(() => put({ lut: '', lutAmt: 100, skin: false })); again(); } }), hold = el('div'); l.appendChild(hold);
  void loadLuts().then(() => { if (!hold.isConnected) return; pickList(hold, 'Name', { '': 'None', ...Object.fromEntries(lutList()), '+': '+ Add a .cube file…' }, () => g().lut || '', async k => { if (k !== '+') { edit(() => put({ lut: k })); return; } const f = document.createElement('input'); f.type = 'file'; f.accept = '.cube'; f.onchange = async () => { const id = f.files[0] && await addLut(f.files[0]); if (!id) return toast('This is not a 3D .cube LUT'); edit(() => put({ lut: id })); again(); }; f.click(); }); });
  num(l, { l: 'Intensity', get: () => g().lutAmt ?? 100, set: v => put({ lutAmt: v }), min: 0, max: 100, def: 100 }); toggle(l, 'Protect skin tone', 'Skin keeps a natural colour.', () => !!g().skin, v => edit(() => put({ skin: v })));
  if (only) return;
  const a = section(b, { t: 'Adjust', ...offRow(g, put, 'adj'), kf: true, reset: () => { edit(() => { const o = {}; for (const [, r] of ROWS) for (const [k] of r) o[k] = 0; put(o); }); again(); } });
  for (const [n, r] of ROWS) { a.appendChild(el('div', 'pu-g', n)); for (const [k, t, mn, mx, gr] of r) num(a, { l: t, get: () => g()[k] || 0, set: v => put({ [k]: v }), min: mn, max: mx, def: 0, grad: gr }); }
}
export const matchOf = it => match(it); // looksheet.js
async function match(it) {
  const a = it.adj = it.adj || {}; if (a.match) { edit(() => { for (const k of ['br', 'ct', 'sat', 'warm']) a[k] = 0; delete a.match; }); return toast('Color match off'); }
  const L = [...S.P.clips, ...S.P.overlays], i = L.indexOf(it), ref = L[i - 1] || L[i + 1]; if (!ref) return toast('Color match needs at least two clips', 3500); toast('Matching colours…', 20000);
  const { matchColor } = await import('./colormatch.js'), r = await matchColor(it, ref).catch(() => null); if (!r) return toast('Could not match colours on this device'); edit(() => { Object.assign(a, r.adj, { match: true }); }); toast(L[i - 1] ? 'Colours matched to the previous clip' : 'Colours matched to the next clip');
}
export function hsl(b, A, again, g, put) {
  const h = section(b, { t: 'HSL', id: 'j-hsl', ...offRow(g, put, 'hsl'), reset: () => { edit(() => put({ hsl: undefined })); again(); } }), r = el('div', 'hs-r'), v = () => (g().hsl && g().hsl[band]) || [0, 0, 0], B = BANDS.find(x => x[0] === band), i = BANDS.indexOf(B), c = B[2], pv = BANDS[(i + 7) % 8][2], nx = BANDS[(i + 1) % 8][2];
  const p = el('button', 'pk', IC.pick); p.title = 'Pick a colour'; p.setAttribute('aria-label', 'Pick a colour'); p.onclick = () => pickColor(h, A.it(), ([R, G, Bl]) => { const mx = Math.max(R, G, Bl), mn = Math.min(R, G, Bl), d = mx - mn; if (d < 12) return toast('This spot has no colour'); let q = mx === R ? ((G - Bl) / d + 6) % 6 : mx === G ? (Bl - R) / d + 2 : (R - G) / d + 4; q *= 60; band = BANDS.map(x => [x[0], Math.min(Math.abs(x[1] - q), 360 - Math.abs(x[1] - q))]).sort((x, y) => x[1] - y[1])[0][0]; setTimeout(again, 300); }); r.appendChild(p);
  for (const [k, , col] of BANDS) { const z = g().hsl && g().hsl[k], q = el('button', (k === band ? 'a' : '') + (z && z.some(Boolean) ? ' ch' : '')); q.style.setProperty('--c', col); q.setAttribute('aria-label', { r: 'Red', o: 'Orange', y: 'Yellow', g: 'Green', c: 'Cyan', b: 'Blue', p: 'Purple', m: 'Magenta' }[k]); q.onclick = () => { band = k; again(); }; r.appendChild(q); } h.appendChild(r);
  [['Hue', `linear-gradient(90deg,${pv},${c},${nx})`], ['Saturation', `linear-gradient(90deg,#8b8b8b,${c})`], ['Brightness', `linear-gradient(90deg,#000,${c},#fff)`]].forEach(([t, gr], j) => num(h, { l: t, get: () => v()[j], set: x => { const q = [...v()]; q[j] = x; put({ hsl: { ...g().hsl, [band]: q } }); }, min: -100, max: 100, def: 0, grad: gr })); note(h, 'Changes one colour only. The picker finds the colour of the place you tap.');
}
const LINE = [['l', 'Luma', 'var(--fg)'], ['r', 'Red (R)', '#ef4444'], ['g', 'Green (G)', '#16a34a'], ['b', 'Blue (B)', '#3b82f6']];
export function curves(b, A, again, g, put) {
  const s = section(b, { t: 'All', id: 'j-cv', ...offRow(g, put, 'cv'), reset: () => { edit(() => put({ cv: undefined })); again(); } });
  for (const [k, n, col] of LINE) {
    const P = () => (g().cv && g().cv[k]) || [[0, 0], [1, 1]], set = p => put({ cv: { ...g().cv, [k]: p } }), w = el('div', 'cu', `<div class="pu-h"><i class="dot" style="background:${col}"></i><span class="pu-t">${n}</span><span class="sp"></span><button class="pu-i" aria-label="Pick a tone">${IC.pick}</button><button class="pu-i" aria-label="Reset ${n}">${IC.reset}</button></div><div class="bx"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="g" d="M25 0V100M50 0V100M75 0V100M0 25H100M0 50H100M0 75H100"/><path class="c" style="stroke:${col}"/></svg></div>`), bx = w.querySelector('.bx'), [pk, rs] = w.querySelectorAll('.pu-i');
    const paint = () => { const f = curveFn(P()); let d = ''; for (let i = 0; i <= 80; i++) d += `${i ? 'L' : 'M'}${(i / 80 * 100).toFixed(2)} ${(100 - f(i / 80) * 100).toFixed(2)}`; w.querySelector('.c').setAttribute('d', d); bx.querySelectorAll('button').forEach(x => x.remove()); P().forEach((q, i) => { const e = el('button'); e.style.cssText = `left:${q[0] * 100}%;top:${100 - q[1] * 100}%;border-color:${col}`; e.dataset.i = i; e.setAttribute('aria-label', 'Point'); bx.appendChild(e); }); };
    let dr = null; bx.addEventListener('pointerdown', e => { e.preventDefault(); const r = bx.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height)); snapshot(); let p = P().map(q => [...q]), i = p.findIndex(q => Math.hypot((q[0] - x) * r.width, (q[1] - y) * r.height) < 20); if (i < 0 && p.length < 12) { p.push([x, y]); p.sort((a, c) => a[0] - c[0]); i = p.findIndex(q => q[0] === x && q[1] === y); set(p); paint(); player.refresh(); } if (i < 0) return; dr = i; bx.setPointerCapture(e.pointerId); });
    bx.addEventListener('pointermove', e => { if (dr == null) return; const r = bx.getBoundingClientRect(), p = P().map(q => [...q]), n2 = p.length, x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height; if (dr > 0 && dr < n2 - 1 && (y < -0.22 || y > 1.22)) { p.splice(dr, 1); dr = null; } else p[dr] = [+Math.max(dr ? p[dr - 1][0] + 0.015 : 0, Math.min(dr < n2 - 1 ? p[dr + 1][0] - 0.015 : 1, x)).toFixed(4), +Math.max(0, Math.min(1, y)).toFixed(4)]; set(p); paint(); player.refresh(); });
    for (const ev of ['pointerup', 'pointercancel']) bx.addEventListener(ev, () => { dr = null; scheduleSave(); emit('edit'); }); rs.onclick = () => { edit(() => set([[0, 0], [1, 1]])); paint(); };
    pk.onclick = () => pickColor(w, A.it(), c => { const v = (k === 'l' ? 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] : c['rgb'.indexOf(k)]) / 255, p = P().map(q => [...q]); if (p.some(q => Math.abs(q[0] - v) < 0.02)) return; edit(() => { p.push([+v.toFixed(4), +curveFn(P())(v).toFixed(4)]); p.sort((a, z) => a[0] - z[0]); set(p); }); paint(); }, 'Tap a place: its tone becomes a point'); s.appendChild(w); paint();
  }
  note(s, 'Tap the line to add a point and drag it. Pull a point out of the box to delete it.');
}
export function wheel(b, A, again, g, put) {
  const W = () => g().wh || {}, set = o => put({ wh: { ...W(), ...o } }), s = section(b, { t: 'Color wheel', id: 'j-wh', ...offRow(g, put, 'wh'), reset: () => { edit(() => put({ wh: undefined })); again(); } });
  pickList(s, '', { primary: 'Primary', log: 'Log' }, () => W().k || 'primary', k => { edit(() => set({ k })); again(); }); num(s, { l: 'Intensity', get: () => W().amt ?? 100, set: v => set({ amt: v }), min: 0, max: 100, def: 100 }); const gd = el('div', 'wh-g'); s.appendChild(gd);
  for (const [k, n] of [['sh', 'Shadows'], ['mid', W().k === 'log' ? 'Midtones' : 'Middle grey'], ['hi', 'Highlight'], ['ofs', 'Offset']]) {
    const v = () => W()[k] || [0, 0, 0], q = el('div', 'wh', `<div class="pu-h"><span class="pu-t">${n}</span><span class="sp"></span><button class="pu-i" aria-label="Reset ${n}">${IC.reset}</button></div><div class="d"><i></i></div><input type="range" class="mid" min="-100" max="100" aria-label="${n} light"><div class="n"><span></span><span></span><span></span></div>`), d = q.querySelector('.d'), dot = d.querySelector('i'), li = q.querySelector('input');
    const paint = () => { const w = v(); dot.style.left = 50 + w[0] * 50 + '%'; dot.style.top = 50 - w[1] * 50 + '%'; li.value = w[2] * 100; li.style.setProperty('--p', (w[2] * 50 + 50) + '%'); wheelRGB(w).forEach((x, i) => { q.querySelectorAll('.n span')[i].textContent = x.toFixed(2); }); };
    let on = false; const mv = e => { const r = d.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l < 0.05) x = y = 0; set({ [k]: [+x.toFixed(3), +y.toFixed(3), v()[2]] }); paint(); player.refresh(); }, end = () => { if (!on) return; on = false; scheduleSave(); emit('edit'); };
    d.addEventListener('pointerdown', e => { e.preventDefault(); snapshot(); on = true; d.setPointerCapture(e.pointerId); mv(e); }); d.addEventListener('pointermove', e => { if (on) mv(e); }); d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end);
    let sn = false; li.oninput = () => { if (!sn) { snapshot(); sn = true; } set({ [k]: [v()[0], v()[1], li.value / 100] }); paint(); player.refresh(); }; li.onchange = () => { sn = false; scheduleSave(); emit('edit'); }; q.querySelector('.pu-i').onclick = () => { edit(() => set({ [k]: [0, 0, 0] })); paint(); }; gd.appendChild(q); paint();
  }
  note(s, 'Drag the point toward a colour: shadows, middle or bright parts take that colour. The slider under a wheel makes that part lighter or darker.');
}
