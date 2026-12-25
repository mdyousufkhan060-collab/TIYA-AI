// MY ROSE BD Editing — start: home page (banner, tools, projects), tabs, menu, light/dark, install, back button.
import { homeVideo } from './homevideo.js'; // Dec 24 2026 23:49 (owner): his video in place of the picture banners (homebanners.js stays unused)
import { S, newProject, setProject, listProjects, openProject, deleteProject, saveNow, uid, change, select, probeMedia, emit } from './store.js';
import { initEditor, showProject } from './editor.js';
import { runTool, addMediaFiles, pickFiles, toast } from './tools.js';
import * as player from './player.js';
import { TOOL_ICONS } from './icons.js';
import { openPrompter, prompterOpen, closePrompter } from './prompter.js';

const $ = id => document.getElementById(id);

// thin line icons (like CapCut), colour follows the theme
const I = (d) => `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICONS = {
  autocut: I('<rect x="3" y="5" width="15" height="14" rx="0"/><path d="M9 9.5v5l4-2.5z"/><path d="M20 9l-2 4h3l-2 4"/>'),
  retouch: I('<path d="M6 20v-8a6 6 0 0 1 12 0v8"/><path d="M9 20v-6h6v6"/><path d="M19 3v3M17.5 4.5h3"/>'),
  aigen: I('<rect x="3" y="5" width="14" height="13"/><path d="M7 10h6M7 13h4"/><path d="M20 3v4M18 5h4"/><circle cx="18" cy="17" r="3"/>'),
  photo: I('<rect x="3" y="4" width="16" height="14"/><circle cx="8.5" cy="9" r="1.5"/><path d="M3 16l5-5 4 4 2-2 5 5"/><circle cx="19" cy="18" r="2.5"/>'),
  shoot: I('<circle cx="11" cy="12" r="8"/><circle cx="11" cy="12" r="2.5"/><circle cx="18" cy="18" r="2.5"/>'),
  enhance: I('<path d="M4 20L15 9"/><path d="M13 7l4 4"/><path d="M18 3v3M16.5 4.5h3M7 4v2M6 5h2M20 13v2M19 14h2"/>'),
  cover: I('<rect x="5" y="3" width="12" height="18"/><path d="M9 14l5-5 1.5 1.5-5 5H9z"/><path d="M20 8v8"/>'),
  captions: I('<path d="M8 3H4v4M16 3h4v4M8 21H4v-4M16 21h4v-4"/><path d="M11 9.9a2.6 2.6 0 1 0 0 4.2M17.6 9.9a2.6 2.6 0 1 0 0 4.2"/>'),
  removebg: I('<circle cx="12" cy="9" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/><path d="M3 3h3v3H3zM18 3h3v3h-3z"/>'),
  record: I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>'),
  filters: I('<circle cx="9" cy="9" r="5"/><circle cx="15" cy="9" r="5"/><circle cx="12" cy="15" r="5"/>'),
  music: I('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
  color: I('<circle cx="12" cy="12" r="8"/><path d="M12 4v16"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none" opacity=".25"/>'),
  desktop: I('<rect x="3" y="4" width="18" height="12"/><path d="M8 20h8M12 16v4"/><path d="M15 9l3 3M18 9l-3 3"/>'),
  all: I('<circle cx="8" cy="8" r="2.8"/><circle cx="16" cy="8" r="2.8"/><circle cx="8" cy="16" r="2.8"/><circle cx="16" cy="16" r="2.8"/>'),
  tabEdit: I('<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M8 15L18 3M16 15L6 3"/>'),
  tabTpl: I('<rect x="5" y="3" width="10" height="18"/><path d="M18 5v14"/>'),
  tabAi: I('<ellipse cx="12" cy="12" rx="9" ry="4"/><path d="M12 3c2 3 2 15 0 18M12 3c-2 3-2 15 0 18"/><path d="M12 9v6"/>'),
  tabLib: I('<path d="M3 6h7l2 2h9v11H3z"/>'),
  tabMe: I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'),
  newVideo: '<svg viewBox="0 0 24 24" width="34" height="34"><rect x="2" y="2" width="20" height="20" fill="currentColor"/><path d="M12 7v10M7 12h10" style="stroke:var(--bg)" stroke-width="2.4"/></svg>',
  editPhoto: '<svg viewBox="0 0 24 24" width="34" height="34"><rect x="2" y="2" width="20" height="20" fill="currentColor"/><path d="M5 18l5-6 4 4 2-2 3 4z" style="fill:var(--bg)"/><circle cx="16" cy="8" r="2" style="fill:var(--bg)"/></svg>',
};


// ---------- light / dark (one switch for everything) ----------
let chosen = false;
function setTheme(dark) {
  document.body.classList.toggle('dark', dark);
  document.documentElement.className = '';
  try { if (chosen) localStorage.setItem('mrbd-edit-look', dark ? 'dark' : 'light'); } catch (e) {}
  document.querySelectorAll('[data-logo]').forEach(i => { i.src = dark ? '/edit/img/logo-c-white.png' : '/edit/img/logo-c-black.png'; });
  document.querySelectorAll('[data-applogo]').forEach(i => { i.src = dark ? '/edit/img/icon-512-dark.png' : '/edit/img/icon-512.png'; });
  document.querySelectorAll('.themeBtn').forEach(b => { b.textContent = dark ? '☾' : '☀'; });
  document.querySelector('meta[name=theme-color]').content = dark ? '#000000' : '#ffffff';
  $('darkSw').classList.toggle('on', dark);
}
// the editor starts black (owner, Dec 25 2026); white only for who chose it with the switch
let dark = true; try { dark = localStorage.getItem('mrbd-edit-look') !== 'light'; } catch (e) {}
setTheme(dark);
document.querySelectorAll('.themeBtn').forEach(b => b.onclick = () => { dark = !dark; chosen = true; setTheme(dark); });
$('darkSw').onclick = () => { dark = !dark; chosen = true; setTheme(dark); };

// ---------- banner: our website and what we do ----------
homeVideo($('banner'));

// ---------- home tools ----------
const HOME_TOOLS = [
  ['autocut', 'AutoCut', 'ok'], ['retouch', 'Retouch', 'ok'], ['aigen', 'AI generator', 'soon'],
  ['photo', 'Photo tools', 'free', 'photo'], ['shoot', 'Shoot and record', 'free', 'shoot'], ['enhance', 'Auto enhance', 'free', 'enhance'],
  ['cover', 'Cover maker', 'free', 'cover'], ['captions', 'Auto captions', 'ok'], ['removebg', 'Remove background', 'ok'],
  ['record', 'Record', 'free', 'record'], ['filters', 'Filters', 'free', 'filters'], ['music', 'Music', 'free', 'music'],
  ['color', 'Color', 'free', 'adjust'], ['desktop', 'Desktop editor', 'free', 'desktop'], ['all', 'All tools', 'free', 'all'],
];
const TAGS = { free: ['free', 'FREE'], next: ['next', 'NEXT'], soon: ['soon', 'SOON'] };
$('homeTools').innerHTML = HOME_TOOLS.map((t, i) => `<button data-i="${i}"><span class="ic">${ICONS[t[0]]}</span><b class="nm" style="font-weight:inherit">${t[1]}</b></button>`).join('');
// bottom tabs + big buttons get the same line icons
const TAB_IC = { edit: 'tabEdit', templates: 'tabTpl', ai: 'tabAi', library: 'tabLib', me: 'tabMe' };
document.querySelectorAll('#tabs button').forEach(b => { b.querySelector('.ic').innerHTML = ICONS[TAB_IC[b.dataset.tab]]; });
$('newVideo').querySelector('span').innerHTML = ICONS.newVideo; $('editPhoto').querySelector('span').innerHTML = ICONS.editPhoto;
$('homeTools').querySelectorAll('button').forEach(b => b.onclick = () => { const t = HOME_TOOLS[+b.dataset.i]; runHomeTool(t[3], t[2]); });

// one place that runs a home / All tools button
async function runHomeTool(k, state) {
  if (state === 'next') return toast('This tool comes in the next update');
  if (state === 'soon') return toast('Coming soon');
  if (k === 'all') return openAllTools();
  closeAllTools(true);
  if (k === 'prompter') { history.pushState({ s: 'home', tab, prompter: true }, '', '/edit/#teleprompter'); return openPrompter(f => { history.back(); setTimeout(() => startNew({ name: 'Teleprompter' }, [f]), 120); }, toast); } // Dec 24 2026
  if (k === 'desktop') return toast(matchMedia('(min-width:900px)').matches ? 'You are already in the full editor. Tap New video.' : 'Open myrosebd.com/edit on a computer for the full editor', 3500);
  if (k === 'templates' || k === 'library') return showTab(k);
  if (k === 'cover') return startPhoto({ ratio: '16:9', name: 'Cover' });
  if (k === 'photo') return startPhoto();
  if (k === 'record') { await startNew({ name: 'Voice' }); runTool('audio', 'ok'); return; }
  if (k === 'tts') { await startNew({ name: 'Voice' }); runTool('tts', 'ok'); return; }
  let files;
  if (k === 'shoot') { const f = $('camPick'); files = await new Promise(r => { f.value = ''; f.onchange = () => r([...f.files]); f.click(); }); }
  else files = await pickFiles('filePick', true);
  if (!files.length) return;
  await startNew({}, files);
  const first = S.P.clips[0];
  if (!first) return;
  if (k === 'new' || k === 'shoot') return;
  select('clip', first.id);
  if (k === 'enhance') { change(() => Object.assign(first.adj, { br: 0.06, ct: 0.14, sat: 0.2, warm: 0.05 })); toast('Picture made brighter and clearer'); runTool('adjust', 'ok'); return; }
  if (['music', 'text', 'stickers'].includes(k)) { select(null); return runTool(k === 'music' ? 'audio' : k, 'ok'); }
  if (k === 'autocut' || k === 'captions') { select(null); return runTool(k, 'ok'); }
  if (k === 'draw') { select(null); return runTool('draw', 'ok'); }
  const map = { removebg: 'removebg', retouch: 'retouch', reframe: 'reframe', audiofx: 'audiofx', motionblur: 'motionblur', filters: 'filters', adjust: 'adjust', effects: 'effects', noise: 'noise', isolate: 'isolate', enhvoice: 'enhvoice', speed: 'speed', reverse: 'reverse', extract: 'extract', anim: 'anim', crop: 'crop', mask: 'mask', transform: 'transform' };
  if (map[k]) runTool(map[k], 'ok');
}

// ---------- All tools page (like CapCut: sections, round buttons, round ✕) ----------
const ALL = [
  ['AI tools', [['enhance', 'Auto enhance', 'ok', 'enhance'], ['noise', 'Reduce noise', 'ok', 'tabAi'], ['isolate', 'Isolate voice', 'ok', 'record'], ['enhvoice', 'Enhance voice', 'ok', 'record'], ['effects', 'AI effects', 'ok', 'aigen'], ['autocut', 'AutoCut', 'ok', 'autocut'], ['audiofx', 'Voice changer', 'ok', 'record'], ['reframe', 'Auto reframe', 'ok', 'all'], ['aivideo', 'AI video', 'soon', 'shoot'], ['aiimage', 'AI image', 'soon', 'photo']]],
  ['Video editing', [['new', 'New video', 'ok', 'tabEdit'], ['text', 'Text', 'ok', 'cover'], ['stickers', 'Stickers', 'ok', 'retouch'], ['music', 'Music', 'ok', 'music'], ['filters', 'Filters', 'ok', 'filters'], ['adjust', 'Color', 'ok', 'color'], ['speed', 'Speed', 'ok', 'autocut'], ['anim', 'Animations', 'ok', 'tabTpl'], ['extract', 'Extract audio', 'ok', 'record'], ['reverse', 'Reverse', 'ok', 'shoot'], ['captions', 'Auto captions', 'ok', 'captions'], ['tts', 'Text to voice', 'ok', 'record'], ['retouch', 'Retouch', 'ok', 'retouch'], ['draw', 'Draw', 'ok', 'cover'], ['motionblur', 'Motion blur', 'ok', 'filters']]],
  ['Photo editing', [['photo', 'Edit photo', 'ok', 'photo'], ['cover', 'Cover maker', 'ok', 'cover'], ['crop', 'Crop', 'ok', 'desktop'], ['mask', 'Mask', 'ok', 'all'], ['removebg', 'Remove background', 'ok', 'removebg'], ['t2i', 'Text to image', 'soon', 'aigen']]],
  ['Shoot and record', [['shoot', 'Camera', 'ok', 'shoot'], ['record', 'Record voice', 'ok', 'record'], ['prompter', 'Teleprompter', 'ok', 'captions']]],
  ['Quick actions', [['templates', 'Templates', 'ok', 'tabTpl'], ['library', 'My projects', 'ok', 'tabLib'], ['desktop', 'Desktop editor', 'ok', 'desktop']]],
];
const AT_IC = { noise: 'noise', isolate: 'isolate', enhvoice: 'enhvoice', effects: 'effects', aivideo: 'aivideo', new: 'media', text: 'text', stickers: 'stickers', speed: 'speed', anim: 'anim', extract: 'extract', reverse: 'reverse', crop: 'crop', mask: 'mask', shoot: 'camtrack', prompter: 'captions', t2i: 'genmedia', aiimage: 'genmedia' };
const ALL_COUNT = ALL.reduce((n, s) => n + s[1].length, 0);
{ const i = HOME_TOOLS.findIndex(t => t[0] === 'all'); const el = document.querySelector(`#homeTools button[data-i="${i}"] .nm`); if (el) el.textContent = `All tools (${ALL_COUNT})`; }
function openAllTools() {
  const el = $('alltools');
  el.innerHTML = `<div class="at-in"><h2>All tools</h2>${ALL.map(([sec, items]) => `<h3>${sec}</h3><div class="at-grid">${items.map(([k, n, st, ic]) => `<button data-k="${k}" data-st="${st}" class="${st !== 'ok' ? 'dim' : ''}"><span class="c">${(AT_IC[k] && TOOL_ICONS[AT_IC[k]]) || ICONS[ic]}</span>${n}</button>`).join('')}</div>`).join('')}<div style="height:120px"></div></div><button class="at-x" aria-label="Close">✕</button>`;
  el.classList.add('on');
  el.querySelector('.at-x').onclick = () => closeAllTools();
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => runHomeTool(b.dataset.k, b.dataset.st === 'ok' ? 'free' : b.dataset.st));
  history.pushState({ s: 'home', tab, all: true }, '', '/edit/#tools');
}
function closeAllTools(silent) {
  const el = $('alltools'); if (!el.classList.contains('on')) return;
  el.classList.remove('on');
  if (!silent && history.state && history.state.all) history.back();
}

// ---------- templates ----------
const TPLS = [
  { n: 'Facebook Reel', d: '9:16 · with text', ratio: '9:16', bg: '#000000', texts: [{ text: 'TODAY ONLY', y: 0.18, size: 120, st: 'offer' }, { text: 'Order now', y: 0.82, size: 80, st: 'yellow' }] },
  { n: 'Product offer', d: '1:1 · price and discount', ratio: '1:1', bg: '#e11d48', texts: [{ text: '50% OFF', y: 0.2, size: 170, st: 'title' }, { text: 'Only 499 Tk', y: 0.8, size: 100, st: 'clean' }] },
  { n: 'YouTube video', d: '16:9 · title', ratio: '16:9', bg: '#000000', texts: [{ text: 'Video title', y: 0.15, size: 110, st: 'classic' }] },
  { n: 'Islamic quote', d: '9:16 · quote', ratio: '9:16', bg: '#0b0b0b', texts: [{ text: 'With hardship\ncomes ease', y: 0.5, size: 110, st: 'quote' }] },
  { n: 'Story', d: '9:16 · photo story', ratio: '9:16', bg: '#ffffff', texts: [{ text: 'My day', y: 0.12, size: 110, st: 'neon' }] },
  { n: 'Instagram post', d: '4:5 · clean text', ratio: '4:5', bg: '#111111', texts: [{ text: 'New collection', y: 0.88, size: 100, st: 'subtitle' }] },
];
const TST = {
  offer: { color: '#ffffff', bg: '#e11d48', font: 'Hind Siliguri', weight: 800 },
  yellow: { color: '#facc15', stroke: '#000000', strokeW: 0.14, font: 'Hind Siliguri', weight: 800, shadow: true },
  title: { color: '#ffffff', stroke: '#111111', strokeW: 0.08, font: 'Poppins', weight: 800, shadow: true },
  clean: { color: '#111111', bg: '#ffffff', font: 'Hind Siliguri', weight: 700 },
  classic: { color: '#ffffff', stroke: '#000000', strokeW: 0.12, font: 'Hind Siliguri', weight: 700, shadow: true },
  quote: { color: '#ffffff', font: 'Noto Serif Bengali', weight: 700, shadow: true },
  neon: { color: '#e11d48', font: 'Poppins', weight: 800, shadow: false },
  subtitle: { color: '#ffffff', bg: 'rgba(0,0,0,.6)', font: 'Hind Siliguri', weight: 600 },
};
$('tpls').innerHTML = TPLS.map((t, i) => { const s = TST[t.texts[0].st]; return `<button data-i="${i}"><div class="pv" style="background:${t.bg};color:${s.color}"><span style="${s.bg ? `background:${s.bg};padding:2px 8px` : ''}">${t.texts[0].text.replace(/\n/g, '<br>')}</span></div><b>${t.n}</b><small class="bn">${t.d}</small></button>`; }).join('');
$('tpls').querySelectorAll('button').forEach(b => b.onclick = () => {
  const t = TPLS[+b.dataset.i];
  const P = newProject({ ratio: t.ratio, bg: t.bg, name: t.n });
  P.texts = t.texts.map(x => ({ id: uid(), kind: 'text', text: x.text, start: 0, dur: 5, x: 0.5, y: x.y, size: x.size, stroke: '', strokeW: 0, bg: '', shadow: false, rot: 0, opacity: 1, anim: { in: 'pop', out: 'fade', dur: 0.4 }, ...TST[x.st] }));
  openEditor(P);
  toast('Tap ＋ below to add your video or photo', 3200);
});

// ---------- AI list ----------
const AI = [
  ['✂', 'Split · Trim · Delete', 'Split, trim and join video', 'ok'], ['⇆', 'Speed · Reverse · Freeze', 'Fast, slow, reverse, freeze', 'ok'],
  ['T', 'Text · Stickers', '700+ fonts, 21 Bangla, templates, stickers', 'ok'], ['♫', 'Music · Sound effects · Record', 'Your music, 10 free sounds, voice record', 'ok'],
  ['❖', 'Filters · Adjust · Effects', 'Filters, effects, adjust, Color match', 'ok'], ['⋈', 'Transitions · Animations', 'Transitions and animations', 'ok'],
  ['⌗', 'Crop · Mask · Transform · Opacity', 'Crop, ratio, rotate', 'ok'], ['◫', 'Overlay · Background · Ratio', 'Picture in picture, blurred background', 'ok'],
  ['♪', 'Extract audio · Fade · Volume', 'Extract audio, fade in and out', 'ok'], ['⬇', 'Export 480p–4K · Photo JPG/PNG', 'MY ROSE BD ending', 'ok'],
  ['✦', 'Auto enhance', 'Brighten photo and video in one tap', 'ok'], ['⚑', 'Auto beats', 'Finds the beat and marks it', 'ok'],
  ['☰', 'Bangla captions', 'Turns speech into captions', 'ok'], ['∿', 'Clean sound', 'Removes background noise', 'ok'], ['◎', 'Remove background', 'Removes the background', 'ok'],
  ['☺', 'Retouch', 'Smooth skin', 'ok'], ['文', 'Translate', 'Captions in another language (your Gemini key)', 'ok'], ['▭', 'Teleprompter', 'Read your script while recording', 'ok'], ['♪', 'Text to voice', 'Text to speech', 'ok'], ['✂', 'Auto cut', 'Cuts silent parts', 'ok'],
  ['▶', 'AI video', '', 'soon'], ['⤢', 'AI expand', '', 'soon'], ['◡', 'Lip sync', '', 'soon'], ['◉', 'Eye contact', '', 'soon'], ['☀', 'Relight', 'A new lamp in the picture', 'ok'], ['HD', 'Enhance quality', 'Less grain, sharper lines', 'ok'], ['⌫', 'AI remove', 'Paint over a thing and it goes', 'ok'],
  ['⌖', 'Camera tracking', 'The camera follows what you tap', 'ok'], ['☺', 'Face, makeup, body, hair', 'Real beauty tools', 'ok'], ['⇆', 'Smooth slow-mo', 'New pictures between the real ones', 'ok'],
];
$('aiList').innerHTML = AI.map(a => `<div class="row"><div class="ic">${a[0]}</div><div class="tx"><b>${a[1]}</b><small class="bn">${a[2]}</small></div><span class="chipst ${a[3] === 'ok' ? 'ok' : 'nx'}">${a[3] === 'ok' ? 'READY' : a[3] === 'next' ? 'NEXT' : 'SOON'}</span></div>`).join('');

// ---------- projects ----------
let libFilter = 'all';
async function drawProjects() {
  const list = await listProjects();
  const fmtD = s => { s = Math.round(s || 0); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const ago = t => { const d = Math.floor((Date.now() - t) / 86400000); return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d + ' days ago'; };
  $('recentSec').classList.toggle('hide', !list.length); $('recent').classList.toggle('hide', !list.length);
  $('recent').innerHTML = list.length ? list.slice(0, 10).map(p => `<div class="pj" data-id="${p.id}"><div class="th" style="background-image:url('${p.thumb || ''}')"><b>${fmtD(p.dur)}</b></div><small>${esc(p.name)}</small></div>`).join('') : '<div class="empty bn">No projects yet. Tap NEW VIDEO</div>';
  const shown = list.filter(p => libFilter === 'all' || (libFilter === 'photo' ? p.photo : !p.photo));
  $('allProjects').innerHTML = `<div class="chips ctl">${[['all', 'All'], ['video', 'Video'], ['photo', 'Photo']].map(([k, n]) => `<button data-lf="${k}" class="${libFilter === k ? 'a' : ''}">${n}</button>`).join('')}</div>
    <div class="ctl" style="font-weight:700">${shown.length} projects</div>` +
    (shown.length ? shown.map(p => `<div class="lrow pj" data-id="${p.id}"><div class="th" style="background-image:url('${p.thumb || ''}')"></div><div class="tx open"><b>${esc(p.name)}</b><small>${ago(p.updated)}</small><small>✂ ${(p.size / 1048576).toFixed(0)}MB · ${fmtD(p.dur)}</small></div><button class="more" data-more="${p.id}" aria-label="More">⋯</button></div>`).join('') : '<p class="note">No projects yet.</p>');
  $('allProjects').querySelectorAll('[data-lf]').forEach(b => b.onclick = () => { libFilter = b.dataset.lf; drawProjects(); });
  const open = async id => { const P = await openProject(id); if (P) openEditor(P, true); else toast('Could not open the project'); };
  document.querySelectorAll('#recent .pj').forEach(e => e.onclick = () => open(e.dataset.id));
  document.querySelectorAll('#allProjects .lrow').forEach(e => { e.querySelector('.th').onclick = () => open(e.dataset.id); e.querySelector('.open').onclick = () => open(e.dataset.id); });
  document.querySelectorAll('[data-more]').forEach(b => b.onclick = ev => { ev.stopPropagation(); projectMenu(b.dataset.more, list.find(p => p.id === b.dataset.more)); });
}
function projectMenu(id, p) {
  const m = $('modal'); const box = m.querySelector('.box');
  box.innerHTML = `<div class="mh">${esc(p.name)}<div class="sp"></div><button class="ib" id="pmX">✕</button></div><div class="mb list" style="padding:0 14px">
    <button class="row" id="pmOpen" style="width:100%"><div class="ic">▶</div><div class="tx"><b>Open</b></div></button>
    <button class="row" id="pmRen" style="width:100%"><div class="ic">✎</div><div class="tx"><b>Rename</b></div></button>
    <button class="row" id="pmDel" style="width:100%"><div class="ic">🗑</div><div class="tx"><b>Delete</b><small class="bn">It will be deleted from this device for good</small></div></button></div>`;
  m.classList.add('on');
  $('pmX').onclick = () => m.classList.remove('on');
  $('pmOpen').onclick = async () => { m.classList.remove('on'); const P = await openProject(id); if (P) openEditor(P, true); };
  $('pmRen').onclick = async () => { const n = prompt('Project name', p.name); if (!n || !n.trim()) return; const P = await openProject(id); if (!P) return; P.name = n.trim().slice(0, 60); setProject(P); await saveNow(); m.classList.remove('on'); drawProjects(); };
  $('pmDel').onclick = async () => { if (!confirm('Delete this project?')) return; await deleteProject(id); m.classList.remove('on'); drawProjects(); };
}
const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- screens + phone back button ----------
let tab = 'edit';
function showTab(t, push = true) {
  tab = t;
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('on', p.dataset.page === t));
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('a', b.dataset.tab === t));
  if (t === 'library' || t === 'edit') drawProjects();
  if (push) history.pushState({ s: 'home', tab: t }, '', '/edit/' + (t === 'edit' ? '' : '#' + t));
}
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => showTab(b.dataset.tab));
document.querySelectorAll('[data-go]').forEach(a => a.onclick = () => { $('drawer').classList.remove('on'); showTab(a.dataset.go); });
$('menuBtn').onclick = () => $('drawer').classList.add('on');
$('drawer').querySelector('.sh').onclick = () => $('drawer').classList.remove('on');

function openEditor(P, existing) {
  setProject(P);
  $('home').classList.add('hide'); $('editor').classList.remove('hide');
  history.pushState({ s: 'editor' }, '', '/edit/#editor');
  initEditor(() => history.back());
  showProject();
  if (!existing) saveNow();
}
function leaveEditor() {
  player.stopAll(); saveNow();
  $('editor').classList.add('hide'); $('home').classList.remove('hide');
  document.getElementById('panel').classList.remove('on');
  document.getElementById('modal').classList.remove('on');
  drawProjects();
}
window.addEventListener('popstate', e => {
  const st = e.state || {};
  if (prompterOpen()) { closePrompter(); return; }
  { const xs = document.getElementById('xsheet'); if (xs && xs.classList.contains('on')) return; }
  { const xe = document.getElementById('xscreen'); if (xe && xe.classList.contains('on')) { history.pushState({ s: 'editor' }, '', '/edit/#editor'); xe.querySelector('.xe-back').click(); return; } }
  if ($('alltools').classList.contains('on')) { $('alltools').classList.remove('on'); return; }
  if ($('modal').classList.contains('on')) { $('modal').classList.remove('on'); history.pushState({ s: 'editor' }, '', '/edit/#editor'); return; }
  if (!$('editor').classList.contains('hide') && st.s !== 'editor') { leaveEditor(); showTab(st.tab || tab, false); return; }
  if (st.s === 'home') showTab(st.tab || 'edit', false);
});

async function startNew(opts, files) {
  const P = newProject(opts);
  openEditor(P);
  if (files && files.length) await addMediaFiles(files);
}
async function startPhoto(opts = {}) {
  const [f] = await pickFiles('onePick'); if (!f) return;
  if (!f.type.startsWith('image')) { toast('Choose a photo'); return; }
  await startNew({ photo: true, ratio: opts.ratio || 'original', name: opts.name || 'Photo' }, [f]);
}
$('newVideo').onclick = async () => { const files = await pickFiles('filePick', true); if (files.length) startNew({}, files); };
$('editPhoto').onclick = () => startPhoto();

// ---------- install as an app ----------
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
$('installBtn').onclick = async () => {
  if (installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; }
  else toast('Open the browser menu (⋮) and tap "Install app" or "Add to Home screen"', 3500);
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

const h = location.hash.replace('#', '');
history.replaceState({ s: 'home', tab: 'edit' }, '', '/edit/');
showTab(['templates', 'ai', 'library', 'me'].includes(h) ? h : 'edit', false);
