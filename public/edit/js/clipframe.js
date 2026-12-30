// 🔒 Dec 30 2026 13:17 (owner, two pictures): the chosen main video has a frame in the preview, so its real size is seen at once, wide or tall. Own file; never exported.
import { S, on, selected } from './store.js';
import * as player from './player.js';
import { boxOf } from './geo.js';
export function initClipFrame(cv) {
  const f = document.createElement('div'); f.className = 'cfr'; cv.parentElement.appendChild(f);
  const update = () => {
    const it = S.sel && S.sel.kind === 'clip' && !player.isPlaying() && !S.multi ? selected() : null; if (!it || !it.tf || !cv.offsetWidth) return f.classList.remove('on');
    const b = boxOf(it, 'clip'), k = cv.offsetWidth / b.W, t = it.tf, s = t.scale || 1, w = b.w * s * k, h = b.h * s * (t.sy || 1) * k, x = cv.offsetLeft + (0.5 + (t.x || 0)) * cv.offsetWidth, y = cv.offsetTop + (0.5 + (t.y || 0)) * cv.offsetHeight;
    f.style.width = w + 'px'; f.style.height = h + 'px'; f.style.transform = `translate(${x - w / 2}px,${y - h / 2}px) rotate(${t.rot || 0}deg)`; f.classList.add('on');
  };
  player.drawn.add(update); on(w => { if (w === 'select' || w === 'play' || w === 'project' || w === 'edit') update(); });
}
