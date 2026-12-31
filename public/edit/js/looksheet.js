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
import { toast, hooks } from './tools.js';
import { job } from './panelmore.js'; import { analyze } from './stabilize.js'; import { makeSmooth, dropSmooth, canSlow } from './slowmo.js'; import { measureFlicker } from './track.js'; import { rateOf } from './speedcurve.js'; import { clipDur, media } from './store.js'; import * as player from './player.js';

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
  const rs = el('button', '', I('<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/>') + 'Reset'), al = el('button', '', I('<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/>') + 'Apply to all'); foot.append(rs, al);
  const keep = q => { const o = {}; for (const k of ['hq', 'dn', 'mask']) if (q && q[k]) o[k] = q[k]; return o; };
  rs.onclick = () => { edit(() => { const x = it(), c = one(); x.gr = keep(x.gr); if (c && c !== x && c.gr) { c.gr = { ...c.gr }; delete c.gr.auto; delete c.gr.corr; } for (const q of new Set([x, c])) if (q && q.adj) { for (const k of ['br', 'ct', 'sat', 'warm', 'hl', 'fade', 'sharp', 'vig', 'blur']) q.adj[k] = 0; delete q.adj.match; } }); toast('Adjust is back to normal'); show(); };
  al.onclick = () => { // a piece: over the whole video; a clip: the same numbers for every clip
    if (it0.kind === 'fx') { const x = now(it0.id), L = layout(S.P); if (!x) return toast('Change something first'); change(() => { x.start = 0; x.in = 0; x.out = +L[L.length - 1].end.toFixed(4); }); return toast('Now on the whole video'); }
    const m = cp(g()); for (const k of ['hq', 'dn', 'mask']) delete m[k]; edit(() => { for (const c of [...S.P.clips, ...S.P.overlays]) if (c.id !== it().id && c.media) c.gr = { ...cp(m), ...keep(c.gr) }; }); toast('Applied to all clips');
  };
  show(); sides(); requestAnimationFrame(() => { if (side === 'Customize' && bt[cur]) row.scrollLeft = T[cur].smart ? 0 : cur === 'bri' ? 0 : bt[cur].offsetLeft - row.clientWidth / 2 + 30; });
}

// ---------- Video quality (owner, Dec 31 2026 14:48: "এভাবে যেন এখানে, আর প্রত্যেকটা যেন ১০০% কাজ করে") ----------
// One row of signs, one slider with steps, one line that says what it does, Reset. The slider only shows what is really on.
const QI = { enh: '<path d="M4 20L15 9l2.5 2.500L6.5 22.500z" transform="translate(0 -2)"/><path d="M17 3v4M15 5h4M21 11v3M19.5 12.500h3M9 3v3M7.5 4.500h3"/>', aut: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.6-2-.6-1.5.2-2.6 1.7-2.600H18a3 3 0 0 0 3-3.200C20.7 7 16.9 3 12 3z"/><path d="M7.5 12h.1M9.5 8h.1M14 7.500h.1M17 11h.1" stroke-width="2.6"/>', sr: '<rect x="3" y="5" width="18" height="14"/><path d="M10 9v6M10 12.500H6.300L9.5 9M13 9v6M17 9l-3.5 3.500L17.3 15"/>' };
let qcur = 'enh';
export function lookQuality(it0, b) {
  if (!it0) return note(b, 'Add a video first.'); if (!gradeReady()) return note(b, 'This device cannot do this. Try Chrome on another phone or computer.');
  const it = () => now(it0.id) || it0, g = () => it().gr || {}, img = it().type === 'image', put = o => edit(() => { it().gr = { ...it().gr, ...o }; }), near = (v, L) => { let k = 0; L.forEach((x, i) => { if (Math.abs(x - v) < Math.abs(L[k] - v)) k = i; }); return v ? Math.max(1, k) : 0; }, N = ['Off', 'Weak', 'Standard', 'Strong'];
  const HQ = [0, 30, 55, 85], DN = [0, 30, 55, 85], AU = [0, 45, 75, 100], ST = ['', 'min', 'std', 'max'];
  const auto = i => { if (!i) return { auto: { ...g().auto, on: false } }; let v = g().auto && g().auto.v; if (!v) { const e = lookAt(it()); if (!e) return null; v = autoValues(e); if (!Object.keys(v).length) v = { con: 4, sat: 5, cla: 6 }; } return { auto: { on: true, amt: AU[i], v } }; }, autoAt = () => (g().auto && g().auto.on ? near(g().auto.amt, AU) : 0);
  const T = {
    enh: { n: 'Auto enhance', say: 'Sharper, less grain, better light and colour.', at: () => (g().enh ? g().enh : 0), set: i => { const a = auto(i); if (!a) return toast('Move the white line onto the video'); put({ hq: [0, 30, 50, 75][i], dn: [0, 20, 35, 55][i], ...a, enh: i }); } },
    hq: { n: 'Enhance quality', say: 'Brings back sharp edges and fine lines.', at: () => near(g().hq || 0, HQ), set: i => put({ hq: HQ[i], enh: 0 }) },
    dn: { n: 'Reduce image noise', say: 'Takes away the grain of dark videos.', at: () => near(g().dn || 0, DN), set: i => { edit(() => { it().gr = { ...g(), dn: DN[i], enh: 0 }; if (it().adj) it().adj.dn = 0; }); } },
    aut: { n: 'Auto adjust', say: 'Looks at the picture and sets light, contrast and colour.', at: autoAt, set: i => { const a = auto(i); if (!a) return toast('Move the white line onto the video'); put({ ...a, enh: 0 }); } },
  };
  if (!img) {
    T.stab = { n: 'Stabilize', say: 'Takes away the shake of the hand.', at: () => (it().stab ? Math.max(1, ST.indexOf(it().stab.lv || 'std')) : 0), set: async (i, h) => { if (!i) return edit(() => { delete it().stab; }); if (!it().stab) { player.pause(); const r = await job(h, 'Measuring the shake', st => analyze(it(), st)).catch(() => null); if (!r) return toast('Could not do this on this clip'); edit(() => { it().stab = r; }); } edit(() => { it().stab = { ...it().stab, lv: ST[i] }; }); } };
    T.flow = { n: 'Optical flow', say: 'Makes new pictures in between: smooth slow motion, or 60 fps at normal speed.', N: ['Off', 'On'], at: () => (it().slowm ? 1 : 0), set: async (i, h) => { if (!i) { if (it().slowm) dropSmooth(it()); return; } if (it().slowm) return; if (!canSlow()) return toast('This device cannot do this'); if (it().reverse) return toast('Turn Reverse off first'); if (it().out - it().in > 40) return toast('Use a part shorter than 40 seconds'); player.pause(); const d = clipDur(it()); let r = 9; for (let j = 0; j <= 20; j++) r = Math.min(r, rateOf(it(), d * j / 20)); const z = await job(h, 'Making new pictures', (st, stop) => makeSmooth(it(), r > 0.92 ? 2 : Math.max(2, Math.min(8, Math.round(1 / r + 0.2))), st, stop)); if (z !== true) return toast({ off: 'Stopped', device: 'This device cannot do this', open: 'Could not read the video' }[z] || 'It did not work. Try a shorter part'); toast(r > 0.92 ? 'Done. Choose 60 fps when you export' : 'The slow part is smooth now', 4000); } };
  }
  T.sr = { n: 'Super resolution', say: 'The finished video becomes larger and sharper.', N: ['Off', '2K', '4K'], at: () => ({ 1440: 1, 2160: 2 }[S.P.sr] || 0), set: i => { const v = [0, 1440, 2160][i]; edit(P => { P = S.P; if (v) { P.sr = v; if (!(it().gr && it().gr.hq)) it().gr = { ...it().gr, hq: 45, srq: 1 }; } else { delete P.sr; if (it().gr && it().gr.srq) it().gr = { ...it().gr, hq: 0, srq: 0 }; } }); if (hooks.res) hooks.res(v || 1080); if (v) toast(`Export is set to ${i > 1 ? '4K' : '2K'}. It takes longer`, 3500); } };
  if (!img) T.flk = { n: 'Remove flickers', say: 'For lamps and screens that blink in the video.', N: ['Off', 'On'], at: () => (it().flk && it().flk.on ? 1 : 0), set: async (i, h) => { if (!i) return edit(() => { it().flk = { ...it().flk, on: false }; }); player.pause(); const r = await job(h, 'Measuring the light', st => measureFlicker(it(), st)).catch(() => null); if (!r) return toast('Could not read the video'); edit(() => { it().flk = { ...r, on: true }; }); toast(r.amt < 0.6 ? 'This clip hardly flickers' : 'Flicker removed'); } };
  b.classList.add('ls', 'lq'); const row = el('div', 'fp-icons ls-r'), host = el('div', 'pu ls-t one'), foot = el('div', 'ls-f'), bt = {}; b.append(row, host, foot); if (!T[qcur]) qcur = 'enh'; let busy = false;
  const dots = () => { for (const k in bt) { bt[k].classList.toggle('a', k === qcur); bt[k].classList.toggle('ch', T[k].at() > 0); } };
  const go = async i => { if (busy) return; busy = true; host.classList.add('busy'); try { await T[qcur].set(i, host); } finally { busy = false; host.classList.remove('busy'); if (host.isConnected) show(); } };
  const show = () => { clearLive(); host.innerHTML = ''; const t = T[qcur], L = t.N || N, m = L.length - 1, s = el('div', 'lq-s', `<b>${L[t.at()]}</b><div class="lq-w"><input type="range" min="0" max="${m}" step="1" value="${t.at()}" aria-label="${t.n}">${L.map((_, i) => `<i style="left:${i / m * 100}%"></i>`).join('')}</div><div class="lq-n">${L.map((x, i) => `<button data-i="${i}">${x}</button>`).join('')}</div><p>${t.say}</p>`), r = s.querySelector('input'), p = () => { r.style.setProperty('--p', r.value / m * 100 + '%'); s.querySelector('b').textContent = L[+r.value]; s.querySelectorAll('.lq-n button').forEach((q, i) => q.classList.toggle('a', i === +r.value)); }; p(); r.oninput = p; r.onchange = () => go(+r.value); s.querySelectorAll('.lq-n button').forEach(q => { q.onclick = () => { if (busy) return; r.value = q.dataset.i; p(); go(+r.value); }; }); host.appendChild(s); dots(); };
  for (const k in T) { const q = el('button', 'fp-ic', `<span class="c">${I(QI[k] || G[k])}</span>${T[k].n}<i></i>`); q.dataset.k = k; q.onclick = () => { if (busy) return; const first = qcur !== k || !T[k].at(); qcur = k; show(); if (first && !T[k].at()) go(T[k].N ? 1 : 2); }; bt[k] = q; row.appendChild(q); if (k === 'enh') row.appendChild(el('u', '')); }
  const rs = el('button', '', I('<path d="M4 12a8 8 0 1 0 2.3-5.700M4 4v4h4"/>') + 'Reset'); foot.append(rs); rs.onclick = () => { if (busy) return; if (it().slowm) dropSmooth(it()); edit(() => { it().gr = { ...g(), hq: 0, dn: 0, enh: 0, srq: 0, ...(g().auto ? { auto: { ...g().auto, on: false } } : {}) }; if (it().adj) it().adj.dn = 0; delete it().stab; if (it().flk) it().flk = { ...it().flk, on: false }; if (S.P.sr) { delete S.P.sr; if (hooks.res) hooks.res(1080); } }); toast('Video quality is back to normal'); show(); };
  show();
}
