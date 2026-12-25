// 🔒 Dec 25 2026 11:25 (owner: Video, Audio, Speed and Adjust laid out and working as on his PC). Own file. One panel for the chosen clip:
// Video · Audio · Speed · Animation · Adjust. A sound has Audio · Speed. Each tab lives in its own file (panel*.js), Animation in animpanel.js.
import { S, on, layout, clipDur, totalDur } from './store.js';
import * as player from './player.js';
import { openPanel, currentPanel } from './tools.js';
import { now, clearLive, unfold } from './pui.js';
import { videoTab, openSub } from './panelvideo.js';
import { audioTab, openVoice, openBasic } from './panelaudio.js';
import { speedTab } from './panelspeed.js';
import { adjustTab } from './paneladjust.js';
import { animPanel } from './animpanel.js';
import { hideMask } from './maskstage.js';
import { hideStage } from './retouchstage.js';

let last = 'Video', open = null, pv = 0;
const kindOf = it => (S.P.clips.some(c => c.id === it.id) ? 'clip' : S.P.overlays.some(c => c.id === it.id) ? 'overlay' : 'audio');
const startOf = it => { const l = layout(S.P).find(x => x.clip.id === it.id); return l ? l.start : it.start || 0; };
function play(t0, len) { clearTimeout(pv); const end = totalDur(S.P); t0 = Math.max(0, Math.min(t0, Math.max(0, end - 0.1))); player.pause(); player.seek(t0); player.play(); pv = setTimeout(() => player.pause(), Math.max(0.6, Math.min(len, end - t0)) * 1000); }
/** tab: 'Video' … 'Adjust' (none = the last one used) · sub: a page inside it */
export function clipPanel(it, tab, sub, row) {
  if (!it) return; const id = it.id, kind = kindOf(it), T = kind === 'audio' ? ['Audio', 'Speed'] : it.type === 'image' ? ['Video', 'Animation', 'Adjust'] : ['Video', 'Audio', 'Speed', 'Animation', 'Adjust'];
  if (tab === 'Video' && sub) openSub(sub); if (tab === 'Audio') (sub === 'Voice changer' ? openVoice : openBasic)(); last = tab || last; let cur = T.includes(last) ? last : T[0];
  openPanel('clip', '', b => {
    const p = b.parentElement, head = p.querySelector('.ph2 span'); head.className = 'fp-tabs cp-tabs'; p.querySelector('.ok').addEventListener('click', () => { hideMask(); hideStage(); setTimeout(() => player.draw()); });
    const A = { it: () => now(id) || it, kind, start: () => startOf(now(id) || it), play, again: () => draw() };
    const draw = () => {
      const y = b.scrollTop; clearLive(); hideMask(); hideStage(); head.innerHTML = ''; for (const n of T) { const t = document.createElement('button'); t.className = n === cur ? 'a' : ''; t.textContent = n; t.onclick = () => { last = cur = n; draw(); b.scrollTop = 0; }; head.appendChild(t); }
      b.className = 'pb pu'; b.innerHTML = ''; if (cur === 'Animation') { b.className = 'pb'; animPanel(b, A.it(), { span: () => { const s = A.start(); return [s, s + clipDur(A.it())]; }, play }); } else ({ Video: videoTab, Audio: audioTab, Speed: speedTab, Adjust: adjustTab })[cur](b, A); open = { id, ref: now(id), draw, b }; b.scrollTop = y;
    }; if (row) unfold(row); draw(); if (row) requestAnimationFrame(() => { const r = b.querySelector(`[data-id="${row}"]`); if (r) { b.scrollTop += r.getBoundingClientRect().top - b.getBoundingClientRect().top; r.classList.add('pm-hit'); } });
  });
}
// Undo and redo make new objects: the panel is drawn again with the values that came back
on(w => { if (w !== 'edit' && w !== 'project') return; if (!open || currentPanel() !== 'clip' || !open.b.isConnected) { open = null; return; } const r = now(open.id); if (r && r !== open.ref) { open.ref = r; open.draw(); } });
