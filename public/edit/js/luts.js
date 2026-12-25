// 🔒 Dec 25 2026 (owner 11:25). Own file. LUT files (.cube) for Adjust › LUT. Kept on this device in their own store; a project only remembers the number.
const mem = new Map(); let dbp = null, wait = null;
const db = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open('mrbd-edit-luts', 1); r.onupgradeneeded = () => r.result.createObjectStore('luts', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
export function loadLuts() { return wait || (wait = db().then(d => new Promise(ok => { const r = d.transaction('luts').objectStore('luts').getAll(); r.onsuccess = () => { for (const x of r.result) mem.set(x.id, x); ok([...mem.values()]); }; r.onerror = () => ok([]); })).catch(() => [])); }
export const lutList = () => [...mem.values()].map(x => [x.id, x.name]);
export const lutTex = id => mem.get(id) || null;
/** reads a .cube text → { n, d } (RGBA bytes), or an error word */
export function parseCube(txt) {
  let n = 0, lo = [0, 0, 0], hi = [1, 1, 1]; const v = [];
  for (const l of txt.split(/\r?\n/)) { const s = l.trim(); if (!s || s[0] === '#') continue; const a = s.split(/\s+/); if (a[0] === 'LUT_3D_SIZE') n = +a[1]; else if (a[0] === 'LUT_1D_SIZE') return null; else if (a[0] === 'DOMAIN_MIN') lo = a.slice(1).map(Number); else if (a[0] === 'DOMAIN_MAX') hi = a.slice(1).map(Number); else if (/^[-\d.]/.test(s) && a.length >= 3) v.push(+a[0], +a[1], +a[2]); }
  if (!(n >= 2 && n <= 65) || v.length < n * n * n * 3 || v.some(x => !isFinite(x)) || lo.some(Boolean) || hi.some(x => x !== 1)) return null;
  const d = new Uint8Array(n * n * n * 4); for (let i = 0; i < n * n * n; i++) { for (let c = 0; c < 3; c++) d[i * 4 + c] = Math.max(0, Math.min(255, Math.round(v[i * 3 + c] * 255))); d[i * 4 + 3] = 255; } return { n, d };
}
export async function addLut(file) {
  if (file.size > 12e6) return null; const c = parseCube(await file.text()); if (!c) return null;
  const x = { id: 'l' + Date.now().toString(36), name: file.name.replace(/\.cube$/i, '').slice(0, 60), ...c }; mem.set(x.id, x);
  try { const d = await db(); d.transaction('luts', 'readwrite').objectStore('luts').put(x); } catch (e) { /* only for now */ } return x.id;
}
