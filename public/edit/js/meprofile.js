// 🔒 Dec 26 2026 16:31 (owner: the profile like the big editor's). Own file. His own page: photo, name, a line about him, true numbers, Liked · Saved · Following;
// for the owner of the site also the reported comments. mepage.js opens it.
import { el, esc, I, D, few, face, me, load, listOf, count, fans, has, mark, saveProfile, call, signedIn, sheet } from './tvsocial.js';
import { poster, openIds, seriesOf, openSeries } from './tvpage.js';
import { toast } from './tools.js';
let tab = 'like';
const P = u => (me && me.p) || { n: u.n, p: u.p0 || '', b: '' };
/** the small row of numbers under the name on the ME tab */
export const meNums = () => `<div class="pf-n"><button data-pf="follow"><b>${few(listOf('follow').length) || 0}</b><small>Following</small></button><button data-pf="like"><b>${few(listOf('like').length) || 0}</b><small>Liked</small></button><button data-pf="save"><b>${few(listOf('save').length) || 0}</b><small>Saved</small></button><button data-pf="talk"><b>${few((me && me.comments) || 0) || 0}</b><small>Comments</small></button></div>`;
export const reportRow = () => (me && me.admin ? me.reports || 0 : -1);
export const profileHtml = u => { const p = P(u); return `<div class="pf"><div class="pf-h">${face(p.p, p.n, 84)}<h2>${esc(p.n)}</h2><p>${esc(p.b || 'Nothing written yet')}</p>${meNums()}${signedIn() ? '<div class="pf-e"><button class="ed">Edit profile</button></div>' : ''}</div><div class="pf-t">${[['like', 'Liked'], ['save', 'Saved'], ['follow', 'Following']].map(([k, n]) => `<button data-pt="${k}">${n}</button>`).join('')}</div><div class="pf-g"></div></div>`; };
export function profileOn(pg, u, start, leave) {
  if (start && start !== 'talk') tab = start; const g = pg.querySelector('.pf-g'), draw = () => {
    pg.querySelectorAll('[data-pt]').forEach(b => b.classList.toggle('a', b.dataset.pt === tab)); g.innerHTML = ''; g.classList.toggle('li', tab === 'follow');
    if (tab === 'follow') { for (const s of seriesOf()) { const r = el('div', 'pf-s', `${s.face}<div><b>${esc(s.n)}</b><small>${esc(s.d)} · ${s.c} templates${fans(s.k) ? ` · ${few(fans(s.k))} followers` : ''}</small></div><button class="tv-fo${has('follow', s.k) ? ' on' : ''}">${has('follow', s.k) ? 'Following' : 'Follow'}</button>`); r.querySelector('button').onclick = e => { e.stopPropagation(); mark('follow', s.k, !has('follow', s.k)); draw(); }; r.onclick = () => { leave(); openSeries(s.k); }; g.appendChild(r); } return; }
    const L = listOf(tab).reverse().filter(poster); if (!L.length) { g.innerHTML = `<p class="cm-e">${tab === 'like' ? 'Templates you like come here.' : 'Templates you save come here.'}</p>`; return; }
    for (const id of L) { const p = poster(id), n = few(count(id, 'like')), b = el('button', 'pf-c', `<img src="${p.src}" alt="${esc(p.n)}" loading="lazy">${n ? `<span>${I(D.heart, 12)}${n}</span>` : ''}`); b.onclick = () => openIds(L, id); g.appendChild(b); } };
  pg.querySelectorAll('[data-pt]').forEach(b => { b.onclick = () => { tab = b.dataset.pt; draw(); }; }); pg.querySelectorAll('[data-pf]').forEach(b => { b.onclick = () => { if (b.dataset.pf !== 'talk') { tab = b.dataset.pf; draw(); } }; }); draw();
  const e = pg.querySelector('.ed'); if (e) e.onclick = () => sheet('sm', 'Edit profile', (b, close) => { const p = P(u); b.innerHTML = `<label>Name<input class="n" maxlength="40" value="${esc(p.n)}"></label><label>About you<input class="b" maxlength="120" value="${esc(p.b)}" placeholder="One short line"></label><p>Your name and photo are seen by others beside your comments.</p><button class="so-go">Save</button>`; b.querySelector('.so-go').onclick = async v => { v.target.disabled = true; try { await saveProfile(b.querySelector('.n').value, b.querySelector('.b').value); close(); toast('Saved'); } catch (x) { toast(x.message, 3000); v.target.disabled = false; } }; });
}
export const reportsHtml = () => '<div class="rp"><p class="cm-e">Loading…</p></div>';
export async function reportsOn(pg) {
  const w = pg.querySelector('.rp'); let L; try { L = await call('ed_reports_list'); } catch (e) { w.innerHTML = `<p class="cm-e">${esc(e.message)}</p>`; return; } w.innerHTML = L.length ? '' : '<p class="cm-e">Nothing to look at. Good.</p>';
  for (const r of L) { const c = el('div', 'rp-c', `<b>${esc(r.why || 'Report')}</b><small>${esc((poster(r.tpl) || {}).n || r.tpl)}${r.n ? ' · by ' + esc(r.n) : ''}${r.h ? ' · hidden now' : ''}</small>${r.c ? `<p>${esc(r.t)}</p>` : '<p>The template itself</p>'}<div>${(r.c ? [['keep', 'Keep it'], ['remove', 'Remove'], ['block', 'Remove and block writer']] : [['keep', 'Done']]).map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div>`); c.querySelectorAll('[data-k]').forEach(b => { b.onclick = async () => { try { await call('ed_report_done', { p_id: r.id, p_act: b.dataset.k }); await load(true); reportsOn(pg); } catch (e) { toast(e.message); } }; }); w.appendChild(c); }
}
