// MY ROSE BD Editing — every tool button and its panel (sliders, chips) for clips, overlays, texts and sounds.
import { S, media, uid, change, snapshot, scheduleSave, emit, select, selected, layout, clipDur, totalDur, probeMedia, defaultClipFields, RATIOS } from './store.js';
import { FILTERS, EFFECTS, EFFECT_CATS, ANIMS, TEXT_ANIMS, TRANSITIONS, TRANS_CATS, COMBOS, MASKS } from './render.js';
import * as player from './player.js';
import { findBeats } from './audiomix.js';
import { cleanMediaFor } from './denoise.js';
import { TEXT_TEMPLATES } from './textplates.js';
import { animPanel } from './animpanel.js'; // 🔒 Dec 25 2026: clip animations
import { filterPanel } from './filterpanel.js';
import { effectPanel } from './effectpanel.js';
import { stickerPanel, proEdit } from './stickerpanel.js';
import { ccTransitionPanel } from './transpanel.js';
import { textFxPanel } from './textfxpanel.js'; // Dec 24 2026: CapCut-style Text effects + Text template // Dec 24 2026: CapCut transitions // Dec 24 2026: 15,000+ free stickers with search // Dec 24 2026: CapCut's effects (ccfx.js)
import { transitionDemo, animDemo, effectDemo, libDemo, startLibDemos } from './demos.js';
import { IN_CATS, OUT_CATS, COMBO_CATS, TEXT_CATS } from './animlib.js';
import { TAP_IN_CATS, TAP_OUT_CATS, TAP_LOOP_CATS, TAP_PART_CATS } from './textanimpro.js'; // Dec 24 2026: PRO text animations
import { tapDemo } from './tapdemo.js';
import { editCaptions } from './capedit.js';
import { musicList } from './musicpanel.js';
import { autoCaptionPanel, toggleHighlight, splitCaption } from './autocaption.js'; // Dec 24 2026: free auto captions
import { kfShift } from './keyframes.js';
import { textEditor } from './textpanel.js'; // Dec 24 2026: one CapCut-style text editor (Text · Bubble · Effects · Animation · Voice)
import { openCover } from './coverpage.js';
import { ratioPanel } from './ratiopanel.js';
import { VISION_ACTIONS } from './visiontools.js';
import { lanesOf, keepLanes, toLane, LANE_KINDS } from './lanes.js'; import { draftFx } from './fxpiece.js'; // 🔒 Dec 26 2026 15:42
import * as multi from './multi.js'; // 🔒 Dec 26 2026 15:53: Select, Copy, Paste, Group, Graphs on the phone
import { clipPanel } from './clippanel.js'; // 🔒 Dec 25 2026 11:25: Video · Audio · Speed · Animation · Adjust
import { soundOf } from './soundchain.js';
import { hasCurve, cutCurve, usedAt, srcOf, timeAt } from './speedcurve.js';
import { ENDING_TOOLS, ENDING_ACTIONS } from './ending.js';
import { AFX, fxMediaFor } from './audiofx.js';
import { soundsPage, sfxPanel, sfxInto, recordPanel, rightsPanel, extractPick } from './audiopage.js'; // 🔒 Dec 26 2026
import { autoCut } from './autocut.js';
import { openDraw } from './draw.js';
import { userKey, transcribe, speak, VOICES } from './aikey.js';
import { analyze as stabAnalyze } from './stabilize.js';

export const toast = (msg, ms = 2200) => { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), ms); };
const NEXT_MSG = 'This tool comes in the next update';
const SOON_MSG = 'Coming soon';

// ---------- panel helpers ----------
const panel = () => document.getElementById('panel');
let panelId = '', libId = '';
// 🔒 Dec 25 2026 16:20 (owner: the computer like his PC app): on a computer the things to choose from open top left (desk.js),
// the settings of the chosen clip stay at the right. Phone and the cover page: as before.
const LIB = new Set(['filters', 'effects', 'transition', 'textfx', 'texttpl', 'stickers', 'captions', 'audio', 'tts', 'capedit', 'translate', 'desklib']);
const libHost = id => (LIB.has(id) && window.matchMedia('(min-width:900px)').matches && !document.getElementById('covpage') ? document.getElementById('dlib') : null);
export function openPanel(id, title, build) {
  const lib = libHost(id); if (lib) libId = id; else panelId = id;
  const p = lib || panel(); p.classList.remove('empty');
  p.innerHTML = `<div class="ph2"><span>${title}</span><div class="sp"></div><button class="ok" aria-label="Done">✓</button></div><div class="pb"></div>`;
  p.querySelector('.ok').onclick = closePanel;
  build(p.querySelector('.pb'));
  p.classList.add('on'); if (lib) emit('lib');
}
export function closePanel() {
  panelId = '';
  const p = panel();
  if (window.matchMedia('(min-width:900px)').matches) { emptyPanel(); return; }
  p.classList.remove('on'); p.innerHTML = '';
}
export const hooks = {}; // desk.js: what the computer shows at the right when nothing is chosen
export function emptyPanel() {
  const p = panel(); p.classList.add('empty', 'on');
  if (hooks.empty && !p.closest('#covpage')) return hooks.empty(p);
  p.innerHTML = '<div class="ph2"><span>Properties</span></div><div class="pb note">Tap a clip, text or sound on the timeline to see its settings here. Add media, text and music from the left.</div>';
}
export const currentPanel = () => panelId;
export const panelIs = id => panelId === id || libId === id;

function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
// live slider: one undo step per drag
export function slider(body, label, get, set, o = {}) {
  const box = el('div', 'ctl');
  const fmt = o.fmt || (v => (+v).toFixed(o.dec ?? 2));
  box.innerHTML = `<div class="lab">${label}<span></span></div><input type="range" min="${o.min ?? 0}" max="${o.max ?? 1}" step="${o.step ?? 0.01}">`;
  const r = box.querySelector('input'), sp = box.querySelector('span');
  r.value = get(); sp.textContent = fmt(r.value);
  let snapped = false;
  r.addEventListener('input', () => { if (!snapped) { snapshot(); snapped = true; } set(+r.value); sp.textContent = fmt(r.value); player.refresh(); emit('live'); });
  r.addEventListener('change', () => { snapped = false; S.P.updated = Date.now(); scheduleSave(); emit('edit'); });
  body.appendChild(box); return r;
}
export function chips(body, label, opts, get, set, o = {}) {
  const box = el('div', 'ctl'); if (label) box.appendChild(el('div', 'lab', label));
  const c = el('div', 'chips');
  const draw = () => { c.innerHTML = ''; for (const [k, v] of Object.entries(opts)) { const b = el('button', get() === k ? 'a' : '', v); b.onclick = () => { change(() => set(k)); draw(); if (o.after) o.after(k); }; c.appendChild(b); } };
  draw(); box.appendChild(c); body.appendChild(box); return draw;
}
function buttons(body, list) {
  const r = el('div', 'prow ctl');
  for (const [txt, fn, cls] of list) { const b = el('button', cls || 'btn-line', txt); b.onclick = fn; r.appendChild(b); }
  body.appendChild(r);
}
function colors(body, label, list, get, set) {
  const box = el('div', 'ctl'); box.appendChild(el('div', 'lab', label));
  const c = el('div', 'colors');
  const draw = () => { c.innerHTML = ''; for (const col of list) { const b = el('button', get() === col ? 'a' : ''); b.style.background = col || 'repeating-linear-gradient(45deg,#ddd 0 4px,#fff 4px 8px)'; b.title = col || 'none'; b.onclick = () => { change(() => set(col)); draw(); }; c.appendChild(b); } };
  draw(); box.appendChild(c); body.appendChild(box);
}
const note = (body, t) => body.appendChild(el('p', 'note ctl', t));
// CapCut-style picker: category tabs on top, "Apply to all", then a grid of tiles with "None" first
let applyAllOn = false;
function catTiles(b, cats, get, set, o = {}) {
  const wrap = el('div', '');
  const names = Object.keys(cats);
  let cur = o.startCat && names.includes(o.startCat) ? o.startCat : names[0];
  const tabs = el('div', 'ctabs'), grid = el('div', 'tiles t4');
  const drawTabs = () => { tabs.innerHTML = ''; for (const n of names) { const t = el('button', n === cur ? 'a' : '', n); t.onclick = () => { cur = n; drawTabs(); drawGrid(); }; tabs.appendChild(t); } };
  const drawGrid = () => {
    grid.innerHTML = '';
    const items = { none: 'None', ...cats[cur] };
    for (const [k, n] of Object.entries(items)) {
      const dm = k !== 'none' && o.demo ? o.demo(k) : '';
      const bt = el('button', get() === k ? 'a' : '', `<div class="sw${dm ? ' dmw' : ''}" ${o.thumbStyle ? `style="${k === 'none' ? '' : o.thumbStyle(k)}"` : ''}>${k === 'none' ? '⊘' : (dm || (o.icon ? o.icon(k) : ''))}</div>${n}`);
      bt.onclick = () => { change(() => { set(k); if (applyAllOn && o.all) o.all(k); }); drawGrid(); player.refresh(); if (o.preview && k !== 'none') o.preview(k); };
      grid.appendChild(bt);
    }
    startLibDemos(grid);
  };
  wrap.appendChild(tabs);
  if (o.all) {
    const ck = el('label', 'ckrow', `<input type="checkbox" ${applyAllOn ? 'checked' : ''}> Apply to all`);
    ck.querySelector('input').onchange = e => { applyAllOn = e.target.checked; if (applyAllOn) { change(() => o.all(get())); toast('Applied to all clips'); } };
    wrap.appendChild(ck);
  }
  wrap.appendChild(grid); b.appendChild(wrap);
  drawTabs(); drawGrid();
}
// tab bar inside one panel (e.g. Filters | Adjust)
function panelTabs(b, tabs, start) {
  const bar = el('div', 'ptabs'), body = el('div', '');
  let cur = typeof start === 'string' && tabs[start] ? start : Object.keys(tabs)[0];
  const draw = () => { bar.innerHTML = ''; for (const n of Object.keys(tabs)) { const t = el('button', n === cur ? 'a' : '', n); t.onclick = () => { cur = n; draw(); }; bar.appendChild(t); } body.innerHTML = ''; tabs[cur](body); };
  b.appendChild(bar); b.appendChild(body); draw();
}
const FILTER_CATS = (() => { const c = {}; for (const [k, f] of Object.entries(FILTERS)) if (f.c) (c[f.c] = c[f.c] || {})[k] = f.n; return c; })();
const EFX_ICON = { slowzoom: '🔍', zoomout: '🔎', pulse: '💓', beatzoom: '🥁', shake: '📳', mirror: '🪞', flash: '⚡', roseglow: '🌹', neonfx: '💡', sparkle: '✨', vignette: '◉', snow: '❄', hearts: '❤', confetti: '🎊', stars: '⭐', glitch: '▤', rgb: '🌈', vhs: '📼', oldfilm: '🎞', bwflash: '◐', letterbox: '🎬', dream: '☁', blurin: '◌' };
const TR_ICON = { fade: '◐', black: '●', white: '○', blur: '◌', slideL: '⇠', slideR: '⇢', slideU: '⇡', slideD: '⇣', zoom: '⊕', zoomout: '⊖', spin: '↻', wipe: '▶', wipeL: '◀', wipeU: '▲', circle: '◯', diamond: '◇', heart: '♡', blinds: '☰', glitch: '▤', flashzoom: '⚡' };
const AN_ICON = { fade: '◐', zoomin: '⊕', zoomout: '⊖', slideL: '⇠', slideR: '⇢', slideU: '⇡', slideD: '⇣', spin: '↻', pop: '✸', type: '⌨', rock: '〰', bounce: '⤒', breathe: '◎', swing: '⤾', float: '☁', wobble: '≈' };

const SW = ['#ffffff', '#000000', '#e11d48', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#f97316', '#ec4899', '#14b8a6', '#6b7280', '#7f1d1d'];

// ---------- pick files ----------
export function pickFiles(input, multiple) {
  return new Promise(res => {
    const f = document.getElementById(input);
    f.value = ''; f.onchange = () => res([...f.files]); f.click();
  });
}
export async function addMediaFiles(files, where = 'end') {
  if (!files.length) return;
  toast('Opening the file…', 1500);
  const ms = [];
  for (const f of files) { try { const m = await probeMedia(f, f.name); if (m.kind !== 'audio') ms.push(m); } catch (e) {} }
  if (!ms.length) { toast('Could not open this file'); return; }
  change(P => {
    let at = P.clips.length;
    if (where === 'after' && S.sel && S.sel.kind === 'clip') at = P.clips.findIndex(c => c.id === S.sel.id) + 1;
    for (const m of ms) P.clips.splice(at++, 0, newClip(m));
  }, 'project');
}
export function newClip(m) {
  return { id: uid(), media: m.id, type: m.kind, in: 0, out: m.kind === 'image' ? 3 : Math.max(0.1, m.dur || 3), ...defaultClipFields() };
}

// ---------- tool lists ----------
// [id, icon, label, state]  state: ok | next | soon
const AI_SOON = [['aivideo', '▶', 'AI video'], ['aiexpand', '⤢', 'AI expand'], ['airemix', '✎', 'AI remix'], ['aiextend', '][', 'AI extend'], ['lipsync', '◡', 'Lip sync'], ['eyecontact', '◉', 'Eye contact'], ['relight', '☀', 'Relight'], ['aiquality', 'HD', 'AI quality'], ['airemove', '⌫', 'AI remove'], ['camtrack', '⌖', 'Camera tracking']].map(x => [...x, 'soon']);
const NEXT_V = [['removebg', '◎', 'Remove BG'], ['retouch', '☺', 'Retouch'], ['stabilize', '⌸', 'Stabilize'], ['reframe', '⬚', 'Auto reframe'], ['noise', '∿', 'Reduce noise'], ['isolate', '🎙', 'Isolate voice'], ['enhvoice', '✦', 'Enhance voice'], ['audiofx', '⟳', 'Audio effects'], ['motionblur', '≋', 'Motion blur']].map(x => [...x, 'next']);

export const ADD_TOOLS = [
  ['edit', '✂', 'Edit'], ['audio', '♫', 'Audio'], ['text', 'T', 'Text'], ['alleffects', '✦', 'Effects'], ['overlay', '◫', 'Overlay'],
  ['captions', '☰', 'Captions'], ['allfilters', '❖', 'Filters'], ['alladjust', '◐', 'Adjust'], ['stickers', '☺', 'Stickers'],
  ['genmedia', '✚', 'Generate media', 'soon'], ['avatar', '☻', 'AI avatar', 'soon'], ['ratio', '▭', 'Aspect ratio'], ['canvas', '◧', 'Background'],
  ['media', '＋', 'Add media'], ['autocut', '⚡', 'Auto cut'], ['tts', '♪', 'Text to voice'],
].map(x => [x[0], x[1], x[2], x[3] || 'ok']);

const VB = { noise: ['noise', '∿', 'Reduce noise', 'noise'], isolate: ['isolate', '🎙', 'Isolate voice', 'isolate'], enhvoice: ['enhvoice', '✦', 'Enhance voice', 'enhance'] };
const voiceBtns = (it, ks) => ks.map(k => { const [id, ic, n, m] = VB[k]; return [id, ic, n, 'ok', !!soundOf(it)[{ noise: 'noise', isolate: 'iso', enhance: 'enh' }[m]]]; });
function clipTools(it, overlay) {
  const img = it.type === 'image';
  const ok = (...x) => [...x, 'ok'], nx = (...x) => [...x, 'next'], sn = (...x) => [...x, 'soon'];
  const t = [ok('split', '✂', 'Split')];
  if (!img) t.push(ok('volume', '🔊', 'Volume')); else t.push(ok('duration', '⏱', 'Duration'));
  t.push(ok('anim', '➚', 'Animations'), ok('effects', '✦', 'Effects'), ok('delete', '🗑', 'Delete'));
  if (!img) t.push(ok('speed', '⇆', 'Speed'), ok('beats', '⚑', 'Beats'));
  t.push(sn('aivideo', '▶', 'AI video'), ok('crop', '⌗', 'Crop'), ok('duplicate', '⧉', 'Duplicate'), ok('replace', '⇄', 'Replace'));
  if (!overlay) t.push(ok('tooverlay', '◫', 'Overlay'));
  t.push(ok('adjust', '◐', 'Adjust'), ok('filters', '❖', 'Filters'), ['retouch', '☺', 'Retouch', 'ok', !!(it.vis && ['retouch', 'skin', 'face', 'mk', 'body', 'bman', 'hair', 'man'].some(k => it.vis[k]))], ok('aiquality', 'HD', 'Video quality'), ['removebg', '◎', 'Remove BG', 'ok', !!(it.vis && (it.vis.cut || it.vis.blur))], ['airemove', '⌫', 'AI remove', 'ok', !!(it.vis && it.vis.rm)],
    sn('aiexpand', '⤢', 'AI expand'), sn('airemix', '✎', 'AI remix'), sn('aiextend', '][', 'AI extend'), sn('eyecontact', '◉', 'Eye contact'), ['relight', '☀', 'Relight', 'ok', !!(it.vis && it.vis.light)],
    ok('opacity', '◌', 'Opacity'), ['motionblur', '≋', 'Motion blur', 'ok', (it.mblur || 0) > 0.01], sn('lipsync', '◡', 'Lip sync'), ok('transform', '⤡', 'Transform'), ['reframe', '⬚', 'Auto reframe', 'ok', !!(it.vis && it.vis.reframe)]);
  if (!img) t.push(['stabilize', '⌸', 'Stabilize', 'ok', !!it.stab]);
  t.push(['aimove', '➹', 'AI movement', 'ok', !!it.cmv]); if (!img) t.push(['camtrack', '⌖', 'Camera tracking', 'ok', !!it.cam], ['flicker', '◐', 'Remove flickers', 'ok', !!(it.flk && it.flk.on)]); if (overlay) t.push(['track', '⌖', 'Tracking', 'ok', !!it.trk]);
  if (!img) t.push(ok('tts', '♪', 'Audio generator'), ok('extract', '♫', 'Extract audio'), ...voiceBtns(it, ['isolate', 'noise']), ['audiofx', '⟳', 'Audio effects', 'ok', !!soundOf(it).fx], ...voiceBtns(it, ['enhvoice']), ok('translate', '文', 'Translate'));
  if (!img && !overlay) t.push(ok('freeze', '❚❚', 'Freeze'));
  if (!img) t.push(ok('reverse', '⟲', 'Reverse'));
  t.push(ok('mask', '▣', 'Mask'));
  if (!overlay) t.push(ok('transition', '⋈', 'Transition'), ok('moveL', '◀', 'Move left'), ok('moveR', '▶', 'Move right'));
  else t.push(ok('tomain', '▬', 'Main track'), ok('layerup', '⬆', 'Layer up'), ok('layerdown', '⬇', 'Layer down'));
  return t;
}
let group = null; // 'text' = the Text button's own bar
export const getGroup = () => group;
export function setGroup(g) { group = g; emit('select'); }
const TEXT_GROUP = [['addtext', 'A+', 'Add text', 'ok'], ['captions', 'CC', 'Auto Captions', 'ok'], ['textfx', '✦', 'Text effects', 'ok'], ['texttpl', '▤', 'Text template', 'ok'], ['stickers', '☺', 'Stickers', 'ok'], ['draw', '✎', 'Draw', 'ok'], ['aitext', '✦', 'AI text FX', 'soon']];
const AUDIO_GROUP = [['extractpick', '♫', 'Extract', 'ok'], ['sounds', '♫', 'Sounds', 'ok'], ['sfx', '✦', 'Sound FX', 'ok'], ['record', '🎙', 'Record', 'ok'], ['tts', '♪', 'Text to audio', 'ok'], ['rights', '©', 'Copyright', 'ok']];
export const toolsFor = sel => multi.withMulti(toolsOf(sel), sel, selected(), ADD_TOOLS); // 🔒 Dec 26 2026 15:53: multi.js
function toolsOf(sel) {
  if (!sel && group === 'retouch') group = null;
  if (sel && sel.kind === 'ending') return ENDING_TOOLS;
  const it = selected();
  if ((!sel || !it) && group === 'text') return TEXT_GROUP;
  if ((!sel || !it) && group === 'audio') return AUDIO_GROUP;
  if (!sel || !it) return ADD_TOOLS;
  if (group === 'retouch' && (sel.kind === 'clip' || sel.kind === 'overlay')) { const v = it.vis || {}, on = (...k) => k.some(q => v[q] && Object.keys(v[q]).length); return [['rface', '☺', 'Face', 'ok', on('skin', 'face', 'mk', 'man')], ['rbody', '♟', 'Body', 'ok', on('body', 'bman')], ['rhair', '〰', 'Hair', 'ok', !!v.hair]]; }
  if (sel.kind === 'clip') return clipTools(it, false);
  if (sel.kind === 'overlay') return clipTools(it, true);
  if (sel.kind === 'fx') return [[it.fxk === 'effect' ? 'fxreplace' : 'fxedit', '⇄', it.fxk === 'adjust' ? 'Adjust' : 'Replace'], ['split', '✂', 'Split'], ['duplicate', '⧉', 'Duplicate'], ['fxobject', '◎', 'Object'], ['delete', '🗑', 'Delete'], ['laneup', '⬆', 'Lane up'], ['lanedown', '⬇', 'Lane down']].map(x => [...x, 'ok']);
  if (sel.kind === 'text') {
    if (it.kind === 'sticker') return [...(it.pro ? [['pedit', '✎', 'Edit']] : []), ['tsize', '⤡', 'Size'], ['track', '⌖', 'Tracking'], ['anim', '➚', 'Animation'], ['split', '✂', 'Split'], ['duplicate', '⧉', 'Duplicate'], ['delete', '🗑', 'Delete']].map(x => [...x, 'ok']);
    if (it.caption) return [['split', '✂', 'Split'], ['tedit', 'Aa', 'Style'], ['capedit', '☰', 'Edit captions'], ['duplicate', '⧉', 'Duplicate'], ['delete', '🗑', 'Delete'], ['caphl', '✦', 'Highlight']].map(x => [...x, 'ok']);
    return [['tedit', '✎', 'Edit'], ['textfx', '✦', 'Effects'], ['tstyle', 'Aa', 'Styles'], ['tfont', 'F', 'Fonts'], ['tsize', '⤡', 'Size'], ['tanim', '➚', 'Animations'], ['track', '⌖', 'Tracking'], ['split', '✂', 'Split'], ['duplicate', '⧉', 'Duplicate'], ['delete', '🗑', 'Delete']].map(x => [...x, 'ok']);
  }
  if (sel.kind === 'audio') return [['split', '✂', 'Split'], ['volume', '🔊', 'Volume'], ['speed', '⇆', 'Speed'], ['beats', '⚑', 'Beats'], ['duplicate', '⧉', 'Duplicate'], ['delete', '🗑', 'Delete']].map(x => [...x, 'ok']).concat(voiceBtns(it, ['noise', 'isolate', 'enhvoice']), [['audiofx', '⟳', 'Audio effects', 'ok', !!soundOf(it).fx]]);
  return ADD_TOOLS;
}

// ---------- run a tool ----------
export async function runTool(id, state) {
  if (state === 'next') return toast(NEXT_MSG);
  if (state === 'soon') return toast(SOON_MSG);
  if (id !== 'endingoff' && S.t > totalDur(S.P)) player.seek(Math.max(0, totalDur(S.P) - 0.05)); // nothing is added after the ending
  const it = selected(), P = S.P;
  const A = ACTIONS[id] || multi.RUN[id];
  if (A) return A(it, P);
}
/** a tool on an item that is not in the timeline's lists (cover page) */
export const runOn = (id, it) => ACTIONS[id] && ACTIONS[id](it);
const listName = k => ({ clip: 'clips', overlay: 'overlays', text: 'texts', audio: 'audios', fx: 'fxs' }[k]);
function startOf(it) { if (S.sel.kind === 'clip') { const l = layout(S.P).find(x => x.clip.id === it.id); return l ? l.start : 0; } return it.start || 0; }

function newFx(kind) { const L = layout(S.P); if (!L.length) return toast('Add a video or photo first'); if (S.sel) select(null); fxPanel(draftFx(kind)); }
function fxPanel(it) { const play = () => previewPart(it.start, Math.min(2.5, clipDur(it))); if (it.fxk === 'effect') effectPanel(it, { preview: play }); else filterPanel(it, it.fxk === 'filter' ? 'Filters' : 'Adjust'); }
/** one lane towards the video (-1) or away from it (1); further away = in front */
function shiftLane(it, d) { const now = lanesOf(S.P).at.get(it.id) || 0, busy = now + d; if (busy < 0) return toast('This is the first lane'); change(P => { keepLanes(P); const len = x => (x.dur ?? clipDur(x)), hit = LANE_KINDS.flatMap(([, l]) => P[l] || []).filter(x => x.id !== it.id && x.ly === busy && x.start < it.start + len(it) && x.start + len(x) > it.start); hit.forEach(x => { x.ly = now; }); it.ly = busy; toLane(P, it.id, busy); }, 'project'); player.refresh(); toast(d > 0 ? 'Moved one lane down (in front)' : 'Moved one lane up (behind)'); }
const ACTIONS = {
  ...VISION_ACTIONS, ...ENDING_ACTIONS,
  // 🔒 Dec 25 2026 (owner 13:00): the rows of panelmore.js
  ...Object.fromEntries([['airemove', 'v-rm'], ['relight', 'v-light'], ['aimove', 'v-cmv'], ['camtrack', 'v-cam'], ['flicker', 'v-flk']].map(([k, r]) => [k, it => it && import('./clippanel.js').then(m => m.clipPanel(it, 'Video', 'Basic', r))])),
  ...Object.fromEntries([['rface', 'Face'], ['rbody', 'Body'], ['rhair', 'Hair']].map(([k, p]) => [k, it => it && Promise.all([import('./clippanel.js'), import('./retouchpanel.js')]).then(([m, r]) => { r.openRetouch(p); m.clipPanel(it, 'Video', 'Retouch'); })])),
  track: it => it && import('./panelmore.js').then(m => m.trackPanel(it)),
  audiofx(it) {
    if (!it || !it.media) return;
    openPanel('audiofx', 'Audio effects', b => {
      const grid = el('div', 'tiles t4');
      const cur = it.denoise && String(it.voiceMode || '').startsWith('fx:') ? it.voiceMode.slice(3) : 'none';
      for (const k of ['none', ...Object.keys(AFX)]) {
        const bt = el('button', k === cur ? 'a' : '', `<div class="sw" style="font-size:22px">${{ none: '⊘', robot: '🤖', chipmunk: '🐿', deep: '🔉', echo: '〰', hall: '⛪', telephone: '☎', radio: '📻', megaphone: '📢', underwater: '🌊', vibrato: '〽', monster: '👹', girl: '🎀' }[k]}</div>${k === 'none' ? 'None' : AFX[k]}`);
        bt.onclick = async () => {
          if (k === 'none') { change(() => { if (String(it.voiceMode || '').startsWith('fx:')) it.denoise = false; }); player.refresh(); ACTIONS.audiofx(it); return toast('Original sound'); }
          const m = media.get(it.media); if (!m || m.kind === 'image') return toast('This clip has no sound');
          toast(AFX[k] + ': working…', 30000);
          const id = await fxMediaFor(it.media, k).catch(() => null);
          if (!id) return toast('No sound found in this clip');
          change(() => { it.denoise = true; it.voiceMode = 'fx:' + k; it.cleanMedia = id; }); player.refresh();
          toast(AFX[k] + ' on'); ACTIONS.audiofx(it);
          const [a, b2] = itemSpan(it); previewPart(a, Math.min(4, b2 - a));
        };
        grid.appendChild(bt);
      }
      b.appendChild(grid); note(b, 'Changes the voice, not the length. It does not work together with Reduce noise: the last one you choose stays.');
    });
  },
  async autocut() {
    if (!S.P.clips.some(c => c.type !== 'image')) return toast('Add a video first');
    toast('Looking for silent parts…', 30000);
    const r = await autoCut(S.P).catch(() => null);
    if (!r || r.removed < 0.2) return toast('No silent parts to cut');
    change(P => { P.clips = r.clips; }, 'project'); player.refresh();
    toast(`${Math.round(r.removed).toLocaleString('en-US')} s of silence cut. Undo brings it back`, 4000);
  },
  draw() { openDraw(); },
  translate() { return import('./translate.js').then(m => m.translatePanel()); }, // Dec 24 2026
  async stabilize(it) {
    if (!it || it.type === 'image') return;
    if (it.stab) { change(() => { delete it.stab; }); player.refresh(); return toast('Stabilize off'); }
    const bn = n => Math.round(n * 100).toLocaleString('en-US');
    toast('Measuring shake… 0%', 120000);
    const st = await stabAnalyze(it, p => toast('Measuring shake… ' + bn(p) + '%', 120000)).catch(() => null);
    if (!st) return toast('Could not do this on this clip');
    change(() => { it.stab = st; }); player.refresh(); toast('Stabilize on: hand shake reduced');
  },
  captions() {
    return autoCaptionPanel(); // Dec 24 2026 (owner): CapCut-style sheet, free on the device; the old one below stays unused
    if (!S.P.clips.length && !S.P.audios.length) return toast('Add a video first');
    openPanel('captions', 'Auto captions', b => {
      if (!userKey()) { noKey(b); return; }
      let style = 'Classic';
      chips(b, 'Style', { Classic: 'Classic', Yellow: 'Yellow', Box: 'Box', Neon: 'Neon' }, () => style, k => { style = k; });
      const go = el('button', 'bigbtn', '☰ Make captions'); b.appendChild(go);
      note(b, 'Listens to the video and adds captions (Bangla or English). Runs on your own Gemini key.');
      go.onclick = async () => {
        go.disabled = true; toast('Listening… 0%', 120000);
        try {
          const lines = await transcribe(S.P, p => toast('Listening… ' + Math.round(p * 100).toLocaleString('en-US') + '%', 120000));
          if (!lines.length) { toast('No speech found in the video'); go.disabled = false; return; }
          const ST = { Classic: { color: '#ffffff', stroke: '#000000', strokeW: 0.12, bg: '' }, Yellow: { color: '#facc15', stroke: '#000000', strokeW: 0.14, bg: '' }, Box: { color: '#ffffff', stroke: '', strokeW: 0, bg: 'rgba(0,0,0,.6)' }, Neon: { color: '#ffffff', stroke: '', strokeW: 0, bg: '', glow: '#ff4fa3' } }[style];
          change(P => { P.texts = P.texts.filter(t => !t.caption); for (const l of lines) P.texts.push({ id: uid(), kind: 'text', caption: true, text: l.t, start: l.s, dur: Math.max(0.4, l.e - l.s), x: 0.5, y: 0.8, size: 64, weight: 700, font: 'Hind Siliguri', rot: 0, opacity: 1, shadow: true, ...ST, anim: { in: 'pop', out: 'none', dur: 0.2, combo: 'none' } }); }, 'project');
          player.refresh(); toast(`${lines.length.toLocaleString('en-US')} lines added. Tap one to edit`, 4000); closePanel();
        } catch (e) { go.disabled = false; toast(e.nosound ? 'The video has no sound' : e.nokey ? 'Gemini key not found' : 'Did not work: ' + String(e.message || e).slice(0, 80), 5000); }
      };
    });
  },
  tts() {
    openPanel('tts', 'Text to voice', b => {
      if (!userKey()) { noKey(b); return; }
      const ta = el('textarea'); ta.rows = 4; ta.placeholder = 'Write here, it will be spoken'; ta.style.cssText = 'width:100%;font:inherit;padding:10px;border:1px solid var(--line);background:var(--bg2);color:var(--fg)'; b.appendChild(ta);
      let voice = 'Leda';
      chips(b, 'Voice', VOICES, () => voice, k => { voice = k; });
      const go = el('button', 'bigbtn', '♪ Make voice'); b.appendChild(go);
      note(b, 'The voice is added at the playhead. Runs on your own Gemini key.');
      go.onclick = async () => {
        const t = ta.value.trim(); if (!t) return toast('Write something first');
        go.disabled = true; toast('Making the voice…', 90000);
        try { const blob = await speak(t.slice(0, 3000), voice); await addAudioFile(new File([blob], 'voice.wav', { type: 'audio/wav' }), 'Voice: ' + t.slice(0, 24)); closePanel(); }
        catch (e) { toast(e.nokey ? 'Gemini key not found' : 'Did not work: ' + String(e.message || e).slice(0, 80), 5000); }
        go.disabled = false;
      };
    });
  },
  motionblur(it) {
    if (!it) return;
    openPanel('motionblur', 'Motion blur', b => {
      slider(b, 'Amount', () => it.mblur || 0, v => { it.mblur = v; }, { fmt: v => Math.round(v * 100) });
      slider(b, 'Direction', () => it.mblurAng || 0, v => { it.mblurAng = v; }, { min: 0, max: 180, step: 1, fmt: v => Math.round(v) + '°' });
      note(b, 'Streaks like fast movement. Good for action and transitions.');
    });
  },
  // one tap: background noise (fan, AC, hiss) removed from this clip's sound; tap again = off
  noise(it) { return voiceMode(it, 'noise'); },
  isolate(it) { return voiceMode(it, 'isolate'); },
  enhvoice(it) { return voiceMode(it, 'enhance'); },
  edit() { const l = layout(S.P).find(l => S.t >= l.start && S.t < l.end) || layout(S.P).slice(-1)[0]; if (!l) return toast('Add a video or photo first'); select('clip', l.clip.id); },
  // 🔒 Dec 26 2026 15:42: from the first bar an effect, filter or adjustment becomes a piece of its own under the video (fxpiece.js)
  alladjust() { return newFx('adjust'); },
  fxedit(it) { fxPanel(it); }, fxreplace(it) { fxPanel(it); },
  fxobject(it) { openPanel('fxobject', 'Object', b => { chips(b, 'What it changes', { main: 'Main video', all: 'Everything' }, () => (it.all ? 'all' : 'main'), k => { it.all = k === 'all'; }, { after: () => player.refresh() }); note(b, 'Main video: text and overlays stay as they are. Everything: text and overlays change too.'); }); },
  laneup(it) { shiftLane(it, -1); }, lanedown(it) { shiftLane(it, 1); },
  mute() { const all = S.P.clips.every(c => (c.volume ?? 1) === 0); change(P => P.clips.forEach(c => { c.volume = all ? 1 : 0; })); toast(all ? 'Sound on' : 'All clips muted'); },
  cover() { openCover(); }, // Dec 25 2026: CapCut-style Cover page (coverpage.js)
  tooverlay(it) { const st = startOf(it); change(P => { P.clips.splice(P.clips.findIndex(x => x.id === it.id), 1); P.overlays.push({ ...it, start: st }); }); select('overlay', it.id); toast('The clip is now an overlay'); },
  tomain(it) { change(P => { P.overlays.splice(P.overlays.findIndex(x => x.id === it.id), 1); const c = { ...it }; delete c.start; P.clips.push(c); }); select('clip', it.id); toast('Moved to the main track'); },
  // ----- add -----
  async media() { const f = await pickFiles('filePick', true); await addMediaFiles(f, S.sel && S.sel.kind === 'clip' ? 'after' : 'end'); },
  async overlay() {
    const [f] = await pickFiles('onePick'); if (!f) return;
    const m = await probeMedia(f, f.name); if (m.kind === 'audio') return toast('Choose a photo or video');
    const o = { ...newClip(m), start: S.t };
    change(P => P.overlays.push(o), 'project'); select('overlay', o.id);
  },
  text() { setGroup('text'); },
  texttpl() { return textFxPanel({ tab: 'tt', onAdd: x => { group = null; select('text', x.id); showAt(x); } }); }, // Dec 24 2026: CapCut-style (old templatePicker kept)
  textfx() { { const sl = selected(); if (sl && S.sel && S.sel.kind === 'text' && sl.kind !== 'sticker' && !sl.pro) return textEditor(sl, 'Effects'); } return textFxPanel({ tab: 'fx', onAdd: x => { group = null; select('text', x.id); showAt(x); } }); },
  addtext() {
    const x = { id: uid(), kind: 'text', text: 'Enter text', start: S.t, dur: 3, x: 0.5, y: 0.5, size: 90, color: '#ffffff', stroke: '#000000', strokeW: 0.12, bg: '', shadow: true, weight: 700, font: 'Hind Siliguri', rot: 0, opacity: 1, anim: { in: 'pop', out: 'fade', dur: 0.4, combo: 'none' } };
    group = null; change(P => P.texts.push(x), 'project'); select('text', x.id); showAt(x); ACTIONS.tedit(x);
  },
  stickers() {
    // Dec 24 2026 (owner): 15,000+ free picture stickers with a search bar (stickerpanel.js); old emoji list kept below as stickersOld
    return stickerPanel({ onAdd: x => { select('text', x.id); showAt(x); } });
  },
  stickersOld() {
    openPanel('stickers', 'Stickers', b => {
      const tabs = el('div', 'ctabs'), g = el('div', 'emo'); let cur = Object.keys(STICKERS)[0];
      const draw = () => {
        tabs.innerHTML = ''; for (const n of Object.keys(STICKERS)) { const t = el('button', n === cur ? 'a' : '', n); t.onclick = () => { cur = n; draw(); }; tabs.appendChild(t); }
        g.innerHTML = '';
        for (const e of STICKERS[cur].match(/\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic})*|[\u0980-\u09FF]+|[0-9]+%?/gu) || []) {
          const bt = el('button', '', e);
          bt.onclick = () => { const x = { id: uid(), kind: 'sticker', text: e, start: S.t, dur: 3, x: 0.5, y: 0.4, size: 260, color: '#fff', rot: 0, opacity: 1, anim: { in: 'pop', out: 'fade', dur: 0.4, combo: 'none' } }; change(P => P.texts.push(x), 'project'); select('text', x.id); showAt(x); toast('Sticker added'); };
          g.appendChild(bt);
        }
      };
      b.appendChild(tabs); b.appendChild(g); draw();
      note(b, 'Tap a sticker. Drag it on the preview, pinch to resize.');
    });
  },
  // 🔒 Dec 26 2026 08:40 (owner's recording): on the phone the Audio button has its own bar and pages (audiopage.js); the computer keeps its list
  sounds() { soundsPage(); }, sfx() { sfxPanel(); }, record() { recordPanel(); }, rights() { rightsPanel(); }, extractpick() { extractPick(); },
  audio() {
    if (window.innerWidth < 900 && !document.getElementById('covpage')) { select(null); return setGroup('audio'); }
    openPanel('audio', 'Audio', b => {
      buttons(b, [['From phone / PC', async () => { const [f] = await pickFiles('audioPick'); if (f) addAudioFile(f, f.name); }, 'btn-red'], ['🎙 Record voice', recordVoice]]);
      note(b, 'You can also take the sound from a video: choose a video file with the button above.');
      b.appendChild(el('div', 'lab', '<b>Music · free</b>')); musicList(b);
      b.appendChild(el('div', 'lab', '<b>Sound effects · free</b>')); sfxInto(b); // Dec 26 2026: 61 effects by kind
    });
  },
  allfilters() { return newFx('filter'); }, alleffects() { return newFx('effect'); },
  ratio() { ratioPanel(); }, // Dec 25 2026: CapCut's list (ratiopanel.js)
  canvas() {
    openPanel('canvas', 'Background', b => {
      chips(b, 'Style', { color: 'Color', blur: 'Blur (same video)' }, () => S.P.bgMode, k => { S.P.bgMode = k; }, { after: () => player.refresh() });
      colors(b, 'Color', SW, () => S.P.bg, c => { S.P.bg = c; S.P.bgMode = 'color'; });
    });
  },
  // ----- clip / overlay -----
  capedit(it) { editCaptions(it); },
  caphl(it) { toggleHighlight(it); },
  split(it) {
    if (!it) return;
    if (it.caption && S.sel.kind === 'text') return splitCaption(it);
    const kind = S.sel.kind, st = startOf(it), t = S.t;
    const dur = kind === 'text' ? it.dur : clipDur(it);
    if (t <= st + 0.05 || t >= st + dur - 0.05) return toast('Move the playhead to the middle of the clip');
    change(P => {
      const arr = P[listName(kind)], i = arr.findIndex(x => x.id === it.id);
      const B = JSON.parse(JSON.stringify(it)); B.id = uid();
      if (kind === 'text') { const a = t - st; B.start = t; B.dur = it.dur - a; it.dur = a; if (B.kf) B.kf = kfShift(B.kf, a); }
      else {
        cutAt(it, B, t - st);
        if (kind !== 'clip') B.start = t;
        if (kind === 'clip') { B.trans = it.trans; it.trans = { type: 'none', dur: 0.5 }; }
      }
      if (it.anim) { it.anim = { ...it.anim, out: 'none' }; B.anim = { ...B.anim, in: 'none' }; }
      arr.splice(i + 1, 0, B);
    });
    toast('Split');
  },
  delete(it) { if (!it) return; const k = S.sel.kind; player.forget(it.id); change(P => { const a = P[listName(k)]; a.splice(a.findIndex(x => x.id === it.id), 1); }); select(null); },
  duplicate(it) {
    if (!it) return; const k = S.sel.kind;
    change(P => {
      const a = P[listName(k)], i = a.findIndex(x => x.id === it.id), B = JSON.parse(JSON.stringify(it)); B.id = uid();
      if (k === 'text') B.start = it.start + it.dur; else if (k !== 'clip') B.start = it.start + clipDur(it);
      a.splice(i + 1, 0, B);
    });
    toast('Copied');
  },
  moveL(it) { change(P => { const i = P.clips.findIndex(x => x.id === it.id); if (i > 0) [P.clips[i - 1], P.clips[i]] = [P.clips[i], P.clips[i - 1]]; }); },
  moveR(it) { change(P => { const i = P.clips.findIndex(x => x.id === it.id); if (i < P.clips.length - 1) [P.clips[i + 1], P.clips[i]] = [P.clips[i], P.clips[i + 1]]; }); },
  layerup(it) { return shiftLane(it, 1); }, layerdown(it) { return shiftLane(it, -1); },
  speed(it) {
    openPanel('speed', 'Speed', b => {
      const r = slider(b, 'Speed', () => it.speed, v => { it.speed = v; }, { min: 0.25, max: 4, step: 0.05, fmt: v => (+v).toFixed(2) + 'x' });
      chips(b, 'Quick', { '0.25': '0.25x', '0.5': '0.5x', '0.75': '0.75x', '1': '1x', '1.5': '1.5x', '2': '2x', '3': '3x', '4': '4x' }, () => String(it.speed), k => { it.speed = +k; }, { after: () => { r.value = it.speed; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); } });
      note(b, 'Faster makes the clip shorter, slower makes it longer.');
    });
  },
  volume(it) {
    openPanel('volume', 'Volume', b => {
      slider(b, 'Volume', () => it.volume ?? 1, v => { it.volume = v; }, { min: 0, max: 2, step: 0.01, fmt: v => Math.round(v * 100) + '%' });
      slider(b, 'Fade in', () => it.fadeIn || 0, v => { it.fadeIn = v; }, { min: 0, max: 5, step: 0.1, fmt: v => (+v).toFixed(1) + 's' });
      slider(b, 'Fade out', () => it.fadeOut || 0, v => { it.fadeOut = v; }, { min: 0, max: 5, step: 0.1, fmt: v => (+v).toFixed(1) + 's' });
      buttons(b, [['Mute', () => { change(() => { it.volume = 0; }); ACTIONS.volume(it); }]]);
    });
  },
  duration(it) {
    openPanel('duration', 'Duration', b => slider(b, 'Photo length', () => it.out - it.in, v => { it.out = it.in + v; }, { min: 0.5, max: 30, step: 0.1, fmt: v => (+v).toFixed(1) + 's' }));
  },
  adjust(it) { filterPanel(it, 'Adjust'); },
  adjustBody(it, b) {
    {
      const a = it.adj;
      const defs = [['br', 'Brightness', -1, 1], ['ct', 'Contrast', -1, 1], ['sat', 'Saturation', -1, 1], ['warm', 'Warmth', -1, 1], ['vig', 'Vignette', 0, 1], ['blur', 'Blur', 0, 1]];
      const rs = defs.map(([k, n, mn, mx]) => slider(b, n, () => a[k] || 0, v => { a[k] = v; }, { min: mn, max: mx, step: 0.01, fmt: v => Math.round(v * 100) }));
      buttons(b, [
        ['✦ Auto enhance', () => { change(() => Object.assign(a, { br: 0.06, ct: 0.14, sat: 0.2, warm: 0.05 })); ACTIONS.filters(it, 'Adjust'); toast('Picture made brighter and clearer'); }, 'btn-red'],
        ['Reset', () => { change(() => Object.assign(a, { br: 0, ct: 0, sat: 0, warm: 0, blur: 0, vig: 0 })); ACTIONS.filters(it, 'Adjust'); }],
        ['Apply to all', () => { change(P => P.clips.forEach(c => { c.adj = { ...a }; })); toast('Applied to all clips'); }],
      ]);
    }
  },
  filters(it, tab) { filterPanel(it, typeof tab === 'string' ? tab : 'Filters'); },
  aiquality(it) { filterPanel(it, 'Video quality'); },
  effects(it) {
    // Dec 24 2026 (owner): CapCut's Video effects + Body effects replace our old Effects tabs (effectpanel.js)
    effectPanel(it, { preview: () => { const [a, b2] = itemSpan(it); previewPart(a, Math.min(2.5, b2 - a)); } });
  },
  anim(it) {
    const isText = S.sel.kind === 'text';
    openPanel('anim', 'Animations', b => (isText ? panelTabs(b, animTabs(it, true)) : animPanel(b, it, { span: () => itemSpan(it), play: previewPart }))); // 🔒 Dec 25 2026
  },
  transform(it) {
    openPanel('transform', 'Transform', b => {
      const tf = it.tf;
      if (S.sel.kind === 'clip') chips(b, 'Fit', { fit: 'Fit', fill: 'Fill screen' }, () => it.fit, k => { it.fit = k; }, { after: () => player.refresh() });
      slider(b, 'Scale', () => tf.scale, v => { tf.scale = v; }, { min: 0.1, max: 4, step: 0.01, fmt: v => Math.round(v * 100) + '%' });
      slider(b, 'Left / right', () => tf.x, v => { tf.x = v; }, { min: -1, max: 1, step: 0.005, fmt: v => Math.round(v * 100) });
      slider(b, 'Up / down', () => tf.y, v => { tf.y = v; }, { min: -1, max: 1, step: 0.005, fmt: v => Math.round(v * 100) });
      slider(b, 'Rotate', () => tf.rot, v => { tf.rot = v; }, { min: -180, max: 180, step: 1, fmt: v => Math.round(v) + '°' });
      buttons(b, [
        ['⟳ 90°', () => { change(() => { tf.rot = ((tf.rot || 0) + 90 + 180) % 360 - 180; }); ACTIONS.transform(it); }],
        ['⇋ Flip', () => change(() => { tf.flip = !tf.flip; })],
        ['⇵ Flip up', () => change(() => { tf.flipV = !tf.flipV; })],
        ['Reset', () => { change(() => Object.assign(tf, { scale: 1, x: 0, y: 0, rot: 0, flip: false, flipV: false })); ACTIONS.transform(it); }],
      ]);
      note(b, 'You can also drag it on the preview.');
    });
  },
  crop(it) {
    openPanel('crop', 'Crop', b => {
      const c = it.crop, m = media.get(it.media) || { w: 1, h: 1 };
      const presets = { free: 'Reset', '1:1': '1:1', '9:16': '9:16', '16:9': '16:9', '4:5': '4:5' };
      chips(b, 'Shape', presets, () => '', k => {
        Object.assign(c, { l: 0, t: 0, r: 0, b: 0 }); if (k === 'free') return;
        const [rw, rh] = k.split(':').map(Number), want = rw / rh, have = (m.w || 1) / (m.h || 1);
        if (have > want) { const cut = (1 - want / have) / 2; c.l = c.r = cut; } else { const cut = (1 - have / want) / 2; c.t = c.b = cut; }
      }, { after: () => ACTIONS.crop(it) });
      for (const [k, n] of [['l', 'Left'], ['r', 'Right'], ['t', 'Top'], ['b', 'Bottom']]) slider(b, n, () => c[k], v => { c[k] = v; }, { min: 0, max: 0.45, step: 0.005, fmt: v => Math.round(v * 100) + '%' });
    });
  },
  opacity(it) { openPanel('opacity', 'Opacity', b => slider(b, 'Opacity', () => it.opacity ?? 1, v => { it.opacity = v; }, { min: 0, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '%' })); },
  mask(it) { openPanel('mask', 'Mask', b => chips(b, 'Shape', MASKS, () => it.mask, k => { it.mask = k; }, { after: () => player.refresh() })); },
  transition(it) { transitionPanel(it.id); },
  async replace(it) {
    const [f] = await pickFiles('onePick'); if (!f) return;
    const m = await probeMedia(f, f.name); if (m.kind === 'audio') return toast('Choose a photo or video');
    // Dec 25 2026 (owner): the new file keeps its own length. Video = the whole video, photo = a photo's 3 s
    // (photo for photo keeps the length that was set). What was made from the old file is dropped.
    const len = m.kind === 'image' ? (it.type === 'image' ? it.out - it.in : 3) : Math.max(0.1, m.dur || 3);
    player.forget(it.id); player.forget(it.id + '_c');
    change(() => { it.media = m.id; it.type = m.kind; it.in = 0; it.out = len; it.speed = 1; delete it.sc; delete it.velo; delete it.snd; delete it.norm; it.reverse = false; delete it.stab; delete it.cleanMedia; delete it.denoise; delete it.voiceMode; }, 'project');
    toast('Changed');
  },
  async freeze(it) {
    const st = startOf(it), d = clipDur(it);
    if (S.t < st || S.t > st + d) return toast('Move the playhead onto the clip');
    player.pause();
    const v = player.frameOf(it); if (!v || !v.videoWidth) return toast('Try again in a moment');
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.95));
    const m = await probeMedia(new File([blob], 'freeze.jpg', { type: 'image/jpeg' }), 'Freeze');
    const t = S.t;
    change(P => {
      const i = P.clips.findIndex(x => x.id === it.id);
      const fr = { ...JSON.parse(JSON.stringify(it)), id: uid(), media: m.id, type: 'image', in: 0, out: 2, speed: 1, sc: undefined, velo: undefined, reverse: false, volume: 0, trans: { type: 'none', dur: 0.5 }, anim: { in: 'none', out: 'none', dur: 0.5 } };
      const lt = t - st;
      if (lt > 0.05 && lt < d - 0.05) {
        const B = JSON.parse(JSON.stringify(it)); B.id = uid();
        cutAt(it, B, lt);
        B.trans = it.trans; it.trans = { type: 'none', dur: 0.5 };
        P.clips.splice(i + 1, 0, fr, B);
      } else P.clips.splice(lt <= 0.05 ? i : i + 1, 0, fr);
    });
    toast('2 s freeze added');
  },
  reverse(it) { change(() => { it.reverse = !it.reverse; }); player.refresh(); toast(it.reverse ? 'Plays in reverse' : 'Plays forward'); },
  extract(it) {
    if (it.reverse) return toast('Sound cannot be taken from a reversed clip');
    const st = startOf(it);
    const a = { id: uid(), media: it.media, start: st, in: it.in, out: it.out, speed: it.speed, ...Object.fromEntries(['sc', 'pitch', 'snd', 'norm', 'chan', 'denoise', 'cleanMedia', 'voiceMode'].filter(k => it[k] != null).map(k => [k, JSON.parse(JSON.stringify(it[k]))])), volume: it.volume ?? 1, fadeIn: 0, fadeOut: 0 };
    change(P => { P.audios.push(a); it.volume = 0; });
    toast('Sound moved to its own track');
  },
  // ----- text -----
  tedit(it) { textPanel(it, 'Edit'); },
  pedit(it) { proEdit(it); }, // Dec 24 2026: PRO sticker text & colour

  tstyle(it) { textPanel(it, 'Style'); },

  tfont(it) { textPanel(it, 'Fonts'); },
  tanim(it) { textPanel(it, 'Animations'); },

  tsize(it) { openPanel('tsize', 'Size & position', b => ACTIONS.tsizeBody(it, b)); },
  tsizeBody(it, b) {
    {
      slider(b, 'Size', () => it.size, v => { it.size = v; }, { min: 20, max: it.kind === 'sticker' ? 900 : 320, step: 1, fmt: v => Math.round(v) });
      slider(b, 'Left / right', () => it.x, v => { it.x = v; }, { min: 0, max: 1, step: 0.005, fmt: v => Math.round(v * 100) });
      slider(b, 'Up / down', () => it.y, v => { it.y = v; }, { min: 0, max: 1, step: 0.005, fmt: v => Math.round(v * 100) });
      slider(b, 'Rotate', () => it.rot || 0, v => { it.rot = v; }, { min: -180, max: 180, step: 1, fmt: v => Math.round(v) + '°' });
      note(b, 'Drag it on the preview, pinch to resize.');
    }
  },
  // ----- audio -----
  async beats(it) {
    openPanel('beats', 'Beats', b => {
      note(b, 'Marks the beats. Cut your clips on the marks to match the music.');
      buttons(b, [
        ['✦ Auto beats', async () => { toast('Finding beats…'); const bs = await findBeats(it.media, it.in, it.out), st0 = startOf(it); change(P => { P.beats = bs.map(x => +(st0 + timeAt(it, x)).toFixed(2)); }); toast(bs.length + ' beats marked'); }, 'btn-red'],
        ['+ Mark here', () => change(P => { P.beats = [...(P.beats || []), +S.t.toFixed(2)].sort((a, b) => a - b); })],
        ['Clear', () => change(P => { P.beats = []; })],
      ]);
    });
  },
};

// 🔒 Dec 25 2026 11:25 (owner): these buttons open the clip panel at the right page; the panels above stay for the cover page and as they were
const onClip = (tab, sub, old) => it => { if (it && it.id !== 'cover' && it.media) return clipPanel(it, tab, sub); if (old) return old(it); };
for (const [k, tab, sub] of [['speed', 'Speed'], ['volume', 'Audio', 'Basic'], ['isolate', 'Audio', 'Basic'], ['enhvoice', 'Audio', 'Basic'], ['audiofx', 'Audio', 'Voice changer'], ['transform', 'Video', 'Basic'], ['opacity', 'Video', 'Basic'], ['motionblur', 'Video', 'Basic'], ['mask', 'Video', 'Mask'], ['removebg', 'Video', 'Remove BG'], ['adjust', 'Adjust']]) ACTIONS[k] = onClip(tab, sub, ACTIONS[k]);
ACTIONS.anim = (old => it => (S.sel && S.sel.kind !== 'text' && it && it.media && it.id !== 'cover' ? clipPanel(it, 'Animation') : old(it)))(ACTIONS.anim);
ACTIONS.noise = it => { if (it && it.media) return import('./noisepanel.js').then(m => m.noisePanel(it)); }; // 🔒 Dec 25 2026 16:52 (owner): one switch, the whole video
ACTIONS.clippanel = it => { if (it) clipPanel(it); };

const STICKERS = {
  Trending: '😀😂🤣😍🥰😘😎🤩🥳😢😭😡🤔🙄😴🤯👍👎👏🙌🙏💪🔥💯✨⭐🌟💥',
  Love: '❤️🧡💛💚💙💜🖤🤍💕💞💓💗💖💘💝😻🌹💐🌷💌',
  Shop: '🛍️🛒💰💵💳🏷️📦🚚🎁📞📱💬✅❌⚡🆕🆓🔝💎👑',
  Islamic: '🕌🌙⭐📿🤲🕋☪️📖🌴🕯️',
  Celebrate: '🎉🎊🎈🎂🍰🎆🎇🥂🏆🥇🎖️🎀',
  Weather: '☀️🌤️⛅🌥️☁️🌦️🌧️⛈️🌩️❄️☃️🌈🌙⚡💧🌊',
  Food: '🍔🍕🍟🌭🍗🍖🍛🍜🍚🍣🍰🍩🍪🍫☕🧋🥤🍉🍎🥭',
  Arrows: '👉👈👆👇☝️⬆️⬇️⬅️➡️↗️↘️🔄🔁▶️⏩',
  Sports: '⚽🏏🏀🏐🏸🎾🏓🥊🏆🎮',
};

function textPanel(it, tab) {
  if (it.kind === 'sticker') return ACTIONS.tsize(it);
  return textEditor(it, tab); // Dec 24 2026 (owner): the old tabs below stay unused
  openPanel('text', 'Text', p => panelTabs(p, {
    Templates: b => tplTiles(b, t => { change(() => Object.assign(it, fromTpl(t), { x: it.x, y: it.y })); player.refresh(); }),
    Edit: b => {
      const ta = el('textarea'); ta.rows = 3; ta.value = it.text; b.appendChild(ta);
      let snapped = false;
      ta.addEventListener('input', () => { if (!snapped) { snapshot(); snapped = true; } it.text = ta.value; player.refresh(); });
      ta.addEventListener('change', () => { snapped = false; scheduleSave(); emit('edit'); });
      setTimeout(() => { ta.focus(); ta.select(); }, 60);
      b.appendChild(el('div', 'lab', '<b style="margin-top:12px;display:block">Ready styles</b>'));
      const g = el('div', 'tiles');
      for (const [k, s] of Object.entries(TEXT_STYLES)) {
        const bt = el('button', '', `<div class="sw" style="background:${s.bg || '#555'};color:${s.color};font-family:'${s.font}';font-weight:${s.weight};${s.stroke ? `-webkit-text-stroke:1px ${s.stroke}` : ''}">Aa</div>${s.n}`);
        bt.onclick = () => { change(() => Object.assign(it, { color: s.color, stroke: s.stroke || '', strokeW: s.strokeW || 0, bg: s.bg || '', shadow: !!s.shadow, font: s.font, weight: s.weight, wa: undefined })); };
        g.appendChild(bt);
      }
      b.appendChild(g);
},
    Style: b => {
      colors(b, 'Text color', SW, () => it.color, c => { it.color = c; delete it.wa; });
      colors(b, 'Outline', ['', ...SW], () => it.stroke || '', c => { it.stroke = c; delete it.wa; if (c && !it.strokeW) it.strokeW = 0.1; });
      slider(b, 'Outline width', () => it.strokeW || 0, v => { it.strokeW = v; }, { min: 0, max: 0.3, step: 0.01, fmt: v => Math.round(v * 100) });
      colors(b, 'Background', ['', ...SW, 'rgba(0,0,0,.6)'], () => it.bg || '', c => { it.bg = c; });
      chips(b, 'Shadow', { on: 'On', off: 'Off' }, () => it.shadow ? 'on' : 'off', k => { it.shadow = k === 'on'; });
      chips(b, 'Weight', { 500: 'Normal', 700: 'Bold', 800: 'Extra bold' }, () => String(it.weight), k => { it.weight = +k; });
      slider(b, 'Opacity', () => it.opacity ?? 1, v => { it.opacity = v; }, { min: 0.1, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '%' });
},
    Fonts: b => {
    chips(b, '', { 'Hind Siliguri': 'Hind Siliguri', 'Noto Serif Bengali': 'Noto Serif', 'Noto Sans Bengali': 'Noto Sans', Poppins: 'Poppins', Georgia: 'Georgia', 'Arial Black': 'Arial Black', 'Courier New': 'Courier', Impact: 'Impact', 'Comic Sans MS': 'Comic' }, () => it.font, k => { it.font = k; }, { after: () => player.refresh() });
    },
    Effects: b => {
      colors(b, 'Glow', ['', '#ff4fa3', '#e11d48', '#facc15', '#22d3ee', '#a855f7', '#22c55e', '#ffffff'], () => it.glow || '', c => { it.glow = c; });
      slider(b, 'Letter spacing', () => it.spacing || 0, v => { it.spacing = v; }, { min: 0, max: 0.4, step: 0.01, fmt: v => Math.round(v * 100) });
      if (it.sub !== undefined) { const ta = el('input'); ta.value = it.sub || ''; ta.placeholder = 'Second line (small)'; ta.style.width = '100%'; ta.oninput = () => { it.sub = ta.value; player.refresh(); }; ta.onchange = () => { scheduleSave(); emit('edit'); }; b.appendChild(el('div', 'lab', 'Second line')); b.appendChild(ta); }
    },
    Size: b => ACTIONS.tsizeBody(it, b),
    Animations: b => panelTabs(b, animTabs(it, true)),
  }, tab));
}
// ready text designs: tiles with a small preview; target = text to restyle, or null to add a new one
function tplTiles(b, onPick) {
  const tabs = el('div', 'ctabs'), g = el('div', 'tiles t2'); let cur = Object.keys(TEXT_TEMPLATES)[0];
  const draw = () => {
    tabs.innerHTML = ''; for (const n of Object.keys(TEXT_TEMPLATES)) { const t = el('button', n === cur ? 'a' : '', n); t.onclick = () => { cur = n; draw(); }; tabs.appendChild(t); }
    g.innerHTML = '';
    for (const t of TEXT_TEMPLATES[cur]) {
      const pl = t.plate || {}; const bgc = ['box', 'lower', 'banner', 'tag', 'bubble', 'news'].includes(pl.type) ? (pl.color || '#e11d48') : 'transparent';
      const bar = pl.type === 'lower' || pl.type === 'news' ? `border-left:6px solid ${pl.accent}` : pl.type === 'outline' ? `outline:2px solid ${pl.accent};outline-offset:-2px` : pl.type === 'underline' ? `border-bottom:4px solid ${pl.accent}` : '';
      const bt = el('button', '', `<div class="sw tplsw"><span style="background:${bgc};${bar};color:${t.color};font-family:'${t.font}';font-weight:${t.weight};${t.stroke ? `-webkit-text-stroke:1px ${t.stroke};` : ''}">${t.text}${t.sub ? `<small style="color:${t.color}">${t.sub}</small>` : ''}</span></div>${t.n}`);
      bt.onclick = () => onPick(t); g.appendChild(bt);
    }
  };
  b.appendChild(tabs); b.appendChild(g); draw();
}
function fromTpl(t) { return { text: t.text, sub: t.sub || '', plate: t.plate ? { ...t.plate } : null, color: t.color, font: t.font, weight: t.weight, stroke: t.stroke || '', strokeW: t.strokeW || 0, bg: '', shadow: !!t.shadow, glow: '', size: t.size, x: t.x, y: t.y }; }
function templatePicker() {
  openPanel('texttpl', 'Text template', b => tplTiles(b, t => {
    const x = { id: uid(), kind: 'text', start: S.t, dur: 4, rot: 0, opacity: 1, anim: { in: 'slideU', out: 'fade', dur: 0.45, combo: 'none' }, ...fromTpl(t) };
    group = null; change(P => P.texts.push(x), 'project'); select('text', x.id); showAt(x); toast('Text added. Tap Edit to change it'); textPanel(x, 'Edit');
  }));
}
// move the playhead just past the in-animation so the new text is visible at once
function showAt(x) { const t = Math.min(x.start + (x.anim ? x.anim.dur : 0.4) + 0.05, x.start + x.dur - 0.05); if (S.t < t) player.seek(t); }
// one tap: clean this clip's sound (tap the same button again = off; another button = switch)
const VM = { noise: ['Reduce noise', 'Cleaning the sound', 'background noise removed'], isolate: ['Isolate voice', 'Keeping only the voice', 'only the voice is left'], enhance: ['Enhance voice', 'Cleaning the voice', 'the voice is clear and strong'] };
async function voiceMode(it, mode) {
  if (!it || !it.media) return;
  const [name, busy, done] = VM[mode];
  if (it.denoise && (it.voiceMode || 'noise') === mode) { change(() => { it.denoise = false; }); player.refresh(); return toast(name + ' off'); }
  const m = media.get(it.media); if (!m || m.kind === 'image') return toast('This clip has no sound');
  const bn = n => Math.round(n * 100).toLocaleString('en-US');
  toast(busy + '… 0%', 60000);
  const id = await cleanMediaFor(it.media, p => toast(busy + '… ' + bn(p) + '%', 60000), mode).catch(() => null);
  if (!id) return toast('No sound found in this clip');
  change(() => { it.denoise = true; it.voiceMode = mode; it.cleanMedia = id; });
  player.refresh(); toast(name + ' on: ' + done);
}
// play just the changed part on the preview at once (like CapCut), then stop
let pvT = 0;
export function previewPart(t0, len) {
  clearTimeout(pvT); const end = totalDur(S.P);
  t0 = Math.max(0, Math.min(t0, Math.max(0, end - 0.1)));
  player.pause(); player.seek(t0); player.play();
  pvT = setTimeout(() => player.pause(), Math.max(0.6, Math.min(len, end - t0)) * 1000);
}
function itemSpan(it) { const k = S.sel ? S.sel.kind : 'clip'; const st = startOf(it); return [st, st + (k === 'text' ? it.dur : clipDur(it))]; }
// In / Out / Combo tabs with the 1000-animation library (used for clips, overlays, texts and stickers)
function animTabs(it, isText) {
  const list = (set) => { const o = { ...set }; delete o.none; return o; };
  return {
      In: body => { const PI = isText ? { ...TAP_PART_CATS(), ...TAP_IN_CATS() } : {}; catTiles(body, { Basic: list(isText ? TEXT_ANIMS : ANIMS), ...PI, ...(isText ? TEXT_CATS() : {}), ...IN_CATS() }, () => it.anim.in, k => { it.anim.in = k; }, { startCat: catOf(it.anim.in, isText ? { ...PI, ...TEXT_CATS(), ...IN_CATS() } : IN_CATS()), icon: k => AN_ICON[k] || '➚', demo: k => AN_ICON[k] ? animDemo(k, 'in', isText) : String(k).startsWith('p:') ? tapDemo(k, 'in') : libDemo('in', k, isText), preview: () => { const [a] = itemSpan(it); previewPart(a, (it.anim.dur || 0.5) + (isText ? 1.6 : 0.7)); } }); lenSlider(body, it); },
      Out: body => { const PO = isText ? TAP_OUT_CATS() : {}; catTiles(body, { Basic: list(ANIMS), ...PO, ...OUT_CATS() }, () => it.anim.out, k => { it.anim.out = k; }, { startCat: catOf(it.anim.out, { ...PO, ...OUT_CATS() }), icon: k => AN_ICON[k] || '➚', demo: k => AN_ICON[k] ? animDemo(k, 'out', isText) : String(k).startsWith('p:') ? tapDemo(k, 'out') : libDemo('out', k, isText), preview: () => { const [, b] = itemSpan(it); const d = (it.anim.dur || 0.5) + 0.6; previewPart(b - d, d); } }); lenSlider(body, it); },
      Combo: body => { const PC = isText ? TAP_LOOP_CATS() : {}; catTiles(body, { Basic: list(COMBOS), ...PC, ...COMBO_CATS() }, () => it.anim.combo || 'none', k => { it.anim.combo = k; }, { startCat: catOf(it.anim.combo, { ...PC, ...COMBO_CATS() }), icon: k => AN_ICON[k] || '〰', demo: k => AN_ICON[k] ? animDemo(k, 'combo', isText) : String(k).startsWith('p:') ? tapDemo(k, 'combo') : libDemo('combo', k, isText), preview: () => { const [a, b] = itemSpan(it); previewPart(a, Math.min(2.5, b - a)); } }); if (isText) slider(body, 'Speed', () => it.anim.speed || 1, v => { it.anim.speed = v; }, { min: 0.25, max: 3, step: 0.05, fmt: v => (+v).toFixed(2) + '×' }); },
  };
}
/** split at local second lt: it = the first part, B = the second. A speed curve is cut at the same place */
export function cutAt(it, B, lt) {
  const src = srcOf(it, lt), c = hasCurve(it) ? cutCurve(it.sc, usedAt(it, lt) / (it.out - it.in)) : null;
  if (it.reverse) { B.out = src; it.in = src; } else { it.out = src; B.in = src; } if (c) [it.sc, B.sc] = c;
}
const catOf = (k, cats) => { for (const [c, m] of Object.entries(cats)) if (k && m[k]) return c; return 'Basic'; };
function noKey(b) {
  b.appendChild(el('div', 'fp-note', 'This runs on your own free Gemini key. Add it once in ROSE and it works here too.'));
  const a = el('a', 'bigbtn', 'Add key in ROSE ›'); a.href = '/app'; b.appendChild(a);
  const g = el('a', 'note', 'Get a free key: aistudio.google.com/apikey'); g.href = 'https://aistudio.google.com/apikey'; g.target = '_blank'; b.appendChild(g);
}
function clipAtPlayhead() { const L = layout(S.P); const l = L.find(l => S.t >= l.start && S.t < l.end) || L[0]; return l ? l.clip : null; }
function lenSlider(b, it) { slider(b, 'Length', () => it.anim.dur || 0.5, v => { it.anim.dur = v; }, { min: 0.2, max: 2, step: 0.1, fmt: v => (+v).toFixed(1) + 's' }); }

const TEXT_STYLES = {
  classic: { n: 'Classic', color: '#ffffff', stroke: '#000000', strokeW: 0.12, font: 'Hind Siliguri', weight: 700, shadow: true },
  subtitle: { n: 'Subtitle', color: '#ffffff', bg: 'rgba(0,0,0,.6)', font: 'Hind Siliguri', weight: 600 },
  offer: { n: 'Offer', color: '#ffffff', bg: '#e11d48', font: 'Hind Siliguri', weight: 800 },
  yellow: { n: 'Yellow', color: '#facc15', stroke: '#000000', strokeW: 0.14, font: 'Hind Siliguri', weight: 800, shadow: true },
  neon: { n: 'Neon', color: '#ff4fa3', font: 'Poppins', weight: 800, shadow: true },
  clean: { n: 'Clean', color: '#111111', bg: '#ffffff', font: 'Hind Siliguri', weight: 700 },
  title: { n: 'Big title', color: '#ffffff', stroke: '#e11d48', strokeW: 0.08, font: 'Poppins', weight: 800, shadow: true },
  quote: { n: 'Quote', color: '#ffffff', font: 'Noto Serif Bengali', weight: 700, shadow: true },
};

function filterTiles(b, it, set, allBtn) {
  const m = media.get(it.media) || {};
  const g = el('div', 'tiles');
  const draw = () => {
    g.innerHTML = '';
    for (const [k, f] of Object.entries(FILTERS)) {
      const bt = el('button', it.filter === k ? 'a' : '', `<div class="sw" style="background-image:url('${m.thumb || ''}');filter:${f.f || 'none'}"></div>${f.n}`);
      bt.onclick = () => { change(() => set(k)); draw(); };
      g.appendChild(bt);
    }
  };
  draw(); b.appendChild(g);
  b.appendChild(el('div', '', '<div style="height:10px"></div>'));
  slider(b, 'Strength', () => it.filterAmt ?? 1, v => { if (S.sel && S.sel.id === it.id) it.filterAmt = v; else S.P.clips.forEach(c => { c.filterAmt = v; }); }, { min: 0, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '%' });
  if (allBtn) buttons(b, [['Apply to all', () => { change(P => P.clips.forEach(c => { c.filter = it.filter; c.filterAmt = it.filterAmt; })); toast('Applied to all clips'); }]]);
}

export function transitionPanel(clipId) {
  const it = S.P.clips.find(c => c.id === clipId); if (!it) return;
  if (!S.sel || S.sel.id !== clipId) select('clip', clipId);
  // Dec 24 2026 (owner): CapCut's full Transitions list (transpanel.js); the old list below stays unused
  return ccTransitionPanel(it, { preview: () => { const l = layout(S.P).find(x => x.clip.id === it.id); if (l) previewPart(l.end - ((it.trans && it.trans.dur) || 0.5) - 0.5, ((it.trans && it.trans.dur) || 0.5) + 1.1); } });
  openPanel('transition', 'Transition', b => {
    const m = media.get(it.media) || {};
    catTiles(b, TRANS_CATS, () => it.trans.type, k => { it.trans.type = k; }, { icon: k => TR_ICON[k] || '⋈', demo: k => transitionDemo(k), preview: () => { const l = layout(S.P).find(x => x.clip.id === it.id); if (l) previewPart(l.end - (it.trans.dur || 0.5) - 0.5, (it.trans.dur || 0.5) + 1.1); }, all: () => S.P.clips.forEach((c, i) => { if (i < S.P.clips.length - 1) c.trans = { ...it.trans }; }) });
    slider(b, 'Length', () => it.trans.dur, v => { it.trans.dur = v; }, { min: 0.2, max: 1.5, step: 0.05, fmt: v => (+v).toFixed(2) + 's' });
  });
}

export async function addAudioFile(file, name, durHint) {
  const m = await probeMedia(file, name, durHint);
  if (!m.dur) { toast('No sound found in this file'); return; }
  const a = { id: uid(), media: m.id, start: S.t, in: 0, out: m.dur, speed: 1, volume: 1, fadeIn: 0, fadeOut: 0 };
  // a song longer than the video is cut at the video end
  const end = totalDur(S.P); if (end > 0 && a.start + m.dur > end && m.dur > 6) a.out = Math.max(0.5, end - a.start);
  change(P => P.audios.push(a), 'project'); select('audio', a.id); toast('Sound added');
}

export async function recordVoice() {
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch (e) { return toast('Allow the microphone'); }
  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined); const parts = [];
  rec.ondataavailable = e => e.data.size && parts.push(e.data);
  const box = document.querySelector('#modal .box'); const md = document.getElementById('modal');
  box.innerHTML = '<div class="mh">🎙 Record voice<div class="sp"></div></div><div class="mb"><p class="note">Recording… speak now. Tap STOP when done.</p><p id="recT" style="font-size:28px;font-weight:800;margin:12px 0">00:00</p><button class="btn-red" id="recStop" style="width:100%">STOP</button></div>';
  md.classList.add('on');
  const t0 = Date.now(); const tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); const e = document.getElementById('recT'); if (e) e.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 250);
  rec.onstop = async () => {
    clearInterval(tick); stream.getTracks().forEach(t => t.stop()); md.classList.remove('on');
    const blob = new Blob(parts, { type: rec.mimeType || 'audio/webm' });
    await addAudioFile(new File([blob], 'Voice', { type: blob.type }), 'Voice', (Date.now() - t0) / 1000);
  };
  rec.start(250);
  document.getElementById('recStop').onclick = () => rec.state !== 'inactive' && rec.stop();
}
