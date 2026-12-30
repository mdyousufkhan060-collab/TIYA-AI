// 🔒 Dec 30 2026 13:29 (owner's pictures): the sheets behind Effects › Style and Effects › AI effects. Own file. Every tile shows the person's own picture in that look.
import { S, findItem, change, on } from './store.js';
import * as player from './player.js';
import { openPanel, panelIs, toast, slider } from './tools.js';
import { STYLES, AIFX, stylize, aiLook } from './stylefx.js';
import { loadSeg, maskFor } from './vision.js';
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
let all = false;
/** kind: 'sty' = Style · 'ai' = AI effects */
export function stylePanel(it, kind, play) {
  const id = it.id, L = kind === 'ai' ? AIFX : STYLES, now = () => findItem(id) || it, cur = () => ((now().vis || {})[kind] || {}).n || 'none';
  openPanel(kind + 'fx', kind === 'ai' ? 'AI effects' : 'Style', b => {
    const amt = el('div', 'st-a'), g = el('div', 'fp-grid'), cvs = []; b.append(amt, g);
    const drawAmt = () => { amt.innerHTML = ''; if (cur() !== 'none') slider(amt, 'Strength', () => now().vis[kind].a ?? 1, v => { now().vis[kind].a = v; }, { min: 0.1, max: 1, step: 0.01, fmt: v => Math.round(v * 100) }); };
    const mark = () => g.querySelectorAll('.fp-t').forEach(t => { const y = t._k === cur(); t.classList.toggle('a', y); t.setAttribute('aria-pressed', y); });
    const set = (c, n, a) => { c.vis = { ...(c.vis || {}) }; if (n === 'none') delete c.vis[kind]; else c.vis[kind] = { n, a }; };
    const pick = async n => {
      if (n !== 'none' && kind === 'ai') { let done = false; setTimeout(() => { if (!done) toast('Finding the person…', 6000); }, 400); try { await loadSeg(); done = true; } catch (e) { done = true; return toast('Could not load this. Check the internet and try again'); } }
      const a = ((now().vis || {})[kind] || {}).a ?? 1; change(() => { set(now(), n, a); if (all) for (const c of S.P.clips) set(c, n, a); }); player.refresh(); mark(); drawAmt(); if (n !== 'none' && play) play();
    };
    for (const [k, n] of [['none', 'None'], ...Object.entries(L)]) { const t = el('button', 'fp-t' + (k === 'none' ? ' none' : ' st-t'), k === 'none' ? '<div class="fp-img"><span>⊘</span></div><div class="fp-n">None</div>' : `<canvas width="150" height="200"></canvas><div class="fp-n">${n}</div>`); t._k = k; t.title = n; t.onclick = () => pick(k); g.appendChild(t); if (k !== 'none') cvs.push([k, t.querySelector('canvas')]); }
    if (S.P.clips.length > 1) { const c = el('label', 'fp-all', `<input type="checkbox" ${all ? 'checked' : ''}> Apply to all`); c.querySelector('input').onchange = e => { all = e.target.checked; if (all) void pick(cur()); }; const f = el('div', 'fp-bot'); f.appendChild(c); b.appendChild(f); } else all = false;
    mark(); drawAmt(); setTimeout(() => thumbs(cvs, now(), kind, b), 60);
    const off = on(w => { if (!b.isConnected || !panelIs(kind + 'fx')) return off(); if (w === 'project') { mark(); drawAmt(); } });
  });
}
async function thumbs(cvs, it, kind, b) {
  const e = player.frameOf(it), w = e && (e.videoWidth || e.naturalWidth), h = e && (e.videoHeight || e.naturalHeight); if (!w) return;
  const c = document.createElement('canvas'); c.width = 240; c.height = 320; const s = Math.max(240 / w, 320 / h), x = c.getContext('2d'); try { x.drawImage(e, (240 - w * s) / 2, (320 - h * s) * 0.3, w * s, h * s); } catch (q) { return; }
  let mask = null; if (kind === 'ai') { try { const m = await maskFor(c); if (m) { mask = document.createElement('canvas'); mask.width = 240; mask.height = 320; mask.getContext('2d').drawImage(m, 0, 0, 240, 320); } } catch (q) { mask = null; } }
  for (const [k, t] of cvs) { if (!b.isConnected) return; const g = t.getContext('2d'); g.save(); g.scale(150 / 240, 200 / 320); if (kind === 'sty') g.drawImage(stylize(c, k), 0, 0); else if (mask) { const o = document.createElement('canvas'); o.width = 240; o.height = 320; aiLook(o.getContext('2d'), c, mask, { n: k, a: 1 }); g.drawImage(o, 0, 0); } else g.drawImage(c, 0, 0); g.restore(); await new Promise(r => setTimeout(r)); }
}
