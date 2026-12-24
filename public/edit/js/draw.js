// MY ROSE BD Editing — Draw: write or draw with your finger on top of the video (pen, marker, neon, eraser),
// then it becomes a picture layer on the timeline at the playhead (3 s, can be stretched like any overlay).
import { S, change, select, probeMedia } from './store.js';
import * as player from './player.js';
import { toast, newClip } from './tools.js';

const COLORS = ['#ffffff', '#111111', '#e11d48', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#f97316', '#ff4fa3', '#22d3ee'];
export function openDraw() {
  const stage = document.getElementById('cv'); if (!stage || !S.P) return;
  player.pause();
  const r = stage.getBoundingClientRect();
  const W = stage.width, H = stage.height;
  const wrap = document.createElement('div'); wrap.id = 'drawwrap';
  wrap.innerHTML = `<canvas id="drawcv" width="${W}" height="${H}" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px"></canvas>
  <div class="dw-bar"><div class="dw-row">${['pen', 'marker', 'neon', 'eraser'].map(k => `<button data-b="${k}" class="${k === 'pen' ? 'a' : ''}">${{ pen: '✎ Pen', marker: '▮ Marker', neon: '✦ Neon', eraser: '⌫ Eraser' }[k]}</button>`).join('')}</div>
  <div class="dw-row">${COLORS.map((c, i) => `<i data-c="${c}" class="${i === 2 ? 'a' : ''}" style="background:${c}"></i>`).join('')}</div>
  <div class="dw-row"><span>Size</span><input type="range" min="2" max="40" value="8"><button data-a="undo">↶</button><button data-a="clear">Clear</button><button data-a="cancel">Cancel</button><button data-a="done" class="dw-ok">✓ Done</button></div></div>`;
  document.body.appendChild(wrap);
  const cv = wrap.querySelector('#drawcv'), g = cv.getContext('2d');
  let brush = 'pen', color = '#e11d48', size = 8, drawing = false, last = null; const undo = [];
  const k = W / r.width;
  wrap.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { brush = b.dataset.b; wrap.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('a', x === b)); });
  wrap.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { color = b.dataset.c; wrap.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('a', x === b)); if (brush === 'eraser') brush = 'pen'; });
  wrap.querySelector('input[type=range]').oninput = e => { size = +e.target.value; };
  const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * k, (e.clientY - b.top) * k]; };
  const style = () => {
    g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = brush === 'eraser' ? 'destination-out' : 'source-over';
    g.lineWidth = size * k * (brush === 'marker' ? 2.2 : 1); g.strokeStyle = color; g.globalAlpha = brush === 'marker' ? 0.55 : 1;
    g.shadowBlur = brush === 'neon' ? size * k * 2 : 0; g.shadowColor = color;
  };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); drawing = true; undo.push(g.getImageData(0, 0, W, H)); if (undo.length > 30) undo.shift(); last = pos(e); style(); g.beginPath(); g.moveTo(...last); g.lineTo(last[0] + 0.1, last[1]); g.stroke(); };
  cv.onpointermove = e => { if (!drawing) return; const p = pos(e); style(); g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); if (brush === 'neon') { g.shadowBlur = 0; g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, size * k * 0.35); g.stroke(); } last = p; };
  cv.onpointerup = () => { drawing = false; };
  const close = () => wrap.remove();
  wrap.querySelector('[data-a=undo]').onclick = () => { const d = undo.pop(); if (d) g.putImageData(d, 0, 0); };
  wrap.querySelector('[data-a=clear]').onclick = () => { undo.push(g.getImageData(0, 0, W, H)); g.clearRect(0, 0, W, H); };
  wrap.querySelector('[data-a=cancel]').onclick = close;
  wrap.querySelector('[data-a=done]').onclick = async () => {
    const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
    close();
    if (!blob) return;
    const empty = !g.getImageData(0, 0, W, H).data.some((v, i) => i % 4 === 3 && v > 0);
    if (empty) return toast('কিছু আঁকা হয়নি');
    const m = await probeMedia(new File([blob], 'drawing.png', { type: 'image/png' }), 'Drawing');
    const o = { ...newClip(m), start: S.t, out: 3 }; o.tf = { ...o.tf, scale: 2 }; // full frame (overlays start at half width)
    change(P => P.overlays.push(o), 'project'); select('overlay', o.id); player.refresh();
    toast('আঁকাটা ভিডিওতে বসেছে — টেনে সময় বাড়াতে পারেন');
  };
}
