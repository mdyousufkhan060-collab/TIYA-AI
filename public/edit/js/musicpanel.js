// 🔒 Dec 25 2026 17:47 (owner: music and songs, free). Own file. The list of our own free music: listen first, then add. Used on phone (Audio) and computer (Audio › Music).
import { S, emit, totalDur, change, uid, select, probeMedia } from './store.js';
import * as player from './player.js';
import { toast } from './tools.js';
import { MUSIC, KINDS } from './tvmusic.js';
import { tier, TIERS } from './musictier.js'; // Dec 26 2026: Top Picks · Standard · Extra

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const P1 = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>', P2 = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M7 5h4v14H7zM14 5h4v14h-4z" fill="currentColor"/></svg>';
const a = typeof Audio === 'undefined' ? null : new Audio(); let kind = 'All';
const stop = () => { a.pause(); };
export async function addMusic(k, b) {
  b.disabled = true; stop();
  try {
    const r = await fetch(`/edit/music/${k}.mp3`); if (!r.ok) throw new Error('music'); const m = await probeMedia(new File([await r.blob()], MUSIC[k].n + '.mp3', { type: 'audio/mpeg' }), MUSIC[k].n), end = totalDur(S.P), t0 = end > 0 && S.t < end - 0.5 ? S.t : 0, one = m.dur - 0.05, L = [];
    // a video longer than the music gets it again until the end
    let t = t0; do { L.push({ id: uid(), media: m.id, start: +t.toFixed(3), in: 0, out: one, speed: 1, volume: 1, fadeIn: 0, fadeOut: 0, mus: 1 }); t += one; } while (t < end - 0.3 && L.length < 60);
    if (end > t0) { const z = L[L.length - 1]; z.out = Math.max(0.5, Math.min(one, end - z.start)); z.fadeOut = Math.min(1, z.out / 3); }
    change(P => P.audios.push(...L), 'project'); select('audio', L[0].id); player.refresh(); toast('Music added');
  } catch { toast('The music did not load. Check your internet'); } finally { b.disabled = false; }
}
export function musicList(b) {
  const box = el('div', 'mu'), ks = ['All', ...KINDS], row = el('div', 'mu-k'), L = el('div', 'mu-l'); b.appendChild(box); box.append(row, L);
  const draw = () => {
    row.innerHTML = ''; for (const k of ks) { const q = el('button', k === kind ? 'a' : '', k); q.onclick = () => { kind = k; draw(); }; row.appendChild(q); } L.innerHTML = ''; L.dataset.t = '';
    const E = Object.entries(MUSIC).sort((x, y) => tier(x[0]) - tier(y[0]) || KINDS.indexOf(x[1].c) - KINDS.indexOf(y[1].c)).filter(e => kind === 'All' || e[1].c === kind); let at = 0; const put = ([k, m]) => { const tr = tier(k); if (L.dataset.t !== String(tr)) { L.dataset.t = tr; L.appendChild(el('b', '', TIERS[tr - 1][1])).style.cssText = 'display:block;font-size:13px;margin:10px 0 4px'; } const r = el('div', 'mu-r', `<button class="pl" aria-label="Listen">${P1}</button><span><b>${m.n}</b><small>${m.f ? m.f + ' · ' : ''}${m.c} · Free</small></span><button class="ad">Add</button>`), p = r.firstChild; p.onclick = () => { const on = a.dataset.k === k && !a.paused; L.querySelectorAll('.pl').forEach(x => { x.innerHTML = P1; }); if (on) return stop(); player.pause(); if (a.dataset.k !== k) { a.dataset.k = k; a.src = `/edit/music/${k}.mp3`; } a.play().catch(() => {}); p.innerHTML = P2; a.onended = () => { p.innerHTML = P1; }; }; r.lastChild.onclick = () => addMusic(k, r.lastChild); L.appendChild(r); }; const more = () => { for (let z = at + 40; at < E.length && at < z; at++) put(E[at]); if (at < E.length) { const s = L.appendChild(el('div')); s.style.height = '1px'; const o = new IntersectionObserver(x => { if (x[0].isIntersecting) { o.disconnect(); s.remove(); more(); } }, { rootMargin: '500px' }); o.observe(s); } }; more();
  }; draw(); const t = setInterval(() => { if (!box.isConnected) { clearInterval(t); stop(); } }, 500);
}
