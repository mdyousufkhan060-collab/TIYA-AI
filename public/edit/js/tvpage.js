// 🔒 Dec 25 2026 17:47 (owner's recording): the Templates page. Search + AutoCut on top, the row of kinds with ▾, two columns of moving samples.
// Tap one → it plays big with its music → Use template → choose photos / videos → the video is ready in the editor. All free. Own file.
import { TPL, CATS, SERIES } from './tvdata.js';
import { MUSIC } from './tvmusic.js';
import { probeMedia } from './store.js';
import { toast } from './tools.js';
import { build, fontsOf, secsOf } from './tvbuild.js';
import { pickPage } from './tvpick.js'; // 🔒 Dec 25 2026 18:52: the boxes for the photos
import { openReady } from './tvready.js';
import { SECS } from './tvsecs.js';
import { linkFonts } from './fonts.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const I = (d, w = 20, f = 'none') => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="${f}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const HEART = '<path d="M12 20s-7.5-4.6-9-9.2C1.8 7 4.2 4.5 7 4.5c2 0 3.8 1.1 5 3 1.2-1.9 3-3 5-3 2.8 0 5.2 2.5 4 6.3-1.5 4.6-9 9.2-9 9.2z"/>';
const IC = { find: I('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>'), dn: I('<path d="M6 9l6 6 6-6"/>'), x: I('<path d="M5 5l14 14M19 5L5 19"/>', 24), cut: I('<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M8 15L18 3M16 15L6 3"/>', 11), note: I('<path d="M9 18V5l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>', 14), on: I('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>', 22), off: I('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9l5 6M21 9l-5 6"/>', 22), up: I('<path d="M6 15l6-6 6 6"/>', 22), dn2: I('<path d="M6 9l6 6 6-6"/>', 22) };
const KEY = 'mrbd-tv-saved', saved = new Set((() => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } })()), keep = () => { try { localStorage.setItem(KEY, JSON.stringify([...saved])); } catch { /* private window */ } };
const file = (t, x) => `/edit/tv/${t.id}.${x}?v=4`, MIX = (() => { let s = 11; const mix = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) & 0x7fffffff; const j = s % (i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; }; return [...mix(TPL.filter(t => t.c.includes('you'))), ...mix(TPL.filter(t => !t.c.includes('you')))]; })();
const FK = 'mrbd-tv-follow', follow = new Set((() => { try { return JSON.parse(localStorage.getItem(FK) || '[]'); } catch { return []; } })()), setFollow = (k, on) => { on ? follow.add(k) : follow.delete(k); try { localStorage.setItem(FK, JSON.stringify([...follow])); } catch { /* private window */ } };
const face = (k, w = 18) => `<span class="tv-f" style="width:${w}px;height:${w}px;background:${SERIES[k][2]}"><img src="/edit/img/rose-white.png" alt=""></span>`;
function followBtn(k, after) { const b = el('button', 'tv-fo'), draw = () => { const on = follow.has(k); b.classList.toggle('on', on); b.textContent = on ? 'Following' : 'Follow'; }; b.onclick = e => { e.stopPropagation(); setFollow(k, !follow.has(k)); draw(); if (after) after(); }; draw(); return b; }
const label = k => (CATS.find(c => c[0] === k) || ['', ''])[1];
const hay = t => [t.n, ...t.c, ...t.c.map(label), ...t.x, MUSIC[t.m].n, MUSIC[t.m].c].join(' ').toLowerCase();
let cat = 'you', q = '', list = [], shown = 0, root, grid, O = {}, eye, more;

const listOf = () => (q ? TPL.filter(t => q.toLowerCase().split(/\s+/).every(w => hay(t).includes(w))) : cat === 'you' ? MIX : cat[0] === '@' ? MIX.filter(t => t.se === cat.slice(1)) : cat === 'follow' ? MIX.filter(t => follow.has(t.se)) : cat === 'fav' ? TPL.filter(t => saved.has(t.id)).reverse() : TPL.filter(t => t.c.includes(cat)));
function heart(t, w) { const b = el('button', 'tv-h' + (saved.has(t.id) ? ' on' : ''), I(HEART, w, saved.has(t.id) ? 'currentColor' : 'none')); b.setAttribute('aria-label', 'Save'); b.onclick = e => { e.stopPropagation(); const on = !saved.has(t.id); on ? saved.add(t.id) : saved.delete(t.id); keep(); b.classList.toggle('on', on); b.innerHTML = I(HEART, w, on ? 'currentColor' : 'none'); if (on) toast('Saved'); }; return b; }
function card(t, i) {
  const c = el('div', 'tv-c'), tall = t.r === '1:1' ? '1' : i % 5 === 1 || i % 5 === 4 ? '3/4' : '9/16'; c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-label', t.n);
  c.innerHTML = `<div class="im" style="aspect-ratio:${tall};background-image:url(${file(t, 'jpg')})"><video muted loop playsinline preload="none"></video><em>${IC.cut}${t.p}${t.c.includes('ai') ? '<u></u>Ai' : ''}</em></div><b>${t.n}</b><small>${face(t.se)}${SERIES[t.se][0]}<i>Free</i></small>`;
  c.querySelector('.im').appendChild(heart(t, 17)); c._t = t; c.onclick = () => open(list.indexOf(t)); c.onkeydown = e => { if (e.key === 'Enter') c.onclick(); }; eye.observe(c); return c;
}
function add() { const cols = grid.children; for (let k = 0; k < 14 && shown < list.length; k++, shown++) { let low = cols[0]; for (const x of cols) if (x.offsetHeight < low.offsetHeight - 4) low = x; low.appendChild(card(list[shown], shown)); } more.classList.toggle('hide', shown >= list.length); }
function fill() {
  list = listOf(); shown = 0; eye.disconnect(); const n = Math.max(2, Math.min(7, Math.floor(grid.clientWidth / 175))); grid.innerHTML = ''; for (let i = 0; i < n; i++) grid.appendChild(el('div', 'tv-col')); grid.dataset.n = n;
  root.querySelectorAll('.tv-k button').forEach(b => b.classList.toggle('a', !q && b.dataset.k === cat)); const e = root.querySelector('.tv-e'); e.classList.toggle('hide', !!list.length); e.textContent = q ? 'Nothing found. Try another word.' : cat === 'follow' ? 'Follow a series above. Its templates come here.' : 'Tap ♡ on a template to keep it here.'; drawSeries(); drawMaker(); add(); add();
}
// Following: the series, each with its own Follow button, over their templates
function drawSeries() { const s = root.querySelector('.tv-se'); s.classList.toggle('hide', !!q || cat !== 'follow'); if (s.classList.contains('hide')) return; s.innerHTML = ''; for (const k of Object.keys(SERIES)) { const c = el('div', 'tv-sc', `${face(k, 44)}<b>${SERIES[k][0]}</b><small>${SERIES[k][1]}</small><em>${TPL.filter(t => t.se === k).length} templates</em>`); c.style.cursor = 'pointer'; c.onclick = () => maker(k); c.appendChild(followBtn(k, () => { const x = s.scrollLeft; fill(); root.querySelector('.tv-se').scrollLeft = x; })); s.appendChild(c); } }
// a series' own page: what it makes, how many templates, how many of them are saved here, Follow, Share
function drawMaker() {
  const s = root.querySelector('.tv-pr'), k = cat.slice(1), on = !q && cat[0] === '@' && SERIES[k]; s.classList.toggle('hide', !on); if (!on) return; const L = TPL.filter(t => t.se === k); s.innerHTML = `<div class="t"><button class="bk" aria-label="Back">${I('<path d="M15 4l-8 8 8 8"/>', 24)}</button>${face(k, 64)}<div><b>${SERIES[k][0]}</b><small>by MY ROSE BD</small></div></div><div class="n"><span><b>${L.length}</b><small>Templates</small></span><span><b>${L.filter(t => saved.has(t.id)).length}</b><small>Saved by you</small></span><span><b>Free</b><small>All of them</small></span></div><p>${SERIES[k][1]}</p><div class="r"><button class="sh" aria-label="Share">${I('<path d="M14 5l7 7-7 7v-4C8 15 5 17 3 20c0-6 4-10 11-11z"/>', 21)}</button></div>`;
  s.querySelector('.r').prepend(followBtn(k)); s.querySelector('.bk').onclick = () => pick(from); s.querySelector('.sh').onclick = async () => { const url = `https://www.myrosebd.com/edit/?series=${k}#templates`; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: SERIES[k][0], url }); else { await navigator.clipboard.writeText(url); toast('Link copied'); } } catch { /* closed */ } };
}
let from = 'you'; const maker = k => { if (cat[0] !== '@') from = cat; pick('@' + k); };
function pick(k) { cat = k; q = ''; root.querySelector('input').value = ''; root.querySelector('.tv-all').classList.add('hide'); fill(); if (k[0] === '@') root.closest('.page').scrollTop = 0; const a = root.querySelector('.tv-k .a'), r = a && a.parentElement; if (a) r.scrollTo({ left: a.offsetLeft - r.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); }
const rest = () => { if (grid) grid.querySelectorAll('video').forEach(v => v.pause()); };

/** o: { openEditor(P), autocut() } */
export function templatesPage(page, o) {
  O = o; page.innerHTML = ''; root = el('div', 'tv'); page.appendChild(root);
  root.innerHTML = `<div class="tv-top"><form class="tv-s"><input type="search" placeholder="Search templates" aria-label="Search templates" enterkeyhint="search"><button aria-label="Search">${IC.find}</button></form><button class="tv-ac">${I('<path d="M21 11V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8"/><path d="M10 8.5l5 3-5 3z"/><path d="M19.5 13.5l-3 4h4l-2.5 4"/>', 24)}<span>AutoCut</span></button></div><div class="tv-r"><div class="tv-k">${CATS.map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div><button class="tv-dn" aria-label="All kinds">${IC.dn}</button></div><div class="tv-all hide">${CATS.map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div><div class="tv-se hide"></div><div class="tv-pr hide"></div><div class="tv-g"></div><p class="tv-e hide"></p><div class="tv-m"></div>`;
  grid = root.querySelector('.tv-g'); more = root.querySelector('.tv-m');
  root.querySelectorAll('[data-k]').forEach(b => b.onclick = () => pick(b.dataset.k)); root.querySelector('.tv-dn').onclick = () => root.querySelector('.tv-all').classList.toggle('hide'); root.querySelector('.tv-ac').onclick = o.autocut;
  let tm = 0; const inp = root.querySelector('input'); inp.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { q = inp.value.trim(); fill(); }, 220); }; root.querySelector('form').onsubmit = e => { e.preventDefault(); clearTimeout(tm); q = inp.value.trim(); inp.blur(); fill(); };
  // only the samples on the screen are loaded and move; the others stay a small picture
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches || (navigator.connection && navigator.connection.saveData);
  eye = new IntersectionObserver(es => { for (const e of es) { const v = e.target.querySelector('video'); if (e.isIntersecting && !still && !big) { if (!v.src) { v.src = file(e.target._t, 'mp4'); v.onplaying = () => v.classList.add('on'); } v.play().catch(() => {}); } else { v.pause(); if (e.intersectionRatio === 0 && v.src && Math.abs(e.boundingClientRect.top) > innerHeight * 2) { v.classList.remove('on'); v.removeAttribute('src'); v.load(); } } } }, { threshold: [0, 0.35] });
  new IntersectionObserver(e => { if (e[0].isIntersecting && shown && shown < list.length) add(); }, { rootMargin: '700px' }).observe(more);
  { const k = new URLSearchParams(location.search).get('series'); if (k && Object.hasOwn(SERIES, k)) cat = '@' + k; }
  let done = false; const see = () => { if (page.offsetParent && (!done || +grid.dataset.n !== Math.max(2, Math.min(7, Math.floor(grid.clientWidth / 175))))) { done = true; fill(); } else if (!page.offsetParent) rest(); }; new ResizeObserver(see).observe(page); see();
  addEventListener('popstate', e => { const s = e.state || {}; if (s.s === 'editor') return; if (box) { if (s.tvp && !s.gone) box.show(); else { box.kill(); box = null; } } if (big) { if (s.tv || s.tvp) { big.classList.remove('away'); if (!s.tvp) big.querySelector('video').play().catch(() => {}); } else shut(); } });
  addEventListener('mrbd-saved', () => { if (box) { box.kill(); box = null; } if (big) shut(); }); // exported: the way back is the list document.addEventListener('visibilitychange', () => { if (document.hidden) { rest(); if (big) big.querySelector('video').pause(); } });
}

// ---------- one template, big, with its music ----------
let big = null, at = 0, quiet = false;
function shut() { if (!big) return; big.querySelector('video').pause(); big.remove(); big = null; removeEventListener('keydown', keys, true); eye.disconnect(); grid.querySelectorAll('.tv-c').forEach(c => eye.observe(c)); }
const keys = e => { if (box) return; if (e.key === 'Escape') { e.stopPropagation(); history.back(); } else if (e.key === 'ArrowDown') step(1); else if (e.key === 'ArrowUp') step(-1); };
const step = d => { const n = at + d; if (n < 0 || n >= list.length) return; at = n; show(d); };
function open(i) {
  at = Math.max(0, i); rest(); big = el('div', 'tv-b', `<video loop playsinline></video><button class="x" aria-label="Close">${IC.x}</button><button class="snd" aria-label="Sound"></button><div class="nav"><button aria-label="Previous">${IC.up}</button><button aria-label="Next">${IC.dn2}</button></div><div class="hs"></div><div class="inf"></div>`); document.body.appendChild(big);
  history.pushState({ s: 'home', tab: 'templates', tv: 1 }, '', '/edit/#templates'); big.querySelector('.x').onclick = () => history.back(); const v = big.querySelector('video'), s = big.querySelector('.snd'), snd = () => { v.muted = quiet; s.innerHTML = quiet ? IC.off : IC.on; }; s.onclick = () => { quiet = !quiet; snd(); }; snd();
  v.onclick = () => (v.paused ? v.play() : v.pause()); const [u, d] = big.querySelectorAll('.nav button'); u.onclick = () => step(-1); d.onclick = () => step(1); addEventListener('keydown', keys, true);
  let y0 = null; big.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true }); big.addEventListener('touchend', e => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; if (Math.abs(dy) > 60) step(dy < 0 ? 1 : -1); }, { passive: true }); show(0);
}
function show(d) {
  const t = list[at], v = big.querySelector('video'), f = big.querySelector('.inf'), side = big.querySelector('.hs'); v.poster = file(t, 'jpg'); v.src = file(t, 'mp4'); v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  if (d) { v.style.animation = 'none'; void v.offsetWidth; v.style.animation = `tv${d > 0 ? 'up' : 'dn'} .25s`; }
  f.innerHTML = `<div class="who">${face(t.se, 34)}<span>${SERIES[t.se][0]}</span></div><b>${t.n}</b><p>${len(t)}${t.p} ${t.p > 1 ? 'photos or videos' : 'photo or video'} · ${t.r} · Free</p><p class="mu">${IC.note}<span>${MUSIC[t.m].n} · ${MUSIC[t.m].f || MUSIC[t.m].c}</span></p>`; const go = el('button', 'go', 'Use template'); go.onclick = () => use(t); f.appendChild(go); { const w = f.querySelector('.who'); w.firstChild.onclick = w.children[1].onclick = () => { history.back(); setTimeout(() => maker(t.se), 60); }; w.appendChild(followBtn(t.se)); } side.innerHTML = ''; side.appendChild(heart(t, 26));
  const [u, w] = big.querySelectorAll('.nav button'); u.disabled = !at; w.disabled = at >= list.length - 1; v.setAttribute('aria-label', t.n);
}

// ---------- the user's own pictures go in: boxes (tvpick.js) → making → the finished video (tvready.js) ----------
const len = t => (SECS[t.id] ? `${Math.round(SECS[t.id][0])} s · ` : '');
let busy = false, box = null; const seen = new WeakMap(); // a file opened once is not opened again
async function use(t) {
  if (busy || box) return; big.querySelector('video').pause(); history.pushState({ s: 'home', tab: 'templates', tvp: 1 }, '', '/edit/#templates');
  box = pickPage({ name: t.n, secs: (SECS[t.id] || []).slice(1).concat(Array(t.p).fill(2)).slice(0, t.p), onClose: () => history.back(), onNext: F => make(t, F) });
}
async function open1(f) { let id = seen.get(f); if (!id) { const m = await probeMedia(f, f.name); if (m.kind === 'audio' || !m.w) throw new Error('file'); id = m.id; seen.set(f, id); } return id; }
async function make(t, F) {
  if (busy) return; busy = true; const w = el('div', 'tv-w', '<div><i></i><span class="rd-l">0%</span><b>Making your video…</b><small></small></div>'); document.body.appendChild(w); const say = (p, s) => { w.querySelector('.rd-l').textContent = Math.round(p) + '%'; w.querySelector('small').textContent = s; };
  try {
    let bad = 0; const ids = []; for (const [i, f] of F.entries()) { say(i / F.length * 55, `Opening ${i + 1} of ${F.length}`); try { ids.push(await open1(f)); } catch { ids.push(''); bad++; } }
    const good = ids.filter(Boolean); if (!good.length) throw new Error('These files could not be opened'); const all = ids.map((x, i) => x || good[i % good.length]);
    say(60, 'Putting it on the music'); await linkFonts(); const P = await build(t, all); say(85, 'Getting the letters ready'); const letters = X => Promise.race([Promise.all(fontsOf(X).map(f => document.fonts.load(`700 40px "${f}"`, 'Aঅ').catch(() => {}))), new Promise(r => setTimeout(r, 4000))]); await letters(P); say(100, 'Ready');
    P.id = box.pid || (box.pid = P.id); box.hide(); big.classList.add('away'); O.openEditor(P); // Next again = the same project, not one more openReady({ t, ids: all, build: async (a, b) => { const X = await build(a, b); await letters(X); return X; }, secs: (X, L) => secsOf(X, L.length) }); if (bad) toast(`${bad} ${bad > 1 ? 'files' : 'file'} could not be opened`, 3500);
  } catch (e) { console.warn('template', e); toast(e.message === 'music' ? 'The music did not load. Check your internet' : 'Did not work: ' + String(e.message || e).slice(0, 90), 4500); } finally { busy = false; w.remove(); }
}
