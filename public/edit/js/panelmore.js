// 🔒 Dec 25 2026 (owner 13:00). Own file. The rows that were marked SOON: Enhance quality · AI remove · Relight · Remove flickers · AI movement ·
// Camera tracking · Smooth slow-mo · Auto styles · Face shape · Eyes, nose, mouth · Makeup · Body · Hair · and Tracking for texts, stickers and overlays.
import { S, layout, clipDur, media } from './store.js';
import * as player from './player.js';
import { el, num, section, note, edit, toggle, now, pickList } from './pui.js';
import { toast, openPanel } from './tools.js';
import { FACE, PARTS, BODY, MAKEUP, HAIR, STYLES, loadFace } from './facefx.js';
import { loadSeg } from './vision.js';
import { vfxReady } from './vfx.js';
import { gradeReady } from './grade.js';
import { showMask, hideMask } from './maskstage.js';
import { MOVES } from './clipmove.js';
import { followPoint, measureFlicker } from './track.js';
import { makeSmooth, dropSmooth, canSlow } from './slowmo.js';
import { rateOf } from './speedcurve.js';

const vis = it => (it.vis = { ...it.vis }), late = (n = 500) => setTimeout(() => player.refresh(), n), startOf = it => { const l = layout(S.P).find(x => x.clip.id === it.id); return l ? l.start : it.start || 0; };
const pc = q => Math.round(q * 100) + '%';
async function need(face, person) { if (!vfxReady()) { toast('This device cannot do this'); return false; } toast('Getting ready… (slower the first time)', 60000); try { if (person || face) await loadSeg(); if (face) await loadFace(loadSeg()); toast('Ready', 500); return true; } catch (e) { toast('Could not load it. Check the internet and try again'); return false; } }
const chips = (b, L, cur, pick, cls = '') => { const g = el('div', 'pm-g ' + cls); for (const [k, n] of L) { const t = el('button', k === cur() ? 'a' : '', n); t.onclick = () => pick(k); g.appendChild(t); } b.appendChild(g); return g; };
const dots = (b, L, cur, pick) => { const g = el('div', 'pm-c'); for (const c of L) { const t = el('button', c === cur() ? 'a' : ''); t.style.background = c; t.setAttribute('aria-label', 'Colour ' + c); t.onclick = () => pick(c); g.appendChild(t); } const i = el('input'); i.type = 'color'; i.value = cur() || L[0]; i.setAttribute('aria-label', 'Own colour'); i.onchange = () => pick(i.value); g.appendChild(i); b.appendChild(g); };
/** one job at a time, with a stop button */
function job(b, label, run) { const r = el('div', 'pm-job', `<i></i><span>${label}…</span><b>0%</b><button>Stop</button>`); b.appendChild(r); let off = false; r.querySelector('button').onclick = () => { off = true; }; return run(p => { r.querySelector('b').textContent = pc(Math.min(1, p)); r.querySelector('i').style.width = pc(Math.min(1, p)); }, () => off || !r.isConnected).finally(() => r.remove()); }

export function qualityRow(b, A, again) {
  const g = () => A.it().gr || {}; const s = section(b, { t: 'Enhance quality', on: () => !!g().hq, set: q => { if (q && !gradeReady()) return toast('This device cannot do this'); edit(() => { A.it().gr = { ...g(), hq: q ? 50 : 0 }; }); again(); }, open: !!g().hq });
  num(s, { l: 'Strength', get: () => g().hq || 0, set: v => { A.it().gr = { ...g(), hq: v }; }, min: 0, max: 100 }); note(s, 'Takes away the grain and brings back sharp edges and fine lines. A very blurred video stays soft.');
}
let erase = false, size = 14;
export function removeRow(b, A, again) {
  const L = () => (A.it().vis && A.it().vis.rm) || [], has = () => L().some(m => m.s && m.s.length); const s = section(b, { t: 'AI remove', id: 'v-rm', on: () => L().length > 0, set: q => { edit(() => { vis(A.it()).rm = q ? [{ k: 'brush', x: 0, y: 0, r: 0, w: 1, h: 1, f: 0, b: size, s: [] }] : undefined; if (!q) delete A.it().vis.rm; }); if (!q) hideMask(); again(); }, open: L().length > 0 });
  if (!L().length) return note(s, 'Paint over a thing, a word or a mark and it disappears.'); const host = el('div'); s.appendChild(host); chips(host, [['b', 'Brush'], ['e', 'Eraser']], () => (erase ? 'e' : 'b'), k => { erase = k === 'e'; again(); }, 'two');
  num(host, { l: 'Brush size', get: () => L()[0].b || size, set: v => { size = v; L()[0].b = v; }, min: 2, max: 60, def: 14 }); const c = el('button', 'pu-btn', 'Clear'); c.onclick = () => { edit(() => { vis(A.it()).rm = [{ ...L()[0], s: [] }]; }); late(200); again(); }; host.appendChild(c);
  note(host, has() ? 'Paint more, or erase what was too much.' : 'Paint on the preview, a little wider than the thing.'); note(host, 'Best on walls, sky, ground, water and blurred backgrounds. The place stays the same during the clip.'); requestAnimationFrame(() => { if (host.isConnected && L().length) showMask({ it: A.it, kind: A.kind, start: A.start, list: L, cur: () => 0, erase: () => erase, host, done: () => { edit(() => { vis(A.it()).rm = JSON.parse(JSON.stringify(L())); }); late(150); } }); });
}
const LIGHTS = { left: ['Left', 0.08, 0.35, '#fff3e0', 70, 35], right: ['Right', 0.92, 0.35, '#fff3e0', 70, 35], top: ['Top', 0.5, 0.05, '#ffffff', 70, 40], window: ['Window', 0.1, 0.2, '#e3f0ff', 65, 25], sunset: ['Sunset', 0.95, 0.55, '#ff9a4a', 80, 35], candle: ['Candle', 0.5, 0.95, '#ffae57', 75, 55], blue: ['Blue', 0.05, 0.5, '#4d8dff', 85, 50], pink: ['Pink', 0.95, 0.45, '#ff5ca8', 85, 45], stage: ['Stage', 0.5, 0.15, '#ffffff', 90, 75], green: ['Neon', 0.05, 0.6, '#39e6a0', 85, 50] };
export function lightRow(b, A, again) {
  const l = () => A.it().vis && A.it().vis.light; const put = o => { vis(A.it()).light = { ...l(), ...o }; }; const s = section(b, { t: 'Relight', id: 'v-light', on: () => !!l(), set: q => { if (q && !vfxReady()) return toast('This device cannot do this'); edit(() => { if (q) put({ n: 'left', x: 0.08, y: 0.35, c: '#fff3e0', amt: 70, amb: 35, r: 60 }); else delete vis(A.it()).light; }); late(150); again(); }, open: !!l(), reset: l() ? () => { edit(() => { const k = LIGHTS[l().n] || LIGHTS.left; put({ x: k[1], y: k[2], c: k[3], amt: k[4], amb: k[5], r: 60 }); }); late(150); again(); } : null });
  if (!l()) return note(s, 'Puts a new lamp in the picture. You choose where it stands and its colour.'); const go = () => late(60);
  chips(s, Object.entries(LIGHTS).map(([k, v]) => [k, `<i style="background:radial-gradient(circle at ${v[1] * 100}% ${v[2] * 100}%,${v[3]},#1a1a1a 85%)"></i>${v[0]}`]), () => l().n, k => { const v = LIGHTS[k]; edit(() => put({ n: k, x: v[1], y: v[2], c: v[3], amt: v[4], amb: v[5] })); go(); again(); }, 'li');
  num(s, { l: 'Light', get: () => l().amt, set: v => put({ amt: v }), min: 0, max: 100, done: go }); num(s, { l: 'Room dark', get: () => l().amb, set: v => put({ amb: v }), min: 0, max: 100, done: go }); num(s, { l: 'Reach', get: () => l().r, set: v => put({ r: v }), min: 10, max: 100, done: go }); num(s, { l: 'Left / right', get: () => l().x * 100, set: v => put({ x: v / 100 }), min: 0, max: 100, done: go }); num(s, { l: 'Up / down', get: () => l().y * 100, set: v => put({ y: v / 100 }), min: 0, max: 100, done: go });
  dots(s, ['#ffffff', '#fff3e0', '#ffd08a', '#ff9a4a', '#ff5ca8', '#b06bff', '#4d8dff', '#39e6a0'], () => l().c, c => { edit(() => put({ c })); go(); again(); }); toggle(s, 'Only the person', 'The background keeps its own light.', () => !!l().who, async v => { if (v && !(await need(false, true))) return; edit(() => put({ who: v })); late(); });
}
export function flickerRow(b, A, again) {
  if (A.it().type === 'image') return; const f = () => A.it().flk; const s = section(b, { t: 'Remove flickers', id: 'v-flk', on: () => !!(f() && f().on), set: async q => { if (!q) { edit(() => { A.it().flk = { ...f(), on: false }; }); return again(); } if (f() && f().g && f().a <= A.it().in + 0.01 && f().a + f().g.length * f().step >= A.it().out - 0.1) { edit(() => { A.it().flk = { ...f(), on: true }; }); return again(); } const r = await job(s, 'Measuring the light', st => measureFlicker(A.it(), st)); if (!r) return toast('Could not read the video'); edit(() => { A.it().flk = r; }); toast(r.amt < 0.6 ? 'This clip hardly flickers' : 'Flicker removed'); again(); }, open: !!(f() && f().on) }); note(s, 'For lamps and screens that blink in the video. Makes every picture equally bright.');
}
export function moveRow(b, A, again) {
  const c = () => A.it().cmv || { k: 'none', a: 0.6 }; const s = section(b, { t: 'AI movement', id: 'v-cmv', on: () => c().k !== 'none', set: q => { edit(() => { if (q) A.it().cmv = { k: 'pushin', a: 0.6 }; else delete A.it().cmv; }); again(); }, open: c().k !== 'none' });
  chips(s, Object.entries(MOVES), () => c().k, k => { edit(() => { if (k === 'none') delete A.it().cmv; else A.it().cmv = { a: c().a, k }; }); again(); if (k !== 'none') A.play(A.start(), Math.min(5, clipDur(A.it()))); }); if (c().k !== 'none') num(s, { l: 'Strength', get: () => (c().a ?? 0.6) * 100, set: v => { A.it().cmv = { ...c(), a: v / 100 }; }, min: 5, max: 100, unit: '%', def: 60 }); note(s, 'The camera moves by itself during the whole clip. Good for photos and still shots.');
}
/** a picture of the clip: a tap says what to follow */
function choose(b, it, onPick) {
  const old = b.querySelector('.pu-pick'); if (old) return old.remove(); const src = player.frameOf(it), w0 = src && (src.videoWidth || src.naturalWidth); if (!w0) return toast('Move the playhead onto the clip'); const w = 480, h = Math.round(w * (src.videoHeight || src.naturalHeight) / w0), box = el('div', 'pu-pick', `<canvas width="${w}" height="${h}"></canvas><small>Tap the thing to follow</small>`), c = box.querySelector('canvas'), t = src.currentTime || 0; c.getContext('2d').drawImage(src, 0, 0, w, h);
  c.onclick = e => { const r = c.getBoundingClientRect(), p = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; box.remove(); onPick(p, t); }; b.appendChild(box); box.scrollIntoView({ block: 'nearest' });
}
export function cameraRow(b, A, again) {
  if (A.it().type === 'image') return; const c = () => A.it().cam; const pick = () => choose(s, A.it(), async (p, t) => { player.pause(); const r = await job(s, 'Following', (st, off) => followPoint(A.it(), p, t, st, off)); if (!r) return toast('Stopped'); edit(() => { A.it().cam = { z: 1.4, k: 1, ...c(), p: r }; }); toast(r.lost > 0.35 ? 'It was hard to follow. Try a clearer spot' : 'The camera follows it now'); again(); });
  const s = section(b, { t: 'Camera tracking', id: 'v-cam', on: () => !!c(), set: q => { if (q) return pick(); edit(() => { delete A.it().cam; }); again(); }, open: !!c() }); if (c()) { num(s, { l: 'Zoom', get: () => c().z * 100, set: v => { A.it().cam = { ...c(), z: v / 100 }; }, min: 100, max: 300, unit: '%', def: 140 }); num(s, { l: 'How closely', get: () => (c().k ?? 1) * 100, set: v => { A.it().cam = { ...c(), k: v / 100 }; }, min: 10, max: 100, def: 100 }); const q = el('button', 'pu-btn', 'Follow something else'); q.onclick = pick; s.appendChild(q); } note(s, 'Tap a face, a car, a ball … and the camera keeps it in the middle. Choose a spot with a clear shape.');
}
export function smoothRow(b, A, again) {
  if (A.kind === 'audio' || A.it().type === 'image') return; const slow = () => { const it = A.it(), d = clipDur(it); let m = 9; for (let i = 0; i <= 20; i++) m = Math.min(m, rateOf(it, d * i / 20)); return m; }; const s = section(b, { t: 'Smooth slow-mo', id: 's-slow', on: () => !!A.it().slowm, set: async q => {
    if (!q) { dropSmooth(A.it()); return again(); } if (!canSlow()) return toast('This device cannot do this'); if (A.it().reverse) return toast('Turn Reverse off first'); const r = slow(); if (r > 0.92) return toast('Make the clip slower first'); if (A.it().out - A.it().in > 40) return toast('Use a part shorter than 40 seconds'); player.pause();
    const n = Math.max(2, Math.min(8, Math.round(1 / r + 0.2))), z = await job(s, 'Making new pictures', (st, off) => makeSmooth(A.it(), n, st, off)); if (z !== true) return toast({ off: 'Stopped', device: 'This device cannot do this', open: 'Could not read the video' }[z] || 'It did not work. Try a shorter part'); toast(`Smooth now: ${n} pictures from each one`); again(); } }); note(s, 'Makes new pictures between the real ones, so a slow clip does not stutter. First set the speed, then switch this on.');
}
const slide = (h, L, get, put, go) => { for (const [k, n] of Object.entries(L)) num(h, { l: n, get: () => (get()[k] || 0) * 100, set: v => put(k, v / 100), min: L === BODY ? 0 : -100, max: 100, def: 0, done: go }); };
export function faceRows(b, A, again) {
  const v = () => A.it().vis || {}, go = () => late(120), ready = (p = false) => need(true, p), set = (g, k, x) => { vis(A.it())[g] = { ...v()[g], [k]: x }; };
  const st = section(b, { t: 'Auto styles', id: 'r-style', open: true }); chips(st, Object.entries(STYLES).map(([k, s]) => [k, s.n]), () => v().style || 'none', async k => { if (k !== 'none' && !(await ready())) return; edit(() => { const q = vis(A.it()), s = STYLES[k]; if (k === 'none') { for (const n of ['style', 'face', 'mk', 'retouch']) delete q[n]; } else Object.assign(q, { style: k, retouch: true, smooth: s.smooth, white: s.white, face: { ...s.face }, mk: JSON.parse(JSON.stringify(s.mk)) }); }); late(200); again(); });
  const grp = (t, id, L, key) => { const on = () => Object.values(v()[key] || {}).some(x => Math.abs(x) > 0.005 && true) && Object.keys(L).some(k => Math.abs((v()[key] || {})[k] || 0) > 0.005); const s = section(b, { t, id, open: on(), reset: () => { edit(() => { for (const k in L) set(key, k, 0); }); go(); again(); } }); let ok = on(); slide(s, L, () => v()[key] || {}, (k, x) => { set(key, k, x); if (!ok) { ok = true; ready(key === 'body').then(r => { if (r) late(100); }); } }, go); return s; };
  grp('Face shape', 'r-face', FACE, 'face'); grp('Eyes, nose, mouth', 'r-parts', PARTS, 'face');
  const m = section(b, { t: 'Makeup', id: 'r-mk', open: false, reset: () => { edit(() => { delete vis(A.it()).mk; }); go(); again(); } }); for (const [k, [n, C]] of Object.entries(MAKEUP)) { const o = () => (v().mk || {})[k] || { c: C[0], a: 0 }; let ok = false; num(m, { l: n, get: () => o().a * 100, set: x => { set('mk', k, { ...o(), a: x / 100 }); if (!ok) { ok = true; ready().then(r => { if (r) late(100); }); } }, min: 0, max: 100, def: 0, done: go }); dots(m, C, () => o().c, async c => { if (!(await ready())) return; edit(() => set('mk', k, { c, a: o().a || 0.6 })); go(); again(); }); }
  note(grp('Body', 'r-body', BODY, 'body'), 'Works best when the whole person is seen and stands alone. Straight lines close to the body bend a little.');
  const hr = () => v().hair || { c: HAIR[0], a: 0 }, h = section(b, { t: 'Hair', id: 'r-hair', open: hr().a > 0, reset: () => { edit(() => { delete vis(A.it()).hair; }); go(); again(); } }); dots(h, HAIR, () => (hr().a ? hr().c : ''), async c => { if (!(await ready(true))) return; edit(() => { vis(A.it()).hair = { c, a: hr().a || 0.7 }; }); late(); again(); }); num(h, { l: 'Strength', get: () => hr().a * 100, set: x => { vis(A.it()).hair = { ...hr(), a: x / 100 }; }, min: 0, max: 100, done: go }); note(h, 'Colours the hair. On black hair the change is soft, as with real dye.');
}
/** Tracking for a text, sticker or overlay: it moves with a thing in the video under it */
export function trackPanel(item) {
  const id = item.id, it = () => now(id) || item; openPanel('track', 'Tracking', b => {
    b.className = 'pb pu'; const draw = () => {
      b.innerHTML = ''; const under = () => { const o = it(), l = layout(S.P).filter(q => S.t >= q.start && S.t < q.end).pop(); return l && l.clip.type !== 'image' && l.clip.id !== o.id ? l.clip : null; }; const s = section(b, { t: 'Follow a thing', on: () => !!it().trk, set: q => { if (q) return pick(); edit(() => { delete it().trk; }); draw(); } });
      const pick = () => { const c = under(); if (!c) return toast('Move the playhead onto a video clip'); choose(s, c, async (p, t) => { player.pause(); const r = await job(s, 'Following', (st, off) => followPoint(c, p, t, st, off)); if (!r) return toast('Stopped'); edit(() => { it().trk = { clip: c.id, p: r, t0: +S.t.toFixed(3) }; }); toast(r.lost > 0.35 ? 'It was hard to follow. Try a clearer spot' : 'It moves with it now'); draw(); }); };
      if (it().trk) { const q = el('button', 'pu-btn', 'Follow something else'); q.onclick = pick; s.appendChild(q); } note(s, 'First put it where it belongs, then tap the thing in the picture. It keeps the same distance and moves along.');
    }; draw();
  });
}
