// 🔒 Dec 26 2026 15:53. Own file. "Graphs" on the phone and "Preset curves" on a computer: the ready curves and one of your own (two handles).
import { S, change, selected, findItem, snapshot, scheduleSave, emit } from './store.js';
import * as player from './player.js';
import { CURVES, nameOf, path } from './keycurve.js';
import { segment, kfForget } from './keyframes.js';
import { openPanel, toast, previewPart } from './tools.js';
import { win, el } from './deskui.js';

const pc = () => window.matchMedia('(min-width:900px)').matches; let all = false, playing = false, home = 0, back = 0;
const pic = e => `<svg viewBox="0 0 48 48" aria-hidden="true"><path class="g" d="M4 16H44M4 32H44"/><path d="${path(e)}"/></svg>`;
export function build(b, id, k0) {
  const it = () => findItem(id), seg = () => { const i = it(); if (!i) return null; const s = segment(i, playing ? home : S.t, playing ? null : k0); return s; }, val = () => { const s = seg(); return s ? s.a.e : null; };
  const put = e => { const i = it(), s = seg(); if (!s) return; kfForget(); for (const k of all ? i.kf : [s.a]) { if (e) k.e = [...e]; else delete k.e; } };
  const show = () => { const s = seg(); if (!s) return; if (!playing) home = k0 != null ? s.t0 + 0.01 : S.t; playing = true; clearTimeout(back); const d = Math.min(6, s.t1 - s.t0); previewPart(s.t0, d + 0.25); back = setTimeout(() => { playing = false; if (b.isConnected && !player.isPlaying()) player.seek(home); }, (d + 0.25) * 1000 + 500); }; // the move is shown, then the playhead goes back
  const w = el('div', 'kc'), g = el('div', 'kc-g'), c = el('div', 'kc-c'); w.append(g, c); b.appendChild(w);
  const draw = () => {
    g.innerHTML = ''; const now = nameOf(val());
    for (const [k, n, e] of [...CURVES, ['custom', 'Custom', now === 'custom' ? val() : [0.3, 0, 0.2, 1]]]) { const q = el('button', now === k || false ? 'a' : '', `<i>${k === 'none' ? '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="10"/><path d="M17 17l14 14"/></svg>' : pic(e)}</i><span>${n}</span>`); q.dataset.k = k; q.onclick = () => { if (!seg()) return toast('Two keyframes are needed'); change(() => put(k === 'custom' && now === 'custom' ? val() : e)); player.refresh(); draw(); show(); }; g.appendChild(q); }
    c.innerHTML = ''; const v = val(); if (!v) return c.appendChild(el('p', 'note', 'How the clip moves from one keyframe to the next. Choose a curve, or Custom to shape your own.'));
    // own shape: two handles; the box has room above and below for a bounce
    const bx = el('div', 'kc-b', '<svg viewBox="0 0 200 200" preserveAspectRatio="none"><path class="g" d="M20 50H180M20 150H180M20 50V150M180 50V150"/><path class="h"/><path class="h"/><path class="l"/></svg><button aria-label="First handle"></button><button aria-label="Second handle"></button>'), H = bx.querySelectorAll('button'), P = bx.querySelectorAll('.h'), X = x => 20 + x * 160, Y = y => 150 - y * 100;
    const paint = () => { const e = val(); if (!e) return; bx.querySelector('.l').setAttribute('d', `M20 150C${X(e[0])} ${Y(e[1])} ${X(e[2])} ${Y(e[3])} 180 50`); P[0].setAttribute('d', `M20 150L${X(e[0])} ${Y(e[1])}`); P[1].setAttribute('d', `M180 50L${X(e[2])} ${Y(e[3])}`); [0, 1].forEach(i => { H[i].style.left = X(e[i * 2]) / 2 + '%'; H[i].style.top = Y(e[i * 2 + 1]) / 2 + '%'; }); };
    H.forEach((h, i) => { let on = false; h.onpointerdown = e => { e.preventDefault(); h.setPointerCapture(e.pointerId); snapshot(); on = true; }; h.onpointermove = e => { if (!on) return; const r = bx.getBoundingClientRect(), n = [...val()]; n[i * 2] = +Math.max(0, Math.min(1, ((e.clientX - r.left) / r.width * 200 - 20) / 160)).toFixed(3); n[i * 2 + 1] = +Math.max(-0.45, Math.min(1.45, (150 - (e.clientY - r.top) / r.height * 200) / 100)).toFixed(3); put(n); paint(); player.refresh(); }; h.onpointerup = h.onpointercancel = () => { if (!on) return; on = false; scheduleSave(); emit('edit'); draw(); show(); }; });
    paint(); c.appendChild(bx);
  };
  const f = el('label', 'kc-a', `<input type="checkbox" ${all ? 'checked' : ''}> Apply to all keyframes of this clip`); f.querySelector('input').onchange = e => { all = e.target.checked; if (all && seg()) { const v = val(); change(() => put(v)); player.refresh(); } }; w.appendChild(f); draw();
}
export function curves(k0) {
  const it = selected(); if (!it) return; if (!it.kf || it.kf.length < 2) return toast('Add two keyframes first: the ◇ button, then move ahead and add another', 3600);
  if (pc()) win('Preset curves', 'crv', b => build(b, it.id, k0)); else openPanel('graphs', 'Graphs', b => build(b, it.id, k0));
}
