// 🔒 Dec 26 2026 16:31 (owner: templates and profile like the big editor's). Own file. Likes, saves, follows, comments, "used by", reports.
// Every number comes from real people (Supabase, functions ed_*). Looking needs no login; doing needs his MY ROSE BD login (same site, same device).
// Saved and Following also work without a login (kept on this device) and go into the account at the first sign-in.
import { toast } from './tools.js';
const U = 'https://ukgwipazzjstjkdfaozg.supabase.co', KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES', SK = 'sb-ukgwipazzjstjkdfaozg-auth-token'; // the public key of the website
export const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const I = (d, w = 24, f = 'none') => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="${f}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const D = { heart: '<path d="M12 20s-7.5-4.6-9-9.2C1.8 7 4.2 4.5 7 4.5c2 0 3.8 1.1 5 3 1.2-1.9 3-3 5-3 2.8 0 5.2 2.5 4 6.3-1.5 4.6-9 9.2-9 9.2z"/>', talk: '<path d="M4 5h16v11h-7l-4 4v-4H4z"/><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01"/>', save: '<path d="M6 4h12v16l-6-4.5L6 20z"/>', share: '<path d="M14 5l7 7-7 7v-4C8 15 5 17 3 20c0-6 4-10 11-11z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', flag: '<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>', link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>', more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', user: '<circle cx="12" cy="8.5" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>' };
/** 0 → '' · 1234 → 1.2K */
export const few = n => (!n ? '' : n < 1000 ? String(n) : n < 1e6 ? (n / 1e3).toFixed(n < 1e4 ? 1 : 0).replace(/\.0$/, '') + 'K' : (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M');
export const face = (p, n, w = 34) => { const ok = /^https:\/\/lh[3-6]\.googleusercontent\.com\/[\w\-/=.]+$/.test(p || ''); return `<span class="so-f" style="width:${w}px;height:${w}px;font-size:${Math.round(w * 0.42)}px">${ok ? `<img src="${U}/functions/v1/avatar?u=${encodeURIComponent(p)}" alt="" loading="lazy">` : esc([...(n || '?').trim()][0] || '?')}</span>`; };

// ---------- the login of the website ----------
const read = () => { try { const s = JSON.parse(localStorage.getItem(SK) || 'null'); return s && (s.access_token ? s : s.currentSession) || null; } catch { return null; } };
export const signedIn = () => !!(read() || {}).refresh_token;
async function token() {
  const ok = s => s && s.access_token && (s.expires_at || 0) * 1000 > Date.now() + 30000; let s = read(); if (!s || ok(s)) return s ? s.access_token : null;
  const renew = async () => { // the same lock as the website's own login, so both never renew at once
    s = read(); if (!s) return null; if (ok(s)) return s.access_token; const r = await fetch(U + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) }); if (!r.ok) return null;
    const n = await r.json(); if (!n.access_token) return null; if (!n.expires_at) n.expires_at = Math.floor(Date.now() / 1000) + (n.expires_in || 3600); localStorage.setItem(SK, JSON.stringify(n)); return n.access_token;
  };
  return navigator.locks ? navigator.locks.request('lock:' + SK, renew) : renew();
}
const SAY = { sign_in: 'Please sign in again', link: 'Links are not allowed here', words: 'Please write politely', slow: 'A little slower, please', twice: 'You wrote this already', blocked: 'You cannot write here any more', name: 'This name cannot be used', length: 'Too short or too long', not_found: 'This is not here any more' };
export async function call(fn, args = {}, need = true) {
  let t = null; try { t = await token(); } catch { /* no net */ } if (need && !t) throw new Error(SAY.sign_in);
  const r = await fetch(`${U}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: JSON.stringify(args) }), j = await r.json().catch(() => null); if (!r.ok) throw new Error(SAY[(j && j.message) || ''] || 'Did not work. Check your internet'); return j;
}

// ---------- what is known ----------
const get = k => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } }, LS = 'mrbd-tv-saved', LF = 'mrbd-tv-follow', SYNC = 'mrbd-tv-sync';
const N = { s: {}, f: {} }, mine = { like: new Set(), save: new Set(get(LS)), follow: new Set(get(LF)) }; export let me = null; let at = 0, going = null;
const put = () => { try { localStorage.setItem(LS, JSON.stringify([...mine.save])); localStorage.setItem(LF, JSON.stringify([...mine.follow])); } catch { /* private window */ } };
const tell = () => dispatchEvent(new Event('mrbd-social')); const POS = { like: 0, save: 1, use: 2, talk: 3 };
export const count = (id, k) => (N.s[id] || [])[POS[k]] || 0, fans = k => N.f[k] || 0, has = (k, id) => mine[k].has(id), listOf = k => [...mine[k]];
const setN = (id, k, n) => { (N.s[id] = N.s[id] || [0, 0, 0, 0])[POS[k]] = Math.max(0, n || 0); };
export async function load(force) {
  if (going) return going; if (!force && Date.now() - at < 60000) return; at = Date.now();
  return going = (async () => {
    try {
      const j = await call('ed_state', {}, false); N.s = j.s || {}; N.f = j.f || {}; me = j.me || null;
      if (me) {
        const who = ((read() || {}).user || {}).id || '1'; mine.like = new Set(me.like);
        if (localStorage.getItem(SYNC) !== who) { const s = [...mine.save].filter(x => !me.save.includes(x)).slice(0, 60), f = [...mine.follow].filter(x => !me.follow.includes(x)); for (const x of s) await call('ed_mark', { p_tpl: x, p_kind: 'save', p_on: true }).then(n => setN(x, 'save', n), () => {}); for (const x of f) await call('ed_follow', { p_series: x, p_on: true }).then(n => { N.f[x] = n; }, () => {}); me.save.push(...s); me.follow.push(...f); localStorage.setItem(SYNC, who); }
        mine.save = new Set(me.save); mine.follow = new Set(me.follow); put();
      } else mine.like = new Set();
      tell();
    } catch { at = 0; } finally { going = null; }
  })();
}
/** like · save · follow: seen at once, put back when the server says no */
export async function mark(k, id, on) {
  if (!signedIn() && k === 'like') return ask('like templates'); const S = mine[k], was = S.has(id); if (was === on) return; const show = v => { v ? S.add(id) : S.delete(id); if (k !== 'like') put(); };
  show(on); if (!signedIn()) return tell(); const b = k === 'follow' ? fans(id) : count(id, k), set = n => { if (k === 'follow') N.f[id] = n; else setN(id, k, n); }; set(b + (on ? 1 : -1)); tell();
  try { set(await call(k === 'follow' ? 'ed_follow' : 'ed_mark', k === 'follow' ? { p_series: id, p_on: on } : { p_tpl: id, p_kind: k, p_on: on })); } catch (e) { show(was); set(b); toast(e.message); } tell();
}
export const used = id => call('ed_use', { p_tpl: id }, false).then(n => { if (n) { setN(id, 'use', n); tell(); } }, () => {});
export const saveProfile = async (n, b) => { await call('ed_profile_set', { p_name: n, p_bio: b }); await load(true); };

// ---------- sheets from below (phone) / in the middle (computer) ----------
export function sheet(cls, title, build, onClose) {
  const w = el('div', 'so-w ' + cls, `<div class="so-b" role="dialog" aria-label="${esc(title)}"><div class="so-h"><b>${esc(title)}</b><button aria-label="Close">${I(D.x, 20)}</button></div><div class="so-c"></div></div>`), close = () => { if (!w.isConnected) return; w.remove(); removeEventListener('keydown', key, true); removeEventListener('popstate', close); if (onClose) onClose(); }, key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  w.querySelector('.so-h button').onclick = close; w.onclick = e => { if (e.target === w) close(); }; for (const n of ['touchstart', 'touchend']) w.addEventListener(n, e => e.stopPropagation(), { passive: true }); addEventListener('keydown', key, true); addEventListener('popstate', close); document.body.appendChild(w); build(w.querySelector('.so-c'), close, w); return close;
}
export function ask(what) { sheet('sm', 'Sign in', b => { b.innerHTML = `<p>Sign in to ${esc(what)}. It is the same free account as ROSE and your shop.</p><a class="so-go" href="/app?open=edit">Sign in</a><small>Your projects stay on this device.</small>`; }); }

// ---------- comments ----------
const day = d => { const t = new Date(d), n = new Date(); return (t.getFullYear() === n.getFullYear() ? '' : t.getFullYear() + '-') + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
export function commentsBox(host, id, onCount) {
  let to = null, L = null, busy = false; host.innerHTML = `<div class="cm-l"><p class="cm-e">Loading…</p></div><div class="cm-i"><div class="cm-to hide"><span></span><button aria-label="Cancel reply">${I(D.x, 14)}</button></div><form><input maxlength="300" placeholder="${signedIn() ? 'Add comment' : 'Sign in to comment'}" aria-label="Comment" autocomplete="off"><button aria-label="Send">${I(D.up, 18)}</button></form><div class="cm-m">${['😂', '❤️', '🥰', '😳', '👍', '🔥', '🙌', '👏'].map(e => `<button type="button">${e}</button>`).join('')}</div></div>`;
  const box = host.querySelector('.cm-l'), f = host.querySelector('form'), inp = f.querySelector('input'), bar = host.querySelector('.cm-to'); inp.onfocus = () => { if (!signedIn()) { inp.blur(); ask('write a comment'); } }; host.querySelectorAll('.cm-m button').forEach(b => { b.onclick = () => { if (!signedIn()) return ask('write a comment'); if (inp.value.length < 290) inp.value += b.textContent; }; });
  const reply = c => { to = c; bar.classList.toggle('hide', !c); if (c) { bar.querySelector('span').textContent = 'Reply to ' + c.n; inp.focus(); } }; bar.querySelector('button').onclick = () => reply(null);
  const one = c => { const r = el('div', 'cm-c' + (c.r ? ' re' : ''), `${face(c.p, c.n, c.r ? 26 : 32)}<div><b>${esc(c.n)}${c.us ? '<em>MY ROSE BD</em>' : ''}</b><p>${esc(c.t)}</p><small>${day(c.d)}<button data-a="r">Reply</button>${c.mine || (me && me.admin) ? '<button data-a="d">Delete</button>' : '<button data-a="f">Report</button>'}</small></div><button class="ht${c.on ? ' on' : ''}" aria-label="Like this comment">${I(D.heart, 15, c.on ? 'currentColor' : 'none')}<i>${few(c.l)}</i></button>`);
    r.querySelector('[data-a=r]').onclick = () => (signedIn() ? reply(c) : ask('reply')); const d = r.querySelector('[data-a=d]'), q = r.querySelector('[data-a=f]'); if (d) d.onclick = async () => { if (d.textContent === 'Delete') { d.textContent = 'Tap again to delete'; setTimeout(() => { d.textContent = 'Delete'; }, 3000); return; } try { await call('ed_comment_hide', { p_id: c.id }); draw(); } catch (e) { toast(e.message); } }; if (q) q.onclick = () => report(null, c.id);
    r.querySelector('.ht').onclick = async () => { if (!signedIn()) return ask('like comments'); c.on = !c.on; c.l += c.on ? 1 : -1; r.replaceWith(one(c)); try { await call('ed_comment_like', { p_id: c.id, p_on: c.on }); } catch (e) { toast(e.message); } }; return r; };
  async function draw() { try { L = await call('ed_comment_list', { p_tpl: id }, false); } catch (e) { box.innerHTML = `<p class="cm-e">${esc(e.message)}</p>`; return; } if (!host.isConnected) return; box.innerHTML = L.length ? '' : '<p class="cm-e">No comments yet. Write the first one.</p>'; for (const c of L.filter(x => !x.r)) { box.appendChild(one(c)); L.filter(x => x.r === c.id).reverse().forEach(x => box.appendChild(one(x))); } setN(id, 'talk', L.length); tell(); if (onCount) onCount(L.length); }
  f.onsubmit = async e => { e.preventDefault(); const t = inp.value.trim(); if (!t || busy) return; if (!signedIn()) return ask('write a comment'); busy = true; try { await call('ed_comment_add', { p_tpl: id, p_body: t, p_parent: to ? to.id : null }); inp.value = ''; reply(null); await draw(); box.scrollTop = 0; } catch (x) { toast(x.message, 3000); } finally { busy = false; } }; draw();
}
export function report(tpl, cid) { if (!signedIn()) return ask('report'); sheet('sm', 'Report', (b, close) => { b.innerHTML = '<p>What is wrong? It goes to the MY ROSE BD team.</p>'; for (const w of ['Rude or hateful', 'Adult content', 'Spam or fake', 'Uses my work', 'Something else']) { const q = el('button', 'so-r', w); q.onclick = async () => { close(); try { await call('ed_report', { p_tpl: tpl, p_comment: cid, p_reason: w }); toast('Thank you. We will look at it', 3000); } catch (e) { toast(e.message); } }; b.appendChild(q); } }); }

// ---------- Send to ----------
const LOGO = { wa: ['WhatsApp', '#25d366', '<path fill="#fff" d="M12 4.200a7.800 7.800 0 0 0-6.700 11.700L4.200 19.800l4-1A7.800 7.800 0 1 0 12 4.200zm4.500 11c-.2.6-1.100 1.100-1.600 1.100-.4.100-.9.200-3-.7-2.500-1.100-4.100-3.700-4.200-3.900-.1-.2-1-1.300-1-2.500s.6-1.800.9-2c.2-.3.500-.3.700-.3h.500c.2 0 .4 0 .6.500l.8 1.900c.1.2.1.3 0 .5l-.3.5-.4.400c-.1.100-.3.300-.1.600.2.300.7 1.200 1.500 1.900 1 .9 1.900 1.200 2.200 1.300.200.100.400.100.600-.1l.8-1c.2-.300.4-.200.600-.1l1.900.9c.300.100.500.200.500.300.100.100.100.600-.1 1.200z"/>'], fb: ['Facebook', '#1877f2', '<path fill="#fff" d="M13.400 20v-7.300h2.400l.4-2.900h-2.800V8c0-.8.200-1.400 1.400-1.400h1.500V4.100c-.3 0-1.100-.1-2.200-.1-2.200 0-3.700 1.300-3.700 3.800v2H8v2.900h2.400V20z"/>'], ms: ['Messenger', '#0a7cff', '<path fill="#fff" d="M12 4c-4.600 0-8 3.300-8 7.700 0 2.300 1 4.300 2.600 5.700v2.800l2.500-1.400c.9.300 1.900.4 2.900.4 4.600 0 8-3.300 8-7.600S16.600 4 12 4zm.8 10.100l-2-2.200-4 2.200L11.100 9.500l2.100 2.200 3.900-2.200z"/>'] };
export function shareSheet(t) {
  const url = `https://www.myrosebd.com/edit/?t=${t.id}#templates`, e = encodeURIComponent(url), go = u => window.open(u, '_blank', 'noopener');
  sheet('sh', 'Send to', (b, close) => {
    const row = L => { const r = el('div', 'so-s'); for (const [n, ic, f, c] of L) { const q = el('button', '', `<i${c ? ` style="background:${c}"` : ''}>${ic}</i><span>${n}</span>`); q.onclick = () => { close(); f(); }; r.appendChild(q); } b.appendChild(r); }, lg = k => `<svg viewBox="0 0 24 24" width="30" height="30">${LOGO[k][2]}</svg>`, phone = matchMedia('(pointer:coarse)').matches;
    row([['WhatsApp', lg('wa'), () => go('https://wa.me/?text=' + encodeURIComponent(t.n + ' ') + e), LOGO.wa[1]], ['Facebook', lg('fb'), () => go('https://www.facebook.com/sharer/sharer.php?u=' + e), LOGO.fb[1]], ...(phone ? [['Messenger', lg('ms'), () => { location.href = 'fb-messenger://share/?link=' + e; }, LOGO.ms[1]]] : []), ...(navigator.share ? [['Other', I(D.more, 24), () => navigator.share({ title: t.n, url }).catch(() => {})]] : [])]);
    const s = has('save', t.id); row([['Report', I(D.flag, 22), () => report(t.id, null)], [s ? 'Saved' : 'Save', I(D.save, 22, s ? 'currentColor' : 'none'), () => mark('save', t.id, !s)], ['Copy link', I(D.link, 22), async () => { try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch { toast(url, 6000); } }]]); const c = el('button', 'so-x', 'Cancel'); c.onclick = close; b.appendChild(c);
  });
}
addEventListener('storage', e => { if (e.key === SK) load(true); }); addEventListener('focus', () => { if (signedIn() !== !!me) load(true); });
