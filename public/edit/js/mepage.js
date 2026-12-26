// 🔒 Dec 26 2026 10:11 (owner's 8 pictures: "এরকম ভাবেই আমাদের থিমে … কোনা হালকা রাউন্ড … আমাদের যে কালার"): the ME tab and its pages:
// sign in, history, help centre, questions, guides, help chat, settings. Own file; app.js only calls meInit / mePop.
// Everything shown is true: no plan to buy, no invented view counts, projects stay on the device. The help chat answers from helptext.js on
// the device (nothing is sent anywhere); what it cannot answer goes to our WhatsApp / Messenger by the person's own tap.
import { GUIDES, FAQ, OPEN_SOURCE } from './helptext.js';
import { meNums, reportRow, profileHtml, profileOn, reportsHtml, reportsOn } from './meprofile.js'; import { load, me as acc, face } from './tvsocial.js'; // 🔒 Dec 26 2026 16:31: his own page

const I = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = {
  back: I('<path d="M15 5l-7 7 7 7"/>'), go: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5l7 7-7 7"/></svg>',
  gear: I('<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><circle cx="12" cy="12" r="3"/>'), user: I('<circle cx="12" cy="8.5" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'),
  gift: I('<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13"/><path d="M12 7c-5 0-5-4-2.5-4S12 7 12 7s0-4 2.5-4S17 7 12 7"/>'), clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), help: I('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.500a2.5 2.5 0 1 1 3.6 2.200c-.8.4-1.2.9-1.2 1.800M12 16.800v.1"/>'),
  book: I('<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>'), chat: I('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'), rose: I('<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>'),
  tpl: I('<rect x="4" y="3" width="11" height="18" rx="2"/><path d="M19 6v12"/>'), cc: I('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 10.300a2.2 2.2 0 1 0 0 3.400M17 10.300a2.2 2.2 0 1 0 0 3.4"/>'), note: I('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'), wand: I('<path d="M4 20L15 9M13 7l4 4M18 3v3M16.5 4.500h3M7 4v2M6 5h2"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'), cut: I('<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M8 15L18 3M16 15L6 3"/>'), text: I('<path d="M5 7V4h14v3M12 4v16M9 20h6"/>'), bg: I('<circle cx="12" cy="9" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/><path d="M3 7V3h4M17 3h4v4"/>'), save: I('<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>'),
  up: I('<path d="M7 11v9H4v-9zM7 11l4-8c2 0 2.5 1.5 2 3l-.6 3H19c1.5 0 2 1 1.7 2.300l-1.5 6.500c-.3 1.3-1 2.2-2.4 2.200H7"/>'), send: I('<path d="M4 12l16-8-5 16-3.5-6.500z"/>'),
  moon: I('<path d="M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10z"/>'), mail: I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 7l8 6 8-6"/>'),
  g: '<svg viewBox="0 0 48 48" width="22" height="22"><path fill="#FFC107" d="M43.6 20H24v8h11.300C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.9 1.2 8 3l5.7-5.700C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-4z"/><path fill="#FF3D00" d="M6.3 14.700l6.6 4.800C14.7 15.1 19 12 24 12c3 0 5.9 1.2 8 3l5.7-5.700C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.700z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.200l-6.2-5.200C29.2 35 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20H24v8h11.300a12 12 0 0 1-4.1 5.600l6.2 5.200C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-4z"/></svg>',
};
const GI = { newvideo: 'plus', split: 'cut', templates: 'tpl', audio: 'note', text: 'text', captions: 'cc', removebg: 'bg', export: 'save' };
const GC = ['#e11d48,#7a0b2c', '#f97316,#b91c1c', '#db2777,#7e22ce', '#e11d48,#9a3412', '#be123c,#4c0519', '#ea580c,#be123c', '#c026d3,#881337', '#dc2626,#701a75'];
const esc = s => String(s || '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
/** new videos get the MY ROSE BD ending unless he switched it off in Settings */
export const endingOff = () => get('mrbd-edit-ending', 'on') === 'off';
/** only the name and picture of who is signed in on myrosebd.com (same site, same device) */
function who() { try { const s = JSON.parse(get('sb-ukgwipazzjstjkdfaozg-auth-token', 'null')); const u = s && (s.user || (s.currentSession && s.currentSession.user)); if (!u) return null; const m = u.user_metadata || {}; const p = String(m.avatar_url || m.picture || ''); return { n: m.full_name || m.name || String(u.email || '').split('@')[0], e: u.email || '', p: /^https:\/\//.test(p) ? p : '', p0: p }; } catch (e) { return null; } }

let O = null, pg = null, talk = [];
const row = (ic, t, x = '', a = '') => `<button class="me-r" ${a}>${ic}<span>${t}</span><span class="x">${x}${IC.go}</span></button>`;
const nav = (n, arg) => { history.pushState({ s: 'home', tab: 'me', mp: n, a: arg }, '', '/edit/#me'); show(n, arg); };

export function meInit(o) {
  O = o;
  const w = document.querySelector('.page[data-page="me"] .wrap'), old = document.createElement('div');
  old.id = 'meOld'; old.className = 'hide'; while (w.firstChild) old.appendChild(w.firstChild); document.body.appendChild(old); // the switch and the install button keep their work; Settings shows them
  const m = document.createElement('div'); m.className = 'me'; w.appendChild(m);
  pg = document.createElement('div'); pg.id = 'mepg'; document.body.appendChild(pg);
  meDraw(); side(); load();
  addEventListener('mrbd-social', () => { meDraw(); side(); const st = history.state || {}; if (pg.classList.contains('on') && st.mp === 'profile' && !document.querySelector('.so-w')) { const b = pg.querySelector('.mp-b'), y = b ? b.scrollTop : 0; show('profile', null).then(() => { const n = pg.querySelector('.mp-b'); if (n) n.scrollTop = y; }); } });
}
// computer: his card on top of the left column (css/tv2.css)
function side() {
  let c = document.getElementById('sideMe'); if (!c) { c = document.createElement('div'); c.id = 'sideMe'; document.getElementById('tabs').prepend(c); } const u = who(), n = u && ((acc && acc.p && acc.p.n) || u.n);
  c.innerHTML = `<button class="w">${u ? face((acc && acc.p && acc.p.p) || u.p0, n, 36) : `<span class="me-av">${IC.user}</span>`}<span><b>${u ? esc(n) : 'Sign in'}</b><small>${u ? 'My profile' : 'Your free account'}</small></span></button><button class="nv">${IC.plus}New video</button>`;
  c.querySelector('.w').onclick = () => { O.tab('me'); nav(who() ? 'profile' : 'signin'); }; c.querySelector('.nv').onclick = () => O.newVideo();
}
export function meDraw() {
  const m = document.querySelector('.me'); if (!m) return; const u = who();
  m.innerHTML = `<div class="me-top"><button class="me-chip" data-n="shop">${IC.gift}<span>Free shop website for 15 days</span>${IC.go}</button><button class="me-ib" data-n="settings" aria-label="Settings">${IC.gear}</button></div>
  <button class="me-who" data-n="${u ? 'profile' : 'signin'}">${u ? face((acc && acc.p && acc.p.p) || u.p0, (acc && acc.p && acc.p.n) || u.n, 68) : `<span class="me-av">${IC.user}</span>`}<span><b>${u ? esc((acc && acc.p && acc.p.n) || u.n) : 'Tap to sign in'}</b><small>${u ? esc((acc && acc.p && acc.p.b) || u.e) : 'Your MY ROSE BD account ›'}</small></span></button>${meNums()}
  <div class="me-card"><div class="t"><div><b>Free for everyone</b><small>Every tool is open. Nothing to buy.</small></div><button data-n="new">New video</button></div>
  <div class="g"><button data-n="tpl">${IC.tpl}Templates</button><button data-n="g:captions">${IC.cc}Captions</button><button data-n="g:audio">${IC.note}Music</button><button data-n="g:removebg">${IC.bg}Remove BG</button></div></div>
  <div class="me-l">${u ? row(IC.user, 'Account', '', 'data-n="account"') : ''}${reportRow() >= 0 ? row(IC.help, 'Reported comments', reportRow() || '', 'data-n="reports"') : ''}${row(IC.clock, 'View history', '', 'data-n="history"')}${row(IC.book, 'Guides', '', 'data-n="guides"')}${row(IC.help, 'Help Center', '', 'data-n="help"')}${row(IC.gear, 'Settings', '', 'data-n="settings"')}</div>`;
  m.querySelectorAll('[data-pf]').forEach(b => { b.onclick = () => nav(u || b.dataset.pf !== 'talk' ? 'profile' : 'signin', b.dataset.pf); });
  m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { const n = b.dataset.n; if (n === 'new') return O.newVideo(); if (n === 'tpl') return O.tab('templates'); if (n === 'shop') return window.open('/start', '_blank', 'noopener'); if (n[1] === ':') return nav('guide', GUIDES.findIndex(g => g[1] === n.slice(2))); nav(n); });
}
/** the phone's back and forward: true = it was one of these pages */
export function mePop(st) { if (st && st.s === 'home' && st.mp) { show(st.mp, st.a); return true; } if (pg && pg.classList.contains('on')) { hide(); return true; } return false; }
function hide() { keep(); pg.classList.remove('on'); pg.innerHTML = ''; meDraw(); }
function keep() { const o = document.getElementById('meOld'); pg.querySelectorAll('[data-old]').forEach(e => o.appendChild(e.firstChild)); } // give the borrowed switches back

const page = (t, body, foot = '') => `<div class="mp-h"><button data-back aria-label="Back">${IC.back}</button><b>${t}</b></div><div class="mp-b"><div class="in">${body}</div></div>${foot ? `<div class="mp-foot">${foot}</div>` : ''}`;
let tab = Object.keys(FAQ)[0];
async function show(n, a) {
  keep(); const P = PAGES[n]; if (!P) return hide();
  pg.innerHTML = await P(a); pg.classList.add('on');
  pg.querySelector('[data-back]').onclick = () => history.back();
  pg.querySelectorAll('[data-n]').forEach(b => b.onclick = () => nav(b.dataset.n, b.dataset.a));
  if (AFTER[n]) AFTER[n](a);
}
const ago = t => { const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d + ' days ago'; };
const PAGES = {
  signin: () => page('Sign in', `<div class="me-card" style="margin-top:4px"><div class="t" style="margin:0"><div><b>One account for all</b><small>ROSE · your shop · this editor</small></div></div></div><p class="mp-a" style="font-size:14.500px;line-height:1.6">Editing works without an account. Sign in to see your name here and to open your ROSE and your shop with one tap.</p>
    <div class="mp-sg"><a href="/app?open=edit">${IC.g}Sign in with Google</a><a href="/app?open=edit">${IC.mail}Sign in with email</a></div><p class="mp-n">By signing in you accept our <a href="/terms.html" target="_blank" rel="noopener">Terms</a> and <a href="/privacy.html" target="_blank" rel="noopener">Privacy Policy</a>.</p>`),
  account: () => { const u = who() || { n: '', e: '' }; return page('Account', `<div class="me-who"><span class="me-av">${u.p ? `<img src="${esc(u.p)}" alt="" referrerpolicy="no-referrer">` : IC.user}</span><span><b>${esc(u.n)}</b><small>${esc(u.e)}</small></span></div><a class="me-r" href="/app">${IC.chat}<span>Open ROSE</span><span class="x">${IC.go}</span></a><a class="me-r" href="/app?open=store">${IC.rose}<span>My shop</span><span class="x">${IC.go}</span></a><p class="mp-n">Sign out inside ROSE. Your projects stay on this device.</p>`); },
  profile: () => { const u = who() || { n: 'Guest', e: '', p0: '' }; return page('Profile', profileHtml(u)); }, reports: () => page('Reported comments', reportsHtml()),
  history: async () => { const l = (await O.projects()).slice(0, 40); return page('View history', l.length ? l.map(p => `<button class="mp-hr" data-p="${esc(p.id)}"><span class="im"></span><span><b>${esc(p.name)}</b><small>${ago(p.updated)} · ${p.photo ? 'Photo' : 'Video'}</small></span></button>`).join('') : `<p class="mp-n" style="margin-top:60px">Nothing here yet.<br>What you open will be listed here.</p>`); },
  guides: () => page('Guides', GUIDES.map((g, i) => `<button class="mp-g" data-n="guide" data-a="${i}"><span class="im">${IC[GI[g[1]]]}<u>${g[2].length} steps</u></span><span><b>${g[0]}</b><small>${esc(g[2][0])}</small></span></button>`).join('')),
  guide: i => { const g = GUIDES[+i] || GUIDES[0]; return page('Guide', `<div class="mp-a"><h2>${g[0]}</h2></div>` + g[2].map((s, k) => `<div class="mp-s"><i>${k + 1}</i><span>${esc(s)}</span></div>`).join(''), '<button data-try>Try it now</button>'); },
  help: () => { const u = who(); return page('Help Center', `<div class="mp-hi"><b>Hi${u ? ', ' + esc(u.n) : ''}</b><small>How can we help you?</small></div><div class="mp-t">Tools</div><div class="mp-2"><button data-n="guides">${IC.book}Guides</button><button data-n="chat">${IC.chat}Help chat</button><button data-n="settings">${IC.gear}Settings</button></div>
    <div class="mp-t">Questions</div><div class="mp-c">${Object.keys(FAQ).map(k => `<button data-t="${k}" class="${k === tab ? 'a' : ''}">${k}</button>`).join('')}</div><div id="mpQ"></div>`, '<button data-n="chat">Contact support</button>'); },
  faq: a => { const [k, i] = String(a).split('|'), q = (FAQ[k] || FAQ[tab])[+i || 0]; return page('Question', `<div class="mp-a"><h2>${esc(q[0])}</h2><p>${esc(q[1])}</p></div><div class="mp-yn"><span>Was this helpful?</span><div><button data-y="1">${IC.up}Yes</button><button data-y="0"><span style="display:flex;transform:scaleY(-1)">${IC.up}</span>No</button></div></div>`); },
  chat: () => page('Help chat', '<div class="mp-chat"></div>', `<form class="mp-in"><input maxlength="200" placeholder="Write your question" autocomplete="off"><button aria-label="Send">${IC.send}</button></form>`),
  settings: async () => { let mb = ''; try { const e = await navigator.storage.estimate(); mb = Math.round((e.usage || 0) / 1048576) + ' MB'; } catch (e) {} return page('Settings', `<div class="mp-t">Preferences</div><div class="me-r">${IC.moon}<span>Dark mode<small>Light is all white, dark is all black</small></span><span class="x" data-old="darkSw"></span></div><div class="me-r">${IC.tpl}<span>Add default ending<small>MY ROSE BD at the end of new videos</small></span><span class="x"><button class="switch${endingOff() ? '' : ' on'}" id="mpEnd" aria-label="Add default ending"><i></i></button></span></div><div class="me-r">${IC.save}<span>Install app<small>On your phone or computer</small></span><span class="x" data-old="installBtn"></span></div>
    <div class="mp-gr"></div><div class="mp-t">Feedback and about</div>${row(IC.chat, 'Feedback', '', 'data-n="chat"')}<a class="me-r" href="/terms.html" target="_blank" rel="noopener">${IC.book}<span>Terms and policies</span><span class="x">${IC.go}</span></a>${row(IC.cut, 'Open source notice', '', 'data-n="open"')}<div class="me-r">${IC.clock}<span>Space used on this device<small>Your projects and helpers of smart tools</small></span><span class="x">${mb}</span></div><div class="me-r">${IC.help}<span>Version<small>Made in Bangladesh · MD YOUSUF KHAN · MD IMTIAZ KHAN</small></span><span class="x">1.0</span></div>`); },
  open: () => page('Open source notice', OPEN_SOURCE.map(o => `<div class="me-r"><span>${o[0]}<small>${o[1]}</small></span></div>`).join('')),
};
const AFTER = {
  profile(a) { profileOn(pg, who() || { n: 'Guest', p0: '' }, a, hide); }, reports() { reportsOn(pg); },
  guides() { pg.querySelectorAll('.mp-g .im').forEach((e, i) => { e.style.background = `linear-gradient(140deg,${GC[i % GC.length]})`; }); },
  guide(i) { const k = (GUIDES[+i] || GUIDES[0])[1]; pg.querySelector('[data-try]').onclick = () => { hide(); if (k === 'templates') O.tab('templates'); else O.newVideo(); }; },
  async history() { const l = await O.projects(); pg.querySelectorAll('[data-p]').forEach(b => { const p = l.find(x => String(x.id) === b.dataset.p); if (p && p.thumb) b.querySelector('.im').style.backgroundImage = `url("${p.thumb}")`; b.onclick = () => { hide(); O.open(p.id); }; }); },
  help() { const q = () => { pg.querySelector('#mpQ').innerHTML = FAQ[tab].map((f, i) => `<button class="mp-q" data-q="${i}"><i>${i + 1}</i><span>${esc(f[0])}</span></button>`).join(''); pg.querySelectorAll('[data-q]').forEach(b => b.onclick = () => nav('faq', tab + '|' + b.dataset.q)); }; q(); pg.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; pg.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('a', x === b)); q(); }); },
  faq() { pg.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { pg.querySelectorAll('[data-y]').forEach(x => x.classList.toggle('a', x === b)); if (b.dataset.y === '0') nav('chat'); else O.toast('Thank you'); }); },
  settings() { for (const id of ['darkSw', 'installBtn']) { const s = pg.querySelector(`[data-old="${id}"]`), e = document.getElementById(id); if (s && e) s.appendChild(e); } pg.querySelector('#mpEnd').onclick = e => { const off = !endingOff(); put('mrbd-edit-ending', off ? 'off' : 'on'); e.currentTarget.classList.toggle('on', !off); }; },
  chat() { const box = pg.querySelector('.mp-chat'); if (!talk.length) talk = [{ t: 'Hello! Write what you need, in Bangla or English. For example: where is my saved video?' }]; const draw = () => { box.innerHTML = talk.map(m => `<div class="mp-m${m.u ? ' u' : ''}">${esc(m.t)}${m.b ? `<div class="b">${m.b.map(x => `<button data-f="${esc(x)}">${esc(x.split('|')[2])}</button>`).join('')}</div>` : ''}${m.c ? '<div class="b"><a href="https://wa.me/8801719188777" target="_blank" rel="noopener">WhatsApp</a><a href="https://m.me/myrosebd.official" target="_blank" rel="noopener">Messenger</a></div>' : ''}</div>`).join(''); box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const [k, i] = b.dataset.f.split('|'); talk.push({ u: 1, t: FAQ[k][i][0] }, { t: FAQ[k][i][1] }); draw(); }); const s = pg.querySelector('.mp-b'); s.scrollTop = s.scrollHeight; }; draw();
    pg.querySelector('form').onsubmit = e => { e.preventDefault(); const f = pg.querySelector('form input'), v = f.value.trim(); if (!v) return; f.value = ''; talk.push({ u: 1, t: v }, answer(v)); draw(); }; },
};
/** the best fitting question by its words; two or more words that fit = the answer, one = "did you mean", none = our people */
export function answer(v) {
  const low = v.toLowerCase().normalize('NFC'), ws = low.split(/[^a-z0-9\u0980-\u09ff]+/).filter(w => w.length > 2), L = [];
  for (const k in FAQ) FAQ[k].forEach((f, i) => { const keys = f[2].split(' '); let n = keys.filter(x => low.includes(x)).length * 2; const q = f[0].toLowerCase(); n += ws.filter(w => w.length > 3 && q.includes(w)).length; if (n) L.push([n, `${k}|${i}|${f[0]}`, f[1]]); });
  L.sort((a, b) => b[0] - a[0]);
  if (!L.length) return { t: 'I do not have that answer. Our team can help you here:', c: 1 };
  if (L[0][0] >= 4 && (!L[1] || L[0][0] > L[1][0])) return { t: L[0][2], c: 0 };
  return { t: 'Did you mean one of these? If not, write to our team.', b: L.slice(0, 3).map(x => x[1]), c: 1 };
}
