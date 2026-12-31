// MY ROSE BD Editing — the bar under the preview, laid out like CapCut on the phone (owner, Dec 24 2026 17:51):
// full screen left · play in the middle · right: ◇ Keyframe (something selected) or Linkage (nothing selected), undo, redo.
// The time sits below it, at the left of the ruler. On a computer the old bar stays and gets the same new button.
import { S, on } from './store.js';
import * as player from './player.js';
import { toast } from './tools.js';
import { kfState, kfToggle } from './keyframes.js';
import { linkOn, setLink } from './linkage.js'; import './fxspan.js'; // 🔒 Dec 31 2026 14:20: a filter over a clip stays over it

const $ = id => document.getElementById(id);
const I = (d, w = 24) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
const IC = {
  full: I('<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5M4.5 4.5 10 10M19.5 19.5 14 14"/>'),
  play: I('<path d="M7 4.5v15l12.5-7.5z"/>', 26), pause: I('<path d="M8 5v14M16 5v14" stroke-width="2.6"/>', 26),
  undo: I('<path d="M8 4 4 8l4 4M4.5 8H14a5.5 5.5 0 0 1 0 11H7"/>'), redo: I('<path d="m16 4 4 4-4 4M19.5 8H10a5.5 5.5 0 0 0 0 11h7"/>'),
  add: I('<path d="M12 6.5 17.5 12 12 17.5 6.5 12zM17 7.5 21.5 12 17 16.5M4.5 3v5M2 5.5h5"/>', 27), remove: I('<path d="M12 6.5 17.5 12 12 17.5 6.5 12z" fill="currentColor"/><path d="M17 7.5 21.5 12 17 16.5M2 5.5h5"/>', 27),
  link: I('<path d="M3 4h11v7H3zM11 14h10v6H11zM6 11v6h5M14 7h4v7"/>', 26),
};
let btn = null, old = {};
const phone = () => !window.matchMedia('(min-width:900px)').matches;

function place() {
  const bar = $('playBtn').parentElement, on = phone(), time = $('ptime');
  bar.classList.toggle('cc', on);
  if (on) { bar.append(btn, $('undoBtn'), $('redoBtn')); $('timeline').appendChild(time); }
  else { $('fsBtn').after(time); $('zOut').before(btn); old.parent.insertBefore($('undoBtn'), old.next); old.parent.insertBefore($('redoBtn'), old.next); }
  $('fsBtn').innerHTML = on ? IC.full : old.fs; $('undoBtn').innerHTML = on ? IC.undo : old.undo; $('redoBtn').innerHTML = on ? IC.redo : old.redo;
  playIcon(); drawBtn();
}
function playIcon() { if (phone()) $('playBtn').innerHTML = player.isPlaying() ? IC.pause : IC.play; else $('playBtn').textContent = player.isPlaying() ? '❚❚' : '▶'; }
let shown = '';
function drawBtn() {
  if (!btn || !S.P) return;
  const k = kfState(), st = k || (linkOn() ? 'on' : 'off'); if (st === shown) return; shown = st;
  btn.className = 'xkey ' + st;
  btn.innerHTML = k ? IC[k] : IC.link + `<small>${st === 'on' ? 'ON' : 'OFF'}</small>`;
  btn.title = k === 'add' ? 'Add keyframe' : k === 'remove' ? 'Remove keyframe' : st === 'on' ? 'Linkage: on' : 'Linkage: off'; btn.setAttribute('aria-label', btn.title);
}
export function initPlaybar() {
  if (btn) return;
  old = { parent: $('undoBtn').parentElement, next: $('redoBtn').nextElementSibling, fs: $('fsBtn').innerHTML, undo: $('undoBtn').innerHTML, redo: $('redoBtn').innerHTML };
  const time = document.createElement('div'); time.id = 'ptime'; const a = $('tcur'), sl = a.nextElementSibling; a.before(time); time.append(a, sl, $('tdur'));
  btn = document.createElement('button'); btn.id = 'xkey';
  btn.onclick = () => {
    if (kfState()) { if (player.isPlaying()) player.pause(); const m = kfToggle(); if (m) toast(m, 2600); }
    else { setLink(!linkOn()); toast(linkOn() ? 'Linkage ON: text, photos and sound move with the main clip' : 'Linkage OFF: everything else stays in place', 3400); }
    drawBtn();
  };
  place(); window.matchMedia('(min-width:900px)').addEventListener('change', () => { shown = ''; place(); player.fit(); });
  on(what => { if (what === 'play') playIcon(); drawBtn(); });
}
