// 🔒 Dec 25 2026 16:20 — keyboard of the computer editor and the window that lists it. Own file.
import { S, undo, redo, layout, change, findItem } from './store.js';
import * as player from './player.js';
import * as ops from './deskops.js';
import * as tl from './desktl.js';
import { runTool } from './tools.js';
import { kfToggle } from './keyframes.js';
import { linkOn, setLink } from './linkage.js';
import { fullDur } from './ending.js';
import { win, el } from './deskui.js';

const F = 1 / 30, step = d => { player.pause(); player.seek(S.t + d); tl.reveal(); };
const edges = () => [0, ...new Set(ops.all().flatMap(x => [+x.start.toFixed(3), +x.end.toFixed(3)])), fullDur(S.P)].sort((a, b) => a - b);
const jump = d => { const E = edges(), t = S.t, q = d > 0 ? E.find(x => x > t + 0.02) : [...E].reverse().find(x => x < t - 0.02); if (q != null) { player.pause(); player.seek(q); tl.reveal(); } };
const rot = () => { const L = ops.chosen().map(findItem).filter(x => x && (x.tf || x.kind)); if (L.length) { change(() => L.forEach(x => { const o = x.tf || x; o.rot = ((o.rot || 0) + 90 + 180) % 360 - 180; })); player.refresh(); } };
export const rotate = rot;
export const mirror = () => { const L = ops.chosen().map(findItem).filter(x => x && x.tf); if (L.length) { change(() => L.forEach(x => { x.tf.flip = !x.tf.flip; })); player.refresh(); } };
const keyJump = d => { const it = S.sel && findItem(S.sel.id); if (!it || !it.kf || !it.kf.length) return; const st = ops.startOf(it); import('./speedcurve.js').then(m => { const T = it.kf.map(k => st + (it.kind ? k.t : m.ltOf(it, k.t))), q = d > 0 ? T.find(x => x > S.t + 0.02) : T.reverse().find(x => x < S.t - 0.02); if (q != null) player.seek(q); }); };
let speedJ = 0;
// [group, name, shown keys, key id(s), action]
export function table(A) {
  return [
    ['Timeline', 'Split', 'Ctrl B', 'c+b|s-', () => ops.split()], ['Timeline', 'Split all tracks', 'Ctrl Shift B', 'cs+b', () => ops.splitAll()], ['Timeline', 'Delete left', 'Q', 'q', () => ops.trimTo(-1)], ['Timeline', 'Delete right', 'W', 'w', () => ops.trimTo(1)],
    ['Timeline', 'Delete', 'Del', 'delete|backspace', () => { if (!ops.remove()) runTool('endingoff', 'ok'); }], ['Timeline', 'Delete and close the gap', 'Ctrl Shift D', 'cs+d', () => ops.remove(true)], ['Timeline', 'Select mode', 'A', 'a', () => tl.setMode('sel')], ['Timeline', 'Split mode', 'B', 'b', () => tl.setMode('cut')],
    ['Timeline', 'Select everything to the left', '[', '[', () => ops.chooseSide(-1)], ['Timeline', 'Select everything to the right', ']', ']', () => ops.chooseSide(1)], ['Timeline', 'Marker', 'M', 'm', () => ops.marker()], ['Timeline', 'Main track magnet', 'P', 'p', () => A.flip('magnet')], ['Timeline', 'Auto snapping', 'N', 'n', () => A.flip('snap')], ['Timeline', 'Preview axis', 'S', 's', () => A.flip('axis')],
    ['Timeline', 'Linkage', '~', '`|~', () => A.link()], ['Timeline', 'Group', 'Ctrl G', 'c+g', () => ops.group()], ['Timeline', 'Ungroup', 'Ctrl Shift G', 'cs+g', () => ops.ungroup()], ['Timeline', 'Compound clip', 'Alt G', 'a+g', () => A.compound()], ['Timeline', 'Clip on / off', 'V', 'v', () => ops.flip('hd')], ['Timeline', 'Move a little', 'Alt ← →', 'a+arrowleft', () => ops.nudge(-F)], ['', '', '', 'a+arrowright', () => ops.nudge(F)],
    ['Timeline', 'Zoom', 'Ctrl + −', 'c+=|c++', () => tl.zoom(1.3)], ['', '', '', 'c+-', () => tl.zoom(1 / 1.3)], ['Timeline', 'Zoom to fit', 'Shift Z', 's+z|c+0', () => tl.fitAll()],
    ['Player', 'Play / pause', 'Space', ' ', () => { player.toggle(); }], ['Player', 'Back · stop · forward', 'J K L', 'j', () => step(-1)], ['', '', '', 'k', () => player.pause()], ['', '', '', 'l', () => { if (!player.isPlaying()) player.play(); else step(1); if (speedJ) speedJ = 0; }], ['Player', 'One picture', '← →', 'arrowleft', () => step(-F)], ['', '', '', 'arrowright', () => step(F)], ['Player', 'Five pictures', 'Shift ← →', 's+arrowleft', () => step(-5 * F)], ['', '', '', 's+arrowright', () => step(5 * F)],
    ['Player', 'Previous / next cut', '↑ ↓', 'arrowup', () => jump(-1)], ['', '', '', 'arrowdown', () => jump(1)], ['Player', 'Start / end', 'Home End', 'home', () => { player.seek(0); tl.reveal(); }], ['', '', '', 'end', () => { player.seek(fullDur(S.P)); tl.reveal(); }], ['Player', 'Full screen', 'Ctrl Shift F', 'cs+f', () => A.full()], ['Player', 'Add / remove keyframe', 'Shift Alt K', 'as+k', () => { const m = kfToggle(); if (m) A.toast(m); player.refresh(); }], ['Player', 'Previous / next keyframe', 'Alt J L', 'a+j', () => keyJump(-1)], ['', '', '', 'a+l', () => keyJump(1)],
    ['Basic', 'Copy', 'Ctrl C', 'c+c', () => ops.copy()], ['Basic', 'Cut', 'Ctrl X', 'c+x', () => ops.cut()], ['Basic', 'Paste', 'Ctrl V', 'c+v', () => ops.paste()], ['Basic', 'Copy attributes', 'Ctrl Shift C', 'cs+c', () => ops.copyLook()], ['Basic', 'Paste attributes', 'Ctrl Shift V', 'cs+v', () => ops.pasteLook()], ['Basic', 'Duplicate', 'Ctrl D', 'c+d', () => ops.duplicate()], ['Basic', 'Select all', 'Ctrl A', 'c+a', () => ops.chooseAll()], ['Basic', 'Undo', 'Ctrl Z', 'c+z', undo], ['Basic', 'Redo', 'Ctrl Shift Z', 'cs+z|c+y', redo],
    ['Other', 'Import', 'Ctrl I', 'c+i', () => A.importFiles()], ['Other', 'Export', 'Ctrl E', 'c+e', () => A.exportNow()], ['Other', 'Add text', 'T', 't', () => runTool('addtext', 'ok')], ['Other', 'Speed', 'Ctrl R', 'c+r', () => S.sel && runTool('speed', 'ok')], ['Other', 'Rotate 90°', 'R', 'r', rot], ['Other', 'Mirror', 'Shift R', 's+r', mirror], ['Other', 'Extract the sound', 'Ctrl Shift S', 'cs+s', () => S.sel && runTool('extract', 'ok')], ['Other', 'Save a picture', 'Ctrl Shift E', 'cs+e', () => A.still()], ['Other', 'Shortcuts', 'Ctrl /', 'c+/', () => showKeys(A)],
  ];
}
let T = null, map = null;
export function initKeys(A, active) {
  T = table(A); map = new Map(); for (const r of T) for (const k of r[3].split('|')) map.set(k, r[4]);
  document.addEventListener('keydown', e => {
    if (!active()) return; const a = document.activeElement, ed = a && (/^(TEXTAREA|SELECT)$/.test(a.tagName) || (a.tagName === 'INPUT' && !/^(range|checkbox|radio)$/.test(a.type)) || a.isContentEditable); if (ed) return;
    const m = (e.altKey ? 'a' : '') + (e.ctrlKey || e.metaKey ? 'c' : '') + (e.shiftKey ? 's' : ''), code = /^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : e.key.toLowerCase(), k = m && !(m === 's' && /^[~\[\]+]$/.test(code)) ? m + '+' + code : code, f = map.get(k) || (m === 'cs' && code === '+' ? map.get('c++') : null); if (!f) return;
    if (code.startsWith('arrow') && a && a.type === 'range' && !m) return; e.preventDefault(); if (e.repeat && !/arrow|=|-|^j$|\+$/.test(k)) return; if (a && a !== document.body && a.blur) a.blur(); tl.axisOff(); f();
  });
}
export function showKeys(A) { const L = (T || table(A)).filter(r => r[0]); win('Shortcuts', 'keys', (b, close) => { const tabs = ['Timeline', 'Player', 'Basic', 'Other'], h = el('div', 'dk-t'), g = el('div', 'dk-g'); const draw = c => { h.innerHTML = ''; for (const t of tabs) { const q = el('button', t === c ? 'a' : '', t); q.onclick = () => draw(t); h.appendChild(q); } g.innerHTML = L.filter(r => r[0] === c).map(r => `<div><span>${r[1]}</span><b>${r[2].split(' ').map(k => `<kbd>${k}</kbd>`).join('')}</b></div>`).join(''); }; b.append(h, g); draw('Timeline'); }); }
