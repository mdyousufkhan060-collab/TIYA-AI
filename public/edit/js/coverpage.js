// MY ROSE BD Editing — the Cover page like CapCut's (owner, Dec 25 2026): Select from video (swipe the pictures under the
// white line) · Select from album · Add text (the same text panel as everywhere) · Edit more (Stickers, Filters, Adjust).
// The cover is saved with the project, shows on the timeline and in My projects, and is the first picture of the export.
import { S, media, on, change, layout, totalDur, probeMedia, uid } from './store.js';
import * as player from './player.js';
import { frameAt } from './strip.js';
import { runOn, toast, closePanel, openPanel } from './tools.js';
import { textEditor } from './textpanel.js';
import { stickerPanel } from './stickerpanel.js';
import { newCover, composeCover, coverPhoto } from './cover.js';
import { makeHandles } from './handles.js';

let pg = null, cfg, sel = null, cv, ctx, base, bctx, boxes = {}, hnd, keepT = 0, undoN = 0, home = null, raf = 0;
const TILE = 46;
// the cover comes from the video itself: texts that run on after the last clip do not count
const vlen = () => { const L = layout(S.P); return L.length ? L[L.length - 1].end : totalDur(S.P); };
export const coverOpen = () => !!pg;
const $ = q => pg.querySelector(q);

export function openCover() {
  if (pg) return; if (!S.P.clips.length && !S.P.texts.length) return toast('আগে ভিডিও বা ছবি যোগ করুন');
  player.pause(); closePanel(); keepT = S.t; undoN = S.undo.length; sel = null;
  cfg = S.P.coverCfg ? JSON.parse(JSON.stringify(S.P.coverCfg)) : newCover(Math.min(S.t, Math.max(0, vlen() - 0.05)));
  pg = document.createElement('div'); pg.id = 'covpage';
  pg.innerHTML = `<div class="cv-hd"><button class="cv-x" aria-label="Close">✕</button><button class="cv-rs">Reset</button><div class="sp"></div><button class="cv-ok btn-red">SAVE</button></div>
    <div class="cv-st"><canvas></canvas></div>
    <div class="cv-lo"><div class="cv-tabs"><button data-s="video">Select from video</button><button data-s="album">Select from album</button></div>
    <div class="cv-strip"><div class="cv-sc"><div class="cv-in"></div></div><i class="cv-ln"></i></div><button class="cv-alb">＋ Choose a photo</button><p class="cv-hint"></p>
    <div class="cv-bt"><button data-a="text"><b>T</b>Add text</button><button data-a="more"><b>✎</b>Edit more</button></div></div>`;
  document.body.appendChild(pg); home = document.getElementById('panel'); home._p = home.parentElement; pg.appendChild(home);
  cv = $('canvas'); ctx = cv.getContext('2d'); base = document.createElement('canvas'); bctx = base.getContext('2d');
  hnd = makeHandles($('.cv-st'), cv, {
    item: () => sel, box: it => { const b = boxes[it.id], k = cv.width / cv.offsetWidth; return b ? { cx: b.cx / k, cy: b.cy / k, w: b.w / k, h: b.h / k } : null; },
    onDelete: it => { cfg.texts = cfg.texts.filter(x => x !== it); sel = null; closePanel(); paint(); },
    onEdit: editText,
    onCopy: it => { const B = JSON.parse(JSON.stringify(it)); B.id = uid(); B.x = Math.min(0.95, B.x + 0.05); B.y = Math.min(0.95, B.y + 0.05); cfg.texts.push(B); sel = B; paint(); },
    begin() {}, live: paint, done: paint,
  });
  $('.cv-x').onclick = () => leave(); $('.cv-ok').onclick = save;
  $('.cv-rs').onclick = () => { cfg = newCover(0); sel = null; closePanel(); tab('video'); toast('কভার আগের মতো হলো · SAVE চাপুন'); };
  pg.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { tab(b.dataset.s); if (b.dataset.s === 'album' && !coverPhoto(cfg)) pick(); }; });
  $('.cv-alb').onclick = pick; $('[data-a="text"]').onclick = addText; $('[data-a="more"]').onclick = more;
  strip(); bindCanvas(); player.drawn.add(frame); window.addEventListener('resize', fit); window.addEventListener('popstate', pop);
  new MutationObserver(() => { if (pg) { pg.classList.toggle('pn', home.classList.contains('on') && !home.classList.contains('empty')); requestAnimationFrame(fit); } }).observe(home, { attributes: true, attributeFilter: ['class'] });
  history.pushState({ ...(history.state || {}), cov: true }, ''); fit(); tab(cfg.src);
}
const pop = () => close();
function leave() { if (history.state && history.state.cov) history.back(); else close(); }
function close() {
  if (!pg) return; closePanel(); home._p.appendChild(home); player.drawn.delete(frame); window.removeEventListener('resize', fit); window.removeEventListener('popstate', pop);
  pg.remove(); pg = null; if (S.undo.length > undoN) S.undo.length = undoN; // text edits here are not steps of the video
  player.seek(keepT); if (window.matchMedia('(min-width:900px)').matches) closePanel();
}
function save() {
  const c = document.createElement('canvas'), k = 360 / Math.max(cv.width, cv.height); c.width = Math.max(2, Math.round(cv.width * k)); c.height = Math.max(2, Math.round(cv.height * k));
  const plain = cfg.src === 'video' && cfg.t === 0 && !cfg.texts.length && cfg.item.filter === 'none';
  compose(); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height); const url = c.toDataURL('image/jpeg', 0.82), keep = cfg; delete keep._m;
  if (S.undo.length > undoN) S.undo.length = undoN;
  change(P => { P.cover = url; if (plain) delete P.coverCfg; else P.coverCfg = keep; }); undoN = S.undo.length; toast('Cover সেভ হয়েছে ✓'); leave();
}
// ---------- picture ----------
function fit() { if (!pg) return; const a = document.getElementById('cv'), r = a.width / a.height || 0.5625, s = $('.cv-st').getBoundingClientRect(), h = Math.min(s.height - 12, (s.width - 24) / r), w = h * r; cv.style.width = w + 'px'; cv.style.height = h + 'px'; const d = Math.min(2, devicePixelRatio || 1); cv.width = base.width = Math.max(2, Math.round(w * d)); cv.height = base.height = Math.max(2, Math.round(h * d)); frame(); }
function frame() { if (!pg) return; if (cfg.src === 'video') player.paint(bctx, base.width, base.height); paint(); }
function compose() { for (const k in boxes) delete boxes[k]; composeCover(ctx, cfg, cfg.src === 'album' ? coverPhoto(cfg) : base, cv.width, cv.height, boxes); }
function paint() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (!pg) return; compose(); hnd.update(); }); }
on(w => { if (!pg) return; if (w === 'play' && player.isPlaying()) player.pause(); else if (w === 'strip') tiles(); else if (w !== 'time') paint(); });
// ---------- video / album ----------
function tab(s) {
  cfg.src = s; if (s === 'video' && cfg.item.media) { cfg._m = cfg.item.media; cfg.item.media = ''; cfg.item.tf = { ...newCover(0).item.tf }; } if (s === 'album' && !cfg.item.media && cfg._m) cfg.item.media = cfg._m; cfg.item.fit = s === 'album' ? 'fill' : 'fit';
  pg.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('a', b.dataset.s === s)); $('.cv-strip').style.display = s === 'video' ? '' : 'none'; $('.cv-alb').style.display = s === 'album' ? '' : 'none';
  $('.cv-hint').textContent = s === 'video' ? 'Swipe to select' : coverPhoto(cfg) ? 'Drag to move · two fingers to zoom' : 'JPG or PNG';
  if (s === 'video') { $('.cv-sc').scrollLeft = cfg.t / Math.max(0.01, vlen()) * wide(); player.seek(cfg.t); } fit();
}
function pick() {
  const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
  f.onchange = async () => { const x = f.files[0]; if (!x) return; if (!x.type.startsWith('image/')) return toast('একটা ছবি বাছুন'); const m = await probeMedia(x, x.name); if (!pg) return; if (!m.img) return toast('ছবিটা খোলা গেল না'); cfg.item.media = m.id; cfg.item.tf = { ...newCover(0).item.tf }; tab('album'); }; f.click();
}
const count = () => Math.max(8, Math.min(80, Math.ceil(vlen()))), wide = () => count() * TILE;
function strip() {
  const sc = $('.cv-sc'); $('.cv-in').style.width = wide() + 'px'; $('.cv-in').innerHTML = Array.from({ length: count() }, () => '<i></i>').join(''); tiles();
  sc.addEventListener('scroll', () => { if (!pg || cfg.src !== 'video') return; const t = Math.max(0, Math.min(vlen() - 0.04, sc.scrollLeft / wide() * vlen())); if (Math.abs(t - cfg.t) < 0.012) return; cfg.t = t; player.scrub(t); }, { passive: true });
  // a mouse can pull the pictures too
  let x0 = null, s0 = 0; sc.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { x0 = e.clientX; s0 = sc.scrollLeft; sc.setPointerCapture(e.pointerId); } }); sc.addEventListener('pointermove', e => { if (x0 != null) sc.scrollLeft = s0 - (e.clientX - x0); }); const up = () => { x0 = null; }; sc.addEventListener('pointerup', up); sc.addEventListener('pointercancel', up);
}
function tiles() {
  const L = layout(S.P), n = count(), D = vlen();
  pg.querySelectorAll('.cv-in i').forEach((x, i) => { const t = (i + 0.5) / n * D, l = L.find(q => t >= q.start && t < q.end); if (!l) return; const m = media.get(l.clip.media) || {}, lt = (t - l.start) * (l.clip.speed || 1), u = m.kind === 'image' ? m.thumb : frameAt(m, l.clip.reverse ? l.clip.out - lt : l.clip.in + lt); if (u && x._u !== u) { x._u = u; x.style.backgroundImage = `url("${u}")`; } });
}
// ---------- text and more ----------
function addText() {
  const x = { id: uid(), kind: 'text', text: 'আপনার লেখা', start: 0, dur: 3, x: 0.5, y: 0.5, size: 110, color: '#ffffff', stroke: '#000000', strokeW: 0.12, bg: '', shadow: true, weight: 700, font: 'Hind Siliguri', rot: 0, opacity: 1, anim: { in: 'none', out: 'none', dur: 0.4, combo: 'none' } };
  cfg.texts.push(x); sel = x; paint(); textEditor(x, 'Edit');
}
function editText(it) { if (it.pro) runOn('pedit', it); else if (it.kind === 'sticker') runOn('tsize', it); else textEditor(it, 'Edit'); }
function more() {
  sel = null; paint();
  openPanel('covmore', 'Edit more', b => {
    const g = document.createElement('div'); g.className = 'cv-more';
    const add = (ic, n, f) => { const x = document.createElement('button'); x.innerHTML = `<b>${ic}</b>${n}`; x.onclick = f; g.appendChild(x); };
    // the sticker panel adds to the video; here the new sticker belongs to the cover
    add('☺', 'Stickers', () => stickerPanel({ onAdd: x => { S.P.texts = S.P.texts.filter(q => q.id !== x.id); x.start = 0; cfg.texts.push(x); sel = x; paint(); } }));
    add('❖', 'Filters', () => runOn('filters', cfg.item)); add('◐', 'Adjust', () => runOn('adjust', cfg.item));
    add('⇋', 'Mirror', () => { cfg.item.tf.flip = !cfg.item.tf.flip; paint(); });
    b.appendChild(g);
  });
}
// ---------- fingers on the picture ----------
function bindCanvas() {
  const pts = new Map(); let d = null; const span = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const hit = e => { const r = cv.getBoundingClientRect(), k = cv.width / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; return [...cfg.texts].reverse().find(t => { const b = boxes[t.id]; return b && Math.abs(x - b.cx) <= b.w / 2 + 10 && Math.abs(y - b.cy) <= b.h / 2 + 10; }); };
  cv.addEventListener('pointerdown', e => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* gone */ }
    if (pts.size === 2 && d) { d.s = Math.max(20, span()); d.v = d.it ? d.it.size : cfg.item.tf.scale; return; } if (pts.size > 1) return;
    const it = hit(e); if (it !== sel) { sel = it || null; if (!sel) closePanel(); paint(); }
    const o = it || (cfg.src === 'album' ? cfg.item.tf : null); d = o ? { it, o, x: e.clientX, y: e.clientY, ox: o.x || 0, oy: o.y || 0 } : null;
  });
  cv.addEventListener('pointermove', e => {
    if (!d || !pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size >= 2) { const f = span() / d.s; if (d.it) d.it.size = Math.max(10, Math.min(1200, d.v * f)); else cfg.item.tf.scale = Math.max(1, Math.min(6, d.v * f)); return paint(); }
    if (d.s) return; let x = d.ox + (e.clientX - d.x) / cv.offsetWidth, y = d.oy + (e.clientY - d.y) / cv.offsetHeight; if (d.it) { x = Math.max(0, Math.min(1, x)); y = Math.max(0, Math.min(1, y)); if (Math.abs(x - 0.5) < 0.015) x = 0.5; if (Math.abs(y - 0.5) < 0.012) y = 0.5; } d.o.x = x; d.o.y = y; paint();
  });
  const up = e => { pts.delete(e.pointerId); if (!pts.size) d = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
}
