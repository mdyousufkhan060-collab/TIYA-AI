// 🔒 Dec 25 2026 18:52 (owner's recording): "Use template" → this page. On top the photos and videos he chose, below one numbered
// box for every picture of the template with its seconds. Tap a photo = it goes into the white box; − takes it out; Next makes the video.
// A website may not look into the gallery by itself: the phone's own chooser opens, and what is chosen there comes here. Own file.
import { pickFiles, toast } from './tools.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const X = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>', ADD = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
export const pool = []; // {f, kind, pic, dur} · stays while the page is open, so the next template has the same photos ready
export const sec = s => (s >= 9.95 ? Math.round(s) : s.toFixed(1)) + 's';

/** a small picture of a photo or a video (big photos stay out of the page: quick on every phone) */
export async function small(f) {
  const v = f.type.startsWith('video') || /\.(mp4|mov|webm|mkv|3gp)$/i.test(f.name), S = 220, c = document.createElement('canvas'), x = c.getContext('2d'), fit = (w, h) => { const k = Math.max(S / w, S / h); c.width = c.height = S; return [(S - w * k) / 2, (S - h * k) / 2, w * k, h * k]; };
  if (!v) { let b; try { b = await createImageBitmap(f); } catch { b = await new Promise((r, j) => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => r(i); i.onerror = j; i.src = u; }); } x.drawImage(b, ...fit(b.width, b.height)); if (b.close) b.close(); return { kind: 'image', pic: c.toDataURL('image/jpeg', 0.8), dur: 0 }; }
  const u = URL.createObjectURL(f), e = document.createElement('video'); e.muted = true; e.playsInline = true; e.preload = 'auto';
  try { await new Promise((r, j) => { e.onloadeddata = r; e.onerror = j; setTimeout(j, 9000); e.src = u; }); await new Promise(r => { e.onseeked = r; setTimeout(r, 2500); e.currentTime = Math.min(0.5, (e.duration || 1) / 3); }); x.drawImage(e, ...fit(e.videoWidth, e.videoHeight)); return { kind: 'video', pic: c.toDataURL('image/jpeg', 0.8), dur: e.duration || 0 }; } finally { e.removeAttribute('src'); e.load(); URL.revokeObjectURL(u); }
}

/** o: { name, secs:[seconds of every box], onNext(files), onClose() } → { show(), hide(), kill() } */
export function pickPage(o) {
  const N = o.secs.length, slot = Array(N).fill(null), root = el('div', 'tkp'); let cur = 0, tab = 'all', undo = null, tm = 0;
  root.innerHTML = `<div class="tk-h"><button class="x" aria-label="Close">${X}</button><b></b><i></i></div><div class="tk-t"><button data-t="all">All</button><button data-t="video">Videos</button><button data-t="image">Photos</button></div><div class="tk-g"></div><div class="tk-u hide"><span></span><button>Undo</button></div><div class="tk-b"><div class="tk-s"></div><div class="tk-n"><span></span><button class="nx">Next</button></div></div>`;
  const q = s => root.querySelector(s), G = q('.tk-g'), R = q('.tk-s'); q('.tk-h b').textContent = o.name; document.body.appendChild(root);
  const say = (t, u) => { undo = u; const b = q('.tk-u'); b.querySelector('span').textContent = t; b.classList.remove('hide'); clearTimeout(tm); tm = setTimeout(() => b.classList.add('hide'), 5000); };
  q('.tk-u button').onclick = () => { if (undo) undo(); undo = null; q('.tk-u').classList.add('hide'); draw(); };
  const free = from => { for (let k = 0; k < N; k++) { const i = (from + k) % N; if (!slot[i]) return i; } return -1; };
  const put = p => { const i = cur >= 0 ? cur : free(0); if (i < 0) return toast('All boxes are full. Tap a box to change its picture', 2600); slot[i] = p; cur = free(i); draw(); };
  function boxes(move) {
    R.innerHTML = ''; slot.forEach((p, i) => {
      const b = el('div', 'tk-i' + (i === cur ? ' a' : '') + (p ? ' f' : '')); b.tabIndex = 0; b.setAttribute('role', 'button'); b.setAttribute('aria-label', 'Box ' + (i + 1)); b.innerHTML = `<i>${i + 1}</i><b>${sec(o.secs[i])}</b>`; if (p) { b.style.backgroundImage = `url(${p.pic})`; const m = el('button', 'm', '−'); m.setAttribute('aria-label', 'Take out'); m.onclick = e => { e.stopPropagation(); slot[i] = null; cur = i; draw(); }; b.appendChild(m); }
      b.onclick = () => { cur = i; draw(); }; R.appendChild(b);
    }); const a = R.querySelector('.a'); if (a && move !== false) R.scrollTo({ left: a.offsetLeft - R.clientWidth / 2 + 30, behavior: 'smooth' });
  }
  function draw() {
    root.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('a', b.dataset.t === tab)); G.innerHTML = '';
    const add = el('button', 'tk-a', ADD + '<span>Add</span>'); add.onclick = more; G.appendChild(add);
    for (const p of pool) { if (tab !== 'all' && p.kind !== tab) continue; const n = slot.filter(s => s === p).length, b = el('button', 'tk-p' + (n ? ' on' : ''), `${n ? `<em>×${n}</em>` : ''}${p.kind === 'video' ? `<small>${Math.floor(p.dur / 60)}:${String(Math.round(p.dur % 60)).padStart(2, '0')}</small>` : ''}`); b.setAttribute('aria-label', p.f.name); b.style.backgroundImage = `url(${p.pic})`; b.onclick = () => put(p); G.appendChild(b); }
    const k = slot.filter(Boolean).length; q('.tk-n span').textContent = k ? (k === N ? `${N} ${N > 1 ? 'items' : 'item'} selected` : `${k} of ${N} selected`) : `Select ${N} ${N > 1 ? 'items' : 'item'}`; q('.nx').disabled = !k; boxes();
  }
  async function more() {
    const F = await pickFiles('filePick', true); if (!F.length) return; root.classList.add('busy'); const fresh = []; let bad = 0;
    for (const f of F.slice(0, 60)) { const old = pool.find(p => p.f.name === f.name && p.f.size === f.size); if (old) { fresh.push(old); continue; } try { const p = { f, ...(await small(f)) }; pool.push(p); fresh.push(p); if (pool.length % 4 === 0) draw(); } catch { bad++; } }
    root.classList.remove('busy'); if (bad) toast(`${bad} ${bad > 1 ? 'files' : 'file'} could not be opened`, 2600);
    const before = [...slot]; let i = free(Math.max(0, cur)), n = 0; for (const p of fresh) { if (i < 0) break; slot[i] = p; n++; i = free(i); } cur = free(0); draw(); if (n) say(n === 1 ? 'The photo was put into its box' : `${n} were put into the boxes in order`, () => { before.forEach((p, k) => { slot[k] = p; }); cur = free(0); });
  }
  root.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { tab = b.dataset.t; draw(); }; });
  q('.x').onclick = () => o.onClose(); q('.nx').onclick = () => { const L = slot.filter(Boolean); if (L.length) o.onNext(slot.map((p, i) => (p || L[i % L.length]).f)); }; // an empty box gets one of the others again
  draw(); if (!pool.length) more(); // the chooser opens with the same tap
  return { show() { root.classList.remove('hide'); draw(); }, hide() { root.classList.add('hide'); }, kill() { root.remove(); } };
}
