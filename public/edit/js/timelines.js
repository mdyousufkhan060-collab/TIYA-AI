// 🔒 Dec 26 2026 15:53. Own file. Several timelines in one project (computer): for example a long video and a short one from the same files.
// P.lines = [{ id, n, d }] · P.line = the open one. The open timeline lives in the project itself as always (clips, texts …), the others wait in d.
import { S, change, uid, select } from './store.js';
import * as player from './player.js';
import { el, esc, under, win, ico } from './deskui.js';
import { toast } from './tools.js';

const KEYS = ['clips', 'overlays', 'texts', 'audios', 'fxs', 'marks', 'beats', 'script', 'scriptAt', 'cover', 'coverCfg'], LIST = new Set(['clips', 'overlays', 'texts', 'audios', 'fxs', 'marks', 'beats']), cp = v => JSON.parse(JSON.stringify(v));
const name = i => 'Timeline ' + String(i).padStart(2, '0');
const ensure = P => { if (!P.lines || !P.lines.length) { P.lines = [{ id: uid(), n: name(1) }]; P.line = P.lines[0].id; } };
const pack = P => { const d = {}; for (const k of KEYS) if (P[k] !== undefined) d[k] = P[k]; return d; };
const unpack = (P, d = {}) => { for (const k of KEYS) { if (d[k] !== undefined) P[k] = d[k]; else if (LIST.has(k)) P[k] = []; else delete P[k]; } };
export const many = () => !!(S.P && S.P.lines && S.P.lines.length > 1);
function go(fn) { player.pause(); select(null); change(P => { ensure(P); fn(P); }, 'project'); player.seek(0); }
const leave = P => { const o = P.lines.find(q => q.id === P.line); if (o) o.d = pack(P); };
const enter = (P, l) => { P.line = l.id; unpack(P, l.d); delete l.d; };
const fresh = P => { let i = P.lines.length + 1; while (P.lines.some(q => q.n === name(i))) i++; return name(i); };
export function newLine() { go(P => { leave(P); const l = { id: uid(), n: fresh(P), d: {} }; P.lines.push(l); enter(P, l); }); toast('New timeline. Media stays the same for all of them'); }
export function openLine(id) { if (!many() || S.P.line === id) return; go(P => { const l = P.lines.find(q => q.id === id); if (!l) return; leave(P); enter(P, l); }); }
function copyLine(id) { go(P => { const i = P.lines.findIndex(q => q.id === id), o = P.lines[i], d = cp(id === P.line ? pack(P) : o.d || {}), l = { id: uid(), n: (o.n + ' copy').slice(0, 40), d }; for (const k of ['clips', 'overlays', 'texts', 'audios', 'fxs']) for (const x of d[k] || []) x.id = uid(); leave(P); P.lines.splice(i + 1, 0, l); enter(P, l); }); }
function dropLine(id) { if (!many()) return; go(P => { const i = P.lines.findIndex(q => q.id === id); if (P.line === id) { P.lines.splice(i, 1); enter(P, P.lines[Math.max(0, i - 1)]); } else P.lines.splice(i, 1); }); toast('Timeline deleted. Ctrl + Z brings it back', 3500); }
function rename(l) { win('Timeline name', 'mini', (b, close) => { b.innerHTML = `<input value="${esc(l.n)}" maxlength="40" aria-label="Name"><button class="btn-red">OK</button>`; const q = b.querySelector('input'), ok = () => { const v = q.value.trim(), id = l.id; if (v) change(P => { P.lines.find(x => x.id === id).n = v; }); close(); }; q.focus(); q.select(); q.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') ok(); if (e.key === 'Escape') close(); }; b.querySelector('button').onclick = ok; }); }
let bar = null, key = '';
/** the row of tabs above the timeline's buttons; hidden while there is only one */
export function drawLines(before) {
  if (!bar) { bar = el('div', 'dt-tabs'); before.before(bar); } const L = many() ? S.P.lines : [], k = L.map(l => l.id + l.n).join() + (S.P && S.P.line); if (k === key) return; key = k; bar.classList.toggle('on', !!L.length); bar.innerHTML = '';
  for (const l of L) { const t = el('div', l.id === S.P.line ? 'a' : '', `<button>${esc(l.n)}</button>${l.id === S.P.line ? `<button class="m" aria-label="Timeline menu">${ico('menu', 13)}</button>` : ''}`), [n, m] = t.querySelectorAll('button'); n.onclick = () => openLine(l.id); n.ondblclick = () => rename(l); const items = () => [['New timeline', '', newLine], ['Rename', '', () => rename(l)], ['Duplicate', '', () => copyLine(l.id)], ['Delete', '', () => dropLine(l.id)]]; if (m) m.onclick = () => under(m, items()); t.oncontextmenu = e => { e.preventDefault(); under(n, items()); }; bar.appendChild(t); }
}
