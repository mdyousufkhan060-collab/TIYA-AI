// 🔒 Dec 25 2026 16:20 — computer editor: our own line icons, the pop-up menu and the small window. Own file.
const P = {
  menu: 'M4 7h16M4 12h16M4 17h16', home: 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6', keys: 'M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M7 14h10', layout: 'M3 4h18v16H3zM3 14h18M10 4v10M16 4v10',
  media: 'M3 5h18v14H3zM10 9l5 3-5 3z', audio: 'M9 18V5l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 15a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z', text: 'M5 7V4h14v3M12 4v16M9 20h6',
  stickers: 'M20 12a8 8 0 1 0-8 8c5 0 8-3 8-8zM12 20c0-5 3-8 8-8M9 10h.01M14 9h.01', effects: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18 16v4M16 18h4', transitions: 'M3 5v14l8-7zM21 5v14l-8-7z',
  captions: 'M3 5h18v14H3zM10 10.5a2.3 2.3 0 1 0 0 3M17 10.5a2.3 2.3 0 1 0 0 3', filters: 'M12 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM8.5 9.5a5 5 0 1 0 5 8M15.5 9.5a5 5 0 1 1-5 8', adjust: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4M4 12h16', templates: 'M4 4h16v6H4zM4 14h7v6H4zM15 14h5v6h-5z', ai: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5 20c0-4 3-6 7-6s7 2 7 6M19 4v4M17 6h4',
  plus: 'M12 5v14M5 12h14', undo: 'M8 4L4 8l4 4M4.5 8H14a5.5 5.5 0 0 1 0 11H7', redo: 'M16 4l4 4-4 4M19.5 8H10a5.5 5.5 0 0 0 0 11h7', ptr: 'M6 3l12 9-5.5 1L16 20l-3 1.2-3-7L6 18z', blade: 'M12 3v18M7 7h3M7 17h3M14 7h3M14 17h3',
  split: 'M12 3v18M4 7h4v10H4M20 7h-4v10h4', dl: 'M9 4v16M20 6h-7v12h7M3 9l3 3-3 3', dr: 'M15 4v16M4 6h7v12H4M21 9l-3 3 3 3', del: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5', mark: 'M7 4h10v16l-5-4-5 4z', crop: 'M7 3v14h14M3 7h14v14', mirror: 'M12 3v18M9 7L4 17h5zM15 7l5 10h-5z', rotate: 'M19 12a7 7 0 1 1-2.2-5M19 3v4.5h-4.5',
  doc: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7', scenes: 'M3 5h18v14H3zM9 5v14M15 5v14', wave: 'M4 10v4M8 6v12M12 9v6M16 4v16M20 10v4', bg: 'M12 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM6 20c0-4 3-6 6-6s6 2 6 6M3 3h3M3 3v3M21 3h-3M21 3v3', auto: 'M5 19L15 9M13 5l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 12v4M17 14h4', hd: 'M3 5h18v14H3zM7 9v6M11 9v6M7 12h4M14 9v6h1.5a3 3 0 0 0 0-6z', more: 'M6 12h.01M12 12h.01M18 12h.01',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4', magnet: 'M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4zM6 8h4M14 8h4', snap: 'M12 3v18M3 12h5M21 12h-5M6 9l3 3-3 3M18 9l-3 3 3 3', link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1', axis: 'M12 3v18M4 8h5v8H4zM15 8h5v8h-5z', fit: 'M3 5v14M21 5v14M7 12h10M10 9l-3 3 3 3M14 9l3 3-3 3', minus: 'M5 12h14',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', unlock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 7.5-2', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z', noeye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM4 4l16 16', vol: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11', mute: 'M4 9v6h4l5 4V5L8 9zM16 9l5 6M21 9l-5 6', layer: 'M3 3h13v13H3zM9 20h11V9', film: 'M3 5h18v14H3zM7 5v14M17 5v14M3 12h18',
  full: 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5', ratio: 'M3 6h18v12H3zM8 6v12', cam: 'M4 7h4l2-3h4l2 3h4v13H4zM12 10a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z', search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM20 20l-4-4', rec: 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z', ok: 'M5 12l5 5L20 7', x: 'M6 6l12 12M18 6L6 18', r: 'M9 6l6 6-6 6', dn: 'M6 9l6 6 6-6', play: 'M7 4.5v15l12.5-7.5z', pause: 'M8 5v14M16 5v14', pen: 'M4 20l1-4.5L16.5 4 20 7.5 8.5 19z',
};
export const ico = (n, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n] || ''}"/></svg>`;
export const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- pop-up menu: items = [label, shortcut, fn | [sub items], { off, on, soon }] or null for a line ----------
let boxes = [];
export function closeMenu(from = 0) { for (const b of boxes.splice(from)) b.remove(); }
export const menuOpen = () => boxes.length > 0;
function box(items, x, y, depth, side) {
  closeMenu(depth); const m = el('div', 'dm'); m.setAttribute('role', 'menu');
  for (const it of items) {
    if (!it) { m.appendChild(el('hr')); continue; } const [label, key, fn, o = {}] = it, sub = Array.isArray(fn);
    const b = el('button', 'dm-i' + (o.off ? ' off' : ''), `<i>${o.on ? ico('ok', 14) : ''}</i><span>${esc(label)}</span>${o.soon ? '<em>SOON</em>' : ''}<kbd>${esc(key || '')}</kbd>${sub ? ico('r', 13) : ''}`); b.setAttribute('role', 'menuitem');
    b.onpointerenter = () => { closeMenu(depth + 1); m.querySelectorAll('.a').forEach(q => q.classList.remove('a')); if (sub && !o.off) { b.classList.add('a'); const r = b.getBoundingClientRect(); box(fn, r.right - 2, r.top - 5, depth + 1, r.left + 2); } };
    b.onclick = e => { e.stopPropagation(); if (o.off) return; if (sub) return b.onpointerenter(); closeMenu(); if (o.soon) return import('./tools.js').then(t => t.toast('Coming soon')); fn(); };
    m.appendChild(b);
  }
  document.body.appendChild(m); boxes.push(m); const w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(4, x + w > innerWidth - 4 ? (side != null ? side - w : innerWidth - w - 4) : x) + 'px'; m.style.top = Math.max(4, Math.min(y, innerHeight - h - 4)) + 'px';
}
export function popup(items, x, y) { box(items, x, y, 0); }
/** a menu right under a button */
export function under(btn, items) { const r = btn.getBoundingClientRect(); popup(items, r.left, r.bottom + 3); }
addEventListener('pointerdown', e => { if (boxes.length && !e.target.closest('.dm')) closeMenu(); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && boxes.length) { e.stopPropagation(); closeMenu(); } }, true);
addEventListener('blur', () => closeMenu());

// ---------- a window in the middle ----------
export function win(title, cls, build) {
  const old = document.getElementById('dwin'); if (old) old.remove();
  const w = el('div', '', `<div class="dw-b ${cls || ''}" role="dialog" aria-label="${esc(title)}"><div class="dw-h"><b>${esc(title)}</b><button class="dw-x" aria-label="Close">${ico('x', 17)}</button></div><div class="dw-c"></div></div>`); w.id = 'dwin';
  const close = () => { w.remove(); removeEventListener('keydown', k, true); if (w.onclosed) w.onclosed(); }, k = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  w.querySelector('.dw-x').onclick = close; w.addEventListener('pointerdown', e => { if (e.target === w) close(); }); addEventListener('keydown', k, true);
  document.body.appendChild(w); build(w.querySelector('.dw-c'), close); return { el: w, close };
}
