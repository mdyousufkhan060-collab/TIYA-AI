// 🔒 Dec 25 2026 17:47 (owner's recording): the Templates page. Search + AutoCut on top, the row of kinds with ▾, two columns of moving samples.
// Tap one → it plays big with its music → Use template → choose photos / videos → the video is ready in the editor. All free. Own file.
import { TPL, CATS, SERIES } from './tvdata.js';
import { MUSIC } from './tvmusic.js';
import { probeMedia, S as S0 } from './store.js';
import { toast } from './tools.js';
import { build, fontsOf, secsOf } from './tvbuild.js';
import { pickPage } from './tvpick.js'; // 🔒 Dec 25 2026 18:52: the boxes for the photos
import { openReady } from './tvready.js';
import { SECS } from './tvsecs.js';
import { linkFonts } from './fonts.js';
import { view } from './tvview.js'; import { mark, has, count, fans, few, load, listOf as mineOf, used } from './tvsocial.js'; // 🔒 Dec 26 2026 16:31: the big view, likes, comments, real numbers

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const I = (d, w = 20, f = 'none') => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="${f}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const HEART = '<path d="M12 20s-7.5-4.6-9-9.2C1.8 7 4.2 4.5 7 4.5c2 0 3.8 1.1 5 3 1.2-1.9 3-3 5-3 2.8 0 5.2 2.5 4 6.3-1.5 4.6-9 9.2-9 9.2z"/>';
const IC = { find: I('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>'), dn: I('<path d="M6 9l6 6 6-6"/>'), x: I('<path d="M5 5l14 14M19 5L5 19"/>', 24), cut: I('<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M8 15L18 3M16 15L6 3"/>', 11), note: I('<path d="M9 18V5l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>', 14), on: I('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>', 22), off: I('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9l5 6M21 9l-5 6"/>', 22), up: I('<path d="M6 15l6-6 6 6"/>', 22), dn2: I('<path d="M6 9l6 6 6-6"/>', 22) };
const file = (t, x) => `/edit/tv/${t.id}.${x}?v=4`, MIX = (() => { let s = 11; const mix = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) & 0x7fffffff; const j = s % (i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; }; return [...mix(TPL.filter(t => t.hot && t.c.includes('you'))), ...mix(TPL.filter(t => !t.hot && t.c.includes('you'))), ...mix(TPL.filter(t => !t.c.includes('you')))]; })(); // hot = the new year first (Dec 30 2026)
const face = (k, w = 18) => `<span class="tv-f" style="width:${w}px;height:${w}px;background:${SERIES[k][2]}"><img src="/edit/img/rose-white.png" alt=""></span>`;
function followBtn(k, after) { const b = el('button', 'tv-fo'), draw = () => { const on = has('follow', k); b.classList.toggle('on', on); b.textContent = on ? 'Following' : 'Follow'; }; b.onclick = e => { e.stopPropagation(); mark('follow', k, !has('follow', k)); draw(); if (after) after(); }; draw(); return b; }
const label = k => (CATS.find(c => c[0] === k) || ['', ''])[1];
const hay = t => [t.n, ...t.c, ...t.c.map(label), ...t.x, MUSIC[t.m].n, MUSIC[t.m].c].join(' ').toLowerCase();
let cat = 'you', q = '', list = [], shown = 0, root, grid, O = {}, eye, more;

const PC = matchMedia('(min-width:900px)'), colsOf = () => Math.max(2, Math.min(7, Math.floor(grid.clientWidth / (PC.matches ? 225 : 175)))), secOf = t => (SECS[t.id] ? SECS[t.id][0] : 0);
const flt = { n: '', s: '' }, fits = t => (!flt.n || (flt.n === '7' ? t.p >= 7 : t.p >= +flt.n[0] && t.p <= +flt.n[2])) && (!flt.s || (flt.s === 'a' ? secOf(t) < 8 : flt.s === 'b' ? secOf(t) >= 8 && secOf(t) <= 12 : secOf(t) > 12));
const listOf = () => all0().filter(fits), all0 = () => (q ? TPL.filter(t => q.toLowerCase().split(/\s+/).every(w => hay(t).includes(w))) : cat === 'you' ? MIX : cat[0] === '@' ? MIX.filter(t => t.se === cat.slice(1)) : cat === 'follow' ? MIX.filter(t => has('follow', t.se)) : cat === 'fav' ? mineOf('save').map(x => TPL.find(t => t.id === x)).filter(Boolean).reverse() : TPL.filter(t => t.c.includes(cat)).sort((a, b) => (b.hot || 0) - (a.hot || 0)));
function heart(t, w) { const b = el('button', 'tv-h'), draw = () => { const on = has('save', t.id); b.classList.toggle('on', on); b.innerHTML = I(PC.matches ? STAR : HEART, w, on ? 'currentColor' : 'none'); }; b.setAttribute('aria-label', 'Save'); b.onclick = e => { e.stopPropagation(); const on = !has('save', t.id); mark('save', t.id, on); draw(); if (on) toast('Saved'); }; draw(); return b; }
const STAR = '<path d="M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 17.1 6.700 20l1.100-6L3.400 9.800l6-.8z"/>', CLIP = I('<path d="M3 5h18v14H3zM8 5v14M16 5v14"/>', 12), mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const nums = t => { const u = few(count(t.id, 'use')); return `${u ? `${IC.cut}${u}<u></u>` : ''}${CLIP}${t.p}${t.c.includes('ai') ? '<u></u>AI' : ''}`; };
function card(t, i) {
  const c = el('div', 'tv-c'), tall = PC.matches ? '9/16' : t.r === '1:1' ? '1' : i % 5 === 1 || i % 5 === 4 ? '3/4' : '9/16'; c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-label', t.n);
  c.innerHTML = `<div class="im" style="aspect-ratio:${tall};background-image:url(${file(t, 'jpg')})"><video muted loop playsinline preload="none"></video><em data-n="${t.id}">${nums(t)}</em>${secOf(t) ? `<s>${mmss(secOf(t))}</s>` : ''}<span class="ut">Use template</span></div><b>${t.n}</b><small>${face(t.se)}${SERIES[t.se][0]}<i>Free</i></small>`;
  c.querySelector('.im').appendChild(heart(t, 17)); c.querySelector('.ut').onclick = e => { e.stopPropagation(); open(list.indexOf(t)); use(t); }; c._t = t; c.onclick = () => open(list.indexOf(t)); c.onkeydown = e => { if (e.key === 'Enter') c.onclick(); }; eye.observe(c); return c;
}
function add() { const cols = grid.children; for (let k = 0; k < 14 && shown < list.length; k++, shown++) { let low = cols[0]; for (const x of cols) if (x.offsetHeight < low.offsetHeight - 4) low = x; low.appendChild(card(list[shown], shown)); } more.classList.toggle('hide', shown >= list.length); }
function fill() {
  list = listOf(); shown = 0; eye.disconnect(); const n = colsOf(); grid.innerHTML = ''; for (let i = 0; i < n; i++) grid.appendChild(el('div', 'tv-col')); grid.dataset.n = n;
  root.querySelectorAll('.tv-k button').forEach(b => b.classList.toggle('a', !q && b.dataset.k === cat)); const e = root.querySelector('.tv-e'); e.classList.toggle('hide', !!list.length); e.textContent = q || flt.n || flt.s ? 'Nothing found. Try another word or clear the filter.' : cat === 'follow' ? 'Follow a series above. Its templates come here.' : 'Save a template and it stays here.'; drawSeries(); drawMaker(); add(); add();
}
// Following: the series, each with its own Follow button, over their templates
function drawSeries() { const s = root.querySelector('.tv-se'); s.classList.toggle('hide', !!q || cat !== 'follow'); if (s.classList.contains('hide')) return; s.innerHTML = ''; for (const k of Object.keys(SERIES)) { const c = el('div', 'tv-sc', `${face(k, 44)}<b>${SERIES[k][0]}</b><small>${SERIES[k][1]}</small><em>${TPL.filter(t => t.se === k).length} templates</em>`); c.style.cursor = 'pointer'; c.onclick = () => maker(k); c.appendChild(followBtn(k, () => { const x = s.scrollLeft; fill(); root.querySelector('.tv-se').scrollLeft = x; })); s.appendChild(c); } }
// a series' own page: what it makes, how many templates, how many of them are saved here, Follow, Share
function drawMaker() {
  const s = root.querySelector('.tv-pr'), k = cat.slice(1), on = !q && cat[0] === '@' && SERIES[k]; s.classList.toggle('hide', !on); if (!on) return; const L = TPL.filter(t => t.se === k); s.innerHTML = `<div class="t"><button class="bk" aria-label="Back">${I('<path d="M15 4l-8 8 8 8"/>', 24)}</button>${face(k, 64)}<div><b>${SERIES[k][0]}</b><small>by MY ROSE BD</small></div></div><div class="n"><span><b>${L.length}</b><small>Templates</small></span><span><b>${few(fans(k)) || 0}</b><small>Followers</small></span><span><b>${few(L.reduce((n, t) => n + count(t.id, 'like'), 0)) || 0}</b><small>Likes</small></span><span><b>${few(L.reduce((n, t) => n + count(t.id, 'use'), 0)) || 0}</b><small>Used</small></span></div><p>${SERIES[k][1]}</p><div class="r"><button class="sh" aria-label="Share">${I('<path d="M14 5l7 7-7 7v-4C8 15 5 17 3 20c0-6 4-10 11-11z"/>', 21)}</button></div>`;
  s.querySelector('.r').prepend(followBtn(k)); s.querySelector('.bk').onclick = () => { pick(from); }; s.querySelector('.sh').onclick = async () => { const url = `https://www.myrosebd.com/edit/?series=${k}#templates`; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: SERIES[k][0], url }); else { await navigator.clipboard.writeText(url); toast('Link copied'); } } catch { /* closed */ } };
}
let from = 'you'; const maker = k => { if (cat[0] !== '@') from = cat; pick('@' + k); };
function pick(k) { cat = k; q = ''; root.querySelector('input').value = ''; root.querySelector('.tv-all').classList.add('hide'); fill(); if (k[0] === '@') root.closest('.page').scrollTop = 0; const a = root.querySelector('.tv-k .a'), r = a && a.parentElement; if (a) r.scrollTo({ left: a.offsetLeft - r.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); }
const rest = () => { if (grid) grid.querySelectorAll('video').forEach(v => v.pause()); };

/** o: { openEditor(P), autocut() } */
export function templatesPage(page, o) {
  O = o; page.innerHTML = ''; root = el('div', 'tv'); page.appendChild(root);
  root.innerHTML = `<h1 class="tv-hl">Pick a template. <i>Make it yours.</i></h1><div class="tv-top"><button class="tv-bk" aria-label="Back to the big view">${I('<path d="M15 4l-8 8 8 8"/>', 24)}</button><form class="tv-s"><input type="search" placeholder="Search templates" aria-label="Search templates" enterkeyhint="search"><button aria-label="Search">${IC.find}</button></form><button class="tv-fl" aria-label="Filter">${I('<path d="M4 6h16M7 12h10M10 18h4"/>', 22)}</button><button class="tv-ac">${I('<path d="M21 11V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8"/><path d="M10 8.5l5 3-5 3z"/><path d="M19.5 13.5l-3 4h4l-2.5 4"/>', 24)}<span>AutoCut</span></button></div><div class="tv-r"><div class="tv-k">${CATS.map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div><button class="tv-dn" aria-label="All kinds">${IC.dn}</button></div><div class="tv-all hide">${CATS.map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div><div class="tv-se hide"></div><div class="tv-pr hide"></div><div class="tv-g"></div><p class="tv-e hide"></p><div class="tv-m"></div>`;
  root.querySelector('.tv-fl').onclick = filterBox; root.querySelector('.tv-bk').onclick = () => { asGrid = false; pick('you'); see(); };
  grid = root.querySelector('.tv-g'); more = root.querySelector('.tv-m');
  root.querySelectorAll('[data-k]').forEach(b => b.onclick = () => pick(b.dataset.k)); root.querySelector('.tv-dn').onclick = () => root.querySelector('.tv-all').classList.toggle('hide'); root.querySelector('.tv-ac').onclick = o.autocut;
  let tm = 0; const inp = root.querySelector('input'); inp.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { q = inp.value.trim(); fill(); }, 220); }; root.querySelector('form').onsubmit = e => { e.preventDefault(); clearTimeout(tm); q = inp.value.trim(); inp.blur(); fill(); };
  // only the samples on the screen are loaded and move; the others stay a small picture
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches || (navigator.connection && navigator.connection.saveData);
  eye = new IntersectionObserver(es => { for (const e of es) { const v = e.target.querySelector('video'); if (e.isIntersecting && !still && !big) { if (!v.src) { v.src = file(e.target._t, 'mp4'); v.onplaying = () => v.classList.add('on'); } v.play().catch(() => {}); } else { v.pause(); if (e.intersectionRatio === 0 && v.src && Math.abs(e.boundingClientRect.top) > innerHeight * 2) { v.classList.remove('on'); v.removeAttribute('src'); v.load(); } } } }, { threshold: [0, 0.35] });
  new IntersectionObserver(e => { if (e[0].isIntersecting && shown && shown < list.length) add(); }, { rootMargin: '700px' }).observe(more);
  { const k = new URLSearchParams(location.search).get('series'); if (k && Object.hasOwn(SERIES, k)) { cat = '@' + k; asGrid = true; } }
  const first = TPL.find(t => t.id === new URLSearchParams(location.search).get('t')); if (first) { MIX.splice(MIX.indexOf(first), 1); MIX.unshift(first); } let firstOpen = !!first; // a shared link: this template comes first
  addEventListener('mrbd-social', () => { grid.querySelectorAll('[data-n]').forEach(e => { const t = TPL.find(x => x.id === e.dataset.n); e.innerHTML = nums(t); }); if (cat[0] === '@') drawMaker(); }); load();
  let done = false; const see = () => {
    if (page.offsetParent && grid.clientWidth && (!done || +grid.dataset.n !== colsOf())) { done = true; fill(); } else if (!page.offsetParent) rest();
    const want = page.offsetParent && !PC.matches && !asGrid && !box && !document.body.classList.contains('rdy'); if (want && !big) { list = listOf(); show(dockAt, true); } else if (want && big && big.dock) big.play(); else if (big && big.dock && !page.offsetParent && !box) { dockAt = big.at; shut(); }
    if (firstOpen && PC.matches && page.offsetParent) { firstOpen = false; list = listOf(); open(0); } };
  new ResizeObserver(see).observe(page); PC.addEventListener('change', () => { if (big && big.dock) shut(); done = false; see(); }); see(); again = see;
  addEventListener('popstate', e => { const s = e.state || {}; if (s.s === 'editor') return; if (box) { if (s.tvp && !s.gone) box.show(); else { box.kill(); box = null; } } if (big) { if (s.tv || s.tvp || (big.dock && s.tab === 'templates' && !s.mp)) { big.away(!!s.tvp); if (!s.tvp) big.play(); } else if (!big.dock) shut(); } setTimeout(see, 0); });
  addEventListener('mrbd-saved', () => { if (box) { box.kill(); box = null; } if (big && !big.dock) shut(); }); // exported: the way back is the list
  document.addEventListener('visibilitychange', () => { if (document.hidden) { rest(); if (big) big.pause(); } });
}
function filterBox(e) { // Clips · Duration
  const old = root.querySelector('.tv-fb'); if (old) return old.remove(); const b = el('div', 'tv-fb', `<label>Clips<select aria-label="Clips"><option value="">No limit</option><option value="1-2">1 to 2</option><option value="3-4">3 to 4</option><option value="5-6">5 to 6</option><option value="7">7 and more</option></select></label><label>Duration<select aria-label="Duration"><option value="">No limit</option><option value="a">Under 8 s</option><option value="b">8 to 12 s</option><option value="c">Over 12 s</option></select></label><div><button class="c">Clear</button><button class="k">Confirm</button></div>`), [n, s] = b.querySelectorAll('select'); n.value = flt.n; s.value = flt.s;
  const set = (x, y) => { flt.n = x; flt.s = y; b.remove(); root.querySelector('.tv-fl').classList.toggle('on', !!(x || y)); fill(); }; b.querySelector('.c').onclick = () => set('', ''); b.querySelector('.k').onclick = () => set(n.value, s.value); e.currentTarget.parentElement.appendChild(b); setTimeout(() => { const off = v => { if (!b.isConnected) return removeEventListener('pointerdown', off); if (!b.contains(v.target) && !v.target.closest('.tv-fl')) { b.remove(); removeEventListener('pointerdown', off); } }; addEventListener('pointerdown', off); }, 0);
}

// ---------- one template, big (tvview.js) ----------
let big = null, asGrid = true, /* 🔒 Dec 30 2026 13:37 (his recording): the phone opens with the pictures in two columns; one tap = big */ dockAt = 0, again = () => {};
function shut() { if (!big) return; big.kill(); big = null; list = listOf(); eye.disconnect(); grid.querySelectorAll('.tv-c').forEach(c => eye.observe(c)); }
function show(i, dock) {
  if (big) shut0(); rest(); const L = list; big = view({ list: L, i, dock, file, face, name: k => SERIES[k][0], secs: secOf, music: t => MUSIC[t.m].n, use, autocut: () => { shut(); O.autocut(); },
    close: () => history.back(), grid: () => { dockAt = big.at; shut(); asGrid = true; if (!grid.childElementCount) fill(); root.querySelector('input').focus(); }, maker: k => { const d = big.dock; if (d) dockAt = big.at; const go = () => { asGrid = true; maker(k); }; if (d) { shut(); go(); } else { history.back(); setTimeout(go, 60); } } });
}
const shut0 = () => { big.kill(); big = null; };
function open(i) { show(Math.max(0, i), false); history.pushState({ s: 'home', tab: 'templates', tv: 1 }, '', '/edit/#templates'); }
/** the Liked / Saved pictures of the profile page (meprofile.js) open here too */
export function openIds(ids, id, tab = 'me') { list = ids.map(x => TPL.find(t => t.id === x)).filter(Boolean); show(Math.max(0, list.findIndex(t => t.id === id)), false); history.pushState({ s: 'home', tab: tab === 'me' ? 'templates' : tab, tv: 1 }, '', '/edit/#' + tab); }
export const posterOf = t => file(t, 'jpg');
export const showKind = k => { asGrid = true; if (big) shut(); pick(k); };
/** AI Lab: the words are chosen, the files are here → the finished video at once */
export async function makeNow(t, F) { if (busy || box) return false; const id = S0.P && S0.P.id; await make(t, F); return !!(S0.P && S0.P.id !== id); }
export const poster = id => { const t = TPL.find(x => x.id === id); return t ? { src: file(t, 'jpg'), n: t.n } : null; };
export const seriesOf = () => Object.keys(SERIES).map(k => ({ k, n: SERIES[k][0], d: SERIES[k][1], face: face(k, 44), c: TPL.filter(t => t.se === k).length }));
export const openSeries = k => { asGrid = true; if (big) shut(); maker(k); };

// ---------- the user's own pictures go in: boxes (tvpick.js) → making → the finished video (tvready.js) ----------
const len = t => (SECS[t.id] ? `${Math.round(SECS[t.id][0])} s · ` : '');
let busy = false, box = null; const seen = new WeakMap(); // a file opened once is not opened again
async function use(t) {
  if (busy || box) return; big.pause(); big.away(true); history.pushState({ s: 'home', tab: 'templates', tvp: 1 }, '', '/edit/#templates');
  box = pickPage({ name: t.n, secs: (SECS[t.id] || []).slice(1).concat(Array(t.p).fill(2)).slice(0, t.p), onClose: () => history.back(), onNext: F => make(t, F) });
}
async function open1(f) { let id = seen.get(f); if (!id) { const m = await probeMedia(f, f.name); if (m.kind === 'audio' || !m.w) throw new Error('file'); id = m.id; seen.set(f, id); } return id; }
async function make(t, F) {
  if (busy) return; busy = true; const w = el('div', 'tv-w', '<div><i></i><span class="rd-l">0%</span><b>Making your video…</b><small></small></div>'); document.body.appendChild(w); const say = (p, s) => { w.querySelector('.rd-l').textContent = Math.round(p) + '%'; w.querySelector('small').textContent = s; };
  try {
    let bad = 0; const ids = []; for (const [i, f] of F.entries()) { say(i / F.length * 55, `Opening ${i + 1} of ${F.length}`); try { ids.push(await open1(f)); } catch { ids.push(''); bad++; } }
    const good = ids.filter(Boolean); if (!good.length) throw new Error('These files could not be opened'); const all = ids.map((x, i) => x || good[i % good.length]);
    say(60, 'Putting it on the music'); await linkFonts(); const P = await build(t, all); say(85, 'Getting the letters ready'); const letters = X => Promise.race([Promise.all(fontsOf(X).map(f => document.fonts.load(`700 40px "${f}"`, 'Aঅ').catch(() => {}))), new Promise(r => setTimeout(r, 4000))]); await letters(P); say(100, 'Ready');
    if (box) { P.id = box.pid || (box.pid = P.id); /* Next again = the same project */ box.hide(); } if (big) big.away(true); used(t.id); O.openEditor(P); openReady({ t, ids: all, build: async (a, b) => { const X = await build(a, b); await letters(X); return X; }, secs: (X, L) => secsOf(X, L.length) }); if (bad) toast(`${bad} ${bad > 1 ? 'files' : 'file'} could not be opened`, 3500);
  } catch (e) { console.warn('template', e); toast(e.message === 'music' ? 'The music did not load. Check your internet' : 'Did not work: ' + String(e.message || e).slice(0, 90), 4500); } finally { busy = false; w.remove(); }
}
