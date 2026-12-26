// 🔒 Dec 25 2026 18:52 (owner's recording): the page after "Next". The finished video plays by itself; below it its pictures with their seconds.
// ♪ on top = other music (the pictures change on the beat of the new one) · tap a picture = Replace · Text = the words · Edit = the whole editor.
// It is the editor's own screen with its tools put away (body.rdy), so what is seen here is exactly what is exported. Own file.
import { S, on, emit, totalDur, setProject, saveNow, probeMedia, media } from './store.js';
import * as player from './player.js';
import { pickFiles, toast } from './tools.js';
import { MUSIC, KINDS } from './tvmusic.js';
import { tier } from './musictier.js'; // Dec 26 2026: Top Picks · Standard · Extra
import { sec } from './tvpick.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const I = (d, w = 22, f = 'none') => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="${f}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = { back: I('<path d="M15 4l-8 8 8 8"/>', 24), note: I('<path d="M9 18V5l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>'), vid: I('<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 3v18M16 3v18M4 8h4M4 12.500h4M4 17h4M16 8h4M16 12.500h4M16 17h4"/>'.replace(/12\.500/g, '12.5')), txt: I('<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'), cut: I('<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M8 15L18 3M16 15L6 3"/>'), pl: I('<path d="M7 4l13 8-13 8z"/>', 24, 'currentColor'), pa: I('<path d="M7 5h4v14H7zM14 5h4v14h-4z"/>', 24, 'currentColor'), ok: I('<path d="M4 12l6 6L20 6"/>', 22), exp: I('<path d="M12 15V4M8 8l4-4 4 4M5 14v5h14v-5"/>', 17), rep: I('<path d="M4 9h13l-3-3M20 15H7l3 3"/>', 15) };
const mm = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
let top = null, bot = null, tap = null, sheet = null, O = null, T = null, ids = [], pics = [], pick = -1, busy = false, own = null, beep = null;

const hush = () => { if (beep) beep.pause(); };
export const isReady = () => document.body.classList.contains('rdy');
/** o: { t: the template, ids: media ids in order, build(t, ids), secs(P, n) } — the project is open in the editor already */
export function openReady(o) {
  O = o; T = { ...o.t, x: [...(o.t.x || [])] }; ids = o.ids; own = null; pick = -1; const ed = document.getElementById('editor'), stage = document.getElementById('stage');
  if (!top) {
    top = el('div', 'rd-t', `<button class="bk" aria-label="Back">${IC.back}</button><button class="mu1">${IC.note}<span></span></button><button class="ex">${IC.exp}Export</button>`); bot = el('div', 'rd-b', `<div class="rd-p"><i></i></div><div class="rd-c"><span><b>00:00</b> <s></s></span><button class="pp" aria-label="Play"></button><span></span></div><div class="rd-s"></div><div class="rd-n"><button class="a" data-m="vid">${IC.vid}Video</button><button data-m="mus">${IC.note}Audio</button><button data-m="txt">${IC.txt}Text</button><button data-m="edit">${IC.cut}Edit more</button></div>`); tap = el('div', 'rd-x');
    ed.insertBefore(top, ed.firstChild); ed.querySelector('.center').appendChild(bot); stage.appendChild(tap);
    top.querySelector('.bk').onclick = () => history.back(); top.querySelector('.mu1').onclick = music; top.querySelector('.ex').onclick = () => { shutSheet(); document.getElementById('exportBtn').click(); }; tap.onclick = () => player.toggle(); bot.querySelector('.pp').onclick = () => player.toggle();
    bot.querySelector('.rd-p').onclick = e => { const r = bot.querySelector('.rd-p').getBoundingClientRect(); player.seek((e.clientX - r.left) / r.width * totalDur(S.P)); };
    bot.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => ({ vid: shutSheet, mus: music, txt: words, edit: () => leave(true) })[b.dataset.m](); });
    on(w => { if (isReady() && (w === 'time' || w === 'play' || w === 'project')) clock(); });
    document.addEventListener('click', e => { if (isReady() && e.target.closest('#xscreen [data-q]')) leave(true); }, true); // Quick actions after the export need the whole editor
    addEventListener('popstate', e => { if (!isReady()) return; if (sheet) { closeSheet(); return; } setTimeout(() => { if (ed.classList.contains('hide')) leave(false); }, 0); });
  }
  document.body.classList.add('rdy'); face(); thumbs(); requestAnimationFrame(() => { player.fit(); player.seek(0); setTimeout(() => isReady() && player.play(), 450); });
}
function leave(edit) { closeSheet(); hush(); document.body.classList.remove('rdy'); if (edit) { player.pause(); requestAnimationFrame(() => { player.fit(); emit('project'); }); toast('Everything can be changed here', 2400); } }
function clock() { const d = totalDur(S.P) || 1; bot.querySelector('.rd-c b').textContent = mm(S.t); bot.querySelector('.rd-c s').textContent = '· ' + mm(d); bot.querySelector('.rd-p i').style.width = Math.min(100, S.t / d * 100) + '%'; const p = bot.querySelector('.pp'), k = player.isPlaying() ? 'pa' : 'pl'; if (p.dataset.k !== k) { p.dataset.k = k; p.innerHTML = IC[k]; } }
const face = () => { top.querySelector('.mu1 span').textContent = own ? own.name : MUSIC[T.m].n; clock(); };
function thumbs() {
  const R = bot.querySelector('.rd-s'), L = O.secs(S.P, ids); R.innerHTML = ''; ids.forEach((id, i) => {
    const b = el('div', 'tk-i f' + (i === pick ? ' a' : ''), `<i>${i + 1}</i>${i === pick ? `<button class="rp">${IC.rep}Replace</button>` : `<b>${sec(L[i].d)}</b>`}`); b.tabIndex = 0; b.setAttribute('role', 'button'); b.setAttribute('aria-label', 'Picture ' + (i + 1)); if (pics[i]) b.style.backgroundImage = `url(${pics[i]})`;
    b.onclick = () => { const again = pick === i; pick = again ? -1 : i; thumbs(); if (!again) { player.pause(); player.seek(Math.min(totalDur(S.P) - 0.05, L[i].at + Math.min(0.8, L[i].d / 2))); } }; const r = b.querySelector('.rp'); if (r) r.onclick = e => { e.stopPropagation(); swap(i); }; R.appendChild(b);
  }); if (!pics.length || pics.length !== ids.length || pics.some((p, i) => p && p._ !== ids[i])) mini(R);
}
async function mini(R) { pics = await Promise.all(ids.map(async id => { const m = media.get(id); if (!m) return ''; const c = document.createElement('canvas'), x = c.getContext('2d'), Z = 150, put = (s, w, h) => { const k = Math.max(Z / w, Z / h); c.width = c.height = Z; x.drawImage(s, (Z - w * k) / 2, (Z - h * k) / 2, w * k, h * k); }; try { if (m.kind === 'image') put(m.img, m.w, m.h); else { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; await new Promise((r, j) => { v.onloadeddata = r; v.onerror = j; setTimeout(j, 6000); v.src = m.url; }); put(v, v.videoWidth, v.videoHeight); v.removeAttribute('src'); v.load(); } const s = new String(c.toDataURL('image/jpeg', 0.8)); s._ = id; return s; } catch { const s = new String(''); s._ = id; return s; } })); [...R.children].forEach((b, i) => { if (pics[i] && pics[i].length) b.style.backgroundImage = `url(${pics[i]})`; }); }

/** the same template again with another picture, other words or other music */
async function again(at = 0) {
  if (busy) return; busy = true; const w = el('div', 'rd-w', '<i></i>'); document.body.appendChild(w); player.pause(); const id = S.P.id, end = S.P.endBanner;
  try {
    const P = await O.build(T, ids); P.id = id; P.endBanner = end; if (own) { const d = totalDur(P), L = []; if (own.id) for (let t = 0; t < d - 0.2 && L.length < 60; t += own.dur) L.push({ ...P.audios[0], id: 'o' + Math.random().toString(36).slice(2, 9), media: own.id, start: +t.toFixed(3), in: 0, out: Math.min(own.dur, d - t), fadeIn: 0, fadeOut: t + own.dur >= d - 0.2 ? 0.9 : 0 }); P.audios = L; }
    player.stopAll(); setProject(P); emit('project'); face(); thumbs(); player.fit(); player.seek(Math.min(at, totalDur(P) - 0.1)); setTimeout(() => isReady() && player.play(), 250); saveNow();
  } catch (e) { console.warn('template', e); toast(e.message === 'music' ? 'The music did not load. Check your internet' : 'That did not work. Try again', 3500); } finally { busy = false; w.remove(); }
}
async function swap(i) { const [f] = await pickFiles('onePick'); if (!f) return; try { const m = await probeMedia(f, f.name); if (m.kind === 'audio' || !m.w) throw 0; const at = O.secs(S.P, ids)[i].at; ids = ids.map((x, k) => (k === i ? m.id : x)); pick = -1; await again(at); } catch { toast('Choose a photo or a video'); } }

// ---------- the sheets (music, words) ----------
function closeSheet() { hush(); if (sheet) { sheet.remove(); sheet = null; } if (bot) bot.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('a', b.dataset.m === 'vid')); }
function shutSheet() { if (sheet) history.back(); }
function open(m, title) { if (sheet) { closeSheet(); } else history.pushState({ s: 'editor' }, '', '/edit/#editor'); sheet = el('div', 'rd-sh', `<div class="bg"></div><div class="in"><div class="hh"><b>${title}</b><button class="ok" aria-label="Done">${IC.ok}</button></div><div class="bd"></div></div>`); document.body.appendChild(sheet); sheet.querySelector('.bg').onclick = shutSheet; sheet.querySelector('.ok').onclick = shutSheet; bot.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('a', b.dataset.m === m)); return sheet.querySelector('.bd'); }
let kind = 'All';
function music() {
  player.pause(); const b = open('mus', 'Music'), row = el('div', 'mu-k'), L = el('div', 'mu-l'); b.append(row, L); if (!beep) beep = new Audio();
  const use = async (k, o) => { hush(); own = o || null; if (k) T.m = k; shutSheet(); await again(); };
  const draw = () => {
    row.innerHTML = ''; for (const k of ['All', ...KINDS]) { const c = el('button', k === kind ? 'a' : '', k); c.onclick = () => { kind = k; draw(); }; row.appendChild(c); } L.innerHTML = '';
    const line = (n, s, cur, fn, key) => { const r = el('div', 'mu-r' + (cur ? ' cur' : ''), `<button class="pl" aria-label="Listen">${key ? IC.pl : IC.note}</button><span><b></b><small>${s}</small></span><button class="ad">${cur ? 'In use' : 'Use'}</button>`); r.querySelector('b').textContent = n; r.lastChild.onclick = () => (cur ? shutSheet() : fn()); const p = r.firstChild; p.onclick = () => { if (!key) return fn(); const stop = beep.dataset.k === key && !beep.paused; L.querySelectorAll('.pl[data-on]').forEach(x => { x.innerHTML = IC.pl; delete x.dataset.on; }); if (stop) return hush(); beep.dataset.k = key; beep.src = `/edit/music/${key}.mp3`; beep.play().catch(() => {}); p.innerHTML = IC.pa; p.dataset.on = 1; }; L.appendChild(r); };
    if (kind === 'All') { line('From my phone', 'A song or a video of your own', !!(own && own.id), async () => { const [f] = await pickFiles('audioPick'); if (!f) return; try { const m = await probeMedia(f, f.name); if (!m.dur) throw 0; use('', { id: m.id, dur: m.dur, name: f.name.replace(/\.\w+$/, '').slice(0, 24) }); } catch { toast('This file has no sound'); } }); line('No music', 'Only the pictures', !!(own && !own.id), () => use('', { name: 'No music' })); }
    const E = Object.entries(MUSIC).sort((x, y) => tier(x[0]) - tier(y[0]) || KINDS.indexOf(x[1].c) - KINDS.indexOf(y[1].c)); for (const [k, m] of [...E.filter(e => e[0] === T.m), ...E.filter(e => e[0] !== T.m)]) if (kind === 'All' || m.c === kind) line(m.n, `${m.f ? m.f + ' · ' : ''}${m.c} · Free`, !own && k === T.m, () => use(k), k);
  }; draw();
}
function words() {
  player.pause(); const b = open('txt', 'Text'), F = []; if (!T.x.length) b.innerHTML = '<p class="note">This template has no words. Tap Edit more to add some.</p>'; T.x.forEach((s, i) => { const a = el('textarea', 'rd-i'); a.rows = Math.min(3, s.split('\n').length); a.value = s; a.maxLength = 160; a.setAttribute('aria-label', 'Text ' + (i + 1)); b.appendChild(a); F.push(a); });
  if (T.x.length) { const g = el('button', 'rd-go', 'Apply'); g.onclick = async () => { T.x = F.map(a => a.value.trim()); shutSheet(); await again(); }; b.appendChild(g); }
}
