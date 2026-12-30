// 🔒 Dec 30 2026 13:29 (owner's 8 pictures): on the phone Volume, Speed, Effects and Beats open the same way as in his pictures. Own file. A computer keeps its clip panel.
//  Volume  → a low sheet: 0 … 1000 and Reduce noise
//  Speed   → « Normal · Curve · Velocity effects
//  Effects → « Video effects · Body effects · Style · AI effects
//  Beats   → beatpage.js
import { S, findItem, layout, clipDur, totalDur, snapshot, scheduleSave, emit, on } from './store.js';
import * as player from './player.js';
import { openPanel, panelIs, setGroup, toast } from './tools.js';
import { effectPanel } from './effectpanel.js';
import { SPEED } from './panelspeed.js';
import { clearLive } from './pui.js';
import { noiseRow } from './noisepanel.js';
import { stylePanel } from './stylepanel.js';
import { beatPage } from './beatpage.js';
import { animPanel } from './animpanel.js';

const phone = () => !window.matchMedia('(min-width:900px)').matches;
const kindOf = it => (S.P.clips.some(c => c.id === it.id) ? 'clip' : S.P.overlays.some(c => c.id === it.id) ? 'overlay' : 'audio');
const startOf = it => { const l = layout(S.P).find(x => x.clip.id === it.id); return l ? l.start : it.start || 0; };
let pv = 0; function play(t0, len) { clearTimeout(pv); const end = totalDur(S.P); t0 = Math.max(0, Math.min(t0, Math.max(0, end - 0.1))); player.pause(); player.seek(t0); player.play(); pv = setTimeout(() => { player.pause(); player.seek(t0); }, Math.max(0.6, Math.min(len, end - t0)) * 1000); }
const show = it => () => { const c = findItem(it.id) || it; play(startOf(c), Math.min(2.5, clipDur(c))); };

export const BARS = new Set(['speed', 'effects']); // groups that belong to a chosen piece
export const BACK2 = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5l-7 7 7 7M19 5l-7 7 7 7"/></svg>';
/** the buttons of the open group, or null */
export function barOf(group, it, kind) {
  if (!phone() || !it || !it.media || !['clip', 'overlay', 'audio'].includes(kind)) return null; const v = it.vis || {}, fx = it.effect && it.effect !== 'none' ? it.effect : '';
  if (group === 'speed' && it.type !== 'image') { const L = [['spnormal', '', 'Normal', 'ok', !it.sc && Math.abs((it.speed || 1) - 1) > 1e-3], ['spcurve', '', 'Curve', 'ok', !!it.sc]]; if (kind !== 'audio') L.push(['spvelo', '', 'Velocity<br>effects', 'ok', !!(it.velo && it.velo !== 'none')]); return L; }
  if (group === 'effects' && kind !== 'audio') return [['fxv', '', 'Video effects', 'ok', !!fx], ['fxb', '', 'Body effects', 'ok'], ['fxs', '', 'Style', 'ok', !!v.sty], ['fxa', '', 'AI effects', 'ok', !!v.ai]];
  return null;
}
function volumeSheet(it) {
  const id = it.id, now = () => findItem(id) || it;
  openPanel('volume', 'Volume', b => {
    b.classList.add('vo-p'); const r = document.createElement('div'); r.className = 'vo'; r.innerHTML = '<span>0</span><div><input type="range" min="0" max="200" step="1" aria-label="Volume"><b></b></div><span>1000</span>'; b.appendChild(r);
    const s = r.querySelector('input'), say = r.querySelector('b'), toV = x => (x <= 100 ? x / 100 : 1 + (x - 100) * 0.09), toX = v => (v <= 1 ? v * 100 : 100 + (v - 1) / 0.09); let snap = false; // the middle = 100, as it was filmed
    const draw = () => { const v = now().volume ?? 1, x = Math.max(0, Math.min(200, toX(v))); s.value = x; s.style.setProperty('--p', x / 2 + '%'); say.textContent = Math.round(v * 100); say.style.left = `calc(11px + (100% - 22px) * ${x / 200})`; };
    s.oninput = () => { if (!snap) { snapshot(); snap = true; } let x = +s.value; if (Math.abs(x - 100) < 3) x = 100; now().volume = +toV(x).toFixed(3); draw(); r.classList.add('on'); player.refresh(); emit('live'); };
    s.onchange = () => { snap = false; r.classList.remove('on'); S.P.updated = Date.now(); scheduleSave(); emit('edit'); }; draw();
    noiseRow(b, now(), 'volume', 'Reduces background noise, your voice stays.');
    const off = on(w => { if (!s.isConnected || !panelIs('volume')) return off(); if (!snap && (w === 'edit' || w === 'project' || w === 'time')) draw(); });
  });
}
function speedSheet(it, tab, title) {
  const id = it.id, now = () => findItem(id) || it, kind = kindOf(it); let ref = null;
  openPanel('sp' + tab, title, b => {
    b.className = 'pb pu'; const h = document.createElement('div'); b.appendChild(h); const A = { it: now, kind, start: () => startOf(now()), play }, draw = () => { clearLive(); h.innerHTML = ''; SPEED[tab](h, A, draw); ref = now(); }; draw();
    const off = on(w => { if (!h.isConnected || !panelIs('sp' + tab)) return off(); if ((w === 'edit' || w === 'project') && now() !== ref) draw(); });
  });
}
/** puts the phone's way in front of the old one */
export function phoneBars(A) {
  const first = (k, f) => { const old = A[k]; A[k] = (it, ...r) => (phone() && it && it.media && it.id !== 'cover' && S.sel && S.sel.id === it.id && !document.getElementById('covpage') ? f(it) : old && old(it, ...r)); };
  first('volume', volumeSheet); first('speed', () => setGroup('speed')); first('effects', it => (kindOf(it) === 'audio' ? null : setGroup('effects')));
  first('anim', it => openPanel('anim', '', b => animPanel(b, it, { head: b.parentElement.querySelector('.ph2 span'), span: () => { const c = findItem(it.id) || it, s = startOf(c); return [s, s + clipDur(c)]; }, play })));
  A.beats = it => it && it.media && beatPage(it);
  Object.assign(A, {
    spnormal: it => speedSheet(it, 'normal', 'Speed'), spcurve: it => speedSheet(it, 'curve', 'Curve'), spvelo: it => speedSheet(it, 'velo', 'Velocity effects'),
    fxv: it => effectPanel(it, { only: 'V', preview: show(it) }), fxb: it => effectPanel(it, { only: 'B', preview: show(it) }), fxs: it => stylePanel(it, 'sty', show(it)), fxa: it => stylePanel(it, 'ai', show(it)),
  });
}
