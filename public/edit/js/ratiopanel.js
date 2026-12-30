// MY ROSE BD Editing — the Ratio list like CapCut's (owner, Dec 25 2026): Original · Custom · every size with its own shape.
import { S, change, canvasSize } from './store.js';
import * as player from './player.js';
import { openPanel, slider } from './tools.js';

const LIST = [['original', 'Original', ''], ['9:16', '9:16', 'Reels · TikTok'], ['16:9', '16:9', 'YouTube'], ['1:1', '1:1', 'Post'], ['3:4', '3:4', ''], ['4:3', '4:3', ''], ['4:5', '4:5', 'Instagram'], ['2:1', '2:1', ''], ['2.35:1', '2.35:1', 'Cinema'], ['1.85:1', '1.85:1', ''], ['5.8', '5.8-inch', 'Phone'], ['custom', 'Custom', '']];
const SHAPE = { '9:16': [9, 16], '16:9': [16, 9], '1:1': [1, 1], '3:4': [3, 4], '4:3': [4, 3], '4:5': [4, 5], '2:1': [2, 1], '2.35:1': [2.35, 1], '1.85:1': [1.85, 1], 5.8: [9, 19.5] };
export function ratioPanel() {
  openPanel('ratio', 'Ratio', b => {
    const row = document.createElement('div'); row.className = 'rt-row'; const more = document.createElement('div'); b.append(row, more);
    const draw = () => {
      row.innerHTML = ''; more.innerHTML = '';
      for (const [k, n, s] of LIST) {
        const [w, h] = k === 'original' ? canvasSize({ ...S.P, ratio: 'original' }, 100) : k === 'custom' ? (S.P.ratioWH || [10, 10]) : SHAPE[k], z = 38 / Math.max(w, h);
        const x = document.createElement('button'); x.className = 'rt' + (S.P.ratio === k ? ' a' : ''); x.dataset.k = k;
        x.innerHTML = `<span class="rt-b"><i style="width:${(w * z).toFixed(1)}px;height:${(h * z).toFixed(1)}px"${k === 'custom' ? ' class="cu"' : ''}></i></span><b>${n}</b><small>${s || '&nbsp;'}</small>`;
        x.onclick = () => { change(P => { if (k === 'custom' && !P.ratioWH) { const [cw, ch] = canvasSize(P, 1080); P.ratioWH = [cw, ch]; } P.ratio = k; P.rset = 1; }); draw(); player.fit(); };
        row.appendChild(x);
      }
      const cur = row.querySelector('.a'); if (cur) row.scrollLeft = cur.offsetLeft - row.clientWidth / 2 + 36;
      if (S.P.ratio === 'custom') {
        const f = i => v => { S.P.ratioWH[i] = v; player.fit(); };
        slider(more, 'Width', () => S.P.ratioWH[0], f(0), { min: 480, max: 1920, step: 20, fmt: v => Math.round(v) }); slider(more, 'Height', () => S.P.ratioWH[1], f(1), { min: 480, max: 1920, step: 20, fmt: v => Math.round(v) });
      }
    };
    draw();
  });
}
