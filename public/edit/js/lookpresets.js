// 🔒 Dec 26 2026 15:53. Own file. "Save preset": the look of a clip (size, colours, effect, animation, text style …) kept with a name on this device, for any project.
import * as ops from './deskops.js';
import { win, el, esc } from './deskui.js';
import { toast } from './tools.js';
const KEY = 'mrbd-look-presets', all = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } }, keep = a => { try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch { return false; } };
const kind = v => (v.text ? 'Text' : v.audio ? 'Sound' : 'Clip');
export function savePreset() {
  const old = ops.lookNow(); ops.copyLook(); const v = ops.lookNow(); ops.setLook(old); if (!v) return;
  win('Save preset', 'mini', (b, close) => { const a = all(); b.innerHTML = `<input value="${kind(v)} ${a.length + 1}" maxlength="30" aria-label="Name"><button class="btn-red">Save</button>`; const q = b.querySelector('input'), ok = () => { const n = q.value.trim(); if (!n) return; if (keep([...a, { n, v }].slice(-40))) toast(`“${n}” saved. Right click a clip › Presets`, 3500); else toast('No room to save'); close(); }; q.focus(); q.select(); q.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') ok(); if (e.key === 'Escape') close(); }; b.querySelector('button').onclick = ok; });
}
function use(v) { const old = ops.lookNow(); ops.setLook(v); ops.pasteLook(); ops.setLook(old); }
export function presetMenu(isText, isAudio) {
  const L = all().map((p, i) => [p, i]).filter(([p]) => !!p.v.text === isText && !!p.v.audio === isAudio); if (!L.length) return [['No presets yet', '', () => {}, { off: true }]];
  return [...L.map(([p]) => [p.n, '', () => use(p.v)]), null, ['Delete a preset…', '', () => win('Presets', 'mini lst', (b, close) => { const draw = () => { b.innerHTML = ''; const a = all(); if (!a.length) return close(); a.forEach((p, i) => { const r = el('div', '', `<span>${esc(p.n)}</span><small>${kind(p.v)}</small><button aria-label="Delete ${esc(p.n)}">✕</button>`); r.querySelector('button').onclick = () => { const z = all(); z.splice(i, 1); keep(z); draw(); }; b.appendChild(r); }); }; draw(); })]];
}
