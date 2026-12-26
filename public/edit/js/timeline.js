// MY ROSE BD Editing — the timeline: clips, overlays, texts and sounds; playhead stays in the middle.
import { hasCurve, srcOf, avgRate } from './speedcurve.js'; // 🔒 Dec 25 2026
import { S, media, layout, clipDur, totalDur, select, snapshot, scheduleSave, emit } from './store.js';
import * as player from './player.js';
import { frameAt, clearWants } from './strip.js';
import { kfMarks, kfShift } from './keyframes.js';
import { initHold, held, later } from './holdmove.js'; // 🔒 Dec 25 2026 18:16: press, then take a piece to another place
import { endingBlock, endingWidth, bindEnding, edgeTick, endLen } from './ending.js';

let host, sc, inner, pps = window.matchMedia('(min-width:900px)').matches ? 60 : 34, setAt = -9, topAt = 0, onAdd = null, onTrans = null, onSide = null;
let ROW = 44, GAP = 6, TOP = 24, SUB = 32, fix = []; // phone: taller rows like CapCut (Dec 25 2026)
const phone = () => !window.matchMedia('(min-width:900px)').matches;
const TI = d => `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const SPK = [TI('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 10 4 4M20 10l-4 4"/>'), TI('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9.5a3.6 3.6 0 0 1 0 5M18 7.2a7 7 0 0 1 0 9.6"/>')];
const TRACK = { overlay: TI('<rect x="3" y="3" width="13" height="13"/><path d="M9 20h11V9"/>'), text: TI('<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'), audio: TI('<path d="M9 18V5l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>') };

export function initTimeline(el, opts) {
  host = el; onAdd = opts.onAdd; onTrans = opts.onTrans; onSide = opts.onSide;
  host.innerHTML = '<div class="sc"><div class="in"></div></div><div class="ph"></div><div class="tl-fix"></div>';
  sc = host.querySelector('.sc'); inner = host.querySelector('.in');
  sc.addEventListener('scroll', () => {
    if (topAt !== sc.scrollTop) { topAt = sc.scrollTop; placeFixed(); } paintStrips();
    // a move made by the player itself is never taken for a finger (that stopped the playing on slow phones)
    if (Math.abs(sc.scrollLeft - setAt) < (player.isPlaying() ? 3 : 1.5)) return; setAt = -9;
    if (pinch || held()) return;
    if (player.isPlaying()) player.pause();
    player.scrub(sc.scrollLeft / pps); edgeTick(sc.scrollLeft / pps); // the picture follows the finger
  }, { passive: true });
  sc.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2); } }, { passive: false });
  // a finger or the wheel on the timeline stops the playing at once, then it moves freely (like CapCut)
  const stop = () => { if (player.isPlaying()) player.pause(); };
  sc.addEventListener('touchmove', stop, { passive: true }); sc.addEventListener('wheel', stop, { passive: true }); sc.addEventListener('mousedown', e => { if (e.target === sc) stop(); });
  // two-finger pinch to zoom
  const pts = new Map(); let d0 = 0, p0 = pps;
  // two fingers only zoom: the browser must not scroll sideways at the same time (it pulled the video left / right)
  sc.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
  sc.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') pts.set(e.pointerId, e); if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); p0 = pps; pinch = true; } });
  sc.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e); if (pts.size === 2 && d0) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); setPps(p0 * d / d0); } });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) { d0 = 0; if (pinch) setTimeout(() => { pinch = false; syncScroll(); }, 60); } };
  sc.addEventListener('pointerup', up); sc.addEventListener('pointercancel', up);
  initHold({ sc, inner, host, pps: () => pps, pad, rowTop: () => TOP, rowH: () => ROW, render: () => renderTimeline(), live: renderLive });
  window.addEventListener('resize', () => renderTimeline());
}
export function zoom(f) { setPps(pps * f); }
let zoomRaf = 0, pinch = false;
function setPps(v) { pps = Math.max(8, Math.min(400, v)); cancelAnimationFrame(zoomRaf); zoomRaf = requestAnimationFrame(() => renderTimeline()); }
const pad = () => Math.round(host.clientWidth / 2);
const fmt = s => { s = Math.max(0, s); const m = Math.floor(s / 60), x = Math.floor(s % 60); return String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0'); };
export { fmt };

function assignRows(items, start, dur) {
  const ends = []; const out = [];
  [...items].sort((a, b) => start(a) - start(b)).forEach(it => {
    const s = start(it); let r = ends.findIndex(e => e <= s + 0.001);
    if (r < 0) { r = ends.length; ends.push(0); }
    ends[r] = s + dur(it); out.push({ it, row: r });
  });
  return { out, n: Math.max(1, ends.length) };
}

export function renderTimeline() {
  if (!host || !S.P || !phone()) return; // computer: desktl.js (Dec 25 2026)
  if (held()) return later();
  const P = S.P, p = pad(), total = totalDur(P);
  const width = p * 2 + (Math.max(total, 1) + endLen(P)) * pps;
  const ph = phone(); [ROW, GAP, TOP, SUB] = ph ? [42, 9, 28, 28] : [44, 6, 24, 32]; fix = [];
  let y = TOP; const html = [];
  // ruler
  let step = pps > 90 ? 1 : pps > 28 ? 2 : pps > 12 ? 5 : 10; // 🔒 Dec 26 2026 15:15 (owner's picture): finer look, css/tlphone.css
  html.push('<div class="ruler">');
  for (let s = 0; s <= total + endLen(P); s += step) html.push(`<span style="left:${p + s * pps}px">${fmt(s)}</span><span style="left:${p + (s + step / 2) * pps}px">·</span>`);
  html.push('</div>');
  if ((P.beats || []).length) html.push(`<div class="btl" style="top:${y + ROW + 3}px;left:${p}px;width:${total * pps}px">${P.beats.filter(b => b <= total).map(b => `<i style="left:${b * pps}px"></i>`).join('')}</div>`);
  // main track
  const L = layout(P);
  html.push(`<div class="trow" style="top:${y}px;width:${width}px;height:${ROW}px">`);
  L.forEach((l, i) => {
    const m = media.get(l.clip.media) || {};
    const sel = S.sel && S.sel.id === l.clip.id ? ' sel' : '';
    const sp = hasCurve(l.clip) ? ' · Curve' : l.clip.speed !== 1 ? ` · ${+(+l.clip.speed).toFixed(2)}x` : '';
    html.push(`<div class="blk v${sel}" data-kind="clip" data-id="${l.clip.id}" style="left:${p + l.start * pps}px;width:${Math.max(6, l.dur * pps)}px">${filmstrip()}${sel ? `<span class="lb">${l.dur.toFixed(1)}s${sp}${l.clip.reverse ? ' · ⟲' : ''}</span>` : ''}<div class="hl"></div><div class="hr"></div></div>`);
    if (i < L.length - 1) {
      const on = l.clip.trans && l.clip.trans.type !== 'none';
      html.push(`<div class="trn${on ? ' on' : ''}" data-trans="${l.clip.id}" style="left:${p + (l.end - (l.transOut || 0) / 2) * pps - 9}px">${on ? '⋈' : ''}</div>`);
    }
  });
  const lastX = p + (L.length ? L[L.length - 1].end : 0) * pps;
  html.push(endingBlock(P, lastX + 2, pps));
  const endX = lastX + endingWidth(P, pps) + 6;
  if (ph) fix.push(['add', y, ROW]); else html.push(`<div class="addend" data-add="1" style="left:${endX}px;top:0">＋</div>`);
  const muted = P.clips.length && P.clips.every(c => (c.volume ?? 1) === 0);
  html.push(`<button class="side" data-side="mute" style="left:${p - 106}px">${muted ? SPK[0] : SPK[1]}<small>${muted ? 'Unmute' : 'Mute'}<br>clip</small></button><button class="side cvb" data-side="cover" style="left:${p - 62}px;${coverPic(P)}"><i>${TI('<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19z"/>')}</i><small>Cover</small></button></div>`);
  y += ROW + GAP;
  const groups = [
    ['overlay', P.overlays, o => o.start, o => clipDur(o), 'o', o => ((media.get(o.media) || {}).name || 'Overlay')],
    ['text', P.texts, x => x.start, x => x.dur, null, x => (x.text || (x.name ? '★ ' + x.name : '')).replace(/\n/g, ' ').slice(0, 40)],
    ['audio', P.audios, a => a.start, a => clipDur(a), 'a', a => ((media.get(a.media) || {}).name || 'Audio')],
  ];
  for (const [kind, arr, st, du, cls, label] of groups) {
    if (!arr.length) continue;
    const { out, n } = assignRows(arr, st, du); 
    for (const { it, row } of out) {
      const sel = S.sel && S.sel.id === it.id ? ' sel' : '';
      const c = cls || (it.kind === 'sticker' ? 's' : 't');
      html.push(`<div class="blk ${c}${sel}" data-kind="${kind}" data-id="${it.id}" style="top:${y + row * (SUB + 4)}px;height:${SUB}px;left:${p + st(it) * pps}px;width:${Math.max(6, du(it) * pps)}px"><span class="lb">${escapeHtml(label(it))}</span><div class="hl"></div><div class="hr"></div></div>`);
    }
    y += n * (SUB + 4) + 4;
  }
  const tl = Math.max(total, 4) * pps;
  if (!P.audios.length && !S.sel) { html.push(`<div class="addrow" data-addrow="audio" style="top:${y}px;left:${p}px;width:${tl}px">＋ Add audio</div>`); y += SUB + GAP; }
  if (!P.texts.length && !S.sel) { html.push(`<div class="addrow" data-addrow="text" style="top:${y}px;left:${p}px;width:${tl}px">＋ Add text</div>`); y += SUB + GAP; }
  inner.style.width = width + 'px';
  inner.style.height = Math.max(sc.clientHeight, y + 10) + 'px';
  inner.innerHTML = html.join('');
  bind(); bindEnding(inner); kfMarks(inner, pps, t => player.seek(t));
  drawFixed(); syncScroll(); paintStrips(true);
}
// the chosen cover (or the first picture) on the Cover button
function coverPic(P) { const m = P.clips[0] && media.get(P.clips[0].media), u = P.cover || (m && m.thumb) || ''; return /^data:image\//.test(u) ? `background-image:url('${u}')` : ''; }
// phone: ＋ stays at the right of the main track, a small sign of each track at the left (like CapCut)
function drawFixed() {
  const f = host.querySelector('.tl-fix'); f.innerHTML = fix.map(([k]) => (k === 'add' ? '<button class="tf-add" aria-label="Add media">＋</button>' : `<span class="tf-ic ${k}">${TRACK[k]}</span>`)).join('');
  const a = f.querySelector('.tf-add'); if (a) a.onclick = () => onAdd && onAdd(); placeFixed();
}
function placeFixed() { const f = host.querySelector('.tl-fix').children; fix.forEach(([k, y, h], i) => { const s = k === 'add' ? 30 : 24; if (f[i]) f[i].style.transform = `translateY(${y - sc.scrollTop + (h - s) / 2}px)`; }); }
// real pictures of the clip, side by side, matching the time under each one (like CapCut)
// Only the part you can see (and a little beside it) is drawn, so a video of any length stays light.
const filmstrip = () => '<div class="fs"></div>';
let stripRaf = 0;
export function paintStrips(force) {
  cancelAnimationFrame(stripRaf);
  stripRaf = requestAnimationFrame(() => {
    if (!sc || !S.P) return;
    const x0 = sc.scrollLeft - 160, x1 = sc.scrollLeft + sc.clientWidth + 160, th = ROW - 2;
    if (force) clearWants();
    inner.querySelectorAll('.blk.v').forEach(b => {
      const c = S.P.clips.find(q => q.id === b.dataset.id), fs = b.firstElementChild; if (!c || !fs) return;
      const m = media.get(c.media) || {}, left = b.offsetLeft, bw = b.offsetWidth;
      const tw = Math.max(16, Math.round(th * ((m.w || 9) / (m.h || 16)))), n = Math.ceil(bw / tw);
      const k0 = Math.max(0, Math.floor((x0 - left) / tw)), k1 = Math.min(n - 1, Math.floor((x1 - left) / tw));
      if (k1 < k0) { if (fs._k) { fs.innerHTML = ''; fs._k = ''; } return; }
      const key = (k0 >> 3) + '|' + (k1 >> 3) + '|' + tw; if (!force && fs._k === key) return; fs._k = key;
      const a = Math.max(0, (k0 >> 3) << 3), z = Math.min(n - 1, ((k1 >> 3) << 3) + 7);
      let h = '';
      for (let k = a; k <= z; k++) {
        const lt = (k * tw + tw / 2) / pps, src = m.kind === 'image' ? m.thumb : frameAt(m, srcOf(c, lt));
        h += `<i style="left:${k * tw}px;width:${tw}px;background-image:url('${src || ''}')"></i>`;
      }
      fs.innerHTML = h;
    });
  });
}
function escapeHtml(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

export function syncScroll() {
  if (!sc || player.isScrubbing()) return;
  const want = Math.round(S.t * pps);
  if (Math.abs(sc.scrollLeft - want) >= 1) { sc.scrollLeft = want; setAt = sc.scrollLeft; }
}

function bind() {
  inner.querySelectorAll('.blk').forEach(b => {
    b.addEventListener('click', e => {
      if (b._dragged) { b._dragged = false; return; }
      if (e.target.classList.contains('hl') || e.target.classList.contains('hr')) return;
      const id = b.dataset.id, kind = b.dataset.kind;
      if (S.sel && S.sel.id === id) select(null); else select(kind, id);
    });
    // trim with the handles; move the whole block (not main clips) when selected
    const startDrag = (e, mode) => {
      e.stopPropagation(); e.preventDefault();
      const id = b.dataset.id, kind = b.dataset.kind;
      const it = [...S.P.clips, ...S.P.overlays, ...S.P.texts, ...S.P.audios].find(x => x.id === id); if (!it) return;
      const x0 = e.clientX; const orig = JSON.parse(JSON.stringify(it)); let snapped = false;
      b.setPointerCapture(e.pointerId);
      // the pieces beside it go along while it gets longer or shorter
      const w0 = b.offsetWidth, l0 = b.offsetLeft, side = kind === 'clip' ? [...b.parentElement.children].filter(q => q !== b && !q.classList.contains('side') && (mode === 'r' ? q.offsetLeft + q.offsetWidth / 2 > l0 + w0 - 12 : q.offsetLeft + q.offsetWidth / 2 < l0 + 12)) : [], pic = it.media && (media.get(it.media) || {}).kind === 'image';
      const mdur = it.media && media.get(it.media) && media.get(it.media).kind !== 'image' ? media.get(it.media).dur : 36000;
      const move = ev => {
        const d = (ev.clientX - x0) / pps; if (Math.abs(ev.clientX - x0) > 3) b._dragged = true;
        if (!b._dragged) return;
        if (!snapped) { snapshot(); snapped = true; }
        const sp = kind === 'text' ? 1 : avgRate(orig);
        if (kind === 'text') {
          if (mode === 'l') { const nd = Math.max(0.2, orig.dur - d); it.start = Math.max(0, orig.start + (orig.dur - nd)); it.dur = nd; if (orig.kf) it.kf = kfShift(orig.kf, it.start - orig.start); }
          else if (mode === 'r') it.dur = Math.max(0.2, orig.dur + d);
          else it.start = Math.max(0, orig.start + d);
        } else if (mode === 'l') {
          // a photo has no beginning: it also gets longer to the left
          if (pic) { const nd = Math.max(0.1, (orig.out - orig.in) - d * sp), st = kind === 'clip' ? 0 : Math.max(0, orig.start + ((orig.out - orig.in) - nd) / sp); it.in = 0; it.out = kind === 'clip' ? nd : orig.out - orig.in + (orig.start - st) * sp; if (kind !== 'clip') it.start = st; } else {
          const nin = Math.max(0, Math.min(orig.out - 0.1, orig.in + d * sp));
          it.in = nin; if (kind !== 'clip') it.start = Math.max(0, orig.start + (nin - orig.in) / sp); }
        } else if (mode === 'r') {
          it.out = Math.max(orig.in + 0.1, Math.min(mdur, orig.out + d * sp));
        } else if (kind !== 'clip') it.start = Math.max(0, orig.start + d);
        const p = pad();
        if (kind === 'clip') { const nw = Math.max(6, clipDur(it) * pps), dw = nw - w0; b.style.width = nw + 'px'; if (mode === 'l') b.style.left = l0 - dw + 'px'; for (const q of side) q.style.transform = `translateX(${mode === 'l' ? -dw : dw}px)`; paintStrips(); }
        else { b.style.left = (p + it.start * pps) + 'px'; b.style.width = Math.max(6, (kind === 'text' ? it.dur : clipDur(it)) * pps) + 'px'; }
        renderLive();
      };
      const upf = () => { b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', upf); b.removeEventListener('pointercancel', upf); if (snapped) { scheduleSave(); emit('edit'); renderTimeline(); } };
      b.addEventListener('pointermove', move); b.addEventListener('pointerup', upf); b.addEventListener('pointercancel', upf);
    };
    b.querySelector('.hl').addEventListener('pointerdown', e => startDrag(e, 'l'));
    b.querySelector('.hr').addEventListener('pointerdown', e => startDrag(e, 'r'));
    b.addEventListener('pointerdown', e => {
      if (!b.classList.contains('sel') || b.dataset.kind === 'clip' || e.pointerType === 'touch') return; // a finger presses first (holdmove.js), so a swipe scrolls
      if (e.target.classList.contains('hl') || e.target.classList.contains('hr')) return;
      startDrag(e, 'm');
    });
  });
  inner.querySelectorAll('.trn').forEach(t => t.addEventListener('click', () => onTrans && onTrans(t.dataset.trans)));
  const a = inner.querySelector('[data-add]'); if (a) a.addEventListener('click', () => onAdd && onAdd());
  inner.querySelectorAll('[data-side]').forEach(b => b.addEventListener('click', () => onSide && onSide(b.dataset.side)));
  inner.querySelectorAll('[data-addrow]').forEach(b => b.addEventListener('click', () => onSide && onSide(b.dataset.addrow)));
}
let liveRaf = 0;
function renderLive() { cancelAnimationFrame(liveRaf); liveRaf = requestAnimationFrame(() => { player.refresh(); emit('live'); }); }
