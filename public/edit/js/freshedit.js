// 🔒 Dec 31 2026 14:55 (owner: "আগের মতনই দেখাচ্ছে": the page had been open since before the change). Own file. Asks for the version when he comes back to the page and every 3
// minutes. On the home page a new version loads by itself; in an open project one bar offers it, the project is saved first. scripts/edit-version.mjs writes v.txt at build.
import { S, saveNow } from './store.js';
let mine = '', bar = null, last = 0;
const ask = async () => { try { const r = await fetch('/edit/v.txt', { cache: 'no-store' }), t = r.ok ? (await r.text()).trim() : ''; return /^[a-f0-9]{12}$/.test(t) ? t : ''; } catch { return ''; } };
const busy = () => [...document.querySelectorAll('input,textarea')].some(q => q === document.activeElement) || document.querySelector('#panel.on:not(.empty) .pb,.np,#xsheet.on,#modal.on');
async function look() {
  if (document.hidden || Date.now() - last < 20000) return; last = Date.now(); const v = await ask(); if (!v) return; if (!mine) { mine = v; return; } if (v === mine || bar) return;
  if (!S.P && !busy()) return location.reload();
  bar = document.createElement('div'); bar.className = 'fre'; bar.innerHTML = '<span>New version is ready</span><button>UPDATE</button><button class="x" aria-label="Later">✕</button>';
  const [go, x] = bar.querySelectorAll('button'); go.onclick = async () => { go.disabled = true; try { await saveNow(); } catch { /* the last save stays */ } location.reload(); }; x.onclick = () => { bar.remove(); }; document.body.appendChild(bar);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) void look(); }); setInterval(look, 180000); void look();
