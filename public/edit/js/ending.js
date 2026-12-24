// MY ROSE BD Editing — the "Ending" block on the timeline (like CapCut), Dec 24 2026 (owner).
// The MY ROSE BD ending (endcard.js, added at export while P.endBanner is on) now shows as its own block after the
// last clip. Tap it → Delete removes it (P.endBanner = false); Undo brings it back. Kept = the export adds it as before.
// Also small phone vibrations: a short tick on every button tap and when the playhead passes a clip edge.
import { S, change, select, layout, totalDur } from './store.js';
import { END_SECONDS } from './endcard.js';

export const ENDING_TOOLS = [['endingoff', '🗑', 'Delete', 'ok']];

export const ENDING_ACTIONS = {
  endingoff() {
    change(P => { P.endBanner = false; });
    select(null);
    const t = document.getElementById('toast');
    if (t) { t.textContent = 'Ending সরানো হলো · ফিরিয়ে আনতে Undo চাপুন'; t.classList.add('on'); clearTimeout(t._e); t._e = setTimeout(() => t.classList.remove('on'), 2400); }
  },
};

/** seconds the ending adds to the video (0 = removed). The playhead, the time and the export all count it */
export const endLen = P => (!P || P.endBanner === false || !P.clips.length || P.photo ? 0 : END_SECONDS);
/** length of everything that plays: the video + its ending */
export const fullDur = P => totalDur(P) + endLen(P);
// html for the block; x = where the last clip ends (px), pps = pixels per second: exactly as long as the ending plays
export function endingBlock(P, x, pps) {
  if (!endLen(P)) return '';
  const sel = S.sel && S.sel.kind === 'ending' ? ' sel' : '';
  return `<div class="endblk${sel}" data-ending="1" style="left:${x}px;width:${Math.max(6, END_SECONDS * pps - 2)}px"><img src="/edit/img/logo-c-white.png" alt=""><span>Ending</span></div>`;
}
export const endingWidth = (P, pps) => (endLen(P) ? END_SECONDS * pps + 4 : 0);

export function bindEnding(root) {
  const b = root.querySelector('[data-ending]');
  if (b) b.addEventListener('click', () => { buzz(8); if (S.sel && S.sel.kind === 'ending') select(null); else select('ending', 'ending'); });
}

// ---------- vibration ----------
export function buzz(ms = 8) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch { /* not on this phone */ } }

let lastT = -1;
// call with the new playhead time while the timeline scrolls; ticks when a clip edge is crossed
export function edgeTick(t) {
  const P = S.P; if (!P) { lastT = t; return; }
  if (lastT >= 0) {
    const a = Math.min(lastT, t), b = Math.max(lastT, t);
    if (layout(P).some(l => (l.start > a && l.start <= b) || (l.end > a && l.end <= b))) buzz(12);
  }
  lastT = t;
}

// one short tick for every button tap inside the editor and home (phones only; PCs ignore vibrate)
let tapBound = false;
export function bindTapBuzz() {
  if (tapBound) return; tapBound = true;
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    const el = e.target.closest && e.target.closest('button, .tb, .blk, .trn, .addend, [data-tool], .tile');
    if (el) buzz(6);
  }, { passive: true, capture: true });
}
bindTapBuzz();
