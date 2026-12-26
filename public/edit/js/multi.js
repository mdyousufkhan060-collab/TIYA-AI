// 🔒 Dec 26 2026 15:53. Own file. The phone's bottom bar: Select (several pieces at once), Copy, Paste, Copy look, Paste look, Group, Graphs.
// The work itself is in deskops.js, the same as on a computer.
import { S, on, change, findItem, emit } from './store.js';
import * as player from './player.js';
import * as ops from './deskops.js';
import { curves } from './curvepanel.js';

const phone = () => !window.matchMedia('(min-width:900px)').matches; let many = false;
export const multiOn = () => many && !!S.sel && phone();
on(w => { if (many && (!S.sel || w === 'project')) many = false; });
const T = (id, label, onn) => [id, '', label, 'ok', onn];
const groupTools = () => { const L = ops.chosen().map(findItem).filter(Boolean), g = L.length > 1 && L.every(x => x.grp && x.grp === L[0].grp); return [g ? T('mungroup', 'Ungroup') : T('mgroup', 'Group')]; };
/** the bar of a tool list with these buttons added (phone only) */
export function withMulti(list, sel, it, ADD) {
  if (!phone()) return list; if (multiOn()) return [T('mall', 'All'), T('mcopy', 'Copy'), T('mcut', 'Cut'), T('mdup', 'Duplicate'), ...groupTools(), T('mpastelook', 'Paste look'), T('mdel', 'Delete'), T('mdone', `Done (${ops.chosen().length})`)];
  if (!sel || !it) return list === ADD && ops.hasClip() ? [list[0], T('mpaste', 'Paste'), ...list.slice(1)] : list; if (sel.kind === 'ending' || list.length < 5) return list;
  const L = [...list], i = L.findIndex(x => x[0] === 'split') + 1; if ((it.kf || []).length > 1) L.splice(i, 0, T('graphs', 'Graphs', it.kf.some(k => k.e)));
  const d = L.findIndex(x => x[0] === 'delete') + 1; L.splice(d, 0, T('mselect', 'Select'), T('mcopy', 'Copy'), ...(ops.hasClip() ? [T('mpaste', 'Paste')] : []), T('mcopylook', 'Copy look'), ...(ops.hasLook() ? [T('mpastelook', 'Paste look')] : []), ...(it.grp ? [T('mungroup', 'Ungroup')] : [])); return L;
}
const redraw = () => emit('select');
export const RUN = {
  graphs: () => curves(), mselect() { many = true; ops.choose([S.sel.id], S.sel.id); say('Tap other pieces to choose them too'); }, mdone() { ops.clearChoice(); }, mall() { ops.chooseAll(); },
  mcopy() { ops.copy(); redraw(); }, mcut() { ops.cut(); }, mpaste() { many = false; const n = ops.clipCount(); ops.paste(); if (n > 1) { many = true; redraw(); } }, mdup() { ops.duplicate(); }, mdel() { ops.remove(); },
  mgroup() { ops.group(); redraw(); }, mungroup() { if (!multiOn() && S.sel) { const g = (findItem(S.sel.id) || {}).grp; if (g) { change(() => ops.all().forEach(x => { if (x.it.grp === g) delete x.it.grp; })); say('Group opened'); } } else ops.ungroup(); redraw(); },
  mcopylook() { ops.copyLook(); redraw(); }, mpastelook() { ops.pasteLook(); player.refresh(); },
};
const say = t => import('./tools.js').then(m => m.toast(t));
/** the pieces that go along when this one is moved by hand: its group, and everything chosen */
export function mates(it) { const c = multiOn() && ops.isChosen(it.id) ? new Set(ops.chosen()) : null; return ops.all().filter(x => x.kind !== 'clip' && x.it !== it && !x.it.lk && ((it.grp && x.it.grp === it.grp) || (c && c.has(x.it.id)))).map(x => x.it); }
