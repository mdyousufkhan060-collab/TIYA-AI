// 🔒 Dec 25 2026 (owner 11:25). Own file. The Mask page: the same for Video › Mask (what is seen) and Adjust › Mask (where the colours change).
import { S } from './store.js';
import { MASK_KINDS, newMask } from './masks.js';
import { showMask, hideMask } from './maskstage.js';
import { el, num, section, edit, note, IC, seg } from './pui.js';
import { boxOf } from './geo.js';
import * as player from './player.js';

const PIC = { split: 'M4 4h24v24H4zM4 16h24', film: 'M4 4h24v24H4zM4 11h24M4 21h24', circle: 'M4 4h24v24H4zM16 9a7 7 0 1 0 .01 0z', rect: 'M4 4h24v24H4zM9 10h14v12H9z', star: 'M4 4h24v24H4zM16 8.5l2.2 4.8 5.2.6-3.9 3.5 1.1 5.1-4.6-2.6-4.6 2.6 1.1-5.1-3.9-3.5 5.2-.6z', heart: 'M4 4h24v24H4zM16 23c-9-6-7-13-3-13 2 0 3 2 3 2s1-2 3-2c4 0 6 7-3 13z', text: 'M8 12V8h16v4M16 8v16M12.500 24h7', brush: 'M4 4h24v24H4zM22 9c-5 3-7 5-8 8l2 1c3-1 5-4 6-9zM13 18c-3 0-2 4-5 4 3 2 7 1 7-3', pen: 'M4 4h24v24H4zM12 21l1.500-6L19 10l4 4-5.500 5.500z M12 21l4-4' };
let cur = 0, erase = false;
/** o: { get() → list or undefined, set(list), off(): bool, setOff(bool), title, A, live } */
export function maskPanel(b, o) {
  const A = o.A, L = () => o.get() || [], again = () => { b.innerHTML = ''; maskPanel(b, o); }; if (cur >= L().length) cur = Math.max(0, L().length - 1); const m = () => L()[cur];
  const s = section(b, { t: 'Mask', id: 'm-' + o.title, on: () => !o.off(), set: q => edit(() => o.setOff(!q)) });
  const row = el('div', 'mk-row'); L().forEach((x, i) => { const t = el('button', i === cur ? 'a' : '', `Mask${i + 1} ${MASK_KINDS[x.k]}`); t.onclick = () => { cur = i; again(); }; row.appendChild(t); });
  const ad = el('button', 'ad', L().length ? IC.plus : IC.plus + ' Add mask'); ad.setAttribute('aria-label', 'Add mask'); ad.onclick = () => { edit(() => { o.set([...L(), newMask('rect')]); o.setOff(false); }); cur = L().length - 1; again(); }; if (L().length < 6) row.appendChild(ad); s.appendChild(row);
  const g = el('div', 'sp-g mk-g' + (m() ? '' : ' dim')); for (const [k, n] of Object.entries(MASK_KINDS)) { const t = el('button', m() && m().k === k ? 'a' : '', `<span><svg viewBox="0 0 32 32"><path d="${PIC[k]}"/></svg></span>${n}`); t.onclick = () => { edit(() => { const x = newMask(k), l = [...L()]; if (m()) { if (!['brush', 'pen', 'text'].includes(k)) Object.assign(x, { x: m().x, y: m().y, r: m().r, f: m().f }); l[cur] = x; } else l.push(x); o.set(l); o.setOff(false); }); if (!m()) cur = L().length - 1; again(); }; g.appendChild(t); } s.appendChild(g);
  if (!m()) { hideMask(); return; }
  const rt = el('span', 'pu-rt'), iv = el('button', 'pu-i' + (m().inv ? ' on' : ''), IC.inv); iv.title = 'Invert'; iv.setAttribute('aria-label', 'Invert'); iv.onclick = () => { edit(() => { m().inv = !m().inv; }); again(); }; const dl = el('button', 'pu-i', IC.bin); dl.title = 'Delete mask'; dl.setAttribute('aria-label', 'Delete mask'); dl.onclick = () => { edit(() => { const l = L().filter((_, i) => i !== cur); o.set(l); }); again(); }; rt.append(iv, dl);
  const h = section(b, { t: 'Mask settings', id: 'm-set', right: rt, reset: () => { edit(() => { const l = [...L()]; l[cur] = newMask(m().k); o.set(l); }); again(); } }), px = () => { const q = boxOf(A.it(), A.kind); return Math.min(q.w, q.h); }, k = m().k;
  if (k === 'text') { const t = el('input', 'ap-q'); t.value = m().t; t.setAttribute('aria-label', 'Mask words'); t.oninput = () => { m().t = t.value; player.refresh(); }; t.onchange = () => edit(() => {}); h.appendChild(t); }
  if (k === 'brush') { seg(h, ['Brush', 'Eraser'], () => (erase ? 'Eraser' : 'Brush'), n => { erase = n === 'Eraser'; }); num(h, { l: 'Brush size', get: () => m().b || 12, set: v => { m().b = v; }, min: 1, max: 60, def: 12 }); note(h, 'Paint on the preview. Only the painted part is seen.'); }
  if (k === 'pen') note(h, 'Tap on the preview to set points around the thing. Three points or more make the mask. Drag a point to move it.');
  if (k !== 'brush' && k !== 'pen') {
    const two = el('div', 'pu-two'); h.appendChild(two); num(two, { l: 'Position X', noSlider: true, get: () => Math.round(m().x * px()), set: v => { m().x = v / px(); }, min: -4000, max: 4000 }); num(two, { l: 'Position Y', noSlider: true, get: () => -Math.round(m().y * px()), set: v => { m().y = -v / px(); }, min: -4000, max: 4000 });
    num(h, { l: 'Rotation', get: () => m().r || 0, set: v => { m().r = v; }, min: -180, max: 180, unit: '°', def: 0 });
    if (k !== 'split') { const w2 = el('div', 'pu-two'); h.appendChild(w2); if (k !== 'film') num(w2, { l: 'Width', noSlider: true, get: () => Math.round(m().w * px()), set: v => { m().w = v / px(); }, min: 10, max: 8000 }); num(w2, { l: 'Height', noSlider: true, get: () => Math.round(m().h * px()), set: v => { m().h = v / px(); }, min: 10, max: 8000 }); }
  }
  num(h, { l: 'Feather', get: () => m().f || 0, set: v => { m().f = v; }, min: 0, max: 100 }); if (k === 'rect') num(h, { l: 'Round corners', get: () => m().rc || 0, set: v => { m().rc = v; }, min: 0, max: 100 });
  if (k !== 'brush' && k !== 'pen') note(h, 'You can also drag the mask on the preview: middle = move, corner = size, bottom button = turn, top button = feather.');
  showMask({ it: A.it, kind: A.kind, start: A.start, list: L, cur: () => cur, erase: () => erase, host: b.firstChild, done: () => {} });
}
