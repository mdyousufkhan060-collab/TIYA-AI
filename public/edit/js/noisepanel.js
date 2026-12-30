// 🔒 Dec 25 2026 16:52 (owner, two pictures): Reduce noise opens ONE switch and nothing else. On = the whole video keeps only the voice. Own file.
import { S, media, findItem, on } from './store.js';
import { soundOf, setSound, hasSound } from './soundchain.js';
import { openPanel, panelIs, toast } from './tools.js';

const dumb = new Set(); // files without any sound do not count
let job = null; // { p } while it works; it goes on when the panel is closed
/** a chosen sound: only that sound. A clip or layer: every video of the project */
const whole = it => (S.P.audios.some(a => a.id === it.id) ? [it] : [...S.P.clips, ...S.P.overlays].filter(c => c.type !== 'image' && media.get(c.media)));
export function noisePanel(it) { openPanel('noise', 'Reduce noise', b => noiseRow(b, it, 'noise')); }
/** the switch; it also stands in the phone's Volume sheet (phonebars.js, Dec 30 2026), there with a small line under it */
export function noiseRow(b, it, panel, sub) {
  { const id = it.id;
    const box = document.createElement('div'); box.className = 'nz'; box.innerHTML = `<b>Reduce noise${sub ? `<small>${sub}</small>` : ''}</b><i></i><button class="switch" role="switch" aria-label="Reduce noise"><i></i></button><s></s>`; b.appendChild(box); const q = box.querySelector('button'), pc = box.querySelector(':scope>i'), bar = box.querySelector('s'), now = () => findItem(id) || it;
    const isOn = () => { const L = whole(now()).filter(c => !dumb.has(c.media)); return L.length > 0 && L.every(c => soundOf(c).noise); };
    const draw = () => { if (!q.isConnected) return; const v = job ? job.on : isOn(); q.classList.toggle('on', v); q.setAttribute('aria-checked', v); pc.textContent = job ? Math.round(job.p * 100) + '%' : ''; bar.style.width = job ? job.p * 100 + '%' : '0'; }; draw();
    (async () => { for (const c of whole(now())) if (!soundOf(c).noise && !(await hasSound(c))) { dumb.add(c.media); draw(); } })();
    q.onclick = async () => { if (job) return; await run(whole(now()), !isOn(), draw); draw(); };
    const off = on(w => { if (!q.isConnected || !panelIs(panel)) return off(); if (w === 'edit' || w === 'project' || w === 'noise') draw(); });
  }
}
async function run(L, v, draw) {
  if (!L.length) return toast('Add a video first'); const P = S.P, n0 = S.undo.length; job = { on: v, p: 0 }; draw(); let ok = 0, wake = null; try { wake = await navigator.wakeLock.request('screen'); } catch { /* not on this device */ }
  try {
    for (let i = 0; i < L.length; i++) { if (S.P !== P && !findItem(L[i].id)) break; const c = findItem(L[i].id); if (!c) continue; const r = await setSound(c, { noise: v }, t => { const m = /(\d+)%/.exec(t); if (m) { job.p = Math.max(job.p, (i + m[1] / 100) / L.length); draw(); } }).catch(e => { console.warn('noise', e); return false; }); if (r) { ok++; S.undo.splice(n0 + 1); } }
  } finally { job = null; if (wake) wake.release().catch(() => {}); }
  toast(!ok ? 'No sound found in this video' : v ? 'Only the voice is left' : 'Reduce noise off');
}
