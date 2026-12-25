// 🔒 Dec 25 2026 (owner 11:25). Own file. Video tab: Basic (Transform, Blend, Stabilize …) · Remove BG · Mask · Retouch.
import { S } from './store.js';
import * as player from './player.js';
import { el, num, seg, section, note, edit, soon, toggle, pickList, pickColor, IC, icon } from './pui.js';
import { boxOf, align } from './geo.js';
import { BLENDS } from './layerfx.js';
import { maskPanel } from './maskpanel.js';
import { hideMask } from './maskstage.js';
import { loadSeg } from './vision.js';
import { gradeReady } from './grade.js';
import { toast, runTool } from './tools.js';
import { qualityRow, removeRow, lightRow, flickerRow, moveRow, cameraRow, faceRows } from './panelmore.js';

let tab = 'Basic'; export const openSub = n => { tab = n; };
export function videoTab(b, A) {
  seg(b, ['Basic', 'Remove BG', 'Mask', 'Retouch'], () => tab, n => { tab = n; draw(); }); const h = el('div'); b.appendChild(h);
  const draw = () => { h.innerHTML = ''; if (tab !== 'Mask') hideMask(); ({ Basic: basic, 'Remove BG': bg, Mask: x => maskPanel(x, { A, title: 'video', get: () => A.it().masks, set: l => { if (l.length) A.it().masks = l; else delete A.it().masks; }, off: () => !!A.it().maskOff, setOff: q => { A.it().maskOff = q; } }), Retouch: retouch })[tab](h, A, draw); }; draw();
}
const AL = { l: 'M4 4v16M8 8h12v3H8zM8 14h7v3H8z', c: 'M12 4v16M5 8h14v3H5zM8 14h8v3H8z', r: 'M20 4v16M4 8h12v3H4zM9 14h7v3H9z', t: 'M4 4h16M8 8v12h3V8zM14 8v7h3V8z', m: 'M4 12h16M8 5v14h3V5zM14 8v8h3V8z', b: 'M4 20h16M8 4v12h3V4zM14 9v7h3V9z' }, ALN = { l: 'Left', c: 'Centre', r: 'Right', t: 'Top', m: 'Middle', b: 'Bottom' };
const tickRow = (b, A, t, sub, on, set, id) => { const s = section(b, { t, id: 'v-' + (id || t), on, set, open: false }); note(s, sub); return s; };
function basic(b, A, again) {
  const it = A.it, tf = () => (it().tf = it().tf || { scale: 1, x: 0, y: 0, rot: 0 }), uni = () => !tf().free;
  const s = section(b, { t: 'Transform', kf: true, reset: () => { edit(() => { Object.assign(tf(), { scale: 1, x: 0, y: 0, rot: 0, flip: false, flipV: false }); delete tf().sy; delete tf().free; }); again(); } }), W = () => boxOf(it(), A.kind).W, H = () => boxOf(it(), A.kind).H;
  num(s, { l: uni() ? 'Scale' : 'Scale width', get: () => (tf().scale || 1) * 100, set: v => { const o = tf().scale || 1; tf().scale = v / 100; if (!uni()) tf().sy = (tf().sy || 1) * o / (v / 100); }, min: 1, max: 400, step: 1, unit: '%', def: 100, toS: v => (v <= 100 ? v / 200 : 0.5 + (v - 100) / 600), fromS: q => { const v = q <= 0.5 ? q * 200 : 100 + (q - 0.5) * 600; return Math.abs(v - 100) < 3 ? 100 : Math.max(1, Math.round(v)); } });
  if (!uni()) num(s, { l: 'Scale height', get: () => (tf().scale || 1) * (tf().sy || 1) * 100, set: v => { tf().sy = Math.max(0.01, v / 100 / (tf().scale || 1)); }, min: 1, max: 400, unit: '%', def: 100 });
  toggle(s, 'Uniform scale', '', uni, v => { edit(() => { if (v) { delete tf().free; delete tf().sy; } else tf().free = true; }); again(); });
  const two = el('div', 'pu-two'); s.appendChild(two); num(two, { l: 'Position X', noSlider: true, get: () => Math.round((tf().x || 0) * W()), set: v => { tf().x = v / W(); }, min: -6000, max: 6000 }); num(two, { l: 'Position Y', noSlider: true, get: () => -Math.round((tf().y || 0) * H()), set: v => { tf().y = -v / H(); }, min: -6000, max: 6000 });
  num(s, { l: 'Rotate', get: () => tf().rot || 0, set: v => { tf().rot = v; }, min: -180, max: 180, step: 0.1, jump: 1, dec: 2, unit: '°', def: 0 });
  const al = el('div', 'pu-al'); for (const k in AL) { const q = el('button', '', icon(`<path d="${AL[k]}"/>`)); q.title = ALN[k]; q.setAttribute('aria-label', 'Align ' + ALN[k]); q.onclick = () => edit(() => align(it(), A.kind, k)); al.appendChild(q); } s.appendChild(al);
  const fl = el('div', 'pu-btns'); for (const [n, f] of [['Turn 90°', () => { tf().rot = ((tf().rot || 0) + 270) % 360 - 180; }], ['Mirror', () => { tf().flip = !tf().flip; }], ['Flip', () => { tf().flipV = !tf().flipV; }], ...(A.kind === 'clip' ? [[it().fit === 'fill' ? 'Fit' : 'Fill screen', () => { it().fit = it().fit === 'fill' ? 'fit' : 'fill'; }]] : [])]) { const q = el('button', '', n); q.onclick = () => { edit(f); again(); }; fl.appendChild(q); } const cr = el('button', '', 'Crop'); cr.onclick = () => runTool('crop', 'ok'); fl.appendChild(cr); s.appendChild(fl);
  const bl = section(b, { t: 'Blend', kf: true, reset: () => { edit(() => { it().opacity = 1; it().blend = 'none'; }); again(); } }); pickList(bl, 'Mode', BLENDS, () => it().blend || 'none', k => edit(() => { it().blend = k; })); num(bl, { l: 'Opacity', get: () => (it().opacity ?? 1) * 100, set: v => { it().opacity = v / 100; }, min: 0, max: 100, unit: '%', def: 100 });
  if (A.kind === 'clip') note(bl, 'A mode mixes this clip with what lies under it. It is seen best on an overlay.');
  if (it().type !== 'image') tickRow(b, A, 'Stabilize', 'Measures the shake of the hand and takes it away. The picture is made 8 % larger for that.', () => !!it().stab, () => runTool('stabilize', 'ok'));
  qualityRow(b, A, again); // 🔒 Dec 25 2026 (owner 13:00): panelmore.js
  const nz = section(b, { t: 'Reduce image noise', on: () => !!(it().gr && it().gr.dn), set: q => { if (q && !gradeReady()) return toast('This device cannot do this'); edit(() => { it().gr = { ...it().gr, dn: q ? 50 : 0 }; }); again(); }, open: !!(it().gr && it().gr.dn) }); num(nz, { l: 'Strength', get: () => (it().gr && it().gr.dn) || 0, set: v => { it().gr = { ...it().gr, dn: v }; }, min: 0, max: 100 }); note(nz, 'Smooths the grain of dark videos and keeps the edges sharp.');
  removeRow(b, A, again); lightRow(b, A, again);
  const rf = section(b, { t: 'Auto reframe', on: () => !!(it().vis && it().vis.reframe), set: () => runTool('reframe', 'ok'), open: false }); note(rf, 'Keeps the person in the middle when a wide video becomes a tall one.');
  flickerRow(b, A, again); moveRow(b, A, again); cameraRow(b, A, again);
  const mb = section(b, { t: 'Motion blur', on: () => (it().mblur || 0) > 0.01, set: q => { edit(() => { it().mblur = q ? 0.4 : 0; }); again(); }, open: (it().mblur || 0) > 0.01, reset: () => { edit(() => { it().mblur = 0; it().mblurAng = 0; }); again(); } }); num(mb, { l: 'Blur', get: () => (it().mblur || 0) * 100, set: v => { it().mblur = v / 100; }, min: 0, max: 100 }); num(mb, { l: 'Direction', get: () => it().mblurAng || 0, set: v => { it().mblurAng = v; }, min: 0, max: 180, unit: '°' });
  soon(b, ['AI expand', 'AI remix', 'Lip sync']);
  const cv = section(b, { t: 'Canvas', reset: () => { edit(P => { P.bgMode = 'color'; P.bg = '#000000'; }); again(); } }), md = () => (S.P.bgMode === 'blur' ? 'blur' : (S.P.bg || '#000000') === '#000000' ? 'none' : 'color'); pickList(cv, '', { none: 'None', color: 'Color', blur: 'Blur' }, md, k => { edit(P => { P.bgMode = k === 'blur' ? 'blur' : 'color'; if (k === 'none') P.bg = '#000000'; if (k === 'color' && (P.bg || '#000000') === '#000000') P.bg = '#ffffff'; }); again(); });
  if (md() === 'color') { const c = el('div', 'pu-row', '<span class="pu-l">Color</span><input type="color" aria-label="Canvas colour">'), q = c.querySelector('input'); q.value = S.P.bg; q.oninput = () => { S.P.bg = q.value; player.refresh(); }; q.onchange = () => edit(P => { P.bg = q.value; }); cv.appendChild(c); } note(cv, 'The empty space around the picture, for the whole video.');
}
const V = it => (it.vis = { ...it.vis });
async function model() { toast('Loading person detection…', 9000); try { await loadSeg(); toast('Ready', 600); return true; } catch (e) { toast('Could not load person detection. Check the internet and try again'); return false; } }
function bg(b, A, again) {
  const it = A.it, v = () => it().vis || {}, k = () => it().key || {}; const late = () => setTimeout(() => player.refresh(), 600);
  const a = section(b, { t: 'Auto removal', on: () => !!v().cut, set: async q => { if (q && !(await model())) return; edit(() => { V(it()).cut = q; if (q) it().vis.blur = false; }); late(); again(); } }); note(a, 'Finds the person and takes the background away. Runs on your device.');
  const bb = section(b, { t: 'Background blur', on: () => !!v().blur, set: async q => { if (q && !(await model())) return; edit(() => { V(it()).blur = q; if (q) it().vis.cut = false; }); late(); again(); }, open: !!v().blur }); num(bb, { l: 'Blur', get: () => (v().blurAmt ?? 0.6) * 100, set: x => { V(it()).blurAmt = x / 100; }, min: 0, max: 100 });
  const c = section(b, { t: 'Custom removal', open: false }), q = el('button', 'pu-btn', 'Paint what stays'); q.onclick = () => { edit(() => { it().masks = [...(it().masks || []), { k: 'brush', x: 0, y: 0, r: 0, w: 1, h: 1, f: 4, b: 14, s: [] }]; it().maskOff = false; }); tab = 'Mask'; A.again(); }; c.appendChild(q); note(c, 'Opens the brush mask: paint over the part you want to keep.');
  const h = section(b, { t: 'Chroma key', on: () => !!k().on, set: x => { if (x && !gradeReady()) return toast('This device cannot do this'); edit(() => { it().key = { amt: 20, sha: 0, fea: 0, cle: 0, c: guess(it()) || [0, 200, 60], ...it().key, on: x }; }); again(); }, reset: () => { edit(() => { it().key = { ...it().key, amt: 20, sha: 0, fea: 0, cle: 0 }; }); again(); } });
  const r = el('div', 'pu-row', `<span class="pu-l">Color picker</span><button class="pu-col" style="background:rgb(${(k().c || [0, 200, 60]).join()})" aria-label="Key colour"></button><button class="pu-i" aria-label="Pick a colour">${IC.pick}</button>`); for (const x of r.querySelectorAll('button')) x.onclick = () => pickColor(h, it(), col => { edit(() => { it().key = { amt: 20, sha: 0, fea: 0, cle: 0, ...it().key, on: true, c: col }; }); again(); }, 'Tap the background colour'); h.appendChild(r);
  const set = n => x => { it().key = { c: [0, 200, 60], ...it().key, [n]: x }; }; num(h, { l: 'Intensity', get: () => k().amt ?? 20, set: set('amt'), min: 0, max: 100, def: 20 }); num(h, { l: 'Shadow', get: () => k().sha || 0, set: set('sha'), min: 0, max: 100 }); num(h, { l: 'Feather edge', get: () => k().fea || 0, set: set('fea'), min: 0, max: 100 }); num(h, { l: 'Clean up edge', get: () => k().cle || 0, set: set('cle'), min: 0, max: 100 }); note(h, 'For videos made in front of a green or blue cloth.');
}
/** the colour most seen along the edge of the picture: usually the cloth */
function guess(it) {
  const e = player.frameOf(it), w = e && (e.videoWidth || e.naturalWidth); if (!w) return null; const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d', { willReadFrequently: true }); try { x.drawImage(e, 0, 0, 64, 64); } catch (z) { return null; } const d = x.getImageData(0, 0, 64, 64).data, B = new Map();
  for (let y = 0; y < 64; y++) for (let q = 0; q < 64; q++) { if (y > 5 && q > 5 && q < 58) continue; const i = (y * 64 + q) * 4, r = d[i], g = d[i + 1], b = d[i + 2], s = Math.max(r, g, b) - Math.min(r, g, b); if (s < 50) continue; const k = [r, g, b].map(v => v >> 5).join(), o = B.get(k) || [0, 0, 0, 0]; o[0] += r; o[1] += g; o[2] += b; o[3]++; B.set(k, o); }
  const t = [...B.values()].sort((a, b) => b[3] - a[3])[0]; return t && t[3] > 40 ? t.slice(0, 3).map(v => Math.round(v / t[3])) : null;
}
function retouch(b, A) {
  const it = A.it, v = () => it().vis || {}, go = () => setTimeout(() => player.refresh(), 300); const s = section(b, { t: 'Skin', on: () => !!v().retouch, set: q => { edit(() => { V(it()).retouch = q; }); go(); }, reset: () => { edit(() => { Object.assign(V(it()), { smooth: 0.6, white: 0.4 }); }); A.again(); go(); } });
  num(s, { l: 'Smooth', get: () => (v().smooth ?? 0.6) * 100, set: x => { Object.assign(V(it()), { smooth: x / 100, retouch: true }); }, min: 0, max: 100, done: go }); num(s, { l: 'Whitening', get: () => (v().white ?? 0.4) * 100, set: x => { Object.assign(V(it()), { white: x / 100, retouch: true }); }, min: 0, max: 100, done: go }); note(s, 'Works only on skin: eyes, hair, clothes and background stay as they are.');
  faceRows(b, A, () => A.again());
}
