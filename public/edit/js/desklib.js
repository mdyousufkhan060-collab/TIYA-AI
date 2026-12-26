// 🔒 Dec 25 2026 16:20 — the library of the computer editor (top left): tabs on top, a column of groups, the things themselves. Own file.
// The panels of the phone (filters, effects, transitions, stickers, text effects, captions) are shown here as they are: only their list of groups moves into the column.
import { waiting } from './fxpiece.js';
import { S, media, change, probeMedia, layout, findItem, emit, usedMedia, uid } from './store.js';
import * as player from './player.js';
import * as ops from './deskops.js';
import { toast, runTool, openPanel, recordVoice, pickFiles, addAudioFile, setGroup } from './tools.js';
import { filterPanel } from './filterpanel.js';
import { effectPanel } from './effectpanel.js';
import { ccTransitionPanel } from './transpanel.js';
import { stickerPanel } from './stickerpanel.js';
import { textFxPanel } from './textfxpanel.js';
import { editCaptions } from './capedit.js';
import { musicList } from './musicpanel.js';
import { autoCaptionPanel, capTemplates, applyCapTpl } from './autocaption.js';
import { sfxInto } from './audiopage.js';
import { transcriptPanel, pickCaps, saveCaps, splitScenes, syncSound, recordScreen, capsFrom } from './desktools.js';
import { ico, el, esc } from './deskui.js';
import { tm } from './desktl.js';

const TABS = [['media', 'Media'], ['audio', 'Audio'], ['text', 'Text'], ['stickers', 'Stickers'], ['effects', 'Effects'], ['transitions', 'Transitions'], ['captions', 'Captions'], ['filters', 'Filters'], ['adjust', 'Adjustment'], ['templates', 'Templates'], ['ai', 'AI tools']];
const SOON = 1;
const SUBS = {
  media: [['Import'], ['Timeline'], ['Colors'], ['Generate', SOON], ['Stock library', SOON]],
  audio: [['Import'], ['Sound effects'], ['Text to voice'], ['Music'], ['Speech to song', SOON]],
  text: [['Add text'], ['Text effects'], ['Text template'], ['AI text FX', SOON]],
  stickers: [], transitions: [], filters: [],
  effects: [['Video effects'], ['Body effects']],
  captions: [['Auto captions'], ['Captions file'], ['Transcript'], ['Edit captions'], ['Translate'], ['Auto lyrics', SOON]],
  adjust: [['Adjust'], ['Video quality']],
  templates: [['Text template'], ['Captions template'], ['Project templates']],
  ai: [['All']],
};
let host, bar, side, lib, tab = 'media', sub = {}, ref = null, dragging = '', O = {};
export const dragKind = () => dragging;
export const curTab = () => tab;

export function initLib(h, opts) {
  host = h; O = opts; host.innerHTML = '<div class="dl-t" role="tablist"></div><div class="dl-m"><div class="dl-s"></div><div id="dlib"></div></div>'; bar = host.querySelector('.dl-t'); side = host.querySelector('.dl-s'); lib = host.querySelector('#dlib');
  for (const [k, n] of TABS) { const b = el('button', '', `${ico(k, 20)}<span>${n}</span>`); b.dataset.t = k; b.setAttribute('role', 'tab'); b.onclick = () => show(k); bar.appendChild(b); }
  // a panel's own row of groups goes into the column, under the open group
  new MutationObserver(() => { const r = lib.querySelector('.fp > .fp-row'); if (r) { const s = side.querySelector('.dl-in'); if (s) { s.innerHTML = ''; s.appendChild(r); } } }).observe(lib, { childList: true, subtree: true });
  host.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); host.classList.add('over'); } }); host.addEventListener('dragleave', e => { if (!host.contains(e.relatedTarget)) host.classList.remove('over'); });
  host.addEventListener('drop', e => { host.classList.remove('over'); if (!e.dataTransfer.files.length) return; e.preventDefault(); addFiles([...e.dataTransfer.files]); });
}
/** clip the filters, effects … are for: the chosen one, else the one under the playhead */
function target() { const it = S.sel && findItem(S.sel.id); if (it && it.media && !S.P.audios.includes(it) && !it.gap) return it; const l = layout(S.P).find(q => S.t >= q.start && S.t < q.end) || layout(S.P)[0]; return l && !l.clip.gap ? l.clip : null; }
// 🔒 Dec 26 2026 15:42: with nothing chosen, a look becomes a piece of its own on the timeline (fxpiece.js); with a clip chosen it goes into that clip
function lookTarget(k) { const it = S.sel && findItem(S.sel.id); if (it && it.kind === 'fx') return it.fxk === k ? it : waiting(k); if (S.sel && target() === it) return it; return S.P.clips.length ? waiting(k) : null; }
const dummy = () => ({ id: '-', adj: {}, trans: { type: 'none', dur: 0.5 }, filter: 'none', effect: 'none' });
function play(it, a, len) { const st = ops.startOf(it); player.pause(); player.seek(Math.max(0, st + a)); player.play(); clearTimeout(play.t); play.t = setTimeout(() => player.pause(), len * 1000); }
const DO = {
  'media/Import': () => page(mediaPage), 'media/Timeline': () => page(b => mediaPage(b, true)), 'media/Colors': () => page(colorPage), 'audio/Import': () => page(audioPage), 'audio/Music': () => page(musicList), 'audio/Sound effects': () => page(sfxPage), 'audio/Text to voice': () => runTool('tts', 'ok'),
  'text/Add text': () => page(textPage), 'text/Text effects': () => textFxPanel({ tab: 'fx', onAdd: picked }), 'text/Text template': () => textFxPanel({ tab: 'tt', onAdd: picked }), 'templates/Text template': () => textFxPanel({ tab: 'tt', onAdd: picked }),
  stickers: () => stickerPanel({ onAdd: picked }),
  effects: () => { const it = ref = lookTarget('effect'); effectPanel(it || dummy(), { preview: () => it ? play(it, 0, Math.min(2.5, ops.lenOf(it))) : toast('Add a video or photo first') }); headClick(sub.effects === 'Body effects' ? 1 : 0); },
  filters: () => { ref = lookTarget('filter'); filterPanel(ref || dummy(), 'Filters'); },
  adjust: () => { ref = sub.adjust === 'Video quality' ? target() : lookTarget('adjust'); if (!ref) return page(b => b.appendChild(el('p', 'note', 'Add a video or photo first.'))); filterPanel(ref, sub.adjust === 'Video quality' ? 'Video quality' : 'Adjust'); },
  transitions: () => { const L = S.P.clips; let it = target(), i = L.indexOf(it); if (i < 0) { const l = layout(S.P).find(q => S.t < q.end); i = l ? l.i : L.length - 1; } if (i === L.length - 1) i--; it = ref = i >= 0 ? L[i] : null; ccTransitionPanel(it || dummy(), { preview: () => { if (!it) return toast('Put two clips next to each other first'); const d = (it.trans && it.trans.dur) || 0.5, l = layout(S.P).find(q => q.clip.id === it.id); if (l) { player.pause(); player.seek(Math.max(0, l.end - d - 0.5)); player.play(); clearTimeout(play.t); play.t = setTimeout(() => player.pause(), (d + 1.1) * 1000); } } }); },
  'captions/Auto captions': () => { if (!S.P.clips.length && !S.P.audios.length) return page(b => b.appendChild(el('p', 'note', 'Add a video or a sound first. Then the captions are made from what is said in it, free and on your own computer.'))); autoCaptionPanel(); },
  'captions/Captions file': () => page(b => { big(b, 'Import captions', 'SRT · VTT · LRC · ASS · TXT', pickCaps); big(b, 'Save as SRT', 'With times, for YouTube and Facebook', () => saveCaps('srt')); big(b, 'Save as TXT', 'Only the words', () => saveCaps('txt')); }),
  'captions/Transcript': transcriptPanel, 'captions/Edit captions': () => { if (S.P.texts.some(x => x.caption)) editCaptions(null); else page(b => b.appendChild(el('p', 'note', 'There are no captions yet. Make them in Auto captions.'))); }, 'captions/Translate': () => runTool('translate', 'ok'),
  'templates/Captions template': () => page(b => { b.classList.add('tp'); const c = S.P.texts.find(x => x.caption); capTemplates(b, c && c.capTpl, t => { const q = S.P.texts.find(x => x.caption); if (!q) return toast('Make captions first (Captions › Auto captions)'); applyCapTpl(q, t); }); }),
  'templates/Project templates': () => page(b => big(b, 'Open the templates page', 'Starts a new project. This one is saved.', () => { O.home(); setTimeout(() => { const q = document.querySelector('[data-go="templates"]'); if (q) q.click(); }, 350); })),
  ai: () => page(aiPage),
};
const picked = x => { setGroup(null); ops.choose([x.id]); };
function headClick(i) { const q = lib.querySelectorAll('.ph2 .fp-tabs button')[i]; if (q && !q.classList.contains('a')) q.click(); }
export function show(k = tab, s) {
  tab = k; if (s) sub[k] = s; const L = SUBS[k]; if (L.length && !sub[k]) sub[k] = L[0][0]; bar.querySelectorAll('button').forEach(b => { b.classList.toggle('a', b.dataset.t === k); b.setAttribute('aria-selected', b.dataset.t === k); });
  side.innerHTML = ''; side.style.display = k === 'ai' ? 'none' : ''; if (!L.length) side.appendChild(el('div', 'dl-in'));
  for (const [n, soon] of L) { const b = el('button', 'dl-g' + (n === sub[k] ? ' a' : '') + (soon ? ' off' : ''), `<span>${n}</span>${soon ? '<em>SOON</em>' : ''}`); b.onclick = () => { if (soon) return toast('Coming soon'); sub[k] = n; show(k); }; side.appendChild(b); } if (L.length) side.appendChild(el('div', 'dl-in ln'));
  lib.className = 't-' + k; ref = null; if (!S.P) return; lib.innerHTML = ''; (DO[k + '/' + sub[k]] || DO[k])();
}
function page(build) { openPanel('desklib', '', build); }
/** the choice or the project changed: filters, effects … go on with the new clip */
export function follow(what) {
  if (!S.P || !lib) return; if (what !== 'select') { const p = pool(); if (p.length > (S.P.pool || []).length) S.P.pool = p; } // a file stays in the library when its clip is deleted
  if (what === 'project') { if (tab === 'media' || !lib.firstChild) show(); return; }
  if (tab === 'media' && what === 'edit') { const k = poolKey(); if (k !== shown) show(); return; }
  if (!['effects', 'filters', 'transitions', 'adjust'].includes(tab)) return; const old = ref; let now = tab === 'transitions' ? null : tab === 'adjust' && sub.adjust === 'Video quality' ? target() : lookTarget({ effects: 'effect', filters: 'filter', adjust: 'adjust' }[tab]); if (tab === 'transitions') { const L = S.P.clips, t = target(), i = Math.min(L.indexOf(t), L.length - 2); now = L[i] || null; }
  if ((now && now.id) !== (old && old.id) || (now && now !== old && tab !== 'filters' && tab !== 'adjust')) { const y = lib.querySelector('.pb') ? lib.querySelector('.pb').scrollTop : 0; show(); const p = lib.querySelector('.pb'); if (p && y) requestAnimationFrame(() => { p.scrollTop = y; }); }
}
function big(b, t, s, f) { const q = el('button', 'dl-big', `<b>${t}</b><small>${s}</small>`); q.onclick = f; b.appendChild(q); }

// ---------- media ----------
export async function addFiles(files) {
  const cap = files.filter(f => /\.(srt|vtt|lrc|ass)$/i.test(f.name)); if (cap[0]) await capsFrom(cap[0]); const F = files.filter(f => !cap.includes(f)); if (!F.length) return []; toast(F.length > 1 ? `Opening ${F.length} files…` : 'Opening the file…', 30000); const ids = [];
  for (const f of F) { try { const m = await probeMedia(f, f.name); if (m.kind === 'audio' ? m.dur : m.w) ids.push(m.id); } catch { /* not a media file */ } }
  if (!ids.length) { toast('Could not open this file'); return []; } change(P => { P.pool = [...(P.pool || []), ...ids]; }); toast(ids.length > 1 ? `${ids.length} files added` : 'Added. Drag it to the timeline or press ＋', 2600); if (tab !== 'media') show('media', 'Import'); return ids;
}
const inUse = () => { const s = new Set(); for (const k of ['clips', 'overlays', 'audios']) for (const x of S.P[k]) if (x.media) s.add(x.media); return s; };
const pool = () => { const P = S.P, all = [...(P.pool || []), ...[...P.clips, ...P.overlays, ...P.audios].map(x => x.media)]; return [...new Set(all)].filter(id => { const m = media.get(id); return m && !m.gap && m.name !== 'gap.png' && m.name !== 'Empty'; }); };
const poolKey = () => pool().join() + '|' + [...inUse()].join(); let shown = '', find = '';
async function importNow() { const f = document.createElement('input'); f.type = 'file'; f.multiple = true; f.accept = 'video/*,image/*,audio/*,.srt,.vtt,.lrc,.ass'; f.onchange = () => addFiles([...f.files]); f.click(); }
function tile(id, used) {
  const m = media.get(id), t = el('div', 'dl-f', `<div class="im"${m.thumb ? ` style="background-image:url('${m.thumb}')"` : ''}>${m.kind === 'audio' ? ico('audio', 30) : ''}${used.has(id) ? '<u>Added</u>' : ''}${m.kind === 'image' ? '' : `<s>${tm(m.dur).slice(3, 8)}</s>`}<button title="Add to the timeline" aria-label="Add to the timeline">${ico('plus', 15)}</button></div><span>${esc(m.name)}</span>`); t.draggable = true; t.title = m.name;
  t.ondragstart = e => { dragging = m.kind; e.dataTransfer.setData('text/x-mrbd', id); e.dataTransfer.effectAllowed = 'copy'; }; t.ondragend = () => { dragging = ''; };
  t.querySelector('button').onclick = e => { e.stopPropagation(); ops.addMedia(id); }; t.ondblclick = () => ops.addMedia(id);
  t.oncontextmenu = e => { e.preventDefault(); O.menu([['Add to the timeline', '', () => ops.addMedia(id)], m.kind !== 'audio' && ['Add as a layer', '', () => ops.addMedia(id, S.t, 'overlay')], null, ['Remove from the library', '', () => { if (inUse().has(id)) return toast('It is used on the timeline'); change(P => { P.pool = (P.pool || []).filter(x => x !== id); }); }]].filter(x => x !== false), e.clientX, e.clientY); }; return t;
}
function mediaPage(b, only) {
  shown = poolKey(); const r = el('div', 'dl-r', `<button class="im1">${ico('plus', 15)} Import</button><button class="im2">${ico('rec', 15)} Record</button><label>${ico('search', 14)}<input placeholder="Search" value="${esc(find)}" aria-label="Search"></label>`), g = el('div', 'dl-g5'); b.append(r, g);
  r.querySelector('.im1').onclick = importNow; r.querySelector('.im2').onclick = e => { const q = e.currentTarget.getBoundingClientRect(); O.menu([['Screen', '', () => recordScreen(f => addFiles([f]))], ['Camera', '', () => recordScreen(f => addFiles([f]), true)], ['Voice', '', recordVoice]], q.left, q.bottom + 3); };
  const draw = () => { g.innerHTML = ''; const u = inUse(), L = pool().filter(id => (!only || u.has(id)) && media.get(id).name.toLowerCase().includes(find.toLowerCase())); for (const id of L) g.appendChild(tile(id, u)); if (!L.length) { const e = el('button', 'dl-e', `${ico('plus', 26)}<b>${find ? 'Nothing with this name' : 'Import'}</b><small>Drag and drop videos, photos and sounds here</small>`); if (!find) e.onclick = importNow; g.appendChild(e); } }; r.querySelector('input').oninput = e => { find = e.target.value.trim(); draw(); }; draw();
}
function colorPage(b) {
  const g = el('div', 'dl-g5'); b.appendChild(g); const C = ['#000000', '#ffffff', '#e11d48', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#7f1d1d', '#1e293b', '#0f766e', '#78716c', '#fde68a', '#fecdd3', '#ff512f,#dd2476', '#1a2a6c,#b21f1f', '#00c6ff,#0072ff', '#f7971e,#ffd200', '#11998e,#38ef7d', '#8e2de2,#4a00e0', '#232526,#414345', '#ee9ca7,#ffdde1', 'clear'];
  for (const c of C) { const [p, q] = c.split(','), t = el('div', 'dl-f', `<div class="im ${c === 'clear' ? 'cl' : ''}" style="${c === 'clear' ? '' : `background:linear-gradient(135deg,${p},${q || p})`}"><button aria-label="Add">${ico('plus', 15)}</button></div><span>${c === 'clear' ? 'Transparent' : q ? 'Gradient' : p}</span>`); t.onclick = async () => { const k = document.createElement('canvas'); k.width = k.height = 1920; const x = k.getContext('2d'); if (c !== 'clear') { const l = x.createLinearGradient(0, 0, 1920, 1920); l.addColorStop(0, p); l.addColorStop(1, q || p); x.fillStyle = l; x.fillRect(0, 0, 1920, 1920); } const bl = await new Promise(r => k.toBlob(r, 'image/png')), m = await probeMedia(new File([bl], (c === 'clear' ? 'Transparent' : 'Color ' + p) + '.png', { type: 'image/png' })), id = await ops.addMedia(m.id); change(() => { const it = findItem(id); if (it) it.fit = 'fill'; }); player.refresh(); }; g.appendChild(t); }
}
// ---------- audio ----------
async function audioIn() { const f = document.createElement('input'); f.type = 'file'; f.accept = 'audio/*,video/*'; f.multiple = true; f.onchange = async () => { for (const x of f.files) await addAudioFile(x, x.name); }; f.click(); }
function audioPage(b) {
  big(b, 'Import a sound', 'MP3 · WAV · M4A, or the sound of a video', audioIn); big(b, 'Record voice', 'With your microphone', recordVoice); big(b, 'Extract the sound of the chosen clip', 'Puts it on its own track', () => { const it = target(); if (!it || it.type !== 'video') return toast('Choose a video clip first'); ops.choose([it.id]); runTool('extract', 'ok'); }); big(b, 'Sync video and sound', 'Choose both on the timeline first', syncSound);
  const L = pool().filter(id => media.get(id).kind === 'audio'); if (L.length) { b.appendChild(el('h4', '', 'In this project')); const g = el('div', 'dl-g5'), u = inUse(); L.forEach(id => g.appendChild(tile(id, u))); b.appendChild(g); }
}
let pre = null;
function sfxPage(b) { sfxInto(b); } // Dec 26 2026: 61 effects by kind (audiopage.js)
// ---------- text ----------
function textPage(b) { const g = el('div', 'dl-g5'); b.appendChild(g); const t = (n, h, f) => { const q = el('div', 'dl-f', `<div class="im tx">${h}<button aria-label="Add">${ico('plus', 15)}</button></div><span>${n}</span>`); q.onclick = f; g.appendChild(q); }; t('Default text', '<b>Default text</b>', () => { setGroup(null); runTool('addtext', 'ok'); }); t('Draw', ico('pen', 26), () => runTool('draw', 'ok')); t('Auto captions', ico('captions', 26), () => show('captions', 'Auto captions')); t('Import captions', ico('doc', 26), pickCaps); }
// ---------- AI ----------
function aiPage(b) {
  const need = f => () => { const it = target(); if (!it) return toast('Add a video or photo first'); if (!S.sel || S.sel.id !== it.id) ops.choose([it.id]); f(it); }, tool = id => need(() => runTool(id, 'ok')), sec = (n, L) => { b.appendChild(el('h4', '', n)); const g = el('div', 'dl-ai'); for (const [t, i, f] of L) { const q = el('button', f ? '' : 'off', `${ico(i, 20)}<span>${t}</span>${f ? '' : '<em>SOON</em>'}`); q.onclick = f || (() => toast('Coming soon')); g.appendChild(q); } b.appendChild(g); };
  sec('Free, on your computer', [['Remove background', 'bg', tool('removebg')], ['Retouch', 'stickers', tool('retouch')], ['Split scenes', 'scenes', splitScenes], ['Edit by text', 'doc', () => show('captions', 'Transcript')], ['Auto captions', 'captions', () => show('captions', 'Auto captions')], ['Cut silence', 'wave', () => runTool('autocut', 'ok')], ['Auto reframe', 'ratio', tool('reframe')], ['AI remove', 'x', tool('airemove')], ['Relight', 'effects', tool('relight')], ['AI movement', 'dr', tool('aimove')], ['Camera tracking', 'fit', tool('camtrack')], ['Stabilize', 'layout', tool('stabilize')], ['Reduce noise', 'mic', tool('noise')], ['Sync video and sound', 'link', syncSound]]);
  sec('With your own free Gemini key', [['Text to voice', 'audio', () => show('audio', 'Text to voice')], ['Translate captions', 'text', () => show('captions', 'Translate')]]);
  sec('Coming soon', [['AI video', 'media'], ['Generate media', 'plus'], ['AI expand', 'full'], ['AI remix', 'pen'], ['AI extend', 'fit'], ['Lip sync', 'mic'], ['Eye contact', 'eye'], ['AI avatar', 'ai'], ['AI text FX', 'text'], ['Speech to song', 'wave'], ['Hair styles from words', 'auto']]);
}
