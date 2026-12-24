// MY ROSE BD Editing — thin frame with four round corner buttons on the chosen text, sticker or overlay (owner, Dec 25 2026,
// like CapCut): ✕ delete · ✎ edit · ⧉ copy · ⤡ drag = bigger / smaller + turn. Used by the preview and by the Cover page.
import { buzz } from './ending.js';
const I = d => `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = { del: I('<path d="M6 6l12 12M18 6 6 18"/>'), edit: I('<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19z"/>'), dup: I('<rect x="8.5" y="8.5" width="11" height="11"/><path d="M15.5 8.5v-4h-11v11h4"/>'), size: I('<path d="M7 7l10 10M17 11v6h-6M7 13V7h6"/>') };
const LAB = { del: 'Delete', edit: 'Edit', dup: 'Copy', size: 'Resize and turn' };
const isTf = it => !!it.tf;
const getRot = it => (isTf(it) ? it.tf.rot : it.rot) || 0, setRot = (it, v) => { if (isTf(it)) it.tf.rot = v; else it.rot = v; };
const getSize = it => (isTf(it) ? it.tf.scale || 1 : it.size || 90);
const setSize = (it, v) => { if (isTf(it)) it.tf.scale = Math.max(0.05, Math.min(8, v)); else it.size = Math.max(10, Math.min(1200, v)); };

// o: { item(), box(it) → {cx,cy,w,h} in CSS px of the canvas, onDelete, onEdit, onCopy, begin, live, done }
export function makeHandles(host, cv, o) {
  const fr = document.createElement('div'); fr.className = 'hnd-f'; host.appendChild(fr);
  const b = {};
  for (const k of ['del', 'edit', 'dup', 'size']) { const x = b[k] = document.createElement('button'); x.type = 'button'; x.className = 'hnd-b ' + k; x.innerHTML = IC[k]; x.setAttribute('aria-label', LAB[k]); host.appendChild(x); }
  b.del.onclick = () => { const it = o.item(); if (it) o.onDelete(it); };
  b.edit.onclick = () => { const it = o.item(); if (it) o.onEdit(it); };
  b.dup.onclick = () => { const it = o.item(); if (it) o.onCopy(it); };
  const show = v => { fr.classList.toggle('on', v); for (const k in b) b[k].classList.toggle('on', v); };
  function update() {
    const it = o.item(), q = it && o.box(it); if (!q) return show(false);
    const w = Math.max(64, q.w + 8), h = Math.max(44, q.h + 8), x = cv.offsetLeft + q.cx, y = cv.offsetTop + q.cy, r = getRot(it), a = r * Math.PI / 180, W = host.clientWidth, H = host.clientHeight;
    fr.style.width = w + 'px'; fr.style.height = h + 'px'; fr.style.transform = `translate(${x - w / 2}px,${y - h / 2}px) rotate(${r}deg)`;
    const at = (k, sx, sy) => { // a corner that is outside the picture area stays reachable at its edge
      const px = x + sx * w / 2 * Math.cos(a) - sy * h / 2 * Math.sin(a), py = y + sx * w / 2 * Math.sin(a) + sy * h / 2 * Math.cos(a);
      b[k].style.transform = `translate(${Math.max(16, Math.min(W - 16, px)) - 14}px,${Math.max(16, Math.min(H - 16, py)) - 14}px)`;
    };
    at('del', -1, -1); at('edit', 1, -1); at('dup', -1, 1); at('size', 1, 1); show(true);
  }
  let d = null;
  b.size.addEventListener('pointerdown', e => {
    const it = o.item(), q = it && o.box(it); if (!q) return; e.preventDefault(); e.stopPropagation();
    const r = cv.getBoundingClientRect(), cx = r.left + q.cx, cy = r.top + q.cy;
    d = { it, cx, cy, d0: Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy)), a0: Math.atan2(e.clientY - cy, e.clientX - cx), s: getSize(it), r: getRot(it), moved: false, stop: false };
    b.size.setPointerCapture(e.pointerId);
  });
  b.size.addEventListener('pointermove', e => {
    if (!d) return; const l = Math.hypot(e.clientX - d.cx, e.clientY - d.cy), an = Math.atan2(e.clientY - d.cy, e.clientX - d.cx);
    if (!d.moved) { if (Math.abs(l - d.d0) < 3 && Math.abs(an - d.a0) < 0.03) return; d.moved = true; o.begin(); }
    let r = d.r + (an - d.a0) * 180 / Math.PI; r = ((r + 180) % 360 + 360) % 360 - 180;
    const s = Math.round(r / 90) * 90, near = Math.abs(r - s) < 3; if (near) { r = s; if (!d.stop) buzz(15); } d.stop = near;
    setSize(d.it, d.s * l / d.d0); setRot(d.it, Math.round(r * 10) / 10); o.live(); update();
  });
  const end = () => { if (!d) return; const m = d.moved; d = null; if (m) o.done(); };
  b.size.addEventListener('pointerup', end); b.size.addEventListener('pointercancel', end);
  return { update, hide: () => show(false) };
}
