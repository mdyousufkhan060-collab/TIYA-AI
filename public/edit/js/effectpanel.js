// MY ROSE BD Editing — the Effects panel, laid out like CapCut (owner, Dec 24 2026; replaces our old 6-tab Effects):
// header  Video effects · Body effects  ✓
// 🔍 search · ☆ saved · CapCut's sections in CapCut's order · tall photo tiles with the effect's name · Apply to all.
// Every name runs a working look (ccfx.js). Photos: the owner's photos and his two people (img/models).
import { S, change } from './store.js';
import { FX_SECTIONS, FX_GROUPS, fxIds, fxRecipe, fxTile } from './ccfx.js';
import * as player from './player.js';
import { openPanel, toast } from './tools.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const P = n => `/edit/img/models/p/${String(n).padStart(2, '0')}.jpg`;
const OWN = (man, bg) => `/edit/img/models/${man ? 'm' : 'w'}-${bg}.jpg`;
// which photos suit which section (CapCut shows a fitting model per section)
const PICS = {
  party: [26, 28, 16, 25, 30, 4, 23], night: [23, 17, 16, 28, 30, 4], glam: [26, 29, 21, 1, 14, 30, 2, 6], warm: [15, 28, 26, 10, 19, 8, 13],
  cool: [1, 3, 24, 27, 2, 21, 12], motion: [31, 24, 4, 11, 9, 3], dark: [17, 16, 30, 7, 23], cozy: [25, 28, 19, 8, 29], city: [23, 6, 24, 27, 3],
  fresh: [29, 27, 21, 9, 14, 20, 15],
};
const SEC_PICS = { Trending: 'glam', 'New Year': 'party', Classic: 'cool', 'Magic cutout': 'motion', NEW: 'glam', Hits: 'cool', 'B.Duck': 'fresh', 'Intro & Outro': 'city', 'Wild Pics': 'fresh', Party: 'party', Motion: 'motion', '3D': 'motion', 'AI Motion': 'city', Light: 'warm', Retro: 'warm', Glitch: 'cool', Distortion: 'cool', Decor: 'cozy', Pet: 'fresh', Screen: 'city', Sparkle: 'glam', Texture: 'warm', Comics: 'fresh', Split: 'motion', Graffiti: 'fresh', Celebrate: 'party', Pro: 'night', Clone: 'motion', 'Glowing lines': 'night', Stroke: 'cool', Hallucination: 'night', Superpowers: 'dark', Role: 'glam', Mood: 'fresh', Portrait: 'glam', Mask: 'cool', Selfie: 'glam', Dark: 'dark', 'Funny faces': 'fresh', Background: 'cozy', Image: 'fresh' };
const BG = { party: 'night', night: 'night', glam: 'studio', warm: 'warm', cool: 'cool', motion: 'day', dark: 'night', cozy: 'festive', city: 'cool', fresh: 'day' };
function picFor(sec, i) {
  const k = SEC_PICS[sec] || 'glam', list = PICS[k];
  if (i % 5 === 0) return OWN((i / 5) % 2 === 1, BG[k]); // the owner's two people in every 5th tile
  return P(list[(i + sec.length) % list.length]);
}
const favs = () => { try { return JSON.parse(localStorage.getItem('mrbd-fav-fx') || '[]'); } catch (e) { return []; } };
const setFavs = a => { try { localStorage.setItem('mrbd-fav-fx', JSON.stringify(a)); } catch (e) {} };
const BGS = g => FX_SECTIONS.findIndex(s => s.g === g && s.n === 'Blur background');
let group = 'V', lastSec = { V: BGS('V'), B: BGS('B') }, applyAll = false;

export function effectPanel(it, o = {}) {
  if (o.only) group = o.only; // 🔒 Dec 30 2026: on the phone Video effects and Body effects are two buttons (phonebars.js)
  openPanel('effects', '', b => {
    const head = b.parentElement.querySelector('.ph2 span');
    head.className = 'fp-tabs';
    const body = el('div', 'fp');
    b.appendChild(body);
    const draw = () => {
      head.innerHTML = '';
      for (const g of o.only ? [o.only] : ['V', 'B']) { const t = el('button', g === group ? 'a' : '', FX_GROUPS[g]); t.onclick = () => { group = g; draw(); }; head.appendChild(t); }
      body.innerHTML = '';
      fxTab(it, body, o);
    };
    draw();
  });
}

function fxTab(it, b, o) {
  let mode = 'cat', q = '';
  const row = el('div', 'fp-row'), grid = el('div', 'fp-grid fx-grid');
  b.appendChild(row); b.appendChild(grid);
  const secs = FX_SECTIONS.map((s, i) => [s, i]).filter(([s]) => s.g === group).sort(([a], [z]) => (z.n === 'Blur background') - (a.n === 'Blur background'));
  const drawRow = () => {
    row.innerHTML = '';
    const s = el('button', 'fp-ib' + (mode === 'search' ? ' a' : ''), '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>');
    s.onclick = () => { mode = mode === 'search' ? 'cat' : 'search'; q = ''; drawRow(); drawGrid(); };
    const f = el('button', 'fp-ib' + (mode === 'fav' ? ' a' : ''), `<svg viewBox="0 0 24 24" width="20" height="20" fill="${mode === 'fav' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg>`);
    f.onclick = () => { mode = mode === 'fav' ? 'cat' : 'fav'; drawRow(); drawGrid(); };
    row.appendChild(s); row.appendChild(f);
    if (mode === 'search') {
      const inp = el('input', 'fp-q'); inp.placeholder = 'Search effects'; inp.value = q;
      inp.oninput = () => { q = inp.value.trim().toLowerCase(); drawGrid(); };
      row.appendChild(inp); setTimeout(() => inp.focus(), 30);
    } else {
      const cats = el('div', 'fp-cats');
      for (const [s, i] of secs) { const t = el('button', mode === 'cat' && i === lastSec[group] ? 'a' : '', s.n); t.onclick = () => { mode = 'cat'; lastSec[group] = i; drawRow(); drawGrid(); }; cats.appendChild(t); }
      row.appendChild(cats);
      const a = cats.querySelector('.a'); if (a) setTimeout(() => a.scrollIntoView({ inline: 'center', block: 'nearest' }), 0);
    }
  };
  const mark = k => { grid.querySelectorAll('.fp-t').forEach(x => x.classList.toggle('a', x._k === k || (k === 'none' && x.classList.contains('none')))); };
  const pick = k => {
    change(() => { it.effect = k; if (applyAll && it.kind !== 'fx') S.P.clips.forEach(c => { c.effect = k; }); });
    player.refresh(); mark(k);
    if (k !== 'none') { const R = fxRecipe(k); toast('✦ ' + (R ? R.n : 'Effect')); if (o.preview) o.preview(k); }
  };
  let more = null;
  const drawGrid = () => {
    grid.innerHTML = ''; if (more) { more.disconnect(); more = null; }
    let keys;
    if (mode === 'search') { keys = []; if (q) FX_SECTIONS.forEach((s, si) => s.names.forEach((n, i) => { if (n.toLowerCase().includes(q) || s.n.toLowerCase().includes(q)) keys.push(`x:${si}:${i}`); })); }
    else if (mode === 'fav') keys = favs().filter(k => fxRecipe(k));
    else keys = fxIds(lastSec[group]);
    const none = el('button', 'fp-t none' + (!it.effect || it.effect === 'none' ? ' a' : ''), '<div class="fp-img"><span>⊘</span></div><div class="fp-n" style="background:#444">None</div>');
    none.onclick = () => pick('none'); grid.appendChild(none);
    const fv = favs();
    let shown = 0;
    const page = () => {
      const end = Math.min(keys.length, shown + 40);
      for (; shown < end; shown++) {
        const k = keys[shown], R = fxRecipe(k), T = fxTile(k); if (!R) continue;
        const man = shown % 2 === 1, pic = T.bg ? OWN(man, 'day') : picFor(R.s, shown);
        const t = el('button', 'fp-t fx-t fx-' + T.anim + (it.effect === k ? ' a' : ''),
          `<div class="fp-img" style="background-image:url('${pic}');filter:${T.css}"></div>${T.bg ? `<img class="fx-me" src="/edit/img/models/${man ? 'm' : 'w'}-cut.png" alt="">` : ''}${T.tint ? `<div class="fp-tint" style="background:${T.tint};mix-blend-mode:${T.m}"></div>` : ''}<span class="fx-ic">${T.icon}</span><span class="fp-star${fv.includes(k) ? ' on' : ''}" title="Save">★</span><div class="fp-n">${R.n}</div>`);
        t._k = k; t.title = R.n;
        t.onclick = e => {
          if (e.target.classList.contains('fp-star')) { const a = favs(); const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); setFavs(a); toast(i >= 0 ? 'Removed from Saved' : '☆ Added to Saved'); e.target.classList.toggle('on', i < 0); return; }
          pick(k);
        };
        grid.appendChild(t);
      }
      if (shown < keys.length) {
        const sent = el('div', 'fp-more', `${(keys.length - shown).toLocaleString('en-US')} more effects…`); grid.appendChild(sent);
        more = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { more.disconnect(); more = null; sent.remove(); page(); } }, { rootMargin: '200px' });
        more.observe(sent);
      }
    };
    page();
    if (mode === 'fav' && !keys.length) grid.appendChild(el('div', 'fp-empty', 'Tap ★ on an effect to keep it here.'));
    if (mode === 'search' && q && !keys.length) grid.appendChild(el('div', 'fp-empty', 'No effect with this name.'));
  };
  drawRow(); drawGrid();
  const bot = el('div', 'fp-bot');
  const ck = el('label', 'fp-all', `<input type="checkbox" ${applyAll ? 'checked' : ''}> Apply to all`);
  ck.querySelector('input').onchange = e => { applyAll = e.target.checked; if (applyAll) { change(() => S.P.clips.forEach(c => { c.effect = it.effect; })); toast('Effect applied to all clips'); player.refresh(); } };
  if (it.kind !== 'fx') { bot.appendChild(ck); b.appendChild(bot); } // a piece has its own length
}
