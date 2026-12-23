// MY ROSE BD Editing — start: home page (banner, tools, projects), tabs, menu, light/dark, install, back button.
import { S, newProject, setProject, listProjects, openProject, deleteProject, saveNow, uid, change, select, probeMedia, emit } from './store.js';
import { initEditor, showProject } from './editor.js';
import { runTool, addMediaFiles, pickFiles, toast } from './tools.js';
import * as player from './player.js';

const $ = id => document.getElementById(id);

// ---------- light / dark (one switch for everything) ----------
function setTheme(dark) {
  document.body.classList.toggle('dark', dark);
  document.documentElement.className = '';
  try { localStorage.setItem('mrbd-edit-theme', dark ? 'dark' : 'light'); } catch (e) {}
  document.querySelectorAll('[data-logo]').forEach(i => { i.src = dark ? '/edit/img/rose-white.png' : '/edit/img/rose-black.png'; });
  document.querySelectorAll('.themeBtn').forEach(b => { b.textContent = dark ? '☾' : '☀'; });
  document.querySelector('meta[name=theme-color]').content = dark ? '#000000' : '#ffffff';
  $('darkSw').classList.toggle('on', dark);
}
let dark = false; try { dark = localStorage.getItem('mrbd-edit-theme') === 'dark'; } catch (e) {}
setTheme(dark);
document.querySelectorAll('.themeBtn').forEach(b => b.onclick = () => { dark = !dark; setTheme(dark); });
$('darkSw').onclick = () => { dark = !dark; setTheme(dark); };

// ---------- banner: our website and what we do ----------
const SLIDES = [
  { k: 'MY ROSE BD · myrosebd.com', h: 'নিজের অনলাইন দোকান ১৫ দিন ফ্রি', p: 'ওয়েবসাইট · অর্ডার · কুরিয়ার · ROSE AI টিম', u: 'দেখুন ›', href: 'https://myrosebd.com/start', bg: 'linear-gradient(135deg,#111 0%,#2b0710 60%,#e11d48 140%)' },
  { k: 'ROSE AI', h: 'বাংলায় কথা বলা AI সহকারী', p: 'কথা বলুন, কাজ করিয়ে নিন · ফোন ও কম্পিউটারে', u: 'ROSE খুলুন ›', href: 'https://myrosebd.com/app', bg: 'linear-gradient(135deg,#111 0%,#3b0a1d 55%,#be123c 140%)' },
  { k: 'MY ROSE BD SHOPS', h: '১৬টা ডেমো দোকান দেখে নিন', p: 'খাবার, কেক, কাপড়, ট্যুর · আপনার দোকান কেমন হবে', u: 'ডেমো দেখুন ›', href: 'https://myrosebd.com/demos', bg: 'linear-gradient(135deg,#0b0b0b 0%,#1f1f1f 50%,#e11d48 160%)' },
  { k: 'ORDER · COURIER', h: 'অর্ডার আর কুরিয়ার এক জায়গায়', p: 'Steadfast · Pathao · RedX · হিসাব সহজ', u: 'জানুন ›', href: 'https://myrosebd.com/order-management', bg: 'linear-gradient(135deg,#111 0%,#2b0710 70%,#f43f5e 150%)' },
];
let slide = 0;
function drawBanner() {
  $('banner').innerHTML = SLIDES.map((s, i) => `<a class="sl${i === slide ? ' on' : ''}" href="${s.href}" style="background:${s.bg}"><div class="k">${s.k}</div><h3>${s.h}</h3><p>${s.p}</p><span class="u">${s.u}</span><img src="/edit/img/rose-white.png" alt=""></a>`).join('');
  $('dots').innerHTML = SLIDES.map((s, i) => `<i class="${i === slide ? 'a' : ''}"></i>`).join('');
}
drawBanner();
setInterval(() => { slide = (slide + 1) % SLIDES.length; document.querySelectorAll('#banner .sl').forEach((e, i) => e.classList.toggle('on', i === slide)); document.querySelectorAll('#dots i').forEach((e, i) => e.className = i === slide ? 'a' : ''); }, 4000);

// ---------- home tools ----------
const HOME_TOOLS = [
  ['✂', 'Auto Cut', 'next'], ['∿', 'Clean Sound', 'next'], ['☰', 'Bangla Captions', 'next'],
  ['◎', 'Remove BG', 'next'], ['✦', 'Enhance', 'free', 'enhance'], ['❖', 'Filters', 'free', 'filters'],
  ['◐', 'Color', 'free', 'adjust'], ['▣', 'Cover Maker', 'free', 'cover'], ['♫', 'Music', 'free', 'music'],
];
$('homeTools').innerHTML = HOME_TOOLS.map((t, i) => `<button data-i="${i}"><span class="tag ${t[2] === 'free' ? 'free' : 'next'}">${t[2] === 'free' ? 'FREE' : 'NEXT'}</span><span class="ic">${t[0]}</span>${t[1]}</button>`).join('');
$('homeTools').querySelectorAll('button').forEach(b => b.onclick = async () => {
  const t = HOME_TOOLS[+b.dataset.i];
  if (t[2] !== 'free') return toast('এই টুলটা পরের আপডেটে চালু হবে');
  if (t[3] === 'cover') return startPhoto({ ratio: '16:9', name: 'Cover' });
  const files = await pickFiles('filePick', true); if (!files.length) return;
  await startNew({}, files);
  const first = S.P.clips[0];
  if (!first) return;
  select('clip', first.id);
  if (t[3] === 'enhance') { change(() => Object.assign(first.adj, { br: 0.06, ct: 0.14, sat: 0.2, warm: 0.05 })); toast('ছবি উজ্জ্বল ও পরিষ্কার করা হয়েছে'); runTool('adjust', 'ok'); }
  if (t[3] === 'filters') runTool('filters', 'ok');
  if (t[3] === 'adjust') runTool('adjust', 'ok');
  if (t[3] === 'music') { select(null); runTool('audio', 'ok'); }
});

// ---------- templates ----------
const TPLS = [
  { n: 'Facebook Reel', d: '9:16 · লেখা সহ', ratio: '9:16', bg: '#000000', texts: [{ text: 'আজকের অফার', y: 0.18, size: 120, st: 'offer' }, { text: 'এখনই অর্ডার করুন', y: 0.82, size: 80, st: 'yellow' }] },
  { n: 'Product offer', d: '1:1 · দাম ও ছাড়', ratio: '1:1', bg: '#e11d48', texts: [{ text: '৫০% ছাড়', y: 0.2, size: 170, st: 'title' }, { text: 'মাত্র ৪৯৯ টাকা', y: 0.8, size: 100, st: 'clean' }] },
  { n: 'YouTube video', d: '16:9 · শিরোনাম', ratio: '16:9', bg: '#000000', texts: [{ text: 'ভিডিওর শিরোনাম', y: 0.15, size: 110, st: 'classic' }] },
  { n: 'Islamic quote', d: '9:16 · সুন্দর লেখা', ratio: '9:16', bg: '#0b0b0b', texts: [{ text: 'নিশ্চয়ই কষ্টের সাথে\nস্বস্তি আছে', y: 0.5, size: 110, st: 'quote' }] },
  { n: 'Story', d: '9:16 · ছবি দিয়ে গল্প', ratio: '9:16', bg: '#ffffff', texts: [{ text: 'আমার দিন', y: 0.12, size: 110, st: 'neon' }] },
  { n: 'Instagram post', d: '4:5 · পরিষ্কার লেখা', ratio: '4:5', bg: '#111111', texts: [{ text: 'নতুন কালেকশন', y: 0.88, size: 100, st: 'subtitle' }] },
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
  toast('নিচের ＋ চেপে নিজের ভিডিও বা ছবি যোগ করুন', 3200);
});

// ---------- AI list ----------
const AI = [
  ['✦', 'Auto enhance', 'এক চাপে ছবি ও ভিডিও উজ্জ্বল', 'ok'], ['⚑', 'Auto beats', 'গানের তাল খুঁজে দাগ বসায়', 'ok'],
  ['☰', 'Bangla captions', 'কথা শুনে বাংলা লেখা বসাবে', 'next'], ['∿', 'Clean sound', 'আওয়াজের শব্দ দূর করবে', 'next'], ['◎', 'Remove background', 'পেছনের দৃশ্য সরাবে', 'next'],
  ['☺', 'Retouch', 'মুখ মসৃণ', 'next'], ['文', 'Translate', 'বাংলা ↔ ইংরেজি', 'next'], ['♪', 'Text to voice', 'লেখা থেকে আওয়াজ', 'next'], ['✂', 'Auto cut', 'চুপ থাকা অংশ কেটে দেবে', 'next'],
  ['▶', 'AI video', '', 'soon'], ['⤢', 'AI expand', '', 'soon'], ['◡', 'Lip sync', '', 'soon'], ['◉', 'Eye contact', '', 'soon'], ['☀', 'Relight', '', 'soon'], ['HD', 'AI quality', '', 'soon'], ['⌫', 'AI remove', '', 'soon'],
];
$('aiList').innerHTML = AI.map(a => `<div class="row"><div class="ic">${a[0]}</div><div class="tx"><b>${a[1]}</b><small class="bn">${a[2]}</small></div><span class="chipst ${a[3] === 'ok' ? 'ok' : 'nx'}">${a[3] === 'ok' ? 'READY' : a[3] === 'next' ? 'NEXT' : 'SOON'}</span></div>`).join('');

// ---------- projects ----------
async function drawProjects() {
  const list = await listProjects();
  const fmtD = s => { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  $('recent').innerHTML = list.length ? list.slice(0, 10).map(p => `<div class="pj" data-id="${p.id}"><div class="th" style="background-image:url('${p.thumb || ''}')"><b>${fmtD(p.dur)}</b></div><small>${esc(p.name)}</small></div>`).join('') : '<div class="empty bn">এখনও কোনো প্রজেক্ট নেই — NEW VIDEO চাপুন</div>';
  $('allProjects').innerHTML = list.length ? list.map(p => `<div class="pj" data-id="${p.id}"><div class="th" style="background-image:url('${p.thumb || ''}')"></div><div class="bar"><span>${esc(p.name)}</span><button data-del="${p.id}" aria-label="Delete">🗑</button></div></div>`).join('') : '<p class="note">এখনও কোনো প্রজেক্ট নেই।</p>';
  document.querySelectorAll('.pj[data-id]').forEach(e => e.querySelector('.th').onclick = async () => { const P = await openProject(e.dataset.id); if (P) openEditor(P, true); else toast('প্রজেক্ট খোলা গেল না'); });
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async ev => { ev.stopPropagation(); if (confirm('এই প্রজেক্ট মুছে ফেলবেন?')) { await deleteProject(b.dataset.del); drawProjects(); } });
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
  if (!f.type.startsWith('image')) { toast('একটা ছবি বাছুন'); return; }
  await startNew({ photo: true, ratio: opts.ratio || 'original', name: opts.name || 'Photo' }, [f]);
}
$('newVideo').onclick = async () => { const files = await pickFiles('filePick', true); if (files.length) startNew({}, files); };
$('editPhoto').onclick = () => startPhoto();

// ---------- install as an app ----------
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
$('installBtn').onclick = async () => {
  if (installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; }
  else toast('ব্রাউজারের মেনু (⋮) থেকে "Install app" বা "Add to Home screen" চাপুন', 3500);
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

const h = location.hash.replace('#', '');
history.replaceState({ s: 'home', tab: 'edit' }, '', '/edit/');
showTab(['templates', 'ai', 'library', 'me'].includes(h) ? h : 'edit', false);
