// 🔒 Dec 25 2026 (owner 11:25). Own file. The controls of the clip panel: tab bar, folding rows with a tick, slider + number + arrows, lists, switches.
import { S, on, findItem, snapshot, scheduleSave, emit, change } from './store.js';
import * as player from './player.js';
import { kfToggle, kfState, kfNext } from './keyframes.js';
import { toast } from './tools.js';

export const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const I = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const IC = { reset: I('<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.3h4.3"/>', 17), kf: I('<path d="M12 4l7 8-7 8-7-8z"/>', 17), pick: I('<path d="M14 6l4 4M12 8l4 4-8 8H4v-4zM15 5l1.5-1.5a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3L19 9"/>', 17), dn: I('<path d="M6 9l6 6 6-6"/>', 14), plus: I('<path d="M12 5v14M5 12h14"/>'), inv: I('<rect x="4" y="4" width="16" height="16"/><path d="M4 20L20 4v16z" fill="currentColor"/>', 17), bin: I('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', 17) };
export const icon = I;
let live = []; // things that follow the playhead while the clip has keyframes
export function clearLive() { live = []; }
on(w => { if (w === 'time' || w === 'live') for (const f of live) f(); });
export const follow = f => live.push(f);

/** o: { l, get, set, min, max, step, def, unit, dec, grad, mid } */
export function num(b, o) {
  const dec = o.dec ?? (o.step && o.step < 1 ? (o.step < 0.1 ? 2 : 1) : 0), r = el('div', 'pu-n'), show = v => (o.show ? o.show(v) : (+v).toFixed(dec) + (o.unit || ''));
  r.innerHTML = `${o.l ? `<span class="pu-l">${o.l}</span>` : ''}<div class="pu-r">${o.noSlider ? '' : `<input type="range" class="${o.grad ? 'gr' : ''}${o.min < 0 && !o.nomid ? ' mid' : ''}" min="${o.toS ? 0 : o.min}" max="${o.toS ? 1000 : o.max}" step="${o.toS ? 1 : o.step || 1}" aria-label="${o.l || o.a || ''}">`}<span class="pu-v"><input inputmode="decimal" aria-label="${o.l || o.a || ''} number"><i><button aria-label="More">▴</button><button aria-label="Less">▾</button></i></span></div>`;
  const s = r.querySelector('input[type=range]'), t = r.querySelector('.pu-v input'), [up, dn] = r.querySelectorAll('.pu-v button'); if (o.grad) s.style.setProperty('--g', o.grad);
  const clamp = v => Math.max(o.min, Math.min(o.max, v)), draw = () => { const v = o.get(); if (s) { s.value = o.toS ? o.toS(v) * 1000 : v; s.style.setProperty('--p', ((s.value - s.min) / (s.max - s.min) * 100) + '%'); } if (document.activeElement !== t) t.value = show(v); };
  let snap = false; const put = v => { if (!snap) { snapshot(); snap = true; } o.set(clamp(v)); draw(); player.refresh(); emit('live'); }, end = () => { if (!snap) return; snap = false; S.P.updated = Date.now(); scheduleSave(); emit('edit'); if (o.done) o.done(); };
  if (s) { s.addEventListener('input', () => { let v = o.fromS ? o.fromS(s.value / 1000) : +s.value; if (o.def != null && !o.toS && Math.abs(v - o.def) < (o.max - o.min) * 0.012) v = o.def; put(v); }); s.addEventListener('change', end); s.addEventListener('dblclick', () => { if (o.def != null) { put(o.def); end(); } }); }
  t.addEventListener('focus', () => t.select()); t.addEventListener('keydown', e => { if (e.key === 'Enter') t.blur(); e.stopPropagation(); });
  t.addEventListener('change', () => { const v = parseFloat(t.value.replace(',', '.')); t.blur(); if (isFinite(v)) { put(v); end(); } draw(); }); t.addEventListener('blur', draw);
  let rep = 0; const stepBy = d => { const st = o.jump || o.step || 1; put(Math.round((o.get() + d * st) / st) * st); };
  for (const [q, d] of [[up, 1], [dn, -1]]) { q.addEventListener('pointerdown', e => { e.preventDefault(); stepBy(d); let n = 0; rep = setInterval(() => { if (++n > 4) stepBy(d); }, 70); }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) q.addEventListener(ev, () => { clearInterval(rep); end(); }); q.addEventListener('click', e => { if (!e.detail) { stepBy(d); end(); } }); }
  draw(); follow(draw); b.appendChild(r); r._draw = draw; return r;
}
export const unfold = id => { shut[id] = true; }; // true = the row is open
const shut = {}; // which rows the person folded
/** a row with a title; o: { t, on(): bool, set(bool), reset(), kf, id, open, right } → its body */
export function section(b, o) {
  const s = el('div', 'pu-s'), id = o.id || o.t; s.dataset.id = id; const open = () => shut[id] ?? (o.open !== false); const h = el('div', 'pu-h');
  h.innerHTML = `${o.set ? `<button class="pu-ck${o.on() ? ' on' : ''}" role="checkbox" aria-checked="${!!o.on()}" aria-label="${o.t}"></button>` : ''}<button class="pu-t">${o.t}${o.body === false ? '' : `<i>${IC.dn}</i>`}</button><span class="sp"></span>`;
  const bd = el('div', 'pu-b'), draw = () => { s.classList.toggle('shut', !open()); };
  if (o.set) h.querySelector('.pu-ck').onclick = async e => { const q = e.currentTarget; if (q.disabled) return; q.disabled = true; try { await o.set(!o.on()); } finally { q.disabled = false; } q.classList.toggle('on', !!o.on()); s.classList.toggle('off', !o.on()); };
  h.querySelector('.pu-t').onclick = () => { if (o.body === false) return h.querySelector('.pu-ck') && h.querySelector('.pu-ck').click(); shut[id] = !open(); draw(); };
  if (o.right) h.appendChild(o.right); if (o.reset) { const r = el('button', 'pu-i', IC.reset); r.title = 'Reset'; r.setAttribute('aria-label', 'Reset ' + o.t); r.onclick = () => o.reset(); h.appendChild(r); }
  if (o.kf) { const k = el('button', 'pu-i pu-k', IC.kf); k.title = 'Keyframe'; k.setAttribute('aria-label', 'Keyframe'); const d = () => k.classList.toggle('on', kfState() === 'remove'); k.onclick = () => { const m = kfToggle(); if (m) toast(m); player.refresh(); d(); }; d(); follow(d); const jump = (n, p, l) => { const q = el('button', 'pu-i pu-j', I(`<path d="${p}"/>`, 12)); q.title = l; q.setAttribute('aria-label', l); const z = () => q.classList.toggle('dim', kfNext(S.sel && findItem(S.sel.id), n) == null); q.onclick = () => { const t = kfNext(S.sel && findItem(S.sel.id), n); if (t != null) { player.pause(); player.seek(t); } }; z(); follow(z); return q; }; h.append(jump(-1, 'M15 5l-7 7 7 7', 'Previous keyframe'), k, jump(1, 'M9 5l7 7-7 7', 'Next keyframe')); } // 🔒 Dec 26 2026 15:53: ‹ ◇ ›
  if (o.set) s.classList.toggle('off', !o.on()); s.append(h, bd); draw(); b.appendChild(s); return bd;
}
export function soon(b, names) { for (const n of names) b.appendChild(el('div', 'pu-s pu-soon', `<div class="pu-h"><span class="pu-ck"></span><span class="pu-t">${n}</span><span class="sp"></span><em>SOON</em></div>`)); }
export function pickList(b, label, opts, get, set) {
  const r = el('div', 'pu-row', `${label ? `<span class="pu-l">${label}</span>` : ''}<select aria-label="${label}"></select>`), s = r.querySelector('select'); for (const [k, n] of Object.entries(opts)) { const q = el('option'); q.value = k; q.textContent = n; s.appendChild(q); } s.value = get(); s.onchange = async () => { await set(s.value); s.value = get(); }; b.appendChild(r); return s;
}
export function toggle(b, title, sub, get, set) { const r = el('div', 'pu-row', `<span class="pu-l"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span><button class="switch ${get() ? 'on' : ''}" role="switch" aria-label="${title}"><i></i></button>`), q = r.querySelector('button'); q.onclick = async () => { await set(!get()); q.classList.toggle('on', !!get()); }; b.appendChild(r); return r; }
export function seg(b, names, get, set) { const r = el('div', 'pu-seg'); r.style.gridTemplateColumns = `repeat(${names.length},1fr)`; const d = () => { r.innerHTML = ''; for (const n of names) { const q = el('button', n === get() ? 'a' : '', n); q.onclick = () => { set(n); d(); }; r.appendChild(q); } }; d(); b.appendChild(r); return r; }
export const note = (b, t) => b.appendChild(el('p', 'pu-note', t));
export function edit(fn, what) { change(fn, what); player.refresh(); }
/** the item as it is now (undo makes new objects) */
export const now = id => findItem(id);

/** a picture of the clip at the playhead; a tap gives the colour there */
export function pickColor(b, it, onPick, hint = 'Tap a colour in the picture') {
  const old = b.querySelector('.pu-pick'); if (old) return old.remove(); const src = player.frameOf(it), w0 = src && (src.videoWidth || src.naturalWidth), h0 = src && (src.videoHeight || src.naturalHeight); if (!w0) return toast('Move the playhead onto the clip');
  const w = 480, h = Math.max(20, Math.round(w * h0 / w0)), box = el('div', 'pu-pick', `<canvas width="${w}" height="${h}"></canvas><i></i><small>${hint}</small>`), c = box.querySelector('canvas'), x = c.getContext('2d', { willReadFrequently: true }), dot = box.querySelector('i'); x.drawImage(src, 0, 0, w, h);
  const at = e => { const r = c.getBoundingClientRect(), px = Math.max(1, Math.min(w - 2, Math.round((e.clientX - r.left) / r.width * w))), py = Math.max(1, Math.min(h - 2, Math.round((e.clientY - r.top) / r.height * h))), d = x.getImageData(px - 1, py - 1, 3, 3).data, o = [0, 0, 0]; for (let i = 0; i < 36; i += 4) for (let k = 0; k < 3; k++) o[k] += d[i + k] / 9; dot.style.cssText = `display:block;left:${c.offsetLeft + px / w * c.offsetWidth}px;top:${c.offsetTop + py / h * c.offsetHeight}px;background:rgb(${o.map(Math.round)})`; return o.map(Math.round); };
  let col = null; c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); col = at(e); }); c.addEventListener('pointermove', e => { if (col) col = at(e); }); c.addEventListener('pointerup', () => { if (col) { onPick(col); col = null; setTimeout(() => box.remove(), 250); } }); b.appendChild(box); box.scrollIntoView({ block: 'nearest' });
}
