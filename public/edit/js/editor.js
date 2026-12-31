// MY ROSE BD Editing — the editor screen: preview, toolbar, timeline and the export window.
import { videoMade } from './usecount.js'; // 🔒 Dec 31 2026: numbers for the main admin
import { S, on, select, selected, totalDur, undo, redo, snapshot, scheduleSave, emit, saveNow, layout } from './store.js';
import * as player from './player.js';
import { initTimeline, renderTimeline, syncScroll, zoom, fmt, paintStrips } from './timeline.js';
import { openExportSheet } from './exportsheet.js';
import { showExportScreen } from './exportscreen.js';
import { BARS, BACK2 } from './phonebars.js';
import { hooks as tHooks, getGroup, setGroup, toolsFor, runTool, openPanel, closePanel, emptyPanel, currentPanel, transitionPanel, addMediaFiles, pickFiles, toast, ADD_TOOLS } from './tools.js';
import { exportVideo, exportPhoto, canExport } from './export.js';
import { makeAllStrips } from './strip.js';
import { TOOL_ICONS } from './icons.js';
import { fullDur } from './ending.js';
import { bindStage } from './stagedrag.js'; // Dec 24 2026: move + resize on the preview, centre lines, text frame
import { initClipFrame } from './clipframe.js'; // 🔒 Dec 30 2026: frame around the chosen video
import { initStageHandles } from './stagehandles.js'; // Dec 25 2026: ✕ ✎ ⧉ ⤡ on the chosen item
import { showSharePage } from './sharepage.js'; // Dec 25 2026: saves by itself, then CapCut-style share page
import { initPlaybar } from './playbar.js'; // Dec 24 2026: CapCut-style play bar, keyframes, linkage
import { initDesk } from './desk.js'; // 🔒 Dec 25 2026 16:20: the whole computer screen

const $ = id => document.getElementById(id);
const isPC = () => window.matchMedia('(min-width:900px)').matches;
let inited = false, goHome = () => {};

export function initEditor(onBack) {
  if (inited) return; inited = true; goHome = onBack;
  player.attach($('cv'));
  initTimeline($('timeline'), { onAdd: () => runTool('media'), onTrans: id => transitionPanel(id), onSide: k => { select(null); runTool(k, 'ok'); } });
  $('fsBtn').onclick = () => { const st = $('stage'); if (document.fullscreenElement) document.exitFullscreen(); else if (st.requestFullscreen) st.requestFullscreen().catch(() => {}); };
  $('resBtn').onclick = openExport;
  $('playBtn').onclick = () => player.toggle();
  $('zIn').onclick = () => zoom(1.4); $('zOut').onclick = () => zoom(1 / 1.4);
  $('undoBtn').onclick = undo; $('redoBtn').onclick = redo;
  $('edBack').onclick = onBack;
  $('hintAdd').onclick = () => runTool('media');
  $('exportBtn').onclick = quickExport;
  $('pjName').onclick = () => { const n = prompt('Project name', S.P.name); if (n && n.trim()) { snapshot(); S.P.name = n.trim().slice(0, 60); scheduleSave(); emit('edit'); } };
  window.addEventListener('resize', () => { player.fit(); drawTools(); });
  document.addEventListener('keydown', e => {
    if (isPC() || $('editor').classList.contains('hide') || /INPUT|TEXTAREA/.test(document.activeElement.tagName) || document.querySelector('#covpage,#xscreen.on')) return;
    if (e.code === 'Space') { e.preventDefault(); player.toggle(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    if (e.key === 'Delete' && S.sel) runTool('delete', 'ok');
    if (e.key.toLowerCase() === 's' && !e.ctrlKey && S.sel) runTool('split', 'ok');
  });
  bindStage($('cv')); initStageHandles($('cv')); initClipFrame($('cv'));
  on(what => {
    if (!S.P) return;
    if (what === 'time') { $('tcur').textContent = fmt(S.t); syncScroll(); return; }
    if (what === 'play') { $('playBtn').textContent = player.isPlaying() ? '❚❚' : '▶'; return; }
    if (what === 'live') { $('tdur').textContent = fmt(fullDur(S.P)); return; }
    if (what === 'strip') { paintStrips(true); return; }
    if (what === 'project') player.fit();
    if (what === 'select') { closeIfStale(); }
    $('pjName').textContent = S.P.name;
    $('tdur').textContent = fmt(fullDur(S.P)); $('tcur').textContent = fmt(S.t);
    $('stageHint').classList.toggle('hide', S.P.clips.length > 0 || S.P.texts.length > 0);
    $('undoBtn').style.opacity = S.undo.length ? 1 : 0.35; $('redoBtn').style.opacity = S.redo.length ? 1 : 0.35;
    if (S.t > fullDur(S.P)) S.t = fullDur(S.P);
    renderTimeline(); drawTools(); player.refresh(); makeAllStrips();
    if (what === 'select' && S.sel && isPC()) autoPanel();
  });
  initPlaybar();
  initDesk({ exp, onVideo: doExport, home: onBack });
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
  const id = k === 'text' ? (it.kind === 'sticker' ? 'tsize' : 'tedit') : k === 'audio' ? 'volume' : k === 'fx' ? (it.fxk === 'effect' ? 'fxreplace' : 'fxedit') : 'clippanel'; // 🔒 Dec 25 2026: the clip panel at the tab used last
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
    else bar.appendChild(Object.assign(document.createElement('div'), { className: 'note', style: 'padding:8px 10px', textContent: 'Tap something on the timeline to see Split, Delete, Speed and more.' }));
  } else {
    if (S.sel || getGroup()) { const bk = toolBtn(['back', '‹', 'Back', 'ok'], () => { if (getGroup() && (!S.sel || getGroup() === 'retouch' || BARS.has(getGroup()))) setGroup(null); else select(null); closePanel(); }); if (BARS.has(getGroup())) { bk.querySelector('.ic').innerHTML = BACK2; bar.classList.add('sub'); } else bar.classList.remove('sub'); bar.appendChild(bk); } else bar.classList.remove('sub'); // 🔒 Dec 30 2026: « = back from Speed / Effects
    for (const t of list) bar.appendChild(toolBtn(t));
  }
}

// ---------- drag texts / overlays on the preview ----------
// ---------- export window ----------
function modal(html) { const m = $('modal'); m.querySelector('.box').innerHTML = html; m.classList.add('on'); m.querySelectorAll('[data-mx]').forEach(b => { b.onclick = closeModal; }); return m.querySelector('.box'); }
function closeModal() { $('modal').classList.remove('on'); }
const RES = { 480: '480p', 720: '720p', 1080: '1080p', 1440: '2K', 2160: '4K' };
let exp = { short: 1080, fps: 30 };
// 🔒 Dec 31 2026 15:30: Video quality › Super resolution sets the size of the finished video; a project keeps it
tHooks.res = v => { exp.short = v; delete exp.bitrate; $('resBtn').textContent = RES[v] + ' ▾'; }; let srOf = '';
on(() => { if (S.P && S.P.id !== srOf) { srOf = S.P.id; if (S.P.sr) tHooks.res(S.P.sr); } });

// EXPORT on top = start at once with the chosen settings (like CapCut); "1080p ▾" opens the settings sheet
function quickExport() {
  const P = S.P;
  if (!P.clips.length && !P.texts.length) return toast('Add a video or photo first');
  const photo = P.photo || (P.clips.length === 1 && P.clips[0].type === 'image' && !P.overlays.some(o => o.type === 'video') && !P.audios.length && P.texts.every(t => t.start < 0.01));
  if (photo) return openExport();
  player.pause(); doExport();
}
function openExport() {
  player.pause();
  const P = S.P;
  if (!P.clips.length && !P.texts.length) return toast('Add a video or photo first');
  const photo = P.photo || (P.clips.length === 1 && P.clips[0].type === 'image' && !P.overlays.some(o => o.type === 'video') && !P.audios.length && P.texts.every(t => t.start < 0.01));
  openExportSheet({
    exp, P, photo, totalDur, fmt, resBtn: $('resBtn'),
    onExport: doExport, onPhoto: doPhoto,
    onToggle: k => { P[k] = !P[k]; scheduleSave(); player.refresh(); },
  });
}

async function doPhoto(type) {
  const { blob } = await exportPhoto(S.P, type);
  showResult(blob, type === 'image/png' ? 'png' : 'jpg', true);
}

async function doExport() {
  if (!canExport()) {
    modal(`<div class="mh">Export<div class="sp"></div><button class="ib" data-mx="1">✕</button></div><div class="mb"><p class="note">This browser cannot export video. Open myrosebd.com/edit in the latest Google Chrome or Microsoft Edge.</p></div>`);
    return;
  }
  let cancel = false;
  player.pause();
  let thumb = ''; try { const cv = $('cv'); const c = document.createElement('canvas'); const k = 360 / Math.max(cv.width, cv.height); c.width = cv.width * k; c.height = cv.height * k; c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height); thumb = c.toDataURL('image/jpeg', 0.8); } catch (e) {}
  const scr = showExportScreen(RES[exp.short], S.P.coverCfg && S.P.cover || thumb, $('cv').width / $('cv').height || 0.5625, () => { cancel = true; });
  let wake = null; try { wake = await navigator.wakeLock.request('screen'); } catch (e) {}
  try {
    await saveNow();
    const res = await exportVideo(S.P, {
      short: exp.short, fps: exp.fps, bitrate: exp.bitrate, endBanner: S.P.endBanner, isCancelled: () => cancel,
      onProgress: (p, step) => scr.set(p, step),
    });
    scr.close(); videoMade();
    showResult(res.blob, 'mp4', false, thumb, res.cover);
  } catch (e) {
    scr.close();
    if (String(e && e.message) === 'cancel') { closeModal(); toast('Stopped'); }
    else { console.error(e); modal(`<div class="mh">Export<div class="sp"></div><button class="ib" data-mx="1">✕</button></div><div class="mb"><p class="note">Export failed. Try again with 720p.</p><p class="note" style="font-size:11px">${String(e && e.message || e).slice(0, 160)}</p></div>`); }
  } finally { try { wake && wake.release(); } catch (e) {} }
}

function showResult(blob, ext, isPhoto, thumb, cover) {
  const name = (S.P.name || 'video').replace(/[^\w\u0980-\u09FF -]+/g, '').trim().replace(/\s+/g, '-') + '-myrosebd.' + ext;
  showSharePage({ blob, name, isPhoto, thumb: cover ? S.P.cover : thumb, cover, onHome: goHome });
}
