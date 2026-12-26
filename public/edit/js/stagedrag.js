// MY ROSE BD Editing — move and resize on the preview (Dec 24 2026, owner). One finger moves; two fingers only resize,
// straight from the middle, and the picture no longer jumps left / right when one finger leaves. In the exact middle a
// centre line shows and the phone ticks; a held text shows the frame inside which it is always seen. Never exported.
import { paintOrder } from './lanes.js';
import { S, select, selected, snapshot, scheduleSave, emit, layout } from './store.js';
import * as player from './player.js';
import { buzz } from './ending.js';

const SNAP = 0.018, SAFE_X = 0.05, SAFE_Y = 0.07;

export function bindStage(cv) {
  const pts = new Map(); let drag = null, raf = 0, wheelT = 0;
  const g = document.createElement('div'); g.id = 'sgGuide'; g.innerHTML = '<i class="v"></i><i class="h"></i><i class="safe"></i>'; cv.parentElement.appendChild(g);
  const place = () => { g.style.left = cv.offsetLeft + 'px'; g.style.top = cv.offsetTop + 'px'; g.style.width = cv.offsetWidth + 'px'; g.style.height = cv.offsetHeight + 'px'; };
  g.querySelector('.safe').style.cssText = `left:${SAFE_X * 100}%;right:${SAFE_X * 100}%;top:${SAFE_Y * 100}%;bottom:${SAFE_Y * 100}%`;
  const paint = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; player.draw(); guides(); }); };
  const isText = d => d.kind === 'text';
  function guides() {
    const on = drag && drag.moved; g.classList.toggle('on', !!on); if (!on) return;
    place(); g.classList.toggle('cx', !!drag.cx); g.classList.toggle('cy', !!drag.cy); g.classList.toggle('txt', isText(drag));
    if (isText(drag)) { const b = player.boxes[drag.it.id]; if (b) g.classList.toggle('out', b.cx - b.w / 2 < cv.width * SAFE_X || b.cx + b.w / 2 > cv.width * (1 - SAFE_X) || b.cy - b.h / 2 < cv.height * SAFE_Y || b.cy + b.h / 2 > cv.height * (1 - SAFE_Y)); }
  }
  const hit = (cx, cy) => {
    const r = cv.getBoundingClientRect(), k = player.boxes._k || 1, x = (cx - r.left) * k, y = (cy - r.top) * k, P = S.P;
    const order = paintOrder(P).reverse();
    for (const [kind, it] of order) { const b = player.boxes[it.id]; if (b && Math.abs(x - b.cx) <= b.w / 2 + 10 && Math.abs(y - b.cy) <= b.h / 2 + 10) return { kind, it }; }
    return null;
  };
  const pos = d => (isText(d) ? [d.it.x, d.it.y] : [d.it.tf.x || 0, d.it.tf.y || 0]);
  const setPos = (d, x, y) => { if (isText(d)) { d.it.x = x; d.it.y = y; } else { d.it.tf.x = x; d.it.tf.y = y; } };
  const begin = (h, e) => { drag = { ...h, x0: e.clientX, y0: e.clientY, at: performance.now(), moved: false, done: false }; [drag.ox, drag.oy] = pos(drag); };
  const first = () => { if (!drag.moved) { snapshot(); drag.moved = true; } };
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };

  cv.addEventListener('pointerdown', e => {
    if (player.isPlaying()) player.pause();
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    if (pts.size === 2) {
      const it = selected();
      if (!drag && it && S.sel && S.sel.kind !== 'fx' && (it.tf || S.sel.kind === 'text')) begin({ kind: S.sel.kind, it }, e);
      if (!drag) return;
      // the first finger moved a little before the second came: put it back, two fingers never move sideways
      if (drag.moved && performance.now() - drag.at < 300) setPos(drag, drag.ox, drag.oy);
      drag.cx = drag.cy = false; drag.d0 = Math.max(20, dist()); drag.s0 = isText(drag) ? drag.it.size : (drag.it.tf.scale || 1); return;
    }
    if (pts.size > 2) return;
    const h = hit(e.clientX, e.clientY);
    if (h) { if (!S.sel || S.sel.id !== h.it.id) select(h.kind, h.it.id); begin(h, e); return; }
    // tap on the video = select the main clip under the playhead; when it is selected a drag moves it
    const l = layout(S.P).find(q => S.t >= q.start && S.t < q.end);
    if (l && l.clip.tf && S.sel && S.sel.id === l.clip.id) { begin({ kind: 'clip', it: l.clip }, e); return; }
    if (l) select('clip', l.clip.id); else select(null);
  });
  cv.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!drag || drag.done) return;
    if (pts.size >= 2) {
      if (!drag.d0) return; const f = dist() / drag.d0; if (!drag.moved && Math.abs(f - 1) < 0.02) return; first();
      if (isText(drag)) drag.it.size = Math.max(10, Math.min(1200, drag.s0 * f));
      else { let s = Math.max(0.05, Math.min(8, drag.s0 * f)); const full = Math.abs(s - 1) < 0.025; if (full) { s = 1; if (!drag.full) buzz(15); } drag.full = full; drag.it.tf.scale = s; }
      return paint();
    }
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return; first();
    const r = cv.getBoundingClientRect(), mid = isText(drag) ? 0.5 : 0;
    let x = drag.ox + (e.clientX - drag.x0) / r.width, y = drag.oy + (e.clientY - drag.y0) / r.height;
    if (isText(drag)) { x = Math.max(0, Math.min(1, x)); y = Math.max(0, Math.min(1, y)); }
    const cx = Math.abs(x - mid) < SNAP, cy = Math.abs(y - mid) < SNAP * r.width / r.height;
    if ((cx && !drag.cx) || (cy && !drag.cy)) buzz(18);
    drag.cx = cx; drag.cy = cy; setPos(drag, cx ? mid : x, cy ? mid : y); paint();
  });
  const up = e => {
    if (!pts.delete(e.pointerId) || !drag) return;
    if (pts.size) { if (drag.d0) drag.done = true; return; } // after a resize the finger that stays does nothing
    const moved = drag.moved; drag = null; guides(); if (moved) { player.refresh(); scheduleSave(); emit('edit'); }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => {
    const it = selected(); if (!it || !S.sel || S.sel.kind === 'fx' || (S.sel.kind !== 'text' && !it.tf)) return;
    e.preventDefault(); if (!wheelT) snapshot(); clearTimeout(wheelT); wheelT = setTimeout(() => { wheelT = 0; scheduleSave(); emit('edit'); }, 400);
    const f = e.deltaY < 0 ? 1.04 : 1 / 1.04;
    if (S.sel.kind === 'text') it.size = Math.max(10, Math.min(1200, it.size * f)); else it.tf.scale = Math.max(0.05, Math.min(8, (it.tf.scale || 1) * f));
    paint();
  }, { passive: false });
}
