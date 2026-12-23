// MY ROSE BD Editing — the editor screen: preview, toolbar, timeline and the export window.
import { S, on, select, selected, totalDur, undo, redo, snapshot, scheduleSave, emit, saveNow, layout } from './store.js';
import * as player from './player.js';
import { initTimeline, renderTimeline, syncScroll, zoom, fmt } from './timeline.js';
import { getGroup, setGroup, toolsFor, runTool, openPanel, closePanel, emptyPanel, currentPanel, transitionPanel, addMediaFiles, pickFiles, toast, ADD_TOOLS } from './tools.js';
import { exportVideo, exportPhoto, canExport } from './export.js';
import { makeAllStrips } from './strip.js';
import { TOOL_ICONS } from './icons.js';

const $ = id => document.getElementById(id);
const isPC = () => window.matchMedia('(min-width:900px)').matches;
let inited = false;

export function initEditor(onBack) {
  if (inited) return; inited = true;
  player.attach($('cv'));
  initTimeline($('timeline'), { onAdd: () => runTool('media'), onTrans: id => transitionPanel(id), onSide: k => { select(null); runTool(k, 'ok'); } });
  $('fsBtn').onclick = () => { const st = $('stage'); if (document.fullscreenElement) document.exitFullscreen(); else if (st.requestFullscreen) st.requestFullscreen().catch(() => {}); };
  $('resBtn').onclick = openExport;
  $('playBtn').onclick = () => player.toggle();
  $('zIn').onclick = () => zoom(1.4); $('zOut').onclick = () => zoom(1 / 1.4);
  $('undoBtn').onclick = undo; $('redoBtn').onclick = redo;
  $('edBack').onclick = onBack;
  $('hintAdd').onclick = () => runTool('media');
  $('exportBtn').onclick = openExport;
  $('pjName').onclick = () => { const n = prompt('Project name', S.P.name); if (n && n.trim()) { snapshot(); S.P.name = n.trim().slice(0, 60); scheduleSave(); emit('edit'); } };
  window.addEventListener('resize', () => { player.fit(); drawTools(); });
  document.addEventListener('keydown', e => {
    if ($('editor').classList.contains('hide') || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); player.toggle(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    if (e.key === 'Delete' && S.sel) runTool('delete', 'ok');
    if (e.key.toLowerCase() === 's' && !e.ctrlKey && S.sel) runTool('split', 'ok');
  });
  bindStage();
  on(what => {
    if (!S.P) return;
    if (what === 'time') { $('tcur').textContent = fmt(S.t); syncScroll(); return; }
    if (what === 'play') { $('playBtn').textContent = player.isPlaying() ? '❚❚' : '▶'; return; }
    if (what === 'live') { $('tdur').textContent = fmt(totalDur(S.P)); return; }
    if (what === 'strip') { renderTimeline(); return; }
    if (what === 'project') player.fit();
    if (what === 'select') { closeIfStale(); }
    $('pjName').textContent = S.P.name;
    $('tdur').textContent = fmt(totalDur(S.P)); $('tcur').textContent = fmt(S.t);
    $('stageHint').classList.toggle('hide', S.P.clips.length > 0 || S.P.texts.length > 0);
    $('undoBtn').style.opacity = S.undo.length ? 1 : 0.35; $('redoBtn').style.opacity = S.redo.length ? 1 : 0.35;
    if (S.t > totalDur(S.P)) S.t = totalDur(S.P);
    renderTimeline(); drawTools(); player.refresh(); makeAllStrips();
    if (what === 'select' && S.sel && isPC()) autoPanel();
  });
}

export function showProject() {
  closePanel(); if (isPC()) emptyPanel();
  emit('project'); renderTimeline(); drawTools();
  requestAnimationFrame(() => { player.fit(); player.seek(0); });
}

function closeIfStale() { if (!S.sel) { if (isPC()) emptyPanel(); else closePanel(); } else if (!isPC()) closePanel(); }
// on PC show the first useful panel of a selected item at once
function autoPanel() {
  const k = S.sel.kind, it = selected(); if (!it) return;
  const id = k === 'text' ? (it.kind === 'sticker' ? 'tsize' : 'tedit') : k === 'audio' ? 'volume' : it.type === 'image' ? 'adjust' : 'adjust';
  runTool(id, 'ok');
}

function toolBtn(t, onClick) {
  const [id, ic, label, state, on] = t;
  const b = document.createElement('button');
  b.className = 'tb' + (state !== 'ok' ? ' off' : '') + (id === 'back' ? ' back' : '') + (on ? ' on' : '');
  b.innerHTML = `<span class="ic">${TOOL_ICONS[id] || ic}</span>${id === 'back' ? '' : label}${on ? '<span class="tg ontg">ON</span>' : ''}`;
  b.onclick = onClick || (() => runTool(id, state));
  return b;
}
function drawTools() {
  const bar = $('tools'), nav = $('leftnav');
  bar.innerHTML = ''; nav.innerHTML = '';
  const list = toolsFor(S.sel);
  if (isPC()) {
    for (const t of ADD_TOOLS) nav.appendChild(toolBtn(t));
    if (S.sel) for (const t of list) bar.appendChild(toolBtn(t));
    else if (getGroup()) { bar.appendChild(toolBtn(['back', '‹', 'Back', 'ok'], () => { setGroup(null); closePanel(); })); for (const t of list) bar.appendChild(toolBtn(t)); }
    else bar.appendChild(Object.assign(document.createElement('div'), { className: 'note', style: 'padding:8px 10px', textContent: 'টাইমলাইনে কিছু চাপুন — এখানে Split, Delete, Speed সহ সব টুল আসবে।' }));
  } else {
    if (S.sel || getGroup()) bar.appendChild(toolBtn(['back', '‹', 'Back', 'ok'], () => { if (getGroup() && !S.sel) setGroup(null); else select(null); closePanel(); }));
    for (const t of list) bar.appendChild(toolBtn(t));
  }
}

// ---------- drag texts / overlays on the preview ----------
function bindStage() {
  const cv = $('cv'); const pts = new Map();
  let drag = null;
  const hit = (cx, cy) => {
    const r = cv.getBoundingClientRect(), k = player.boxes._k || 1;
    const x = (cx - r.left) * k, y = (cy - r.top) * k;
    const P = S.P;
    const order = [...P.texts].reverse().map(t => ['text', t]).concat([...P.overlays].reverse().map(o => ['overlay', o]));
    for (const [kind, it] of order) {
      const b = player.boxes[it.id]; if (!b) continue;
      if (Math.abs(x - b.cx) <= b.w / 2 + 10 && Math.abs(y - b.cy) <= b.h / 2 + 10) return { kind, it };
    }
    return null;
  };
  cv.addEventListener('pointerdown', e => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && drag) { const [a, b] = [...pts.values()]; drag.d0 = Math.hypot(a.x - b.x, a.y - b.y); drag.s0 = drag.kind === 'text' ? drag.it.size : drag.it.tf.scale; return; }
    const h = hit(e.clientX, e.clientY);
    if (h) {
      if (!S.sel || S.sel.id !== h.it.id) select(h.kind, h.it.id);
      cv.setPointerCapture(e.pointerId);
      drag = { ...h, x0: e.clientX, y0: e.clientY, ox: h.kind === 'text' ? h.it.x : h.it.tf.x, oy: h.kind === 'text' ? h.it.y : h.it.tf.y, snapped: false };
    } else {
      // tap on the video = select the main clip under the playhead
      const l = layout(S.P).find(l => S.t >= l.start && S.t < l.end);
      if (l) select('clip', l.clip.id); else select(null);
    }
  });
  cv.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!drag) return;
    const r = cv.getBoundingClientRect();
    if (!drag.snapped) { snapshot(); drag.snapped = true; }
    if (pts.size === 2 && drag.d0) {
      const [a, b] = [...pts.values()]; const f = Math.hypot(a.x - b.x, a.y - b.y) / drag.d0;
      if (drag.kind === 'text') drag.it.size = Math.max(10, Math.min(1200, drag.s0 * f)); else drag.it.tf.scale = Math.max(0.05, Math.min(8, drag.s0 * f));
    } else {
      const dx = (e.clientX - drag.x0) / r.width, dy = (e.clientY - drag.y0) / r.height;
      if (drag.kind === 'text') { drag.it.x = Math.max(0, Math.min(1, drag.ox + dx)); drag.it.y = Math.max(0, Math.min(1, drag.oy + dy)); }
      else { drag.it.tf.x = drag.ox + dx; drag.it.tf.y = drag.oy + dy; }
    }
    player.refresh();
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size === 0 && drag) { if (drag.snapped) { scheduleSave(); emit('edit'); } drag = null; } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => {
    const it = selected(); if (!it || !S.sel || (S.sel.kind !== 'text' && S.sel.kind !== 'overlay')) return;
    e.preventDefault(); snapshot();
    const f = e.deltaY < 0 ? 1.06 : 1 / 1.06;
    if (S.sel.kind === 'text') it.size = Math.max(10, it.size * f); else it.tf.scale = Math.max(0.05, it.tf.scale * f);
    player.refresh(); scheduleSave();
  }, { passive: false });
}

// ---------- export window ----------
function modal(html) { const m = $('modal'); m.querySelector('.box').innerHTML = html; m.classList.add('on'); return m.querySelector('.box'); }
function closeModal() { $('modal').classList.remove('on'); }
const RES = { 480: '480p', 720: '720p', 1080: '1080p', 1440: '2K', 2160: '4K' };
let exp = { short: 1080, fps: 30 };

function openExport() {
  player.pause();
  const P = S.P;
  if (!P.clips.length && !P.texts.length) return toast('আগে ভিডিও বা ছবি যোগ করুন');
  const photo = P.photo || (P.clips.length === 1 && P.clips[0].type === 'image' && !P.overlays.some(o => o.type === 'video') && !P.audios.length && P.texts.every(t => t.start < 0.01));
  const box = modal(`<div class="mh">Export<div class="sp"></div><button class="ib" id="exX">✕</button></div><div class="mb">
    ${photo ? `<p class="note ctl">ছবি হিসেবে সেভ করুন, অথবা নিচে ভিডিও বানান।</p><div class="prow ctl"><button class="btn-red" id="exJpg">SAVE PHOTO (JPG)</button><button class="btn-line" id="exPng">PNG</button></div><hr style="border:0;border-top:1px solid var(--line);margin:6px 0 14px">` : ''}
    <div class="ctl"><div class="lab">Resolution</div><div class="chips" id="exRes"></div></div>
    <div class="ctl"><div class="lab">Frame rate</div><div class="chips" id="exFps"></div></div>
    <div class="row" style="border-top:1px solid var(--line)"><div class="tx"><b>Ending banner (1.5 s)</b><small class="bn">ভিডিওর শেষে MY ROSE BD ব্যানার · প্রতিবার আলাদা</small></div><button class="switch ${P.endBanner ? 'on' : ''}" id="exEnd"><i></i></button></div>
    <div class="row"><div class="tx"><b>Small mark</b><small>Made with MY ROSE BD Editing</small></div><button class="switch ${P.mark ? 'on' : ''}" id="exMark"><i></i></button></div>
    <p class="note" style="margin:10px 0" id="exInfo"></p>
    <button class="btn-red" id="exGo" style="width:100%;padding:14px">EXPORT VIDEO</button>
  </div>`);
  const drawChips = () => {
    $('exRes').innerHTML = ''; $('exFps').innerHTML = '';
    for (const [k, v] of Object.entries(RES)) { const b = document.createElement('button'); b.textContent = v; if (+k === exp.short) b.className = 'a'; b.onclick = () => { exp.short = +k; drawChips(); }; $('exRes').appendChild(b); }
    for (const f of [24, 25, 30, 50, 60]) { const b = document.createElement('button'); b.textContent = f; if (f === exp.fps) b.className = 'a'; b.onclick = () => { exp.fps = f; drawChips(); }; $('exFps').appendChild(b); }
    $('resBtn').textContent = RES[exp.short] + ' ▾';
    const d = totalDur(P) + (P.endBanner ? 1.5 : 0);
    $('exInfo').textContent = `দৈর্ঘ্য ${fmt(d)} · আনুমানিক ${Math.max(1, Math.round(d * exp.short * exp.short * 1.78 * exp.fps * 0.12 / 8 / 1e6))} MB`;
  };
  drawChips();
  $('exX').onclick = closeModal;
  $('exEnd').onclick = e => { P.endBanner = !P.endBanner; e.currentTarget.classList.toggle('on', P.endBanner); scheduleSave(); drawChips(); };
  $('exMark').onclick = e => { P.mark = !P.mark; e.currentTarget.classList.toggle('on', P.mark); scheduleSave(); player.refresh(); };
  if (photo) {
    $('exJpg').onclick = () => doPhoto('image/jpeg');
    $('exPng').onclick = () => doPhoto('image/png');
  }
  $('exGo').onclick = doExport;
}

async function doPhoto(type) {
  const { blob } = await exportPhoto(S.P, type);
  showResult(blob, type === 'image/png' ? 'png' : 'jpg', true);
}

async function doExport() {
  if (!canExport()) {
    modal(`<div class="mh">Export<div class="sp"></div><button class="ib" onclick="document.getElementById('modal').classList.remove('on')">✕</button></div><div class="mb"><p class="note">এই ব্রাউজারে ভিডিও বানানো যাচ্ছে না। Google Chrome বা Microsoft Edge-এর নতুন ভার্সনে myrosebd.com/edit খুলুন।</p></div>`);
    return;
  }
  let cancel = false;
  modal(`<div class="mh">Exporting…<div class="sp"></div></div><div class="mb"><p class="note" id="exStep">শুরু হচ্ছে…</p><div class="prog"><i id="exBar"></i></div><p style="font-size:26px;font-weight:800" id="exPct">0%</p><p class="note ctl">ভিডিও বানানোর সময় অ্যাপ খোলা রাখুন, স্ক্রিন বন্ধ করবেন না।</p><button class="btn-line" id="exCancel" style="width:100%">CANCEL</button></div>`);
  $('exCancel').onclick = () => { cancel = true; };
  let wake = null; try { wake = await navigator.wakeLock.request('screen'); } catch (e) {}
  try {
    await saveNow();
    const res = await exportVideo(S.P, {
      short: exp.short, fps: exp.fps, endBanner: S.P.endBanner, mark: S.P.mark, isCancelled: () => cancel,
      onProgress: (p, step) => {
        const pct = Math.min(100, Math.floor(p * 100));
        const a = $('exBar'), b = $('exPct'), c = $('exStep');
        if (a) a.style.width = pct + '%'; if (b) b.textContent = pct + '%';
        if (c) c.textContent = step === 'sound' ? 'সাউন্ড মেশানো হচ্ছে…' : step === 'video' ? 'ভিডিও বানানো হচ্ছে…' : 'শেষ হচ্ছে…';
      },
    });
    showResult(res.blob, 'mp4', false, res);
  } catch (e) {
    if (String(e && e.message) === 'cancel') { closeModal(); toast('বন্ধ করা হয়েছে'); }
    else { console.error(e); modal(`<div class="mh">Export<div class="sp"></div><button class="ib" onclick="document.getElementById('modal').classList.remove('on')">✕</button></div><div class="mb"><p class="note">ভিডিও বানানো গেল না। রেজুলেশন 720p করে আবার চেষ্টা করুন।</p><p class="note" style="font-size:11px">${String(e && e.message || e).slice(0, 160)}</p></div>`); }
  } finally { try { wake && wake.release(); } catch (e) {} }
}

function showResult(blob, ext, isPhoto, res) {
  const url = URL.createObjectURL(blob);
  const name = (S.P.name || 'video').replace(/[^\w\u0980-\u09FF -]+/g, '').trim().replace(/\s+/g, '-') + '-myrosebd.' + ext;
  const mb = (blob.size / 1048576).toFixed(1);
  modal(`<div class="mh">Done ✓<div class="sp"></div><button class="ib" id="rsX">✕</button></div><div class="mb">
    ${isPhoto ? `<img class="out" src="${url}">` : `<video src="${url}" controls playsinline></video>`}
    <p class="note" style="margin:10px 0">${res ? res.W + '×' + res.H + ' · ' : ''}${mb} MB</p>
    <div class="prow"><a class="btn-red" id="rsSave" href="${url}" download="${name}" style="text-align:center;text-decoration:none;flex:1">SAVE</a><button class="btn-line" id="rsShare" style="flex:1">SHARE</button></div>
  </div>`);
  $('rsX').onclick = closeModal;
  $('rsSave').addEventListener('click', () => toast('ফোনের Download ফোল্ডারে সেভ হচ্ছে'));
  $('rsShare').onclick = async () => {
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'MY ROSE BD Editing' }); } catch (e) {} }
    else toast('এই ফোনে সরাসরি শেয়ার হয় না — SAVE চাপুন');
  };
}
