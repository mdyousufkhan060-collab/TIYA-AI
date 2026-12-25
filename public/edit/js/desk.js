// 🔒 Dec 25 2026 16:20 (owner: "my editing app on the computer exactly like his PC app: what is where, how big, which side it opens"). Own file.
// Builds the computer screen: top bar · library left · player middle · settings right · timeline below, all sizes can be dragged. The phone is not touched.
import { S, on, undo, redo, findItem, change, selected, canvasSize, saveNow, RATIOS } from './store.js';
import * as player from './player.js';
import * as ops from './deskops.js';
import * as tl from './desktl.js';
import * as lib from './desklib.js';
import { initKeys, showKeys, mirror, rotate } from './deskkeys.js';
import { openDeskExport, saveStill } from './deskexport.js';
import { splitScenes, syncSound, compound, openCompound } from './desktools.js';
import { toast, runTool, toolsFor, hooks, recordVoice, emptyPanel } from './tools.js';
import { kfToggle, kfState } from './keyframes.js';
import { linkOn, setLink } from './linkage.js';
import { fullDur } from './ending.js';
import { openCover } from './coverpage.js';
import { ico, el, esc, popup, under, win } from './deskui.js';

const $ = id => document.getElementById(id);
const PC = window.matchMedia('(min-width:900px)');
export const isDesk = () => PC.matches;
const KEY = 'mrbd-desk-size', DEF = { l: 45, r: 24.5, t: 33 };
let size = { ...DEF, ...(() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } })() }, E = {}, main, saved = 0;

const A = { // what keys and menus share
  toast, flip(k) { ops.setCfg(k, !ops.cfg[k]); if (k === 'axis' && !ops.cfg.axis) tl.axisOff(); drawBar(); toast(`${{ magnet: 'Main track magnet', snap: 'Auto snapping', axis: 'Preview axis' }[k]}: ${ops.cfg[k] ? 'on' : 'off'}`); },
  link() { setLink(!linkOn()); drawBar(); toast(linkOn() ? 'Linkage on: texts, layers and sounds move with the main clip' : 'Linkage off'); },
  compound: () => compound(), importFiles() { lib.show('media', 'Import'); const b = document.querySelector('#dlib .im1'); if (b) b.click(); }, exportNow: () => E.exp(), still: () => saveStill('png'), full() { if (document.fullscreenElement) document.exitFullscreen(); else $('stage').requestFullscreen().catch(() => {}); },
};

export function initDesk(o) {
  E.exp = () => openDeskExport({ exp: o.exp, onVideo: o.onVideo, resBtn: $('resBtn') }); E.home = o.home; main = document.querySelector('#editor .main');
  // ---- top bar
  const hd = document.querySelector('#editor .hd'), top = el('div', 'dk-top', `<button class="mn" aria-label="Menu">${ico('menu', 19)}</button><img src="/edit/img/logo-c-black.png" data-logo alt=""><b class="br">MY ROSE BD</b><small class="br2">EDITING</small><span class="sv"></span><button class="pn" title="Rename"></button><span class="sp"></span><button data-a="lay" title="Layout">${ico('layout', 18)}</button><button data-a="keys" title="Shortcuts">${ico('keys', 18)}</button><button class="th" title="Light or dark">☀</button><button data-a="home" title="Back to home">${ico('home', 18)}</button><button class="btn-red">EXPORT</button>`);
  hd.after(top); E.name = top.querySelector('.pn'); E.sv = top.querySelector('.sv'); E.name.onclick = rename; top.querySelector('.btn-red').onclick = () => E.exp(); top.querySelector('[data-a=home]').onclick = o.home; top.querySelector('[data-a=keys]').onclick = () => showKeys(A);
  const lg = hd.querySelector('[data-logo]'), sync = () => { top.querySelector('img').src = lg.src; top.querySelector('.th').textContent = (hd.querySelector('.themeBtn') || {}).textContent || '☀'; }; sync(); new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] }); top.querySelector('.th').onclick = () => { hd.querySelector('.themeBtn').click(); setTimeout(() => { sync(); tl.render(); }); };
  top.querySelector('[data-a=lay]').onclick = e => under(e.currentTarget, layouts()); top.querySelector('.mn').onclick = e => under(e.currentTarget, mainMenu());
  // ---- panels
  const L = el('div', '', ''); L.id = 'dlibw'; const h = el('div', '', `<b>Player</b><span class="sp"></span><button title="Player menu" aria-label="Player menu">${ico('menu', 16)}</button>`); h.id = 'dplh'; const p = el('div', '', `<span class="tc"><b>00:00:00:00</b><i></i></span><button class="pl" aria-label="Play or pause"></button><span class="rgt"><button data-p="cam" title="Save this picture">${ico('cam', 17)}</button><button data-p="ratio" class="tx">Ratio</button><button data-p="full" title="Full screen">${ico('full', 17)}</button></span>`); p.id = 'dpb'; const t = el('div', '', '<div class="dt-bar"></div><div class="dt-b"></div>'); t.id = 'dtl';
  const s = ['v1', 'v2', 'h1'].map(k => { const q = el('div', 'dsp ' + k); q.dataset.k = k; q.addEventListener('pointerdown', drag); return q; }); main.append(L, h, p, t, ...s); apply();
  E.tc = p.querySelector('.tc b'); E.td = p.querySelector('.tc i'); E.pl = p.querySelector('.pl'); E.pl.onclick = () => player.toggle(); p.querySelector('[data-p=full]').onclick = A.full; p.querySelector('[data-p=cam]').onclick = () => saveStill('png'); p.querySelector('[data-p=ratio]').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); popup(ratios(), r.left - 40, r.top - 330); };
  h.querySelector('button').onclick = e => under(e.currentTarget, [['Save this picture', 'Ctrl Shift E', () => saveStill('png')], ['Background', '', () => runTool('canvas', 'ok')], ['Ratio', '', ratios()], null, ['Full screen', 'Ctrl Shift F', A.full]]);
  lib.initLib(L, { home: o.home, menu: popup }); E.bar = t.querySelector('.dt-bar');
  tl.initDeskTimeline(t.querySelector('.dt-b'), { toast, onTrans: id => { ops.choose([id]); lib.show('transitions'); }, onCover: openCover, onMenu: clipMenu, onMark: markMenu, dragKind: lib.dragKind, onDrop: async (id, files, at) => { if (id) return ops.addMedia(id, at.t, at.lane, at.fresh ? 99 : at.r); if (files.length) { let q = at.t; for (const m of await lib.addFiles(files)) { const n = await ops.addMedia(m, q, at.lane, at.fresh ? 99 : at.r); const it = findItem(n); if (it) q += ops.lenOf(it); } } } });
  new ResizeObserver(() => { if (isDesk()) player.fit(); }).observe($('stage')); hooks.empty = q => { if (isDesk()) details(q); else return old(q); };
  initKeys(A, () => isDesk() && !$('editor').classList.contains('hide') && !document.querySelector('#covpage,#xscreen.on,#dwin,#modal.on'));
  ops.gapReady().catch(() => {}); on(heard); PC.addEventListener('change', () => { const q = $('panel'); if (!isDesk() && q.classList.contains('empty')) { q.className = ''; q.innerHTML = ''; } if (isDesk() && S.P) { if (!S.sel) emptyPanel(); lib.show(); tl.render(); drawBar(); } });
}
function old(q) { q.innerHTML = ''; }
function rename() { const b = E.name, i = el('input'); i.value = S.P.name; i.maxLength = 60; b.replaceWith(i); i.focus(); i.select(); let done = false; const end = ok => { if (done) return; done = true; const v = i.value.trim(); i.replaceWith(b); if (ok && v && v !== S.P.name) change(P => { P.name = v; }); }; i.onblur = () => end(true); i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); }; }

let lastBar = '';
function heard(w) {
  if (!S.P || !isDesk()) return;
  if (w === 'time') { E.tc.textContent = tl.tm(S.t); tl.tick(); keyBtn(); return; } if (w === 'play') { E.pl.innerHTML = ico(player.isPlaying() ? 'pause' : 'play', 22); return; } if (w === 'strip') return tl.paint(true); if (w === 'lib') return;
  if (w === 'desk') { drawBar(); return; } if (w === 'live') { E.td.textContent = tl.tm(fullDur(S.P)); return; }
  E.name.textContent = S.P.name; E.td.textContent = tl.tm(fullDur(S.P)); E.tc.textContent = tl.tm(S.t); if (w === 'edit' || w === 'project') { saved = Date.now(); clearTimeout(E.st); E.st = setTimeout(() => { E.sv.textContent = 'Auto saved: ' + new Date(saved).toTimeString().slice(0, 8); }, 1000); }
  if (w === 'project') { E.pl.innerHTML = ico('play', 22); requestAnimationFrame(() => { tl.firstFit(); player.fit(); }); } tl.render(); lastBar = ''; drawBar(); lib.follow(w); if (!S.sel && w !== 'select' && $('panel').classList.contains('empty')) emptyPanel();
}

// ---------- sizes ----------
function apply() { main.style.setProperty('--dl', size.l + '%'); main.style.setProperty('--dr', size.r + '%'); main.style.setProperty('--dt', size.t + '%'); }
function keepSize() { try { localStorage.setItem(KEY, JSON.stringify(size)); } catch { /* private window */ } }
function drag(e) { const k = e.currentTarget.dataset.k, r = main.getBoundingClientRect(); e.preventDefault(); const mv = v => { const x = (v.clientX - r.left) / r.width * 100, y = (v.clientY - r.top) / r.height * 100; if (k === 'v1') size.l = Math.max(24, Math.min(98 - size.r - 18, x)); if (k === 'v2') size.r = Math.max(18, Math.min(98 - size.l - 18, 100 - x)); if (k === 'h1') size.t = Math.max(18, Math.min(68, 100 - y)); apply(); }, up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); keepSize(); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); }
const lay = (l, r, t) => () => { size = { l, r, t }; apply(); keepSize(); };
const layouts = () => [['Default', '', lay(DEF.l, DEF.r, DEF.t)], ['Media', '', lay(54, 20, 33)], ['Settings', '', lay(30, 38, 33)], ['Big player', '', lay(28, 22, 26)], ['Big timeline', '', lay(40, 24, 52)], null, ['Reset current layout', '', lay(DEF.l, DEF.r, DEF.t)]];
const ratios = () => [['original', 'Original'], ...Object.keys(RATIOS).filter(k => k !== 'original').map(k => [k, k === '5.8' ? '5.8″ phone' : k])].map(([k, n]) => [n, '', () => { change(P => { P.ratio = k; }); player.fit(); }, { on: S.P.ratio === k }]).concat([null, ['Custom…', '', () => runTool('ratio', 'ok'), { on: S.P.ratio === 'custom' }]]);

// ---------- menus ----------
function mainMenu() {
  return [['File', '', [['Import', 'Ctrl I', A.importFiles], ['Import captions', '', () => lib.show('captions', 'Captions file')], ['Save now', '', async () => { await saveNow(); toast('Saved on this computer'); }], ['Export', 'Ctrl E', E.exp]]],
    ['Edit', '', [['Undo', 'Ctrl Z', undo, { off: !S.undo.length }], ['Redo', 'Ctrl Shift Z', redo, { off: !S.redo.length }], null, ['Copy', 'Ctrl C', ops.copy], ['Cut', 'Ctrl X', ops.cut], ['Paste', 'Ctrl V', () => ops.paste(), { off: !ops.hasClip() }], ['Delete', 'Del', () => ops.remove()], null, ['Select all', 'Ctrl A', ops.chooseAll]]],
    ['Layout', '', layouts()], ['Help', '', [['Shortcuts', 'Ctrl /', () => showKeys(A)], ['www.myrosebd.com', '', () => window.open('https://www.myrosebd.com/', '_blank', 'noopener')]]], null, ['Rename the project', '', rename], ['Back to home page', '', () => E.home()]];
}
function clipMenu(e, id, t) {
  if (!id) return popup([['Paste', 'Ctrl V', () => ops.paste(t), { off: !ops.hasClip() }], null, ['Close all gaps', '', () => ops.closeGaps()], ['Organize tracks', '', tl.tidy], null, ['Select', '', [['Everything', 'Ctrl A', ops.chooseAll], ['To the left', '[', () => ops.chooseSide(-1)], ['To the right', ']', () => ops.chooseSide(1)]]], ['Marker here', 'M', () => ops.marker(t)], ['Zoom to fit', 'Shift Z', tl.fitAll]], e.clientX, e.clientY);
  const it = findItem(id), k = ops.kindOf(id), many = ops.chosen().length > 1; if (!it) return;
  if (it.lk) return popup([['Unlock', '', () => ops.flag('lk', [id], false)]], e.clientX, e.clientY); if (it.gap) return popup([['Close gap', 'Del', () => ops.closeGaps(id)], ['Close all gaps', '', () => ops.closeGaps()]], e.clientX, e.clientY);
  const vid = it.type === 'video', pic = k === 'clip' || k === 'overlay', L = [['Copy', 'Ctrl C', ops.copy], ['Cut', 'Ctrl X', ops.cut], ['Copy attributes', 'Ctrl Shift C', ops.copyLook], ['Paste attributes', 'Ctrl Shift V', ops.pasteLook, { off: !ops.hasLook() }], ['Duplicate', 'Ctrl D', ops.duplicate], ['Delete', 'Del', () => ops.remove()], null,
    ['Edit', '', [['Split', 'Ctrl B', () => ops.split()], ['Delete left', 'Q', () => ops.trimTo(-1)], ['Delete right', 'W', () => ops.trimTo(1)], ...(pic ? [['Crop', '', () => runTool('crop', 'ok')], ['Mirror', 'Shift R', mirror], ['Rotate 90°', 'R', rotate]] : []), ...(vid ? [['Reverse', '', () => runTool('reverse', 'ok')]] : []), ...(vid && k === 'clip' ? [['Freeze', '', () => runTool('freeze', 'ok')]] : []), ['Speed', 'Ctrl R', () => runTool('speed', 'ok'), { off: k === 'text' }]]],
    ['More tools', '', toolsFor(S.sel).filter(x => !['split', 'delete', 'duplicate', 'moveL', 'moveR'].includes(x[0])).map(x => [x[2], '', () => runTool(x[0], x[3]), { on: !!x[4], soon: x[3] !== 'ok' }]), { off: many }], ['AI video', '', null, { soon: 1 }], ['AI extend', '', null, { soon: 1 }]];
  if (vid) L.push(null, ['Split scenes', '', splitScenes], ['Edit by text', '', () => lib.show('captions', 'Transcript')], ['Extract the sound', 'Ctrl Shift S', () => runTool('extract', 'ok')]); if (vid || k === 'audio') L.push(['Sync video and sound', '', syncSound, { off: ops.chosen().length !== 2 }]);
  L.push(null, it.sub ? ['Open the compound clip', '', openCompound] : ['Create compound clip', 'Alt G', compound, { off: !many }], ['Group', 'Ctrl G', ops.group, { off: !many }], ['Ungroup', 'Ctrl Shift G', ops.ungroup, { off: !it.grp }], null);
  if (k === 'clip') L.push(['Move to a layer', '', () => ops.mainToLayer(id, ops.startOf(it))]); if (k === 'overlay') L.push(['Move to the main track', '', () => ops.layerToMain(id, it.start)]); if (pic) L.push(['Replace clip', '', () => runTool('replace', 'ok')]);
  L.push(['Clip on', 'V', () => ops.flip('hd'), { on: !it.hd }], ['Lock', '', () => { ops.flag('lk', ops.chosen(), true); ops.clearChoice(); }]); popup(L, e.clientX, e.clientY);
}
function markMenu(i, e) { const m = (S.P.marks || [])[i]; if (!m) return; const set = f => change(P => f(P.marks[i], P)); popup([['Go here', '', () => player.seek(m.t)], ['Name…', '', () => win('Marker', 'mini', (b, close) => { b.innerHTML = `<input value="${esc(m.n || '')}" maxlength="40" aria-label="Name"><button class="btn-red">OK</button>`; const q = b.querySelector('input'), ok = () => { set(x => { x.n = q.value.trim(); }); close(); }; q.focus(); q.onkeydown = v => { if (v.key === 'Enter') ok(); }; b.querySelector('button').onclick = ok; })], ['Color', '', ['Red', 'Yellow', 'Green', 'Blue', 'Purple', 'White'].map((n, k) => [n, '', () => set(x => { x.c = ops.COLORS[k]; }), { on: m.c === ops.COLORS[k] }])], null, ['Delete', '', () => change(P => { P.marks.splice(i, 1); })], ['Delete all markers', '', () => change(P => { P.marks = []; })]], e.clientX, e.clientY); }

// ---------- the bar on top of the timeline ----------
function keyBtn() { const b = E.bar && E.bar.querySelector('[data-b=key]'); if (b) { const k = kfState(); b.classList.toggle('on', k === 'remove'); b.classList.toggle('off', !k); } }
function drawBar() {
  if (!E.bar || !S.P || E.hold) return; const it = selected(), k = S.sel && ops.kindOf(S.sel.id), pic = k === 'clip' || k === 'overlay', vid = pic && it && it.type === 'video', c = ops.cfg, key = [k, vid, it && it.id, S.undo.length > 0, S.redo.length > 0, tl.getMode(), JSON.stringify(c), linkOn(), Math.round(Math.log(tl.getPps()) * 50), ops.chosen().length].join(); if (key === lastBar) return; lastBar = key;
  const L = [['add', 'plus', 'Add to the timeline', e => under(e.currentTarget, [['Import', 'Ctrl I', A.importFiles], ['Text', 'T', () => runTool('addtext', 'ok')], ['Audio', '', () => lib.show('audio')], ['Sticker', '', () => lib.show('stickers')]])], 0, ['mode', tl.getMode() === 'cut' ? 'blade' : 'ptr', 'Select or split', e => under(e.currentTarget, [['Select', 'A', () => tl.setMode('sel'), { on: tl.getMode() !== 'cut' }], ['Split', 'B', () => tl.setMode('cut'), { on: tl.getMode() === 'cut' }], null, ['Select leftward', '[', () => ops.chooseSide(-1)], ['Select rightward', ']', () => ops.chooseSide(1)]]), 'dn'], ['undo', 'undo', 'Undo  Ctrl Z', undo, S.undo.length ? '' : 'off'], ['redo', 'redo', 'Redo  Ctrl Shift Z', redo, S.redo.length ? '' : 'off'], 0,
    ['split', 'split', 'Split  Ctrl B', () => ops.split()], ['dl', 'dl', 'Delete left  Q', () => ops.trimTo(-1)], ['dr', 'dr', 'Delete right  W', () => ops.trimTo(1)], ['del', 'del', 'Delete  Del', () => { if (!ops.remove()) runTool('endingoff', 'ok'); }, S.sel ? '' : 'off'], ['mark', 'mark', 'Marker  M', () => ops.marker()], ['key', 'auto', 'Keyframe  Shift Alt K', () => { const m = kfToggle(); if (m) toast(m); player.refresh(); }, kfState() === 'remove' ? 'on' : kfState() ? '' : 'off'],
    ...(pic ? [['crop', 'crop', 'Crop', () => runTool('crop', 'ok')], ['mir', 'mirror', 'Mirror  Shift R', mirror], ['rot', 'rotate', 'Rotate 90°  R', rotate]] : []), ...(vid ? [0, ['doc', 'doc', 'Edit by text', () => lib.show('captions', 'Transcript')], ['sc', 'scenes', 'Split scenes', splitScenes], ['ex', 'wave', 'Extract the sound  Ctrl Shift S', () => runTool('extract', 'ok')]] : []), ...(pic ? [['bg', 'bg', 'Remove background', () => runTool('removebg', 'ok')], ['hd', 'hd', 'Video quality', () => { lib.show('adjust', 'Video quality'); }]] : []),
    ...(it && S.sel.kind !== 'ending' ? [['more', 'more', 'More tools', e => under(e.currentTarget, toolsFor(S.sel).filter(x => !['split', 'delete', 'crop'].includes(x[0])).map(x => [x[2], '', () => runTool(x[0], x[3]), { on: !!x[4], soon: x[3] !== 'ok' }]))]] : [])];
  const R = [['mic', 'mic', 'Record voice', recordVoice], ['magnet', 'magnet', 'Main track magnet  P', () => A.flip('magnet'), c.magnet ? 'on' : ''], ['snap', 'snap', 'Auto snapping  N', () => A.flip('snap'), c.snap ? 'on' : ''], ['link', 'link', 'Linkage  ~', A.link, linkOn() ? 'on' : ''], ['axis', 'axis', 'Preview axis  S', () => A.flip('axis'), c.axis ? 'on' : ''], 0, ['fit', 'fit', 'Zoom to fit  Shift Z', tl.fitAll], ['zo', 'minus', 'Zoom out  Ctrl −', () => tl.zoom(1 / 1.3)]];
  E.bar.innerHTML = ''; const put = q => { if (!q) return E.bar.appendChild(el('i', 'dv')); const [id, ic, n, f, st = ''] = q, b = el('button', st === 'dn' ? 'dd' : st, ico(ic, 17) + (st === 'dn' ? ico('dn', 11) : '')); b.dataset.b = id; b.title = n; b.setAttribute('aria-label', n); b.onclick = e => { tl.axisOff(); f(e); }; E.bar.appendChild(b); }; L.forEach(put); if (ops.chosen().length > 1) E.bar.appendChild(el('span', 'ct', ops.chosen().length + ' selected')); E.bar.appendChild(el('span', 'sp')); R.forEach(put);
  const z = el('input'); z.type = 'range'; z.min = 0; z.max = 1000; const a = Math.log(1.5), w = Math.log(600) - a; z.value = (Math.log(tl.getPps()) - a) / w * 1000; z.setAttribute('aria-label', 'Zoom'); z.oninput = () => { tl.zoomAt(Math.exp(a + z.value / 1000 * w)); }; z.onpointerdown = () => { E.hold = true; }; z.onchange = () => { E.hold = false; lastBar = ''; drawBar(); }; E.bar.appendChild(z); put(['zi', 'plus', 'Zoom in  Ctrl +', () => tl.zoom(1.3)]);
}

// ---------- right side when nothing is chosen ----------
function details(p) {
  const P = S.P; if (!P) return; const [w, h] = canvasSize(P, 1080), n = P.clips.length + P.overlays.length, row = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`;
  p.innerHTML = `<div class="ph2"><span>Details</span></div><div class="pb dd-d">${row('Name', esc(P.name))}${row('Saved in', 'This computer (your browser)')}${row('Aspect ratio', P.ratio === 'original' ? 'Original' : P.ratio === 'custom' ? 'Custom' : esc(P.ratio))}${row('Resolution', w + ' × ' + h)}${row('Frame rate', '30 fps (24 to 60 in Export)')}${row('Color space', 'Rec. 709 SDR')}${row('Length', tl.tm(fullDur(P)))}${row('Clips', n)}${row('Background', P.bgMode === 'blur' ? 'Blur' : `<i style="background:${/^#[0-9a-f]{3,8}$/i.test(P.bg) ? P.bg : '#000'}"></i>`)}<div class="bt"><button data-x="canvas">Background</button><button data-x="ratio">Modify</button></div></div>`;
  p.querySelectorAll('[data-x]').forEach(b => { b.onclick = () => runTool(b.dataset.x, 'ok'); });
}
