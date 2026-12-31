// 🔒 Dec 31 2026 14:50 (owner's recording and pictures: our Adjust page crossed out, the row with one slider circled). Own file, phone only; the computer keeps filteradjust.js.
// Filters · Adjust · Video quality always stand together. Adjust = Smart | Customize, one row of round icons, ONE slider under it, Reset and Apply to all; the sheet
// begins under the play bar, so play, undo and the whole picture stay in sight. The same numbers as on the computer (it.gr).
import { S, change, layout, findItem } from './store.js';
import { el, num, edit, now, clearLive, note } from './pui.js';
import { waiting } from './fxpiece.js';
import { ROWS, hsl, curves, wheel, basic, matchOf } from './paneladjust.js';
import { lookAt, autoValues, corrValues } from './autolook.js';
import { gradeReady } from './grade.js';
import { G, I } from './filteradjust.js';
import { toast } from './tools.js';

export const phone = () => !matchMedia('(min-width:900px)').matches;
const TAB = { Filters: 'filter', Adjust: 'adjust' }, cp = v => JSON.parse(JSON.stringify(v));
/** the main video under the white line: Smart and Video quality look at one video */
export const under = () => { const L = layout(S.P), l = L.find(x => S.t < x.end - 1e-3) || L[L.length - 1]; return l && l.clip; };
let made = {}, home = null;
/** a tap on a tab: a filter and an adjustment are two pieces on the timeline; the one made a moment ago comes back */
export function tabItem(it, tab) {
  if (it.kind !== 'fx') return it; const k = TAB[tab]; if (!k) return it; if (home !== S.P.id) { made = {}; home = S.P.id; }
  made[it.fxk] = it.id; if (it.fxk === k) return it; const old = made[k] && findItem(made[k]); return old || waiting(k);
}
export const freshLook = () => { made = {}; };
/** the sheet begins where the play bar ends */
export function sheetHeight() { const b = document.querySelector('#editor .pbar'), r = b && b.getBoundingClientRect(); if (r && r.height) document.documentElement.style.setProperty('--lsh', Math.max(300, Math.round(innerHeight - r.bottom)) + 'px'); }

const NAME = { bri: 'Brightness', par: 'Grain', sh: 'Shadow' }, ORDER = ['bri', 'con', 'sat', 'exp', 'shp', 'cla', 'hi', 'sh', 'wt', 'bk', 'temp', 'tint', 'fade', 'vig', 'par'];
const ROW = new Map(ROWS.flatMap(([, r]) => r).map(r => [r[0], r]));
let cur = 'bri', side = 'Customize';
export function lookAdjust(it0, b) {
  if (!gradeReady()) return note(b, 'This device cannot show colour adjustments. Try Chrome on another phone or computer.');
  const it = () => now(it0.id) || it0, g = () => it().gr || {}, off = () => g().off || {}, put = o => { it().gr = { ...it().gr, ...o }; }, one = () => (it0.kind === 'fx' ? under() : it()), cg = () => (one() && one().gr) || {}, A = { it };
  const T = {}, smart = (k, n, f) => { T[k] = { n, smart: true, on: () => !!(cg()[k] && cg()[k].on), tap() {
    const c = one(); if (!c) return; if (this.on()) { edit(() => { c.gr = { ...c.gr, [k]: { ...c.gr[k], on: false } }; }); return toast(n + ' off'); }
    const e = lookAt(c); if (!e) return toast('Move the white line onto the video'); const v = f(e); if (!Object.keys(v).length) return toast(k === 'corr' ? 'The colours are already right' : 'The picture is already good'); edit(() => { c.gr = { ...c.gr, [k]: { on: true, amt: 100, v } }; });
  }, show: h => { if (T[k].on()) num(h, { a: n, get: () => (cg()[k] || {}).amt ?? 100, set: v => { const c = one(); c.gr = { ...c.gr, [k]: { ...c.gr[k], amt: v } }; }, min: 0, max: 100, def: 100 }); else idle(h); } }; };
  smart('auto', 'Auto adjust', autoValues); T.match = { n: 'Color match', smart: true, on: () => !!(one() && one().adj && one().adj.match), tap: () => one() && matchOf(one()), show: idle }; smart('corr', 'Color correction', corrValues);
  for (const k of ORDER) { const [, n, mn, mx, gr] = ROW.get(k); T[k] = { n: NAME[k] || n, on: () => !!g()[k] && !off().adj, show: h => num(h, { a: NAME[k] || n, get: () => g()[k] || 0, set: v => put({ [k]: v, off: { ...off(), adj: false } }), min: mn, max: mx, def: 0, grad: gr }) }; }
  const page = f => (h, again) => f(h, A, again, g, put);
  T.hsl = { n: 'HSL', on: () => !!g().hsl, show: page(hsl) }; T.cv = { n: 'Curves', on: () => !!g().cv, show: page(curves) }; T.wh = { n: 'Color wheel', on: () => !!g().wh, show: page(wheel) };
  T.lut = { n: 'LUT', on: () => !!g().lut && !off().lut, show: (h, again) => basic(h, A, again, g, put, 'lut') };
  function idle(h) { h.appendChild(el('div', 'ls-0', '<input type="range" disabled value="0" aria-label="Choose one first">')); }

  b.classList.add('ls'); const sub = el('div', 'fp-sub'), row = el('div', 'fp-icons ls-r'), host = el('div', 'pu ls-t'), foot = el('div', 'ls-f'), bt = {}; b.append(sub, row, host, foot); if (!T[cur]) cur = 'bri';
  const dots = () => { for (const k in bt) { bt[k].classList.toggle('a', k === cur); bt[k].classList.toggle('ch', T[k].on()); } };
  const show = () => { clearLive(); host.innerHTML = ''; host.classList.toggle('one', !['hsl', 'cv', 'wh', 'lut'].includes(cur)); T[cur].show(host, () => { if (host.isConnected) show(); }); dots(); };
  const sides = () => [...sub.children].forEach(q => q.classList.toggle('a', q.textContent === side));
  for (const n of ['Smart', 'Customize']) { const q = el('button', '', n); q.onclick = () => { side = n; sides(); row.scrollTo({ left: n === 'Smart' ? 0 : bt.bri.offsetLeft - row.offsetLeft - 14, behavior: 'smooth' }); }; sub.appendChild(q); }
  for (const k in T) { if (k === 'bri') row.appendChild(el('u', '')); const q = el('button', 'fp-ic', `<span class="c">${I(G[k])}</span>${T[k].n}<i></i>`); q.dataset.k = k; q.onclick = async () => { cur = k; if (T[k].smart) await T[k].tap(); show(); }; bt[k] = q; row.appendChild(q); }
  row.addEventListener('scroll', () => { const n = row.scrollLeft < 90 ? 'Smart' : 'Customize'; if (n !== side) { side = n; sides(); } }, { passive: true });
  for (const e of ['change', 'pointerup', 'click']) host.addEventListener(e, () => setTimeout(dots, 60));
  const rs = el('button', '', I('<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/>') + 'Reset'), al = el('button', '', I('<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v6c0 1.7 3.400 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12v6c0 1.7 3.400 3 7.5 3s7.5-1.3 7.5-3v-6"/>') + 'Apply to all'); foot.append(rs, al);
  const keep = q => { const o = {}; for (const k of ['hq', 'dn', 'mask']) if (q && q[k]) o[k] = q[k]; return o; };
  rs.onclick = () => { edit(() => { const x = it(), c = one(); x.gr = keep(x.gr); if (c && c !== x && c.gr) { c.gr = { ...c.gr }; delete c.gr.auto; delete c.gr.corr; } for (const q of new Set([x, c])) if (q && q.adj) { for (const k of ['br', 'ct', 'sat', 'warm', 'hl', 'fade', 'sharp', 'vig', 'blur']) q.adj[k] = 0; delete q.adj.match; } }); toast('Adjust is back to normal'); show(); };
  al.onclick = () => { // a piece: over the whole video; a clip: the same numbers for every clip
    if (it0.kind === 'fx') { const x = now(it0.id), L = layout(S.P); if (!x) return toast('Change something first'); change(() => { x.start = 0; x.in = 0; x.out = +L[L.length - 1].end.toFixed(4); }); return toast('Now on the whole video'); }
    const m = cp(g()); for (const k of ['hq', 'dn', 'mask']) delete m[k]; edit(() => { for (const c of [...S.P.clips, ...S.P.overlays]) if (c.id !== it().id && c.media) c.gr = { ...cp(m), ...keep(c.gr) }; }); toast('Applied to all clips');
  };
  show(); sides(); requestAnimationFrame(() => { if (side === 'Customize' && bt[cur]) row.scrollLeft = T[cur].smart ? 0 : cur === 'bri' ? 0 : bt[cur].offsetLeft - row.clientWidth / 2 + 30; });
}
