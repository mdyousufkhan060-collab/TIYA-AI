// 🔒 Dec 25 2026 10:36 (owner: "হুবহু ওইভাবে বসাও"). Own file. Animation panel for videos and photos, laid out as he showed on his PC:
// In · Out · Combo → search → ★ and groups → square moving tiles, four in a row, name under each → Duration at the bottom.
// The tile is his train picture, moved by the same code as the video (vanim.js), so the tile shows exactly what the clip will do.
import { S, change, snapshot, scheduleSave, emit } from './store.js';
import * as player from './player.js';
import { VA_GROUPS, vaName, vaOps, COMBO_LEN } from './vanimdata.js';
import { drawVA } from './vanim.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const FAV = 'mrbd-fav-vanim', KIND = { In: 'in', Out: 'out', Combo: 'combo' }, Z = 132;
const favs = () => { try { return JSON.parse(localStorage.getItem(FAV) || '[]'); } catch (e) { return []; } };
let tab = 'In'; const grp = { In: 'Trending', Out: 'Trending', Combo: 'Trending' };

// ---------- moving tiles ----------
let pic = null; const wait = new Promise(r => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = Z; c.getContext('2d').drawImage(i, 0, 0, Z, Z); pic = c; r(); }; i.onerror = r; i.src = '/edit/img/models/train.jpg?v=1'; });
const G = { CW: Z, CH: Z, ox: Z / 2, oy: Z / 2, w: Z, h: Z, X: Z, Y: Z };
const LIVE = new Set(), calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches; let on = false, turn = 0, cost = 0;
const io = new IntersectionObserver(es => { for (const e of es) { if (e.isIntersecting) LIVE.add(e.target); else LIVE.delete(e.target); } kick(); }, { rootMargin: '40px' });
function paintTile(cv, now) {
  const id = cv.dataset.k, k = cv.dataset.m, c = cv.getContext('2d'), P = k === 'combo' ? COMBO_LEN : 2.2, t = calm ? P * 0.45 : (now / 1000 + (+cv.dataset.d || 0)) % P;
  let v, u = 0; if (k === 'combo') v = u = t / P; else { const q = Math.max(0, Math.min(1, (t - 0.15) / 1.05)); v = k === 'in' ? q : 1 - Math.max(0, Math.min(1, (t - 0.7) / 1.05)); }
  c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, Z, Z); if (!pic) return;
  if (k !== 'combo' && v >= 1) { c.drawImage(pic, 0, 0); return; }
  try { drawVA(c, 0, 0, b => b.drawImage(pic, 0, 0), G, [{ ops: vaOps(id), v, u, t }]); } catch (e) { c.drawImage(pic, 0, 0); }
}
function tick(now) { // slow phones: only some of the tiles move in each frame
  on = false; const a = [...LIVE]; const n = Math.max(1, Math.min(6, Math.ceil(cost / 12))); turn++;
  const t0 = performance.now(); a.forEach((cv, i) => { if (!cv.isConnected) { LIVE.delete(cv); io.unobserve(cv); return; } if ((i + turn) % n === 0) paintTile(cv, now); }); cost = cost * 0.8 + (performance.now() - t0) * n * 0.2;
  if (LIVE.size && !calm) { on = true; requestAnimationFrame(tick); }
}
function kick() { if (!on && LIVE.size) { on = true; void wait.then(() => requestAnimationFrame(tick)); } }

const SV = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`, SEARCH = SV('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'), SAVED = SV('<path d="M6 4h12v16l-6-4.500L6 20z"/>');
/** span() = [start, end] of the clip on the timeline · play(t0, seconds) shows the changed part */
export function animPanel(b, it, { span, play, head }) { // head = the phone's own header: 🔍 · saved · In · Out · Combo (Dec 30 2026, phonebars.js)
  if (!it.anim) it.anim = { in: 'none', out: 'none', dur: 0.5 };
  b.classList.add('ap'); const top = el('div', 'ap-top'), seg = el('div', 'ap-seg'), q = el('input', 'ap-q'), row = el('div', 'ap-row'), grid = el('div', 'ap-grid'), foot = el('div', 'ap-foot');
  q.type = 'search'; q.placeholder = 'Search animations'; q.setAttribute('aria-label', 'Search animations'); top.append(seg, q, row); b.append(top, grid, foot); if (head) { b.classList.add('ap-m'); head.className = 'fp-tabs ap-h'; seg.className = 'ap-hs'; q.hidden = true; const f = el('button', 'ap-i', SEARCH), s = el('button', 'ap-i ap-sv', SAVED); f.setAttribute('aria-label', 'Search'); s.setAttribute('aria-label', 'Saved'); f.onclick = () => { q.hidden = !q.hidden; if (q.hidden) { q.value = ''; drawRow(); drawGrid(); } else q.focus(); }; s.onclick = () => { grp[tab] = grp[tab] === '★' ? 'Trending' : '★'; q.value = ''; q.hidden = true; drawRow(); drawGrid(); }; head.append(f, s, seg); }
  const kind = () => KIND[tab], cur = () => it.anim[kind()] || 'none';
  const show = () => { const [a, z] = span(); if (tab === 'In') play(a, (it.anim.dur || 0.5) + 0.7); else if (tab === 'Out') { const d = (it.anim.dur || 0.5) + 0.6; play(z - d, d); } else play(a, Math.min(it.anim.cdur || COMBO_LEN, z - a)); };
  const mark = () => grid.querySelectorAll('.ap-t').forEach(x => x.classList.toggle('a', x.dataset.id === cur()));
  const tile = (id, i) => {
    const n = id === 'none' ? 'None' : vaName(id), star = favs().includes(id), x = el('button', 'ap-t', id === 'none' ? `<span class="ap-p"><i class="ap-no"></i></span><b>None</b>` : `<span class="ap-p"><canvas width="${Z}" height="${Z}" data-k="${id}" data-m="${kind()}" data-d="${((i * 0.29) % 2).toFixed(2)}"></canvas><i class="ap-st${star ? ' on' : ''}" role="button" aria-label="Save">★</i></span><b>${n}</b>`);
    x.dataset.id = id; x.title = n;
    x.onclick = e => {
      if (e.target.classList.contains('ap-st')) { const a = favs(), k = a.indexOf(id); if (k >= 0) a.splice(k, 1); else a.unshift(id); try { localStorage.setItem(FAV, JSON.stringify(a.slice(0, 300))); } catch (er) { /* full */ } e.target.classList.toggle('on', k < 0); return; }
      change(() => { it.anim[kind()] = id; }); mark(); drawFoot(); player.refresh(); if (id !== 'none') show();
    };
    grid.appendChild(x); const cv = x.querySelector('canvas'); if (cv) io.observe(cv);
  };
  const drawGrid = () => {
    grid.querySelectorAll('canvas').forEach(c => { io.unobserve(c); LIVE.delete(c); }); grid.innerHTML = ''; grid.scrollTop = 0; const g = VA_GROUPS[kind()], s = q.value.trim().toLowerCase();
    let list = s ? [...new Set(Object.values(g).flat())].filter(id => vaName(id).toLowerCase().includes(s)) : grp[tab] === '★' ? favs().filter(id => Object.values(g).some(l => l.includes(id))) : g[grp[tab]];
    if (!s) tile('none', 0); list.forEach((id, i) => tile(id, i + 1)); mark();
    if (!list.length) grid.appendChild(el('p', 'ap-e', s ? 'No animation with this name.' : 'Tap ★ on an animation to keep it here.'));
  };
  const drawRow = () => { row.innerHTML = ''; if (head) head.querySelector('.ap-sv').classList.toggle('a', grp[tab] === '★'); for (const n of [...(head ? [] : ['★']), ...Object.keys(VA_GROUPS[kind()])]) { const t = el('button', n === grp[tab] && !q.value ? 'a' : '', n); t.onclick = () => { grp[tab] = n; q.value = ''; drawRow(); drawGrid(); }; row.appendChild(t); } const a = row.querySelector('.a'); if (a) a.scrollIntoView({ inline: 'nearest', block: 'nearest' }); };
  const drawFoot = () => {
    foot.innerHTML = ''; foot.hidden = cur() === 'none'; if (foot.hidden) return; const cb = tab === 'Combo', [a, z] = span(), len = Math.max(0.2, z - a), max = cb ? Math.max(0.5, Math.min(10, len)) : Math.max(0.2, Math.min(5, len / 2)), get = () => Math.min(max, cb ? it.anim.cdur || COMBO_LEN : it.anim.dur || 0.5);
    const r = el('input'), n = el('span', '', get().toFixed(1) + 's'); r.type = 'range'; r.min = 0.1; r.max = max.toFixed(1); r.step = 0.1; r.value = get(); r.setAttribute('aria-label', 'Duration'); let snap = false;
    r.oninput = () => { if (!snap) { snapshot(); snap = true; } it.anim[cb ? 'cdur' : 'dur'] = +r.value; n.textContent = (+r.value).toFixed(1) + 's'; player.refresh(); emit('live'); }; r.onchange = () => { snap = false; S.P.updated = Date.now(); scheduleSave(); emit('edit'); show(); };
    foot.append(el('b', '', 'Duration'), n, r);
  };
  const drawSeg = () => { seg.innerHTML = ''; for (const n of Object.keys(KIND)) { const t = el('button', n === tab ? 'a' : '', n); t.onclick = () => { tab = n; q.value = ''; drawSeg(); }; seg.appendChild(t); } drawRow(); drawGrid(); drawFoot(); };
  q.oninput = () => { drawRow(); drawGrid(); }; drawSeg();
}
