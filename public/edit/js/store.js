// MY ROSE BD Editing — project data, media files, undo/redo and saving on the device (IndexedDB).
// Nothing is uploaded: videos, photos and sounds stay on the user's own phone/PC.

import { hasCurve, curveDur } from './speedcurve.js'; // 🔒 Dec 25 2026: speed curves
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const RATIOS = { '9:16': [9, 16], '16:9': [16, 9], '1:1': [1, 1], '4:5': [4, 5], '3:4': [3, 4], '4:3': [4, 3], '2:1': [2, 1], '2.35:1': [2.35, 1], '1.85:1': [1.85, 1], '5.8': [9, 19.5], 'original': null };

export function newProject(opts = {}) {
  return {
    id: uid(), name: opts.name || 'Project ' + new Date().toLocaleDateString('en-GB'),
    ratio: opts.ratio || '9:16', bg: opts.bg || '#000000', bgMode: 'color', // color | blur
    clips: [], overlays: [], texts: [], audios: [], fxs: [],
    endBanner: true, photo: !!opts.photo, beats: [],
    created: Date.now(), updated: Date.now(),
  };
}

export function defaultClipFields() {
  return {
    speed: 1, volume: 1, reverse: false, opacity: 1, fit: 'fit',
    tf: { scale: 1, x: 0, y: 0, rot: 0, flip: false, flipV: false },
    crop: { l: 0, t: 0, r: 0, b: 0 },
    adj: { br: 0, ct: 0, sat: 0, warm: 0, blur: 0, vig: 0 },
    filter: 'none', filterAmt: 1, effect: 'none', mask: 'none',
    anim: { in: 'none', out: 'none', dur: 0.5 },
    fadeIn: 0, fadeOut: 0,
    trans: { type: 'none', dur: 0.5 },   // transition INTO the next clip (main track)
  };
}

// ---------- media registry (files on this device) ----------
export const media = new Map(); // id -> {id, blob, url, kind, name, dur, w, h, thumb}

export function probeMedia(blob, name, durHint) {
  const id = uid();
  const kind = blob.type.startsWith('video') ? 'video' : blob.type.startsWith('image') ? 'image' : blob.type.startsWith('audio') ? 'audio' : guessKind(name);
  const url = URL.createObjectURL(blob);
  const m = { id, blob, url, kind, name: name || kind, dur: 0, w: 0, h: 0, thumb: '', durHint };
  return loadInfo(m).then(() => { media.set(id, m); return m; });
}
function guessKind(name = '') {
  const n = name.toLowerCase();
  if (/\.(mp4|mov|webm|mkv|3gp|m4v)$/.test(n)) return 'video';
  if (/\.(jpe?g|png|webp|gif|bmp|heic)$/.test(n)) return 'image';
  return 'audio';
}
export function loadInfo(m) {
  return new Promise((res) => {
    const done = () => res(m);
    if (m.kind === 'image') {
      const im = new Image();
      im.onload = () => { m.w = im.naturalWidth; m.h = im.naturalHeight; m.dur = 3; m.thumb = thumbOf(im, m.w, m.h); m.img = im; done(); };
      im.onerror = done; im.src = m.url; return;
    }
    if (m.kind === 'audio') {
      const a = new Audio(); a.preload = 'metadata'; let fin = false;
      const ok = () => { if (fin) return; fin = true; m.dur = isFinite(a.duration) ? a.duration : (m.durHint || 0); done(); };
      a.onloadedmetadata = () => {
        if (isFinite(a.duration) && a.duration > 0) return ok();
        // recorded voice (webm) often has no length written: jump to the end to learn it
        a.ondurationchange = () => { if (isFinite(a.duration) && a.duration > 0) { a.currentTime = 0; ok(); } };
        try { a.currentTime = 1e7; } catch (e) { ok(); }
        setTimeout(ok, 3000);
      };
      a.onerror = ok; a.src = m.url; return;
    }
    const v = document.createElement('video'); v.preload = 'auto'; v.muted = true; v.playsInline = true;
    let got = false, learn = false;
    const first = () => { m.dur = isFinite(v.duration) ? v.duration : 0; m.w = v.videoWidth; m.h = v.videoHeight; v.currentTime = Math.min(0.3, m.dur / 3); };
    v.onloadedmetadata = () => {
      if (isFinite(v.duration)) return first();
      // a video recorded in the browser (teleprompter) has no length written: jump to the end once to learn it (Dec 24 2026)
      let ok = false; const go = () => { if (ok) return; ok = true; learn = false; first(); };
      learn = true; v.ondurationchange = () => { if (isFinite(v.duration) && v.duration > 0) go(); };
      try { v.currentTime = 1e7; } catch (e) { go(); } setTimeout(go, 3000);
    };
    v.onseeked = () => {
      if (got || learn) return; got = true;
      // wait until the phone has really painted the frame (else the picture comes out black)
      const take = () => { m.thumb = thumbOf(v, m.w, m.h); m.thumbBlack = isDark(m.thumb); done(); };
      if (v.requestVideoFrameCallback) { let ok = false; v.requestVideoFrameCallback(() => { ok = true; take(); }); setTimeout(() => { if (!ok) take(); }, 500); }
      else setTimeout(take, 150);
    };
    v.onerror = done; v.src = m.url;
    setTimeout(() => { if (!got) { got = true; done(); } }, 6000);
  });
}
function isDark(url) { return !url || url.length < 1500; } // an all-black small jpeg is tiny
function thumbOf(el, w, h) {
  try {
    const c = document.createElement('canvas'); const s = 120 / Math.max(1, Math.max(w, h));
    c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
    c.getContext('2d').drawImage(el, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.7);
  } catch (e) { return ''; }
}

// ---------- project + history ----------
export const S = { P: null, sel: null, t: 0, undo: [], redo: [], listeners: new Set(), dirty: false };
export function on(fn) { S.listeners.add(fn); return () => S.listeners.delete(fn); }
export function emit(what) { for (const f of S.listeners) f(what); }
export function setProject(P) { P.fxs = P.fxs || []; S.P = P; S.sel = null; S.t = 0; S.undo = []; S.redo = []; emit('project'); }
export function snapshot() { S.undo.push(JSON.stringify(S.P)); if (S.undo.length > 60) S.undo.shift(); S.redo = []; }
// change(fn): records undo, applies fn(P), saves, redraws
export function change(fn, what = 'edit') {
  snapshot(); fn(S.P); S.P.updated = Date.now(); scheduleSave(); emit(what);
}
export function undo() { if (!S.undo.length) return; S.redo.push(JSON.stringify(S.P)); S.P = JSON.parse(S.undo.pop()); fixSel(); scheduleSave(); emit('edit'); }
export function redo() { if (!S.redo.length) return; S.undo.push(JSON.stringify(S.P)); S.P = JSON.parse(S.redo.pop()); fixSel(); scheduleSave(); emit('edit'); }
// 🔒 Dec 25 2026: PC — several chosen things at once (deskops.js keeps the list)
function fixSel() { if (S.sel && !findItem(S.sel.id)) S.sel = null; }
export function select(kind, id) { S.sel = id ? { kind, id } : null; emit('select'); }
export function findItem(id) {
  const P = S.P; if (!P) return null;
  for (const k of ['clips', 'overlays', 'texts', 'audios', 'fxs']) { const it = (P[k] || []).find(x => x.id === id); if (it) return it; }
  return null;
}
export function listOf(kind) { return S.P[{ clip: 'clips', overlay: 'overlays', text: 'texts', audio: 'audios', fx: 'fxs' }[kind]]; }
export function selected() { return S.sel ? findItem(S.sel.id) : null; }

// ---------- timing helpers ----------
export const clipDur = c => Math.max(0.05, hasCurve(c) ? curveDur(c) : (c.out - c.in) / (c.speed || 1)); // speedcurve.js
// main track layout: starts overlap by the transition length
export function layout(P) {
  const out = []; let t = 0;
  P.clips.forEach((c, i) => {
    const d = clipDur(c);
    const prev = out[i - 1];
    let start = t;
    if (prev && prev.clip.trans && prev.clip.trans.type !== 'none') {
      const td = Math.min(prev.clip.trans.dur, prev.dur * 0.5, d * 0.5);
      start = prev.end - td; prev.transOut = td;
    }
    const L = { clip: c, i, start, end: start + d, dur: d, transIn: prev ? (prev.transOut || 0) : 0, transOut: 0 };
    out.push(L); t = L.end;
  });
  return out;
}
export function totalDur(P) {
  const L = layout(P);
  let end = L.length ? L[L.length - 1].end : 0;
  for (const o of P.overlays) end = Math.max(end, o.start + clipDur(o));
  for (const x of P.texts) end = Math.max(end, x.start + x.dur);
  if (!end) for (const a of P.audios) end = Math.max(end, a.start + clipDur(a)); // audio alone sets the length only when there is no picture
  return end;
}
// 🔒 Dec 30 2026 14:22 (owner's pictures): a video that nobody gave a shape takes the shape of its first video, so a wide one fills the width. Also projects made before today,
// but only when nothing was done yet that depends on the old shape (no words, layers, template, moved or resized piece, blurred background, chosen Ratio).
export function ownShape(P) {
  if (P.ratio !== '9:16' || P.rset || P.tpl || P.photo || !P.clips.length || (P.bgMode || 'color') !== 'color' || P.texts.length || P.overlays.length) return;
  if (P.clips.some(c => { const t = c.tf || {}; return (t.scale ?? 1) !== 1 || t.x || t.y || t.rot || (c.fit && c.fit !== 'fit'); })) return;
  const m = media.get(P.clips[0].media); if (m && m.w && m.h) { P.ratio = 'original'; P.origWH = [m.w, m.h]; }
}
export function canvasSize(P, shortSide = 1080) {
  let r = P.ratio === 'custom' && P.ratioWH ? P.ratioWH : RATIOS[P.ratio];
  if (!r && P.origWH) r = P.origWH; // Dec 30 2026: the size of the first video stays, also when it is moved or deleted
  if (!r) {
    const c = P.clips[0]; const m = c && media.get(c.media);
    r = m && m.w ? [m.w, m.h] : [9, 16];
  }
  const [a, b] = r;
  let w, h;
  if (a <= b) { w = shortSide; h = shortSide * b / a; } else { h = shortSide; w = shortSide * a / b; }
  return [Math.round(w / 2) * 2, Math.round(h / 2) * 2];
}

// ---------- saving on the device ----------
let dbp = null;
function db() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    const r = indexedDB.open('mrbd-edit', 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('projects', { keyPath: 'id' }); d.createObjectStore('media', { keyPath: 'id' }); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbp;
}
function tx(store, mode, fn) {
  return db().then(d => new Promise((res, rej) => {
    const t = d.transaction(store, mode); const s = t.objectStore(store); const out = fn(s);
    t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error);
  }));
}
let saveTimer = 0;
export function scheduleSave() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 900); }
export async function saveNow() {
  const P = S.P; if (!P) return;
  try {
    const used = usedMedia(P);
    for (const id of used) {
      const m = media.get(id); if (!m || m.saved) continue;
      await tx('media', 'readwrite', s => s.put({ id, blob: m.blob, name: m.name, kind: m.kind }));
      m.saved = true;
    }
    const first = P.clips[0] && media.get(P.clips[0].media);
    await tx('projects', 'readwrite', s => s.put({ id: P.id, name: P.name, updated: P.updated, json: JSON.stringify(P), thumb: P.cover || (first ? first.thumb : ''), dur: totalDur(P), size: [...used].reduce((a, id) => a + ((media.get(id) || {}).blob || { size: 0 }).size, 0) }));
  } catch (e) { console.warn('save failed', e); }
}
export function usedMedia(P) {
  const ids = new Set();
  for (const k of ['clips', 'overlays', 'audios']) for (const it of P[k]) { if (it.media) ids.add(it.media); if (it.cleanMedia) ids.add(it.cleanMedia); if (it.slowm) ids.add(it.slowm.o); }
  for (const l of P.lines || []) if (l.d) for (const id of usedMedia({ clips: [], overlays: [], audios: [], ...l.d })) ids.add(id); // 🔒 Dec 26 2026: the other timelines (timelines.js)
  for (const id of P.pool || []) ids.add(id); // 🔒 Dec 25 2026: PC media library (desklib.js)
  for (const c of P.clips) if (c.sub) for (const id of usedMedia(c.sub)) ids.add(id); // compound clip: what it was made of
  if (P.coverCfg && P.coverCfg.item && P.coverCfg.item.media) ids.add(P.coverCfg.item.media); // the cover's photo
  return ids;
}
// 🔒 Dec 26 2026 (projectbox.js): Trash. listProjects() = without the deleted ones, listProjects(true) = all
export const projectRec = id => tx('projects', 'readonly', s => s.get(id)), putProject = r => tx('projects', 'readwrite', s => s.put(r)), putMedia = m => tx('media', 'readwrite', s => s.put(m));
export function listProjects(all) {
  return db().then(d => new Promise(res => {
    const out = []; const r = d.transaction('projects').objectStore('projects').openCursor();
    r.onsuccess = () => { const c = r.result; if (c) { const v = c.value; if (all || !v.trash) out.push({ trash: v.trash, id: v.id, name: v.name, updated: v.updated, thumb: v.thumb, dur: v.dur, size: v.size || 0, photo: /"photo":true/.test(v.json) }); c.continue(); } else res(out.sort((a, b) => b.updated - a.updated)); };
    r.onerror = () => res([]);
  })).catch(() => []);
}
export async function openProject(id) {
  const rec = await tx('projects', 'readonly', s => s.get(id));
  if (!rec) return null;
  const P = JSON.parse(rec.json); if (/"lut":"l/.test(rec.json)) await (await import('./luts.js')).loadLuts();
  for (const mid of usedMedia(P)) {
    if (media.has(mid)) continue;
    const mr = await tx('media', 'readonly', s => s.get(mid));
    if (!mr) continue;
    const m = { id: mid, blob: mr.blob, url: URL.createObjectURL(mr.blob), kind: mr.kind, name: mr.name, saved: true };
    await loadInfo(m); media.set(mid, m);
  }
  ownShape(P); return P;
}
export async function deleteProject(id) {
  const rec = await tx('projects', 'readonly', s => s.get(id));
  await tx('projects', 'readwrite', s => s.delete(id));
  if (!rec) return;
  // remove media no other project uses
  const P = JSON.parse(rec.json); const mine = usedMedia(P);
  const all = await listProjects(true);
  for (const p of all) { const r = await tx('projects', 'readonly', s => s.get(p.id)); if (r) for (const x of usedMedia(JSON.parse(r.json))) mine.delete(x); }
  for (const mid of mine) await tx('media', 'readwrite', s => s.delete(mid));
}
