// 🔒 Dec 25 2026 (owner 11:25). Own file. The mask on the preview: drag it, its corners and round buttons; Brush paints, Pen sets points. Never in the finished video.
import { S, snapshot, scheduleSave, emit } from './store.js';
import * as player from './player.js';
import { boxOf } from './geo.js';
import { kfItem } from './keyframes.js';

let box = null, st = null;
export function hideMask() { if (box) { box.remove(); box = null; } if (st) player.drawn.delete(st.draw); st = null; }
/** o: { it(), kind, start(), list() → masks, cur() → index, erase(), host: element that must stay on the page, done() } */
export function showMask(o) {
  hideMask(); const cv = document.getElementById('cv'), host = cv && cv.parentElement; if (!host) return; box = document.createElement('div'); box.id = 'mkStage';
  box.innerHTML = '<svg><g><path class="s"/><path class="x"/></g></svg>' + ['w', 'h', 'z', 'r', 'f'].map(k => `<button class="mk-${k}" aria-label="${{ w: 'Width', h: 'Height', z: 'Size', r: 'Turn', f: 'Feather' }[k]}"></button>`).join(''); host.appendChild(box);
  const g = box.querySelector('g'), sp = box.querySelector('.s'), xp = box.querySelector('.x'), kn = {}; for (const k of ['w', 'h', 'z', 'r', 'f']) kn[k] = box.querySelector('.mk-' + k);
  const m = () => o.list()[o.cur()], geo = () => { // from mask units to px of the canvas on the page
    const it = kfItem(o.it(), Math.max(0, S.t - o.start())), b = boxOf(it, o.kind), k = cv.offsetWidth / b.W, t = it.tf || {}, s = t.scale || 1; return { U: Math.min(b.w, b.h), k, cx: cv.offsetWidth / 2 + (t.x || 0) * cv.offsetWidth, cy: cv.offsetHeight / 2 + (t.y || 0) * cv.offsetHeight, a: (t.rot || 0) * Math.PI / 180, sx: s * k * (t.flip ? -1 : 1), sy: s * k * (t.sy || 1) * (t.flipV ? -1 : 1) }; };
  const to = (q, x, y) => { x *= q.U * q.sx; y *= q.U * q.sy; return [q.cx + x * Math.cos(q.a) - y * Math.sin(q.a), q.cy + x * Math.sin(q.a) + y * Math.cos(q.a)]; }, back = (q, X, Y) => { const x = X - q.cx, y = Y - q.cy; return [(x * Math.cos(q.a) + y * Math.sin(q.a)) / (q.U * q.sx), (-x * Math.sin(q.a) + y * Math.cos(q.a)) / (q.U * q.sy)]; };
  const loc = (M, x, y) => { const r = (M.r || 0) * Math.PI / 180; return [M.x + x * Math.cos(r) - y * Math.sin(r), M.y + x * Math.sin(r) + y * Math.cos(r)]; };
  function draw() {
    if (!box || !o.host.isConnected || !o.it()) return hideMask(); const M = m(); box.hidden = !M || player.isPlaying(); if (box.hidden) return; box.style.cssText = `left:${cv.offsetLeft}px;top:${cv.offsetTop}px;width:${cv.offsetWidth}px;height:${cv.offsetHeight}px`;
    const q = geo(), a = M.w / 2, b = M.h / 2, L = p => p.map(([x, y], i) => { const z = to(q, ...loc(M, x, y)); return (i ? 'L' : 'M') + z[0].toFixed(1) + ' ' + z[1].toFixed(1); }).join(''), far = 4; let d = '', free = M.k === 'brush' || M.k === 'pen';
    if (M.k === 'split') d = L([[-far, 0], [far, 0]]); else if (M.k === 'film') d = L([[-far, -b], [far, -b]]) + L([[-far, b], [far, b]]); else if (M.k === 'circle') d = L(Array.from({ length: 49 }, (_, i) => [Math.cos(i / 24 * Math.PI) * a, Math.sin(i / 24 * Math.PI) * b])); else if (!free) d = L([[-a, -b], [a, -b], [a, b], [-a, b], [-a, -b]]); else if (M.k === 'pen') d = (M.s || []).length ? L(M.s) + ((M.s.length > 2) ? 'Z' : '') : '';
    sp.setAttribute('d', d); xp.setAttribute('d', M.k === 'pen' ? (M.s || []).map(p => { const z = to(q, ...loc(M, ...p)); return `M${z[0] - 4} ${z[1] - 4}h8v8h-8z`; }).join('') : free ? '' : L([[-0.03, 0], [0.03, 0]]) + L([[0, -0.03], [0, 0.03]]));
    const on = { w: !free && M.k !== 'split' && M.k !== 'film', h: !free && M.k !== 'split', z: !free && M.k !== 'split' && M.k !== 'film', r: !free, f: !free }, gap = 26 / Math.max(1, Math.abs(q.U * q.sy)), e = M.k === 'split' ? 0 : b; const P = { w: [a, 0], h: [0, M.k === 'film' ? b : b], z: [a, b], r: [0, e + gap * 1.5], f: [0, -e - gap * 1.5 - (M.f || 0) / 100 * 0.12] };
    for (const k in kn) { kn[k].hidden = !on[k]; if (!on[k]) continue; const z = to(q, ...loc(M, ...P[k])); kn[k].style.transform = `translate(${Math.max(12, Math.min(cv.offsetWidth - 12, z[0])) - 13}px,${Math.max(12, Math.min(cv.offsetHeight - 12, z[1])) - 13}px)`; }
    box.classList.toggle('free', free);
  }
  const pts = new Map(); let dr = null; const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  box.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation(); if (player.isPlaying()) player.pause(); const M = m(); if (!M) return; box.setPointerCapture(e.pointerId); const p = at(e); pts.set(e.pointerId, p); const q = geo(), u = back(q, ...p), md = (e.target.className || '').toString().replace('mk-', '');
    if (pts.size === 2 && dr) { const [a, b] = [...pts.values()]; dr = { ...dr, md: 'pinch', M0: { ...M }, d0: Math.hypot(a[0] - b[0], a[1] - b[1]), a0: Math.atan2(b[1] - a[1], b[0] - a[0]) }; return; }
    snapshot(); dr = { md: ['w', 'h', 'z', 'r', 'f'].includes(md) ? md : 'move', q, u, M0: JSON.parse(JSON.stringify(M)) };
    if (M.k === 'brush') { dr.md = 'paint'; M.s = [...(M.s || []), { b: M.b || 12, e: o.erase(), p: [[+u[0].toFixed(4), +u[1].toFixed(4)]] }]; upd(); }
    if (M.k === 'pen') { const i = (M.s || []).findIndex(z => { const c = to(q, ...loc(M, ...z)); return Math.hypot(c[0] - p[0], c[1] - p[1]) < 14; }); if (i >= 0) { dr.md = 'pt'; dr.i = i; } else { M.s = [...(M.s || []), [+(u[0] - M.x).toFixed(4), +(u[1] - M.y).toFixed(4)]]; dr.md = 'pt'; dr.i = M.s.length - 1; } upd(); }
  });
  const upd = () => { player.refresh(); emit('live'); };
  box.addEventListener('pointermove', e => {
    if (!dr || !pts.has(e.pointerId)) return; const p = at(e); pts.set(e.pointerId, p); const M = m(), Z = dr.M0; if (!M) return; const u = back(dr.q, ...p), x = u[0] - M.x, y = u[1] - M.y, r = (M.r || 0) * Math.PI / 180, lx = x * Math.cos(r) + y * Math.sin(r), ly = -x * Math.sin(r) + y * Math.cos(r), cl = v => +Math.max(0.03, Math.min(6, v)).toFixed(4);
    if (dr.md === 'pinch' && pts.size >= 2) { const [a, b] = [...pts.values()], k = Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(10, dr.d0); M.w = cl(Z.w * k); M.h = cl(Z.h * k); M.r = Math.round((Z.r || 0) + (Math.atan2(b[1] - a[1], b[0] - a[0]) - dr.a0) * 180 / Math.PI); }
    else if (dr.md === 'move') { let nx = Z.x + u[0] - dr.u[0], ny = Z.y + u[1] - dr.u[1]; if (Math.abs(nx) < 0.012) nx = 0; if (Math.abs(ny) < 0.012) ny = 0; M.x = +nx.toFixed(4); M.y = +ny.toFixed(4); }
    else if (dr.md === 'w') M.w = cl(Math.abs(lx) * 2); else if (dr.md === 'h') M.h = cl(Math.abs(ly) * 2);
    else if (dr.md === 'z') { const k = Math.hypot(lx, ly) / Math.max(0.01, Math.hypot(Z.w / 2, Z.h / 2)); M.w = cl(Z.w * k); M.h = cl(Z.h * k); }
    else if (dr.md === 'r') { let v = Math.atan2(y, x) * 180 / Math.PI - 90; v = ((v + 540) % 360) - 180; const s = Math.round(v / 45) * 45; M.r = Math.round(Math.abs(v - s) < 4 ? s : v); }
    else if (dr.md === 'f') { M.f = Math.round(Math.max(0, Math.min(100, (Z.f || 0) + (dr.u0 ??= Math.hypot(dr.u[0] - M.x, dr.u[1] - M.y), Math.hypot(x, y) - dr.u0) * 260))); }
    else if (dr.md === 'paint') { const s = M.s[M.s.length - 1], l = s.p[s.p.length - 1]; if (Math.hypot(l[0] - u[0], l[1] - u[1]) > 0.006) s.p.push([+u[0].toFixed(4), +u[1].toFixed(4)]); }
    else if (dr.md === 'pt') { M.s = M.s.map((z, i) => (i === dr.i ? [+(u[0] - M.x).toFixed(4), +(u[1] - M.y).toFixed(4)] : z)); } upd();
  });
  const up = e => { if (!pts.delete(e.pointerId)) return; if (!pts.size && dr) { dr = null; S.P.updated = Date.now(); scheduleSave(); emit('edit'); o.done && o.done(); } else if (dr) dr.md = 'none'; }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  st = { draw }; player.drawn.add(draw); draw();
}
