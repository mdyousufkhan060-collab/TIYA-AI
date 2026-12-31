// 🔒 Dec 25 2026 16:20 (owner: on a computer the whole system like his PC app). The timeline of the computer editor. Own file, own element (#dtl);
// the phone keeps timeline.js. The playhead moves, tracks have their own buttons at the left, clips are dragged, trimmed and snapped.
import { S, media, layout, clipDur, totalDur, select, snapshot, scheduleSave, emit, findItem, change } from './store.js';
import * as player from './player.js';
import * as ops from './deskops.js';
import { hasCurve, srcOf, avgRate } from './speedcurve.js';
import { frameAt, clearWants } from './strip.js'; import { before } from './stripanchor.js';
import { kfMarks, kfShift } from './keyframes.js';
import { endingBlock, endingWidth, bindEnding, fullDur } from './ending.js';
import { peaks, RATE } from './deskwave.js';
import { fmt } from './timeline.js'; import { dropLanes } from './lanes.js'; import { fxLabel } from './fxpiece.js'; import { getFilter } from './render.js'; // 🔒 Dec 26 2026 15:42
import { ico, el, esc } from './deskui.js';

const HW = 118, PAD = 14, RUL = 24, H = { fx: 26, text: 26, overlay: 46, clip: 68, audio: 42 }, GAP = 5;
let host, sc, inner, heads, phEl, snapEl, dropEl, axisEl, pps = 60, O = {}, rows = [], mode = 'sel', axis = null, lastFit = '';
export const getPps = () => pps;
export const getMode = () => mode;
export function setMode(m) { mode = m; host.classList.toggle('cut', m === 'cut'); emit('desk'); }
const X = t => PAD + t * pps, T = x => Math.max(0, (x - PAD) / pps);
const lenOf = ops.lenOf;

export function initDeskTimeline(h, opts) {
  host = h; O = opts;
  host.innerHTML = '<div class="dt-hd"><div class="dt-hi"></div></div><div class="dt-sc"><div class="dt-in"></div></div><div class="dt-ov"><div class="dt-snap"></div><div class="dt-ax"></div><div class="dt-ph"><i></i></div></div>';
  heads = host.querySelector('.dt-hi'); sc = host.querySelector('.dt-sc'); inner = host.querySelector('.dt-in'); phEl = host.querySelector('.dt-ph'); snapEl = host.querySelector('.dt-snap'); axisEl = host.querySelector('.dt-ax');
  dropEl = el('div', 'dt-drop');
  sc.addEventListener('scroll', () => { heads.style.transform = `translateY(${-sc.scrollTop}px)`; placeHead(); paint(); }, { passive: true });
  sc.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomAt(pps * (e.deltaY < 0 ? 1.18 : 1 / 1.18), e.clientX); }
    else if (e.shiftKey && !e.deltaX) { e.preventDefault(); sc.scrollLeft += e.deltaY; }
  }, { passive: false });
  sc.addEventListener('pointerdown', down); sc.addEventListener('contextmenu', e => { e.preventDefault(); menuAt(e); });
  sc.addEventListener('pointermove', hover); sc.addEventListener('pointerleave', axisOff);
  phEl.querySelector('i').addEventListener('pointerdown', e => { e.preventDefault(); axisOff(); follow(e, ev => scrubTo(ev)); });
  sc.addEventListener('dragover', e => { if (![...e.dataTransfer.types].some(t => t === 'text/x-mrbd' || t === 'Files')) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; showDrop(e, O.dragKind ? O.dragKind() : ''); });
  sc.addEventListener('dragleave', e => { if (!sc.contains(e.relatedTarget)) dropEl.remove(); });
  sc.addEventListener('drop', e => { e.preventDefault(); const at = dropAt(e, O.dragKind ? O.dragKind() : ''); dropEl.remove(); snap(null); O.onDrop(e.dataTransfer.getData('text/x-mrbd'), [...e.dataTransfer.files], at); });
  new ResizeObserver(() => render()).observe(host);
}

// ---------- which track every item is on ----------
function rowsOf(kind) {
  const list = S.P[ops.LISTS[kind]] || [], R = [], at = new Map(), free = (r, a, b) => !(R[r] || []).some(([x, y]) => a < y - 0.001 && b > x + 0.001);
  for (const it of [...list].sort((a, b) => (a.tr ?? 1e3) - (b.tr ?? 1e3) || a.start - b.start)) { let r = it.tr != null ? it.tr : 0; const a = it.start, b = a + lenOf(it); while (!free(r, a, b)) r++; (R[r] = R[r] || []).push([a, b]); at.set(it.id, r); }
  const used = Object.keys(R).map(Number).sort((a, b) => a - b), n = used.length; for (const [id, r] of at) at.set(id, used.indexOf(r)); return { at, n };
}
/** writes the shown tracks into the items; higher picture track = drawn later (in front) */
function keepRows(kind) { const { at } = rowsOf(kind), L = S.P[ops.LISTS[kind]] || []; for (const x of L) x.tr = at.get(x.id); return at; }
const order = P => { dropLanes(P); for (const k of ['overlays', 'texts']) P[k] = P[k].map((x, i) => [x, i]).sort((a, b) => (a[0].tr ?? 0) - (b[0].tr ?? 0) || a[1] - b[1]).map(q => q[0]); };

// ---------- drawing ----------
const nameOf = it => (it.gap ? 'Gap' : it.name || (media.get(it.media) || {}).name || (it.type === 'image' ? 'Photo' : 'Video'));
const tm = s => { const f = Math.round((s % 1) * 30) % 30, p = n => String(n).padStart(2, '0'); return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(Math.floor(s + 1e-6) % 60)}:${p(f)}`; };
export { tm };
let raf = 0;
export function render() { if (!host || !S.P || !host.offsetParent) return; draw(); }
export const renderSoon = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); };
function draw() {
  const P = S.P, L = layout(P), total = totalDur(P), full = fullDur(P), vw = sc.clientWidth, vh = sc.clientHeight;
  const width = Math.max(vw, X(full) + Math.max(240, vw * 0.4)), sel = new Set(ops.chosen());
  const ro = rowsOf('overlay'), rt = rowsOf('text'), ra = rowsOf('audio'), rf = rowsOf('fx'); rows = [];
  const need = rf.n * (H.fx + GAP) + rt.n * (H.text + GAP) + ro.n * (H.overlay + GAP) + H.clip + GAP + ra.n * (H.audio + GAP); let y = RUL + 8 + Math.max(0, Math.round((vh - RUL - need - 16) * 0.42));
  for (let r = rf.n - 1; r >= 0; r--) { rows.push({ kind: 'fx', r, y, h: H.fx }); y += H.fx + GAP; }
  for (let r = rt.n - 1; r >= 0; r--) { rows.push({ kind: 'text', r, y, h: H.text }); y += H.text + GAP; }
  for (let r = ro.n - 1; r >= 0; r--) { rows.push({ kind: 'overlay', r, y, h: H.overlay }); y += H.overlay + GAP; }
  rows.push({ kind: 'clip', r: 0, y, h: H.clip }); y += H.clip + GAP;
  for (let r = 0; r < ra.n; r++) { rows.push({ kind: 'audio', r, y, h: H.audio }); y += H.audio + GAP; }
  const h = []; // ruler
  const st = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find(s => s * pps >= 74) || 900, a0 = Math.max(0, Math.floor(T(sc.scrollLeft - 400) / st)), a1 = Math.ceil(T(sc.scrollLeft + vw + 400) / st);
  h.push(`<div class="dt-ru" style="width:${width}px"><div class="tk"></div>`);
  for (const b of P.beats || []) h.push(`<b class="bt" style="left:${X(b)}px"></b>`);
  (P.marks || []).forEach((m, i) => h.push(`<button class="mk" data-mk="${i}" style="left:${X(m.t)}px;color:${/^#[0-9a-f]{6}$/i.test(m.c) ? m.c : '#e11d48'}" title="${esc(m.n || 'Marker')}">${ico('mark', 13)}<em>${esc(m.n || '')}</em></button>`));
  h.push('</div>'); rulerKey = '';
  for (const q of rows) h.push(`<div class="dt-ln ${q.kind}" style="top:${q.y}px;height:${q.h}px;width:${width}px"></div>`);
  const blk = (kind, it, x, w, q, cls, body) => `<div class="blk ${cls}${sel.has(it.id) ? ' sel' : ''}${it.lk ? ' lk' : ''}${it.hd ? ' hd' : ''}${it.grp ? ' gr' : ''}${it.sub ? ' cp' : ''}" data-kind="${kind}" data-id="${it.id}" style="top:${q.y}px;height:${q.h}px;left:${x}px;width:${Math.max(5, w)}px">${body}${it.lk ? '' : '<div class="hl"></div><div class="hr"></div>'}</div>`;
  const row = (k, r) => rows.find(q => q.kind === k && q.r === r), sp = c => (hasCurve(c) ? ' · Curve' : c.speed !== 1 ? ` · ${+(+c.speed).toFixed(2)}x` : '') + (c.reverse ? ' · ⟲' : '');
  const main = row('clip', 0);
  L.forEach((l, i) => {
    const c = l.clip; h.push(blk('clip', c, X(l.start + shiftL), l.dur * pps - 1, main, c.gap ? 'gap' : 'v', c.gap ? '' : `<div class="nm">${c.mt || (c.volume ?? 1) === 0 ? ico('mute', 11) : ''}${c.sub ? ico('doc', 11) : ''}<span>${esc(nameOf(c))}</span><small>${tm(l.dur)}${sp(c)}</small></div><div class="fs"></div>${c.type === 'image' ? '' : '<canvas class="wv"></canvas>'}`));
    if (i < L.length - 1 && !c.gap && !L[i + 1].clip.gap) { const on = c.trans && c.trans.type !== 'none', w = on ? Math.max(18, (l.transOut || 0) * pps) : 18; h.push(`<button class="dt-tr${on ? ' on' : ''}" data-tr="${c.id}" title="Transition" style="top:${main.y + 26}px;left:${X((on ? L[i + 1].start : l.end) + shiftL) - (on ? 0 : 9)}px;width:${w}px">${ico('transitions', 12)}</button>`); }
  });
  const end = L.length ? L[L.length - 1].end : 0;
  h.push(`<div class="dt-e" style="top:${main.y}px;height:${main.h}px">${endingBlock(P, X(end) + 2, pps)}</div>`);
  if (!L.length) h.push(`<div class="dt-no" style="top:${main.y}px;height:${main.h}px;left:${PAD}px">${ico('media', 22)}<span>Drag material here and start to create</span></div>`);
  for (const o of P.overlays) h.push(blk('overlay', o, X(o.start), clipDur(o) * pps - 1, row('overlay', ro.at.get(o.id)), 'v o', `<div class="nm">${o.mt ? ico('mute', 11) : ''}<span>${esc(nameOf(o))}</span><small>${tm(clipDur(o))}${sp(o)}</small></div><div class="fs"></div>`));
  for (const x of P.texts) h.push(blk('text', x, X(x.start), x.dur * pps - 1, row('text', rt.at.get(x.id)), x.kind === 'sticker' ? 's' : x.caption ? 't ca' : 't', `<div class="nm">${ico(x.kind === 'sticker' ? 'stickers' : x.caption ? 'captions' : 'text', 12)}<span>${esc((x.text || x.name || 'Sticker').replace(/\n/g, ' ').slice(0, 60))}</span></div>`));
  for (const x of P.fxs || []) h.push(blk('fx', x, X(x.start), clipDur(x) * pps - 1, row('fx', rf.at.get(x.id)), 'f f-' + x.fxk, `<div class="nm">${ico(x.fxk === 'effect' ? 'effects' : x.fxk === 'filter' ? 'filters' : 'adjust', 12)}<span>${esc(fxLabel(x, k => (getFilter(k) || {}).n))}</span></div>`));
  for (const a of P.audios) h.push(blk('audio', a, X(a.start), clipDur(a) * pps - 1, row('audio', ra.at.get(a.id)), 'a', `<div class="nm">${a.mt || (a.volume ?? 1) === 0 ? ico('mute', 11) : ''}<span>${esc(nameOf(a))}</span><small>${tm(clipDur(a))}${sp(a)}</small></div><canvas class="wv"></canvas>`));
  inner.style.width = width + 'px'; inner.style.height = Math.max(vh, y + 12) + 'px'; inner.innerHTML = h.join('');
  drawHeads(); bindEnding(inner); kfMarks(inner, pps, t => player.seek(t));
  inner.querySelectorAll('[data-tr]').forEach(b => { b.onpointerdown = e => e.stopPropagation(); b.onclick = () => O.onTrans(b.dataset.tr); });
  inner.querySelectorAll('[data-mk]').forEach(b => { b.onpointerdown = e => e.stopPropagation(); b.onclick = e => O.onMark(+b.dataset.mk, e); b.oncontextmenu = e => { e.preventDefault(); e.stopPropagation(); O.onMark(+b.dataset.mk, e); }; });
  rulerStep = st; placeHead(); paint(true);
}
let headAt = null; // while an edge is pulled the big picture shows the cut and the line waits where it was (seen on his computer, Dec 31 2026 14:40)
let shiftL = 0; // 🔒 Dec 31 2026 14:55 (owner): while the left handle of a main clip is pulled, the video stays where it is and only the handle moves
let rulerStep = 1, rulerKey = '';
function paintRuler() {
  const tk = inner.querySelector('.tk'); if (!tk) return; const st = rulerStep, a = Math.max(0, Math.floor(T(sc.scrollLeft - 300) / st)), b = Math.ceil(T(sc.scrollLeft + sc.clientWidth + 300) / st), key = [a >> 2, b >> 2, st, pps].join(); if (key === rulerKey) return; rulerKey = key;
  const lab = s => (st < 1 ? `${fmt(s)}:${String(Math.round((s % 1) * 30)).padStart(2, '0')}` : s >= 3600 ? `${Math.floor(s / 3600)}:${fmt(s % 3600)}` : fmt(s)); let h = '';
  for (let i = a; i <= b; i++) { h += `<span style="left:${X(i * st)}px">${lab(i * st)}</span>`; for (let k = 1; k < 5; k++) h += `<i style="left:${X((i + k / 5) * st)}px"></i>`; } tk.innerHTML = h;
}
function drawHeads() {
  const it = q => (q.kind === 'clip' ? S.P.clips.filter(c => !c.gap) : (m => (S.P[ops.LISTS[q.kind]] || []).filter(x => m.get(x.id) === q.r))(rowsOf(q.kind).at)), IC = { fx: 'effects', text: 'text', overlay: 'layer', clip: 'film', audio: 'audio' };
  heads.innerHTML = rows.map((q, i) => {
    const l = it(q), on = k => l.length && l.every(x => x[k]), b = (k, n, a, t) => `<button data-h="${i}" data-k="${k}" class="${on(k) ? 'on' : ''}" title="${t}" aria-label="${t}">${ico(on(k) ? a : n, 15)}</button>`;
    return `<div class="dt-h" style="top:${q.y}px;height:${q.h}px"><span class="ti">${ico(IC[q.kind], 15)}</span>${b('lk', 'unlock', 'lock', 'Lock track')}${q.kind === 'audio' ? '' : b('hd', 'eye', 'noeye', 'Hide track')}${q.kind === 'text' || q.kind === 'fx' ? '' : b('mt', 'vol', 'mute', 'Mute track')}${q.kind === 'clip' ? '<button class="cv" data-cv="1">Cover</button>' : ''}</div>`;
  }).join('');
  heads.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const l = it(rows[+b.dataset.h]), k = b.dataset.k; if (!l.length) return; const v = !l.every(x => x[k]); ops.flag(k, l.map(x => x.id), v); if (k === 'lk' && v && S.sel && l.some(x => x.id === S.sel.id)) ops.clearChoice(); }; });
  const c = heads.querySelector('[data-cv]'); if (c) c.onclick = () => O.onCover();
}
// pictures and sound shapes of the part you can see
let pRaf = 0;
export function paint(force) { cancelAnimationFrame(pRaf); pRaf = requestAnimationFrame(() => paintNow(force)); }
function paintNow(force) {
  if (!sc || !S.P) return; paintRuler(); if (force) clearWants(); const x0 = sc.scrollLeft - 120, x1 = sc.scrollLeft + sc.clientWidth + 120, ink = getComputedStyle(host).getPropertyValue('--wave') || '#fff';
  inner.querySelectorAll('.blk.v,.blk.a').forEach(b => {
    const it = findItem(b.dataset.id); if (!it) return; const m = media.get(it.media) || {}, left = b.offsetLeft, bw = b.offsetWidth, fs = b.querySelector('.fs'), wv = b.querySelector('.wv');
    if (left > x1 || left + bw < x0) { if (fs) fs.innerHTML = ''; b._k = ''; return; }
    const tall = fs ? b.offsetHeight - 17 - (wv ? 15 : 0) : 0, tw = Math.max(26, Math.round(tall * Math.max(1, (m.w || 9) / (m.h || 16)))) /* square like on the phone, wide for a wide video */, a = Math.max(0, Math.floor((x0 - left) / 160) * 160), z = Math.min(bw, Math.ceil((x1 - left) / 160) * 160), off = before(it, m, pps), key = [a, z, bw, tw, Math.round(off)].join(); if (!force && b._k === key) return; b._k = key;
    if (fs) { let h = ''; for (let k = Math.floor((a + off) / tw); k * tw - off < z; k++) h += `<i style="left:${(k * tw - off).toFixed(1)}px;width:${tw}px;background-image:url('${(m.kind === 'image' ? m.thumb : frameAt(m, off ? Math.min(m.dur || 1e9, (k * tw + tw / 2) / pps * (it.speed || 1)) : srcOf(it, (k * tw + tw / 2) / pps))) || ''}')"></i>`; fs.innerHTML = h; }
    if (wv) {
      const pk = peaks(it.media); if (!pk) return; const w = Math.max(1, Math.round(z - a)), hh = fs ? 15 : b.offsetHeight - 18; wv.width = w; wv.height = hh; wv.style.left = a + 'px'; const g = wv.getContext('2d'); g.fillStyle = ink; const v = Math.min(1.4, (it.volume ?? 1)), same = !hasCurve(it), r = it.reverse ? -1 : 1, s0 = srcOf(it, a / pps), per = (it.speed || 1) / pps * r;
      for (let x = 0; x < w; x += 2) { const i = Math.floor((same ? s0 + x * per : srcOf(it, (a + x) / pps)) * RATE), q = Math.max(1, Math.min(hh, (pk[i] || 0) * v * hh)); g.fillRect(x, hh - q, 1.4, q); }
    }
  });
}
export function placeHead() { if (!phEl) return; const x = X(headAt ?? (axis ? axis.t0 : S.t)) - sc.scrollLeft; phEl.style.transform = `translateX(${x}px)`; phEl.style.display = x < -8 || x > sc.clientWidth + 8 ? 'none' : ''; }
/** called for every new time */
export function tick() {
  placeHead(); if (!player.isPlaying() || grab) return; const x = X(S.t) - sc.scrollLeft, w = sc.clientWidth; if (x > w * 0.94 || x < 0) sc.scrollLeft = Math.max(0, X(S.t) - w * 0.08);
}
export function reveal(t = S.t) { const x = X(t) - sc.scrollLeft; if (x < 10 || x > sc.clientWidth - 30) sc.scrollLeft = Math.max(0, X(t) - sc.clientWidth * 0.3); }

// ---------- zoom ----------
export function zoomAt(v, cx) { const r = sc.getBoundingClientRect(), px = cx != null ? cx - r.left : Math.max(0, Math.min(r.width, X(S.t) - sc.scrollLeft)), t = T(px + sc.scrollLeft); pps = Math.max(1.5, Math.min(600, v)); render(); sc.scrollLeft = Math.max(0, X(t) - px); emit('desk'); }
export const zoom = f => zoomAt(pps * f);
export function fitAll() { const d = Math.max(1, fullDur(S.P)); zoomAt((sc.clientWidth - PAD * 2 - 40) / d); sc.scrollLeft = 0; }
/** a new project opens with everything in view */
export function firstFit() { if (lastFit === S.P.id) return; lastFit = S.P.id; if (totalDur(S.P) > 0) pps = Math.max(8, Math.min(90, (sc.clientWidth - 60) / Math.max(4, fullDur(S.P)))); sc.scrollLeft = 0; render(); emit('desk'); }

// ---------- mouse ----------
let grab = false;
const timeAt = e => T(e.clientX - sc.getBoundingClientRect().left + sc.scrollLeft), yAt = e => e.clientY - sc.getBoundingClientRect().top + sc.scrollTop;
function follow(e, move, up) {
  grab = true; let last = e, tick2 = 0; const mv = ev => { last = ev; move(ev); };
  const edge = () => { const r = sc.getBoundingClientRect(), d = last.clientX > r.right - 26 ? 14 : last.clientX < r.left + 14 && sc.scrollLeft > 0 ? -14 : 0; if (d && Math.abs(last.clientX - e.clientX) > 4) { sc.scrollLeft += d; move(last); } tick2 = requestAnimationFrame(edge); }; tick2 = requestAnimationFrame(edge);
  const end = ev => { grab = false; cancelAnimationFrame(tick2); removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); snap(null); if (up) up(ev); };
  addEventListener('pointermove', mv); addEventListener('pointerup', end); addEventListener('pointercancel', end);
}
function scrubTo(e) { if (player.isPlaying()) player.pause(); let t = timeAt(e); if (ops.cfg.snap && !e.altKey) { const q = near(t, new Set(), true); if (q != null) t = q; } player.scrub(t); placeHead(); }
function hover(e) {
  if (mode === 'cut' || ops.cfg.axis) { axisEl.style.display = 'block'; axisEl.style.transform = `translateX(${e.clientX - sc.getBoundingClientRect().left}px)`; } else axisEl.style.display = '';
  if (!ops.cfg.axis || grab || player.isPlaying() || e.buttons) return; if (!axis) axis = { t0: S.t }; player.scrub(Math.min(timeAt(e), fullDur(S.P))); placeHead();
}
/** ends the hover preview: the picture goes back to the playhead */
export function axisOff() { axisEl.style.display = ''; if (!axis) return; const t = axis.t0; axis = null; player.seek(t); }
function points(skip) { const p = [0]; for (const x of ops.all()) if (!skip.has(x.it.id)) p.push(x.start, x.end); for (const m of S.P.marks || []) p.push(m.t); for (const b of S.P.beats || []) p.push(b); return p; }
function near(t, skip, noHead) { let best = null, bd = 8 / pps; for (const q of noHead ? points(skip) : [...points(skip), axis ? axis.t0 : S.t]) { const d = Math.abs(q - t); if (d < bd) { bd = d; best = q; } } return best; }
function snap(t) { if (t == null) { snapEl.style.display = ''; return; } snapEl.style.display = 'block'; snapEl.style.transform = `translateX(${X(t) - sc.scrollLeft}px)`; }

function down(e) {
  if (e.button !== 0) return; const t0 = timeAt(e); if (axis) { const a = axis; axis = null; S.t = a.t0; player.seek(a.t0); }
  const ru = e.target.closest('.dt-ru'), b = e.target.closest('.blk'); if (e.target.closest('.endblk')) return;
  if (ru) { e.preventDefault(); scrubTo(e); return follow(e, scrubTo); }
  if (!b) return boxSelect(e);
  e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); const id = b.dataset.id, kind = b.dataset.kind, it = findItem(id); if (!it) return; if (it.lk) { O.toast('This track is locked'); return; }
  if (mode === 'cut') return ops.split(t0, [id]);
  if (e.ctrlKey || e.metaKey || e.shiftKey) return ops.toggle(id);
  const h = e.target.classList; if (h.contains('hl') || h.contains('hr')) { if (!ops.isChosen(id)) ops.choose([id], id); return trim(e, id, kind, h.contains('hl') ? 'l' : 'r'); }
  const was = ops.isChosen(id); if (!was) ops.choose([id], id); moveBlocks(e, id, kind, was);
}
function boxSelect(e) {
  const r = sc.getBoundingClientRect(), x0 = e.clientX - r.left + sc.scrollLeft, y0 = yAt(e), bx = el('div', 'dt-box'); let on = false;
  follow(e, ev => { const x = ev.clientX - r.left + sc.scrollLeft, y = yAt(ev); if (!on && Math.hypot(x - x0, y - y0) < 5) return; if (!on) { on = true; inner.appendChild(bx); } const l = Math.min(x, x0), t = Math.min(y, y0), w = Math.abs(x - x0), h = Math.abs(y - y0); bx.style.cssText = `left:${l}px;top:${t}px;width:${w}px;height:${h}px`; bx._r = [l, t, l + w, t + h]; },
    () => { if (!on) { if (ops.chosen().length || S.sel) ops.clearChoice(); player.pause(); player.seek(T(x0)); return; } const [l, t, rr, bb] = bx._r || [0, 0, 0, 0], ids = [...inner.querySelectorAll('.blk')].filter(b => b.offsetLeft < rr && b.offsetLeft + b.offsetWidth > l && b.offsetTop < bb && b.offsetTop + b.offsetHeight > t).map(b => b.dataset.id); bx.remove(); if (ids.length) ops.choose(ids); else ops.clearChoice(); });
}
function trim(e, id, kind, side) {
  const it = findItem(id), orig = JSON.parse(JSON.stringify(it)), x0 = e.clientX - 0 + sc.scrollLeft, m = it.media && media.get(it.media), mdur = m && m.kind !== 'image' ? m.dur : 36000, st = ops.startOf(it), d0 = lenOf(it), sp = kind === 'text' ? 1 : avgRate(orig), skip = new Set([id]); let snapd = false;
  follow(e, ev => {
    let d = (ev.clientX + sc.scrollLeft - x0) / pps; if (!snapd && Math.abs(d * pps) < 3) return; if (!snapd) { snapshot(); snapd = true; }
    if (ops.cfg.snap && !ev.altKey && !(kind === 'clip' && side === 'l')) { const edge = side === 'l' ? st + d : st + d0 + d, q = near(edge, skip); if (q != null) { d += q - edge; snap(q); } else snap(null); }
    if (kind === 'text') { if (side === 'l') { const nd = Math.max(0.1, Math.min(orig.dur + orig.start, orig.dur - d)); it.start = orig.start + orig.dur - nd; it.dur = nd; if (orig.kf) it.kf = kfShift(orig.kf, it.start - orig.start); } else it.dur = Math.max(0.1, orig.dur + d); }
    else if (it.type === 'image') { const n = Math.max(0.1, orig.out - orig.in + (side === 'l' ? -d : d) * sp); it.in = 0; it.out = n; if (side === 'l' && kind !== 'clip') it.start = Math.max(0, orig.start + d0 - n / sp); }
    else if ((side === 'l') !== !!orig.reverse) { const n = Math.max(0, Math.min(orig.out - 0.05, orig.in + (side === 'l' ? d : -d) * sp)); it.in = n; if (side === 'l' && kind !== 'clip') it.start = Math.max(0, orig.start + (n - orig.in) / sp); }
    else { it.out = Math.max(orig.in + 0.05, Math.min(mdur, orig.out + (side === 'l' ? -d : d) * sp)); if (side === 'l' && kind !== 'clip') it.start = Math.max(0, orig.start + (orig.out - it.out) / sp); }
    shiftL = kind === 'clip' && side === 'l' ? d0 - lenOf(it) : 0; headAt ??= S.t; const a1 = ops.startOf(it); player.scrub(Math.max(0, side === 'l' ? a1 : a1 + lenOf(it) - 1 / 30)); renderSoon(); emit('live');
  }, () => { shiftL = 0; headAt = null; if (snapd) { scheduleSave(); emit('edit'); const a = ops.startOf(it); player.seek(Math.max(0, side === 'l' ? a : a + lenOf(it) - 1 / 30)); render(); } }); // the line stands on the place of the cut
}
const zone = (y, kind) => { // the track under the mouse for this kind of thing
  const m = rows.find(q => q.kind === 'clip'), K = rows.filter(q => q.kind === kind), hit = K.find(q => y >= q.y - 3 && y < q.y + q.h + 3); if (kind !== 'text' && kind !== 'audio' && kind !== 'fx' && y >= m.y && y < m.y + m.h + 8) return { main: true, y: m.y, h: m.h };
  if (hit) return { r: hit.r, y: hit.y, h: hit.h }; const n = K.length; if (kind === 'audio') return { r: n, y: Math.max(m.y + m.h + GAP, ...K.map(q => q.y + q.h + GAP)), h: H.audio, fresh: true }; const top = K.length ? Math.min(...K.map(q => q.y)) : m.y; return { r: n, y: top - H[kind] - GAP, h: H[kind], fresh: true };
};
function moveBlocks(e, id, kind, was) {
  const x0 = e.clientX + sc.scrollLeft, y0 = e.clientY, ids = ops.chosen(), one = ids.length === 1, set = new Set(ids), L = ops.all().filter(x => set.has(x.it.id)), me = L.find(x => x.it.id === id); if (!me) return; const mains = L.filter(x => x.kind === 'clip'), left = Math.min(...L.map(x => x.start));
  let on = false, d = 0, z = null, slot = 0; const els = () => ids.map(i => inner.querySelector(`.blk[data-id="${i}"]`)).filter(Boolean);
  follow(e, ev => {
    d = (ev.clientX + sc.scrollLeft - x0) / pps; if (!on && Math.hypot(ev.clientX + sc.scrollLeft - x0, ev.clientY - y0) < 4) return; if (!on) { on = true; host.classList.add('mv'); }
    d = Math.max(-left, d); if (ops.cfg.snap && !ev.altKey) { let best = null; for (const x of L) for (const q of [x.start, x.end]) { const n = near(q + d, set); if (n != null && (best == null || Math.abs(n - q - d) < Math.abs(best[0]))) best = [n - q - d, n]; } if (best) { d += best[0]; snap(best[1]); } else snap(null); }
    const y = yAt(ev); z = one ? zone(y, kind === 'clip' ? 'overlay' : kind) : null; const dy = one && z ? z.y - (rows.find(q => q.kind === kind && (kind === 'clip' || q.r === rowsOf(kind).at.get(id))) || { y: z.y }).y : 0;
    for (const b of els()) { b.style.transform = `translate(${d * pps}px,${dy}px)`; b.classList.add('go'); }
    const toMain = z ? z.main : mains.length > 0; if (toMain && ops.cfg.magnet) { const lay = layout(S.P).filter(l => !set.has(l.clip.id)); slot = ops.slotAt(timeAt(ev), set); const at = slot < lay.length ? lay[slot].start : lay.length ? lay[lay.length - 1].end : 0; showLine(at, rows.find(q => q.kind === 'clip')); } else dropEl.remove();
  }, ev => {
    host.classList.remove('mv'); dropEl.remove(); if (!on) { if (was && ids.length > 1) ops.choose([id], id); if (!axis && O.onPick) O.onPick(id); return; }
    const t = Math.max(0, me.start + d), pt = timeAt(ev);
    if (kind === 'clip' && one) { if (z && z.main) ops.moveMain([id], ops.cfg.magnet ? pt : t); else { keep('overlay'); ops.mainToLayer(id, t, z ? z.r : 0); } render(); return; }
    if (kind === 'overlay' && one && z && z.main) { ops.layerToMain(id, ops.cfg.magnet ? pt : t); render(); return; }
    const rest = L.filter(x => x.kind !== 'clip'), n0 = S.undo.length;
    if (mains.length) ops.moveMain(mains.map(x => x.it.id), ops.cfg.magnet ? pt : Math.max(0, Math.min(...mains.map(x => x.start)) + d));
    if (rest.length) change(P => { for (const k of ['overlay', 'text', 'audio', 'fx']) keepRows(k); for (const x of rest) { const it = findItem(x.it.id); it.start = +Math.max(0, x.start + d).toFixed(4); if (one && z) it.tr = z.r; } order(P); });
    while (S.undo.length > n0 + 1) S.undo.pop(); render();
  });
}
const keep = k => keepRows(k);
function showLine(t, q) { dropEl.className = 'dt-drop'; dropEl.style.cssText = `left:${X(t) - 1}px;top:${q.y - 4}px;height:${q.h + 8}px`; if (dropEl.parentElement !== inner) inner.appendChild(dropEl); }
function dropAt(e, kind) {
  const y = yAt(e), z = kind === 'audio' ? { ...zone(y, 'audio'), lane: 'audio' } : zone(y, 'overlay'); let t = timeAt(e); if (ops.cfg.snap && !(z.main && ops.cfg.magnet)) t = near(t, new Set()) ?? t; z.lane = z.lane || (z.main || !S.P.clips.length ? 'clip' : 'overlay'); z.t = t; return z;
}
function showDrop(e, kind) {
  const z = dropAt(e, kind), m = rows.find(q => q.kind === 'clip'); if (z.lane === 'clip') { if (ops.cfg.magnet) { const lay = layout(S.P), i = ops.slotAt(z.t); return showLine(i < lay.length ? lay[i].start : lay.length ? lay[lay.length - 1].end : 0, m); } return showLine(z.t, m); }
  dropEl.className = 'dt-drop box'; dropEl.style.cssText = `left:${X(z.t)}px;top:${z.y}px;height:${z.h}px;width:${3 * pps}px`; if (dropEl.parentElement !== inner) inner.appendChild(dropEl);
}
function menuAt(e) {
  const b = e.target.closest('.blk'), t = timeAt(e); axisOff(); if (b) { const it = findItem(b.dataset.id); if (it && !it.lk && !ops.isChosen(it.id)) ops.choose([it.id], it.id); } O.onMenu(e, b ? b.dataset.id : null, t);
}
/** Organize tracks: every kind uses as few tracks as possible again */
export function tidy() { change(P => { for (const k of ['overlays', 'texts', 'audios', 'fxs']) for (const x of P[k] || []) { delete x.tr; delete x.ly; } }); render(); O.toast('Tracks organized'); }
