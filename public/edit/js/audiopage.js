// 🔒 Dec 26 2026 08:40 (owner's recording 08:32): the Audio button's own bar on the phone: Extract · Sounds · Sound FX · Record · Text to audio · Copyright.
// Sounds = a page of its own (search, kinds, listen with its sound picture, keep, add). Sound FX = 61 effects made by us, by kind.
// Record = 3 · 2 · 1, the voice drawn live, words to read, then Enhance voice / Voice changer. Copyright = what is ours and what is his. Own file.
import { S, uid, change, select, media, probeMedia } from './store.js';
import * as player from './player.js';
import { toast, openPanel, closePanel, pickFiles, addAudioFile, runTool, setGroup } from './tools.js';
import { MUSIC, KINDS } from './tvmusic.js';
let MINFO = {}; // lengths and waves of the songs: fetched only when the Sounds page opens, so the editor starts lighter (Dec 26 2026)
import { tier, TIERS } from './musictier.js'; // Dec 26 2026: Top Picks · Standard · Extra
import { SFXLIST } from './sfxlist.js';
import { addMusic } from './musicpanel.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const I = (d, w = 20, f = 'none') => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="${f}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { x: I('<path d="M5 5l14 14M19 5L5 19"/>', 22), find: I('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>'), hot: I('<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 1-3-1-5 2-9.5z"/>', 22), own: I('<path d="M3 6h7l2 2h9v11H3z"/>', 22), keep: w => I('<path d="M6 3h12v18l-6-5-6 5z"/>', w || 22), kept: w => I('<path d="M6 3h12v18l-6-5-6 5z"/>', w || 22, 'currentColor'), play: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>', pause: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 5h4v14H7zM14 5h4v14h-4z" fill="currentColor"/></svg>', plus: I('<path d="M12 5v14M5 12h14"/>', 20), mic: I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', 34) };
const HUE = { Happy: 38, Calm: 190, Love: 340, Dance: 285, Business: 215, Strong: 8, Season: 150, Bangla: 120, World: 25, Reggae: 95, Funk: 310, 'Hip hop': 260, Jazz: 45, Cinema: 230, Horror: 275, Sad: 215, Documentary: 150, Action: 14, Intro: 48, 'Lo-Fi': 265, Game: 130, Classical: 30 };
const art = (k, c) => { const h = HUE[c] ?? 200, n = [...k].reduce((a, x) => a * 31 + x.charCodeAt(0) >>> 0, 7) % 60; return `background:linear-gradient(${n * 6}deg,hsl(${h + n - 30} 78% 46%),hsl(${h + n + 34} 82% 24%))`; };
const tm = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const store = k => ({ get: () => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } }, flip(x) { const L = this.get(), i = L.indexOf(x); if (i < 0) L.unshift(x); else L.splice(i, 1); try { localStorage.setItem(k, JSON.stringify(L)); } catch { /* private window */ } return i < 0; } });
const KM = store('mrbd-keep-music'), KS = store('mrbd-keep-sfx');
const a = typeof Audio === 'undefined' ? null : new Audio(); let raf = 0;
const quiet = () => { if (a) { a.pause(); a.removeAttribute('src'); a.dataset.k = ''; } cancelAnimationFrame(raf); };

// ---------- Sounds: a page ----------
let page = null; export const audioPageOpen = () => !!page;
export function closeAudioPage() { if (!page) return false; quiet(); page.remove(); page = null; return true; }
let kind = '', part = 'hot', upto = 40, lid = '', seeEnd = null;
export function soundsPage() {
  if (page) return; player.pause && player.pause(); page = el('div', 'ap2'); document.body.appendChild(page);
  page.innerHTML = `<div class="ap2-h"><button class="x" aria-label="Close">${IC.x}</button><b>Sounds</b><i></i></div><label class="ap2-s">${IC.find}<input type="search" placeholder="Search music" aria-label="Search music" enterkeyhint="search"></label><div class="ap2-k"></div><div class="ap2-t" role="tablist"><button data-p="hot" aria-label="Recommended">${IC.hot}</button><button data-p="own" aria-label="Your audio">${IC.own}</button><button data-p="keep" aria-label="Saved">${IC.keep()}</button></div><div class="ap2-l"></div>`;
  const q = s => page.querySelector(s), L = q('.ap2-l'), inp = q('input'); q('.x').onclick = closeAudioPage; let open = '';
  const hay = (k, m) => `${m.n} ${m.f || ''} ${m.c}`.toLowerCase();
  const row = k => {
    const m = MUSIC[k], [d, w] = MINFO[k] || [0, ''], on = open === k, r = el('div', 'ap2-r' + (on ? ' on' : '')), kept = KM.get().includes(k);
    r.innerHTML = `<button class="im" style="${art(k, m.c)}" aria-label="Listen to ${m.n}">${on && !a.paused ? IC.pause : IC.play}</button><button class="nm"><b>${m.n}</b><small>${tm(d)} · ${m.f || m.c} · Free</small></button><button class="kp${kept ? ' on' : ''}" aria-label="Save">${kept ? IC.kept(19) : IC.keep(19)}</button><button class="ad" aria-label="Add">${IC.plus}</button>${on ? `<div class="wv"><span>00:00</span><div>${[...w].map(x => `<i style="height:${12 + x * 9.5}%"></i>`).join('')}</div></div>` : ''}`;
    r.querySelector('.im').onclick = r.querySelector('.nm').onclick = () => { if (open === k && !a.paused) { a.pause(); } else { if (a.dataset.k !== k) { a.src = `/edit/music/${k}.mp3`; a.dataset.k = k; } a.play().catch(() => toast('The music did not load. Check your internet')); } open = k; draw(); };
    r.querySelector('.kp').onclick = () => { toast(KM.flip(k) ? 'Saved' : 'Taken out of Saved'); draw(); };
    r.querySelector('.ad').onclick = async e => { await addMusic(k, e.currentTarget); if (S.sel && S.sel.kind === 'audio') { setGroup(null); closeAudioPage(); closePanel(); } };
    const wv = r.querySelector('.wv div'); if (wv) wv.onclick = e => { const b = wv.getBoundingClientRect(); a.currentTime = Math.max(0, (e.clientX - b.left) / b.width) * (a.duration || d); };
    return r;
  };
  const beat = () => { raf = requestAnimationFrame(beat); const w = page && page.querySelector('.wv'); if (!w || !a.duration) return; w.firstChild.textContent = tm(a.currentTime); const B = w.lastChild.children, n = a.currentTime / a.duration * B.length; for (let i = 0; i < B.length; i++) B[i].classList.toggle('p', i < n); };
  function draw() {
    if (!page) return; const s = inp.value.trim().toLowerCase(), all = Object.keys(MUSIC), K = q('.ap2-k'), at = K.scrollLeft; K.classList.toggle('hide', !!s); K.innerHTML = '';
    for (const c of KINDS) { const b = el('button', kind === c ? 'a' : '', `<span>${c}</span>`); b.style.cssText = art(c, c); b.onclick = () => { kind = kind === c ? '' : c; part = 'hot'; draw(); L.scrollTop = 0; }; K.appendChild(b); } K.scrollLeft = at;
    page.querySelectorAll('[data-p]').forEach(b => { b.classList.toggle('a', !s && b.dataset.p === part); b.setAttribute('aria-selected', !s && b.dataset.p === part); }); L.innerHTML = '';
    if (!s && part === 'own') {
      L.append(el('h3', '', 'Your audio')); const g = el('div', 'ap2-o'); L.appendChild(g);
      const b1 = el('button', '', `${I('<rect x="3" y="4" width="18" height="12"/><path d="M10 7.5v5l4-2.5zM8 20h8"/>', 26)}<b>Extract from video</b><small>Takes only the sound</small>`), b2 = el('button', '', `${I('<path d="M3 6h7l2 2h9v11H3z"/><path d="M12 16v-5M9.5 13.5h5"/>', 26)}<b>From this device</b><small>A song or a voice file</small>`); g.append(b1, b2); b1.onclick = () => own('video/*'); b2.onclick = () => own('audio/*');
      L.append(el('p', 'note', 'Use only songs you made or are allowed to use. Facebook and YouTube can stop a video with somebody else\'s song.')); return;
    }
    const list = s ? all.filter(k => s.split(/\s+/).every(w => hay(k, MUSIC[k]).includes(w))) : part === 'keep' ? KM.get().filter(k => MUSIC[k]) : kind ? all.filter(k => MUSIC[k].c === kind) : [...all].sort((x, y) => HOT(y) - HOT(x));
    // 450 songs: only the first ones are drawn, the rest come while he scrolls (Dec 26 2026)
    if (part !== 'keep' || s) {
      const A = []; if (s) A.push([el('h3', '', `${list.length} found`)], ...list.map(k => [0, k])); else for (const [t, n] of TIERS) { const G = list.filter(k => tier(k) === t); if (G.length) A.push([el('h3', '', `${n} <small style="font-weight:500;opacity:.6">${G.length}</small>`)], ...G.map(k => [0, k])); }
      if (!list.length) A.push([el('p', 'note', 'Nothing found. Try another word.')]);
      const id = s + '|' + kind; if (id !== lid) { lid = id; upto = 40; } let i = 0; const end = el('div'); end.style.height = '1px'; L.appendChild(end);
      const more = () => { for (; i < A.length && i < upto; i++) L.insertBefore(A[i][0] || row(A[i][1]), end); }; more(); if (seeEnd) seeEnd.disconnect();
      seeEnd = new IntersectionObserver(e => { if (e[0].isIntersecting && i < A.length) { upto = i + 40; more(); seeEnd.unobserve(end); seeEnd.observe(end); } }, { root: L, rootMargin: '600px' }); seeEnd.observe(end); return;
    }
    L.append(el('h3', '', s ? `${list.length} found` : part === 'keep' ? 'Saved' : kind || 'Recommended')); if (!list.length) L.append(el('p', 'note', s ? 'Nothing found. Try another word.' : 'Tap the ribbon beside a song to keep it here.')); for (const k of list) L.appendChild(row(k));
  }
  const own = async acc => { const f = document.getElementById('audioPick'), was = f.accept; f.accept = acc; const [x] = await pickFiles('audioPick'); f.accept = was; if (!x) return; await addAudioFile(x, x.name); if (S.sel && S.sel.kind === 'audio') { setGroup(null); closeAudioPage(); } };
  let t0 = 0; inp.oninput = () => { clearTimeout(t0); t0 = setTimeout(draw, 160); }; page.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { part = b.dataset.p; kind = ''; inp.value = ''; draw(); L.scrollTop = 0; }; });
  a.onended = a.onplay = a.onpause = () => { if (page) draw(); }; draw(); beat();
  import('./musicinfo.js').then(m => { if (MINFO === m.MINFO) return; MINFO = m.MINFO; if (page) { const y = L.scrollTop; draw(); L.scrollTop = y; } }).catch(() => {});
}
const FIRST = ['sunny_day', 'inspiration', 'shop_now', 'baul_breeze', 'lofi_study', 'bollywood_groove', 'epic_blockbuster_2', 'happy_whistling_ukulele', 'love_note', 'night_drive', 'eid_moon', 'funny_walk', 'velocity', 'golden_hour', 'heroic_adventure'];
const HOT = k => (FIRST.includes(k) ? 100 - FIRST.indexOf(k) : 0);

// put a sound at the playhead and leave the open panel as it is
async function put(file, name, hint) {
  const m = await probeMedia(file, name, hint); if (!m.dur) { toast('No sound found in this file'); return null; }
  const x = { id: uid(), media: m.id, start: S.t, in: 0, out: m.dur, speed: 1, volume: 1, fadeIn: 0, fadeOut: 0 }; change(P => P.audios.push(x), 'project'); player.refresh(); toast('Sound added'); return x;
}
// ---------- Sound FX ----------
let sk = 'Trending';
export function sfxInto(b) {
  const kinds = ['Trending', ...new Set(SFXLIST.map(x => x[2])), 'Saved'], box = el('div', 'fx2'), s = el('input', 'fx2-s'), K = el('div', 'fx2-k'), L = el('div', 'fx2-l'); s.type = 'search'; s.placeholder = 'Search sound effects'; s.setAttribute('aria-label', 'Search sound effects'); box.append(s, K, L); b.appendChild(box);
  const draw = () => {
    const w = s.value.trim().toLowerCase(), kept = KS.get(); K.innerHTML = ''; for (const k of kinds) { const t = el('button', !w && k === sk ? 'a' : '', k); t.onclick = () => { sk = k; s.value = ''; draw(); L.scrollTop = 0; }; K.appendChild(t); }
    const list = w ? SFXLIST.filter(x => `${x[1]} ${x[2]}`.toLowerCase().includes(w)) : sk === 'Trending' ? SFXLIST.filter(x => x[4]) : sk === 'Saved' ? SFXLIST.filter(x => kept.includes(x[0])) : SFXLIST.filter(x => x[2] === sk); L.innerHTML = list.length ? '' : `<p class="note">${w ? 'Nothing found. Try another word.' : 'Tap the ribbon to keep an effect here.'}</p>`;
    for (const [k, n, c, d] of list) {
      const on = a.dataset.k === 's:' + k && !a.paused, r = el('div', 'fx2-r' + (on ? ' on' : ''), `<button class="pl" aria-label="Listen to ${n}">${on ? IC.pause : IC.play}</button><button class="nm"><b>${n}</b></button><small>${tm(Math.max(1, Math.round(d)))}</small><button class="kp${kept.includes(k) ? ' on' : ''}" aria-label="Save">${kept.includes(k) ? IC.kept(18) : IC.keep(18)}</button><button class="ad" aria-label="Add">${IC.plus}</button>`); L.appendChild(r);
      r.querySelector('.pl').onclick = r.querySelector('.nm').onclick = () => { if (on) return a.pause(); a.src = `/edit/sfx/${k}.mp3`; a.dataset.k = 's:' + k; a.play().catch(() => toast('The sound did not load. Check your internet')); };
      r.querySelector('.kp').onclick = () => { KS.flip(k); draw(); };
      r.querySelector('.ad').onclick = async e => { const q = e.currentTarget; q.disabled = true; a.pause(); try { const x = await fetch(`/edit/sfx/${k}.mp3`); if (!x.ok) throw 0; await put(new File([await x.blob()], n + '.mp3', { type: 'audio/mpeg' }), n); } catch { toast('The sound did not load. Check your internet'); } q.disabled = false; };
    }
  };
  let t0 = 0; s.oninput = () => { clearTimeout(t0); t0 = setTimeout(draw, 160); }; a.onended = a.onplay = a.onpause = () => { if (box.isConnected) draw(); }; draw(); const iv = setInterval(() => { if (!box.isConnected) { clearInterval(iv); if (String(a.dataset.k).startsWith('s:')) a.pause(); } }, 500);
}
export const sfxPanel = () => openPanel('sfx', 'Sound FX', sfxInto);

// ---------- Record ----------
export function recordPanel() {
  openPanel('record', 'Record', b => {
    const box = el('div', 'rc2', `<div class="rd hide"><textarea rows="3" maxlength="5000" placeholder="Write here what you will read" aria-label="Words to read"></textarea></div><canvas width="640" height="96" aria-hidden="true"></canvas><div class="r"><button class="w">${I('<rect x="3" y="4" width="18" height="13"/><path d="M7 9h10M7 12.5h6M9 21h6"/>', 24)}<span>Words to read</span></button><button class="m" aria-label="Record">${IC.mic}</button><button class="e" disabled>${I('<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>', 24)}<span>Enhance voice</span></button><button class="v" disabled>${I('<path d="M3 12a9 9 0 0 1 15-6.7M21 12a9 9 0 0 1-15 6.7M18 2v4h-4M6 22v-4h4"/>', 24)}<span>Voice changer</span></button></div><p class="s" aria-live="polite">Tap to record</p>`); b.appendChild(box);
    const q = s => box.querySelector(s), M = q('.m'), say = t => { q('.s').textContent = t; }, cv = q('canvas'), cx = cv.getContext('2d'); let st = null, rec = null, ac = null, an = null, bars = [], go = 0, t0 = 0, stop = null, mine = '';
    try { q('textarea').value = localStorage.getItem('mrbd-rec-words') || ''; } catch { /* first time */ } q('textarea').oninput = e => { try { localStorage.setItem('mrbd-rec-words', e.target.value); } catch { /* full */ } }; q('.w').onclick = () => q('.rd').classList.toggle('hide');
    const off = () => { cancelAnimationFrame(go); if (st) st.getTracks().forEach(t => t.stop()); st = null; if (ac) ac.close().catch(() => {}); ac = null; };
    const paint = () => { const c = getComputedStyle(box); cx.clearRect(0, 0, 640, 96); cx.fillStyle = c.getPropertyValue('--red') || '#e11d48'; bars.slice(-128).forEach((v, i) => { const h = Math.max(3, v * 92); cx.fillRect(i * 5, 48 - h / 2, 3, h); }); };
    async function start() {
      try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch { return say('Allow the microphone, then tap again'); }
      let left = 3, dead = false; stop = () => { dead = true; }; M.classList.add('c'); for (; left > 0 && !dead && box.isConnected; left--) { M.innerHTML = `<b>${left}</b>`; say('Get ready'); await new Promise(r => setTimeout(r, 800)); } M.classList.remove('c'); M.innerHTML = IC.mic;
      if (dead || !box.isConnected || !st) { off(); stop = null; say('Tap to record'); return; }
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '', parts = [], at = S.t; rec = new MediaRecorder(st, mime ? { mimeType: mime } : undefined); rec.ondataavailable = e => e.data.size && parts.push(e.data);
      ac = new AudioContext(); an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(st).connect(an); const D = new Uint8Array(512); bars = []; let k = 0; const run = () => { go = requestAnimationFrame(run); if (!box.isConnected) { stop && stop(); return; } an.getByteTimeDomainData(D); let m = 0; for (const v of D) m = Math.max(m, Math.abs(v - 128) / 128); if (k++ % 3 === 0) { bars.push(Math.min(1, m * 1.6)); paint(); } say('Recording ' + tm((Date.now() - t0) / 1000)); };
      rec.onstop = async () => {
        const secs = (Date.now() - t0) / 1000; off(); M.classList.remove('on'); stop = null; if (secs < 0.4) return say('Too short. Tap to record');
        S.t = at; const it = await put(new File([new Blob(parts, { type: rec.mimeType || 'audio/webm' })], 'Voice', { type: rec.mimeType || 'audio/webm' }), 'Voice', secs); mine = it ? it.id : ''; say(`Recording saved · ${tm(secs)}`); q('.e').disabled = q('.v').disabled = !mine;
      };
      rec.start(250); t0 = Date.now(); M.classList.add('on'); stop = () => rec.state !== 'inactive' && rec.stop(); if (S.P.clips.length && player.pause) player.pause(); run();
    }
    M.onclick = () => (stop ? stop() : start()); const to = id => { if (!mine || !S.P.audios.some(x => x.id === mine)) return toast('Record your voice first'); select('audio', mine); runTool(id, 'ok'); }; q('.e').onclick = () => to('enhvoice'); q('.v').onclick = () => to('audiofx');
  });
}

// ---------- Copyright ----------
export function rightsPanel() {
  openPanel('rights', 'Copyright', b => {
    const ours = new Set([...Object.values(MUSIC).map(m => m.n), ...SFXLIST.map(x => x[1])]), rows = [...new Set(S.P.audios.map(x => x.media))].map(id => media.get(id)).filter(Boolean), other = rows.filter(m => !ours.has(String(m.name || '').replace(/\.mp3$/, '')) && !/^Voice/.test(m.name || ''));
    b.appendChild(el('div', 'rg ' + (other.length ? 'warn' : 'good'), other.length ? `<b>${other.length} ${other.length === 1 ? 'sound is' : 'sounds are'} your own file</b><p>We cannot know who owns it. If it is somebody else's song, Facebook, YouTube or TikTok can mute or stop the video.</p>` : `<b>${rows.length ? 'All sounds here are free to use' : 'No sound added yet'}</b><p>The music and effects of this editor are free for every video, also for business.</p>`));
    for (const m of rows) b.appendChild(el('div', 'rg-r', `<span></span><em>${other.includes(m) ? 'Your file' : /^Voice/.test(m.name || '') ? 'Your voice' : 'Free'}</em>`)).firstChild.textContent = String(m.name || 'Sound').replace(/\.mp3$/, '');
    if (S.P.clips.some(c => c.type !== 'image' && (c.volume ?? 1) > 0)) b.appendChild(el('p', 'note', 'The sound inside your own videos is not checked. Is a song playing there? Mute the clip and use a free song.'));
  });
}
// the sound of a video, as its own sound
export async function extractPick() { const f = document.getElementById('audioPick'), was = f.accept; f.accept = 'video/*'; const [x] = await pickFiles('audioPick'); f.accept = was; if (x) { await addAudioFile(x, 'Sound of ' + x.name.replace(/\.\w+$/, '')); } }
