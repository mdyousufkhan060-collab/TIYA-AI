// 🔒 Dec 26 2026 16:50 (owner: what the big editors have and ours did not). Own file.
// LIBRARY BOX: search in My projects, Trash (a deleted project waits 30 days), duplicate a project, and a project as one file for another phone or computer.
import { media, uid, usedMedia, openProject, listProjects, deleteProject, projectRec, putProject, putMedia } from './store.js';
const KEEP = 30 * 86400000, MAGIC = 'MRBDPROJ1\n', esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export async function toTrash(id) { const r = await projectRec(id); if (r) { r.trash = Date.now(); await putProject(r); } }
const back = async id => { const r = await projectRec(id); if (r) { delete r.trash; await putProject(r); } };
export async function trashList() { const l = (await listProjects(true)).filter(p => p.trash), old = l.filter(p => Date.now() - p.trash > KEEP); for (const p of old) await deleteProject(p.id); return l.filter(p => !old.includes(p)); }
export async function duplicate(id) { const r = await projectRec(id); if (!r) return; const P = JSON.parse(r.json); P.id = uid(); P.name = (P.name + ' copy').slice(0, 60); P.created = P.updated = Date.now(); await putProject({ ...r, id: P.id, name: P.name, updated: P.updated, json: JSON.stringify(P) }); }

// ---- one file: a line of text, how long the list is, the list, then the videos and photos one after another ----
export async function toFile(id) {
  const P = await openProject(id); if (!P) throw new Error('gone'); const ms = [...usedMedia(P)].map(i => media.get(i)).filter(Boolean), head = new TextEncoder().encode(JSON.stringify({ P, media: ms.map(m => ({ id: m.id, name: m.name, kind: m.kind, type: m.blob.type, size: m.blob.size })) })), n = new DataView(new ArrayBuffer(4)); n.setUint32(0, head.length);
  return { blob: new Blob([MAGIC, n.buffer, head, ...ms.map(m => m.blob)], { type: 'application/octet-stream' }), name: (P.name.replace(/[^\p{L}\p{M}\p{N} _-]+/gu, '').trim() || 'project') + '.mrbd' };
}
// a file from somebody else is never trusted: only plain values, no page code in its words, new numbers for everything, media only as video, photo or sound
function clean(v, d = 0) {
  if (d > 14) return null; if (typeof v === 'string') return v.slice(0, 400000).replace(/<(?=[a-z/!?])/gi, '‹'); if (typeof v === 'number') return Number.isFinite(v) ? v : 0; if (typeof v === 'boolean' || v == null) return v;
  if (Array.isArray(v)) return v.slice(0, 20000).map(x => clean(x, d + 1)); const o = {}; for (const k of Object.keys(v)) if (!/^(__proto__|constructor|prototype)$/.test(k) && k.length < 60) o[k] = clean(v[k], d + 1); return o;
}
export async function fromFile(f) {
  const bad = () => new Error('This is not a project file'); if (await f.slice(0, MAGIC.length).text() !== MAGIC) throw bad(); const n = new DataView(await f.slice(MAGIC.length, MAGIC.length + 4).arrayBuffer()).getUint32(0); if (!n || n > 6e7) throw bad();
  let at = MAGIC.length + 4, h; try { h = JSON.parse(await f.slice(at, at + n).text()); } catch { throw bad(); } at += n; if (!h || !h.P || !Array.isArray(h.media) || h.media.length > 2000) throw bad();
  const ids = new Map(), ms = []; for (const m of h.media) { const size = +m.size, type = String(m.type || ''); if (!(size >= 0) || at + size > f.size) throw new Error('The file is not complete'); const kind = ['video', 'image', 'audio'].includes(m.kind) ? m.kind : null; if (kind && !/svg|html|xml|script/i.test(type)) { const id = uid(); ids.set(String(m.id), id); ms.push({ id, blob: f.slice(at, at + size, /^(video|image|audio)\/[\w.+-]+$/.test(type) ? type : kind + '/' + { video: 'mp4', image: 'jpeg', audio: 'mpeg' }[kind]), name: String(m.name || kind).slice(0, 120), kind }); } at += size; }
  const swap = v => (typeof v === 'string' ? ids.get(v) || v : Array.isArray(v) ? v.map(swap) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)])) : v), P = swap(clean(h.P));
  for (const k of ['clips', 'overlays', 'texts', 'audios', 'fxs', 'beats']) if (!Array.isArray(P[k])) P[k] = []; if (P.cover && !/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(P.cover)) delete P.cover;
  P.id = uid(); P.name = String(P.name || 'Project').slice(0, 60); P.created = P.updated = Date.now(); for (const m of ms) await putMedia({ id: m.id, blob: new Blob([await m.blob.arrayBuffer()], { type: m.blob.type }), name: m.name, kind: m.kind });
  await putProject({ id: P.id, name: P.name, updated: P.updated, json: JSON.stringify(P), thumb: P.cover || '', dur: 0, size: ms.reduce((a, m) => a + m.blob.size, 0) }); return P.id;
}

// ---- the bar above the list ----
let word = '';
const filter = host => { const w = word.trim().toLowerCase(); let n = 0; host.querySelectorAll('.lrow').forEach(r => { const ok = !w || r.querySelector('.tx b').textContent.toLowerCase().includes(w); r.style.display = ok ? '' : 'none'; if (ok) n++; }); return n; };
/** o: { toast, redraw, open(id) } */
export async function libraryBar(host, o) {
  const b = document.createElement('div'); b.className = 'pbx'; b.innerHTML = `<input type="search" placeholder="Search projects" aria-label="Search projects" value="${esc(word)}"><button data-i>Open file</button><button data-t>Trash</button><input type="file" accept=".mrbd,application/octet-stream" hidden>`; host.prepend(b);
  b.querySelector('input').oninput = e => { word = e.target.value; filter(host); }; filter(host); const f = b.querySelector('[type=file]');
  b.querySelector('[data-i]').onclick = () => { f.value = ''; f.click(); }; f.onchange = async () => { if (!f.files[0]) return; o.toast('Opening the project…', 6000); try { const id = await fromFile(f.files[0]); o.toast('Project added'); o.open(id); } catch (e) { o.toast(e.message || 'Could not open this file', 4000); } };
  b.querySelector('[data-t]').onclick = () => trashBox(o); const l = await trashList(); if (l.length) b.querySelector('[data-t]').textContent = `Trash (${l.length})`;
}
async function trashBox(o) {
  const m = document.getElementById('modal'), box = m.querySelector('.box'), l = await trashList(), shut = () => { m.classList.remove('on'); o.redraw(); };
  box.innerHTML = `<div class="mh">Trash<div class="sp"></div><button class="ib" data-x>✕</button></div><div class="mb" style="padding:0 14px 14px"><p class="note" style="margin:8px 0">Kept for 30 days, then deleted from this device.</p>${l.map(p => `<div class="lrow" data-id="${esc(p.id)}"><div class="tx"><b>${esc(p.name)}</b><small>${Math.max(1, Math.ceil((KEEP - (Date.now() - p.trash)) / 86400000))} days left</small></div><button class="btn-line" data-b>RESTORE</button><button class="more" data-d aria-label="Delete for good">🗑</button></div>`).join('') || '<p class="note">Trash is empty.</p>'}</div>`; m.classList.add('on'); box.querySelector('[data-x]').onclick = shut;
  box.querySelectorAll('[data-id]').forEach(r => { r.querySelector('[data-b]').onclick = async () => { await back(r.dataset.id); o.toast('Restored'); trashBox(o); }; const d = r.querySelector('[data-d]'); d.onclick = async () => { if (!d.dataset.y) { d.dataset.y = 1; d.textContent = 'Sure?'; setTimeout(() => { delete d.dataset.y; d.textContent = '🗑'; }, 3000); return; } await deleteProject(r.dataset.id); trashBox(o); }; });
}
/** the two extra rows of a project's ⋯ menu */
export function menuRows(before, id, o) {
  const add = (ic, n, s, fn) => { const r = document.createElement('button'); r.className = 'row'; r.style.width = '100%'; r.innerHTML = `<div class="ic">${ic}</div><div class="tx"><b>${n}</b>${s ? `<small>${s}</small>` : ''}</div>`; r.onclick = fn; before.before(r); };
  add('⧉', 'Duplicate', '', async () => { await duplicate(id); o.close(); o.toast('Copy made'); });
  add('⬇', 'Save as a file', 'Open it on another phone or computer', async () => { o.toast('Making the file…', 5000); try { const f = await toFile(id), u = URL.createObjectURL(f.blob), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 120000); o.close(); o.toast('Saved in Downloads. Open it with Library › Open file', 4500); } catch { o.toast('Could not make the file'); } });
}
