// 🔒 Dec 26 2026 08:40 (owner's pictures 08:31): "New video" → this page: Videos | Photos, small pictures with a round number, look big, Add.
// A website may not look into the gallery by itself: the phone's own chooser opens with the same tap, and what is chosen there comes here
// already ticked, in his order. The same photos stay here (and in Templates) until the page is closed. Own file.
import { pickFiles, toast } from './tools.js';
import { pool, small } from './tvpick.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const I = (d, w = 22) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const X = I('<path d="M5 5l14 14M19 5L5 19"/>'), BIG = I('<path d="M14 5h5v5M10 19H5v-5"/>', 16), ADD = I('<path d="M12 5v14M5 12h14"/>', 26);
const tm = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`, plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
let live = null;
export const newPickOpen = () => !!live;
export function closeNewPick() { if (!live) return false; if (live.look) { live.look(); return 'look'; } live.root.remove(); live = null; return true; }

/** o: { onAdd(files), onClose() } */
export function openNewPick(o) {
  if (live) return; const root = el('div', 'np'), sel = []; let tab = 'video';
  root.innerHTML = `<div class="np-h"><button class="x" aria-label="Close">${X}</button><b>New video</b><i></i></div><div class="np-t" role="tablist"><button data-t="video" role="tab">Videos</button><button data-t="image" role="tab">Photos</button></div><button class="np-c">Choose from <u>your phone</u></button><div class="np-g"></div><div class="np-b"><span aria-live="polite"></span><button class="go" disabled>Add</button></div>`;
  if (matchMedia('(min-width:900px)').matches) root.querySelector('.np-c u').textContent = 'your computer';
  const q = s => root.querySelector(s), G = q('.np-g'); document.body.appendChild(root); live = { root, look: null };
  function look(p) {
    const u = URL.createObjectURL(p.f), v = el('div', 'np-l', `<button class="x" aria-label="Close">${X}</button>${p.kind === 'video' ? '<video controls autoplay playsinline></video>' : '<img alt="">'}`), m = v.querySelector('video,img'); m.src = u;
    const shut = () => { if (m.pause) m.pause(); v.remove(); URL.revokeObjectURL(u); if (live) live.look = null; }; v.querySelector('.x').onclick = shut; root.appendChild(v); live.look = shut;
  }
  function draw() {
    root.querySelectorAll('[data-t]').forEach(b => { const on = b.dataset.t === tab, n = pool.filter(p => p.kind === b.dataset.t).length; b.classList.toggle('a', on); b.setAttribute('aria-selected', on); b.textContent = (b.dataset.t === 'video' ? 'Videos' : 'Photos') + (n ? ` (${n})` : ''); });
    G.innerHTML = ''; const a = el('button', 'np-a', ADD + `<span>${tab === 'video' ? 'More videos' : 'More photos'}</span>`); a.onclick = () => more(); G.appendChild(a);
    for (const p of [...pool].reverse()) {
      if (p.kind !== tab) continue; const k = sel.indexOf(p), c = el('div', 'np-p' + (k >= 0 ? ' on' : '')); c.style.backgroundImage = `url(${p.pic})`;
      const t = el('button', 't', `<em>${k >= 0 ? k + 1 : ''}</em>${p.kind === 'video' ? `<small>${tm(p.dur)}</small>` : ''}`); t.setAttribute('aria-label', p.f.name); t.setAttribute('aria-pressed', k >= 0); t.onclick = () => { if (k >= 0) sel.splice(k, 1); else sel.push(p); draw(); };
      const z = el('button', 'z', BIG); z.setAttribute('aria-label', 'Look big'); z.onclick = () => look(p); c.append(t, z); G.appendChild(c);
    }
    const nv = sel.filter(p => p.kind === 'video').length, ni = sel.length - nv; q('.np-b span').textContent = sel.length ? [nv && plural(nv, 'video'), ni && plural(ni, 'photo')].filter(Boolean).join(' · ') : 'Tap to choose'; q('.go').disabled = !sel.length; q('.go').textContent = sel.length ? `Add (${sel.length})` : 'Add';
  }
  async function more() {
    const F = await pickFiles('filePick', true); if (!F.length || !live) return; root.classList.add('busy'); let bad = 0, n = 0; const say = q('.np-c'), was = say.innerHTML;
    for (const f of F.slice(0, 80)) {
      let p = pool.find(z => z.f.name === f.name && z.f.size === f.size); say.textContent = `Opening ${++n} of ${Math.min(80, F.length)}`;
      if (!p) { try { p = { f, ...(await small(f)) }; pool.push(p); } catch { bad++; continue; } } if (!live) return;
      if (!sel.includes(p)) sel.push(p); if (n % 4 === 0) draw();
    }
    say.innerHTML = was; root.classList.remove('busy'); const last = sel[sel.length - 1]; if (last && !sel.some(p => p.kind === tab)) tab = last.kind; draw(); if (bad) toast(`${plural(bad, 'file')} could not be opened`, 2800);
  }
  root.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { tab = b.dataset.t; draw(); }; }); q('.np-c').onclick = more; q('.x').onclick = () => o.onClose();
  q('.go').onclick = () => { const L = sel.map(p => p.f); live.root.remove(); live = null; o.onAdd(L); };
  if (!pool.some(p => p.kind === 'video') && pool.length) tab = 'image'; draw(); if (!pool.length) more();
}
