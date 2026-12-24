// MY ROSE BD Editing — panels for Remove BG, Retouch and Auto reframe (the work itself is in vision.js)
import { S, change, layout } from './store.js';
import * as player from './player.js';
import { openPanel, toast, slider, chips } from './tools.js';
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
  setTimeout(() => { if (!done) toast('মানুষ চেনার ফাইল আনা হচ্ছে (প্রথমবার একটু সময় লাগে)…', 8000); }, 400);
  try { await loadSeg(); done = true; return true; } catch (e) { done = true; toast('মানুষ চেনার ফাইল আনা গেল না — ইন্টারনেট দেখে আবার চেষ্টা করুন'); return false; }
}
const vis = it => (it.vis = it.vis || {});

export const VISION_ACTIONS = {
  async removebg(it) {
    if (!it || !it.media) return;
    openPanel('removebg', 'Remove BG', b => {
      switchRow(b, 'Remove background', 'শুধু মানুষটা থাকবে, পেছনটা সরে যাবে', () => !!(it.vis && it.vis.cut), async on => {
        if (on && !(await ensureModel())) return;
        change(() => { vis(it).cut = on; if (on) vis(it).blur = false; }); player.refresh(); toast(on ? 'পেছন সরানো হচ্ছে…' : 'পেছন আবার দেখা যাবে');
        setTimeout(() => player.refresh(), 600); VISION_ACTIONS.removebg(it);
      });
      switchRow(b, 'Background blur', 'মানুষ পরিষ্কার, পেছনটা নরম ঝাপসা', () => !!(it.vis && it.vis.blur), async on => {
        if (on && !(await ensureModel())) return;
        change(() => { vis(it).blur = on; if (on) vis(it).cut = false; }); player.refresh(); setTimeout(() => player.refresh(), 600); VISION_ACTIONS.removebg(it);
      });
      slider(b, 'Blur amount', () => (it.vis && it.vis.blurAmt) ?? 0.6, v => { vis(it).blurAmt = v; }, { fmt: v => Math.round(v * 100) });
      note(b, 'পেছন সরালে নিচে Background রং বা নিচের ক্লিপটা দেখা যায়। কাজটা পুরো আপনার ফোনেই হয়, কিছু আপলোড হয় না।');
    });
  },
  retouch(it) {
    if (!it || !it.media) return;
    openPanel('retouch', 'Retouch', b => {
      switchRow(b, 'Retouch', 'মুখ ও ত্বক মসৃণ আর উজ্জ্বল', () => !!(it.vis && it.vis.retouch), on => { change(() => { vis(it).retouch = on; }); player.refresh(); setTimeout(() => player.refresh(), 300); });
      slider(b, 'Smooth', () => (it.vis && it.vis.smooth) ?? 0.6, v => { vis(it).smooth = v; vis(it).retouch = true; }, { fmt: v => Math.round(v * 100) });
      slider(b, 'Fair', () => (it.vis && it.vis.white) ?? 0.4, v => { vis(it).white = v; vis(it).retouch = true; }, { fmt: v => Math.round(v * 100) });
      note(b, 'শুধু ত্বকের জায়গায় কাজ করে — চোখ, চুল, কাপড় আর পেছন আগের মতো থাকে।');
    });
  },
  reframe(it) {
    openPanel('reframe', 'Auto reframe', b => {
      chips(b, 'New size', { '9:16': '9:16 Reels', '1:1': '1:1 Post', '4:5': '4:5', '16:9': '16:9 YouTube' }, () => S.P.ratio, k => { S.P.ratio = k; }, { after: () => player.fit && player.fit() });
      switchRow(b, 'Follow the person', 'মানুষটা সবসময় মাঝখানে থাকবে — সব ক্লিপে', () => S.P.clips.length > 0 && S.P.clips.every(c => c.vis && c.vis.reframe), async on => {
        if (on && !(await ensureModel())) return;
        change(P => P.clips.forEach(c => { if (c.type !== 'image') { c.vis = c.vis || {}; c.vis.reframe = on; if (on) c.fit = 'fill'; } }));
        player.refresh(); setTimeout(() => player.refresh(), 600); toast(on ? 'ভিডিও নতুন মাপে, মানুষ মাঝখানে' : 'Auto reframe বন্ধ');
      });
      note(b, 'যেমন YouTube-এর চওড়া ভিডিও Reels-এর লম্বা মাপে আনলে মানুষটা কেটে যায় না, ক্যামেরা নিজে তাকে অনুসরণ করে।');
    });
  },
};
