// MY ROSE BD Editing — panels for Remove BG, Retouch and Auto reframe (the work itself is in vision.js)
import { S, change, layout } from './store.js';
import * as player from './player.js';
import { openPanel, toast, slider, chips, setGroup } from './tools.js';
import { loadSeg } from './vision.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
function switchRow(b, title, sub, get, set) {
  const r = el('div', 'xs-row', `<div><b>${title}</b><small>${sub}</small></div><button class="switch ${get() ? 'on' : ''}"><i></i></button>`);
  r.querySelector('button').onclick = async e => { const btn = e.currentTarget; await set(!get()); btn.classList.toggle('on', !!get()); };
  b.appendChild(r);
}
const note = (b, t) => b.appendChild(el('div', 'fp-note', t));
async function ensureModel() {
  let done = false;
  setTimeout(() => { if (!done) toast('Loading person detection (slower the first time)…', 8000); }, 400);
  try { await loadSeg(); done = true; return true; } catch (e) { done = true; toast('Could not load person detection. Check the internet and try again'); return false; }
}
const vis = it => (it.vis = it.vis || {});

export const VISION_ACTIONS = {
  async removebg(it) {
    if (!it || !it.media) return;
    openPanel('removebg', 'Remove BG', b => {
      switchRow(b, 'Remove background', 'Keeps only the person', () => !!(it.vis && it.vis.cut), async on => {
        if (on && !(await ensureModel())) return;
        change(() => { vis(it).cut = on; if (on) vis(it).blur = false; }); player.refresh(); toast(on ? 'Removing the background…' : 'Background is back');
        setTimeout(() => player.refresh(), 600); VISION_ACTIONS.removebg(it);
      });
      switchRow(b, 'Background blur', 'Sharp person, soft background', () => !!(it.vis && it.vis.blur), async on => {
        if (on && !(await ensureModel())) return;
        change(() => { vis(it).blur = on; if (on) vis(it).cut = false; }); player.refresh(); setTimeout(() => player.refresh(), 600); VISION_ACTIONS.removebg(it);
      });
      slider(b, 'Blur amount', () => (it.vis && it.vis.blurAmt) ?? 0.6, v => { vis(it).blurAmt = v; }, { fmt: v => Math.round(v * 100) });
      note(b, 'The Background colour or the clip below shows through. All of it runs on your device, nothing is uploaded.');
    });
  },
  retouch(it) {
    if (!it || !it.media) return; if (window.innerWidth < 900) return setGroup('retouch'); return import('./clippanel.js').then(m => m.clipPanel(it, 'Video', 'Retouch')); // 🔒 Dec 25 2026 (owner 13:16): Face · Body · Hair
    openPanel('retouch', 'Retouch', b => {
      switchRow(b, 'Retouch', 'Smooth, bright face and skin', () => !!(it.vis && it.vis.retouch), on => { change(() => { vis(it).retouch = on; }); player.refresh(); setTimeout(() => player.refresh(), 300); });
      slider(b, 'Smooth', () => (it.vis && it.vis.smooth) ?? 0.6, v => { vis(it).smooth = v; vis(it).retouch = true; }, { fmt: v => Math.round(v * 100) });
      slider(b, 'Fair', () => (it.vis && it.vis.white) ?? 0.4, v => { vis(it).white = v; vis(it).retouch = true; }, { fmt: v => Math.round(v * 100) });
      note(b, 'Works only on skin: eyes, hair, clothes and background stay the same.');
    });
  },
  reframe(it) {
    openPanel('reframe', 'Auto reframe', b => {
      chips(b, 'New size', { '9:16': '9:16 Reels', '1:1': '1:1 Post', '4:5': '4:5', '16:9': '16:9 YouTube' }, () => S.P.ratio, k => { S.P.ratio = k; S.P.rset = 1; }, { after: () => player.fit && player.fit() });
      switchRow(b, 'Follow the person', 'Keeps the person in the middle, in every clip', () => S.P.clips.length > 0 && S.P.clips.every(c => c.vis && c.vis.reframe), async on => {
        if (on && !(await ensureModel())) return;
        change(P => P.clips.forEach(c => { if (c.type !== 'image') { c.vis = c.vis || {}; c.vis.reframe = on; if (on) c.fit = 'fill'; } }));
        player.refresh(); setTimeout(() => player.refresh(), 600); toast(on ? 'New ratio, person in the middle' : 'Auto reframe off');
      });
      note(b, 'When a wide video becomes a tall Reel, the camera follows the person so nobody is cut off.');
    });
  },
};
