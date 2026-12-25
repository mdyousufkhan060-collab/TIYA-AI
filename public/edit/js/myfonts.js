// MY ROSE BD Editing — My fonts (Dec 24 2026): the user's own .ttf / .otf / .woff files. They stay on this device (IndexedDB) and are
// never uploaded. Family name in a project = "My " + the file's name.
const MAX = 12 * 1024 * 1024;
let dbp = null, ready = null;
export let MY_FONTS = [];
const db = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('mrbd-fonts', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'name' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
const run = (mode, fn) => db().then(d => new Promise((res, rej) => { const t = d.transaction('f', mode), q = fn(t.objectStore('f')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
async function use(x) { const f = new FontFace(x.name, x.buf, { weight: '100 900' }); await f.load(); document.fonts.add(f); if (!MY_FONTS.includes(x.name)) MY_FONTS.push(x.name); }
/** load the saved ones once (the text panel and the export wait for it) */
export function loadMyFonts() {
  return ready || (ready = run('readonly', s => s.getAll()).then(async l => { for (const x of l || []) { try { await use(x); } catch (e) { /* a broken file */ } } }).catch(() => {}));
}
export async function addMyFont(file) {
  if (!/\.(ttf|otf|woff2?)$/i.test(file.name)) throw new Error('Choose a .ttf, .otf or .woff file');
  if (file.size > MAX) throw new Error('The file is larger than 12 MB');
  await loadMyFonts();
  const name = 'My ' + (file.name.replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{M}\p{N} _-]+/gu, ' ').trim().slice(0, 40) || 'font');
  const x = { name, buf: await file.arrayBuffer() };
  try { await use(x); } catch (e) { throw new Error('Could not open this font file'); }
  await run('readwrite', s => s.put(x)); return name;
}
export async function dropMyFont(name) { await run('readwrite', s => s.delete(name)); MY_FONTS = MY_FONTS.filter(n => n !== name); document.fonts.forEach(f => { if (f.family.replace(/^"|"$/g, '') === name) document.fonts.delete(f); }); }
