// MY ROSE BD Editing — the Transitions panel, laid out like CapCut (owner, Dec 24 2026; replaces our old 5-tab Transition list):
// header Transitions ✓ · 🔍 search · ☆ saved · CapCut's 16 sections in CapCut's order · photo tiles (his photos → his two
// people) that play the move · Length · Apply to all. Every one of the 2,687 names runs a working look (cctrans.js).
import { S, change } from './store.js';
import { TR_SECTIONS, trIds, trRecipe, trTile } from './cctrans.js';
import * as player from './player.js';
import { openPanel, toast, slider } from './tools.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const P = n => `/edit/img/models/p/${String(n).padStart(2, '0')}.jpg`;
const OWN = (man, bg) => `/edit/img/models/${man ? 'm' : 'w'}-${bg}.jpg`;
const SEC_SET = { Trending: [26, 21, 1, 29, 14, 2], 'New Year': [17, 19, 28, 16, 25, 30], Classic: [22, 11, 9, 3, 6], NEW: [24, 27, 31, 1, 29], Hits: [23, 6, 3, 24, 27], Ducky: [29, 9, 20, 14], Overlay: [12, 4, 15, 13, 20], Light: [26, 16, 28, 30, 4], Camera: [23, 31, 24, 11, 6], '3D': [20, 13, 21, 22], Blur: [31, 24, 3, 11], Basic: [22, 9, 11, 7], Slide: [9, 22, 20, 14, 15], Glitch: [30, 17, 23, 16], Distortion: [2, 21, 1, 26], Mask: [11, 22, 9, 12] };
const BGS = ['day', 'studio', 'warm', 'cool', 'night', 'festive'];
// tile = two pictures: the first clip (a photo) and the next clip (the owner's woman / man)
function picsFor(sec, i) {
  const list = SEC_SET[sec] || [1, 2, 3], bg = sec === 'New Year' || sec === 'Light' ? 'festive' : sec === 'Glitch' || sec === 'Camera' ? 'night' : BGS[(i + sec.length) % BGS.length];
  const a = P(list[(i + sec.length) % list.length]), b = OWN(i % 2 === 1, bg);
  return i % 3 === 2 ? [b, a] : [a, b];
}
const favs = () => { try { return JSON.parse(localStorage.getItem('mrbd-fav-tr') || '[]'); } catch (e) { return []; } };
const setFavs = a => { try { localStorage.setItem('mrbd-fav-tr', JSON.stringify(a)); } catch (e) {} };
let lastSec = 0, applyAll = false;

export function ccTransitionPanel(it, o = {}) {
  if (!it.trans) it.trans = { type: 'none', dur: 0.5 };
  openPanel('transition', 'Transitions', b => {
    const body = el('div', 'fp');
    b.appendChild(body);
    let mode = 'cat', q = '';
    const row = el('div', 'fp-row'), grid = el('div', 'fp-grid fx-grid tr-grid');
    body.appendChild(row); body.appendChild(grid);
    const drawRow = () => {
      row.innerHTML = '';
      const s = el('button', 'fp-ib' + (mode === 'search' ? ' a' : ''), '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>');
      s.onclick = () => { mode = mode === 'search' ? 'cat' : 'search'; q = ''; drawRow(); drawGrid(); };
      const f = el('button', 'fp-ib' + (mode === 'fav' ? ' a' : ''), `<svg viewBox="0 0 24 24" width="20" height="20" fill="${mode === 'fav' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg>`);
      f.onclick = () => { mode = mode === 'fav' ? 'cat' : 'fav'; drawRow(); drawGrid(); };
      row.appendChild(s); row.appendChild(f);
      if (mode === 'search') {
        const inp = el('input', 'fp-q'); inp.placeholder = 'Search transitions'; inp.value = q;
        inp.oninput = () => { q = inp.value.trim().toLowerCase(); drawGrid(); };
        row.appendChild(inp); setTimeout(() => inp.focus(), 30);
      } else {
        const cats = el('div', 'fp-cats');
        TR_SECTIONS.forEach((sec, i) => { const t = el('button', mode === 'cat' && i === lastSec ? 'a' : '', sec.n); t.onclick = () => { mode = 'cat'; lastSec = i; drawRow(); drawGrid(); }; cats.appendChild(t); });
        row.appendChild(cats);
        const a = cats.querySelector('.a'); if (a) setTimeout(() => a.scrollIntoView({ inline: 'center', block: 'nearest' }), 0);
      }
    };
    const mark = k => grid.querySelectorAll('.fp-t').forEach(x => x.classList.toggle('a', x._k === k || (k === 'none' && x.classList.contains('none'))));
    const pick = k => {
      change(() => {
        it.trans = { ...(it.trans || {}), type: k, dur: it.trans && it.trans.dur ? it.trans.dur : 0.5 };
        if (applyAll) S.P.clips.forEach((c, i) => { if (i < S.P.clips.length - 1) c.trans = { ...it.trans }; });
      });
      player.refresh(); mark(k);
      if (k !== 'none') { const R = trRecipe(k); toast('⋈ ' + (R ? R.n : 'Transition')); if (o.preview) o.preview(); }
    };
    let more = null;
    const drawGrid = () => {
      grid.innerHTML = ''; if (more) { more.disconnect(); more = null; }
      let keys;
      if (mode === 'search') { keys = []; if (q) TR_SECTIONS.forEach((s, si) => s.names.forEach((n, i) => { if (n.toLowerCase().includes(q) || s.n.toLowerCase().includes(q)) keys.push(`t:${si}:${i}`); })); }
      else if (mode === 'fav') keys = favs().filter(k => trRecipe(k));
      else keys = trIds(lastSec);
      const cur = it.trans ? it.trans.type : 'none';
      const none = el('button', 'fp-t none' + (!cur || cur === 'none' ? ' a' : ''), '<div class="fp-img"><span>⊘</span></div><div class="fp-n" style="background:#444">None</div>');
      none.onclick = () => pick('none'); grid.appendChild(none);
      const fv = favs();
      let shown = 0;
      const page = () => {
        const end = Math.min(keys.length, shown + 40);
        for (; shown < end; shown++) {
          const k = keys[shown], R = trRecipe(k); if (!R) continue;
          const T = trTile(k), [pa, pb] = picsFor(R.s, shown);
          const t = el('button', `fp-t tr-t tr-${T.anim} tr-d${T.dir}` + (cur === k ? ' a' : ''),
            `<div class="fp-img tr-a" style="background-image:url('${pa}')"></div><div class="fp-img tr-b" style="background-image:url('${pb}')"></div>${T.col && T.col !== 'rainbow' ? `<div class="tr-glow" style="background:${T.col}"></div>` : ''}<span class="fp-star${fv.includes(k) ? ' on' : ''}" title="Save">★</span><div class="fp-n">${R.n}</div>`);
          t._k = k; t.title = R.n;
          t.onclick = e => {
            if (e.target.classList.contains('fp-star')) { const a = favs(); const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); setFavs(a); toast(i >= 0 ? 'Saved থেকে সরানো হলো' : '☆ Saved-এ রাখা হলো'); e.target.classList.toggle('on', i < 0); return; }
            pick(k);
          };
          grid.appendChild(t);
        }
        if (shown < keys.length) {
          const sent = el('div', 'fp-more', `আরো ${(keys.length - shown).toLocaleString('bn-BD')}টা ট্রানজিশন…`); grid.appendChild(sent);
          more = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { more.disconnect(); more = null; sent.remove(); page(); } }, { rootMargin: '200px' });
          more.observe(sent);
        }
      };
      page();
      if (mode === 'fav' && !keys.length) grid.appendChild(el('div', 'fp-empty', 'পছন্দের ট্রানজিশনের কোণার ★ চাপুন — এখানে জমা থাকবে।'));
      if (mode === 'search' && q && !keys.length) grid.appendChild(el('div', 'fp-empty', 'এই নামে কোনো ট্রানজিশন নেই।'));
    };
    drawRow(); drawGrid();
    const bot = el('div', 'fp-bot tr-bot');
    body.appendChild(bot);
    slider(bot, 'Length', () => (it.trans && it.trans.dur) || 0.5, v => { it.trans.dur = v; if (applyAll) S.P.clips.forEach((c, i) => { if (i < S.P.clips.length - 1 && c.trans) c.trans.dur = v; }); }, { min: 0.1, max: 3, step: 0.05, fmt: v => (+v).toFixed(1) + 's' });
    const ck = el('label', 'fp-all', `<input type="checkbox" ${applyAll ? 'checked' : ''}> Apply to all`);
    ck.querySelector('input').onchange = e => { applyAll = e.target.checked; if (applyAll) { change(() => S.P.clips.forEach((c, i) => { if (i < S.P.clips.length - 1) c.trans = { ...it.trans }; })); toast('সব ক্লিপের মাঝে এই ট্রানজিশন দেওয়া হলো'); player.refresh(); } };
    bot.appendChild(ck);
  });
}
