// MY ROSE BD Editing — picture work that needs to "see" the person, all on the phone/PC (nothing uploaded):
//  · Remove BG        — keeps only the person (background becomes see-through: canvas colour / the clip under it shows)
//  · Background blur  — person stays sharp, background softly blurred (real, follows the person)
//  · Retouch          — smooth + fair skin only on skin areas (face, hands), the rest untouched
//  · Auto reframe     — tells the renderer where the person is, so a crop keeps them in the middle
// Person finding = Google MediaPipe Selfie Segmentation (Apache-2.0), files kept on our own site (/edit/vendor/selfie).

import { needsPoints, hairOn, skinOn, applyFace, faceSkin } from './facefx.js';
import { heal, rmOn } from './heal.js';
import { light } from './vfx.js';
import { bgLook } from './bgfx.js'; // 🔒 Dec 31 2026 15:20
import { styOn, aiOn, stylize, aiLook } from './stylefx.js'; // 🔒 Dec 30 2026: Style, AI effects

const VENDOR = '/edit/vendor/selfie/';
let segP = null, seg = null, busy = Promise.resolve(), lastMask = null;
const state = new Map(); // item id -> { out: canvas, key, center: [x,y] }

export const needsVision = it => !!(it && it.vis && (it.vis.cut || it.vis.blur || it.vis.retouch || it.vis.reframe || needsPoints(it.vis) || rmOn(it.vis) || it.vis.light || it.vis.bgx || styOn(it.vis) || aiOn(it.vis))); // 🔒 Dec 25 2026: face, body, hair, AI remove, Relight
const needsSeg = it => !!(it.vis && (it.vis.cut || it.vis.bgx || aiOn(it.vis) || it.vis.blur || it.vis.reframe || hairOn(it.vis) || (it.vis.body && (it.vis.body.bsmooth || it.vis.body.bright)) || (it.vis.light && it.vis.light.who)));

function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load ' + src)); document.head.appendChild(s); });
}
export function loadSeg() {
  if (segP) return segP;
  segP = (async () => {
    if (!window.SelfieSegmentation) await loadScript(VENDOR + 'selfie_segmentation.js');
    seg = new window.SelfieSegmentation({ locateFile: f => VENDOR + f });
    seg.setOptions({ modelSelection: 1, selfieMode: false });
    seg.onResults(r => { lastMask = r.segmentationMask; });
    await seg.initialize();
    return seg;
  })();
  segP.catch(() => { segP = null; });
  return segP;
}
// one picture at a time through the model
function maskOf(src) {
  const run = busy.then(async () => {
    await loadSeg();
    lastMask = null;
    await seg.send({ image: src });
    return lastMask;
  });
  busy = run.catch(() => {});
  return run;
}

export const maskFor = maskOf; // small pictures of the AI effects sheet

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const sizeOf = el => [el.videoWidth || el.naturalWidth || el.width || 0, el.videoHeight || el.naturalHeight || el.height || 0];

// skin areas (YCbCr range) on a small copy → soft mask
function skinMask(src, w, h, personMask) {
  const sw = 160, sh = Math.max(8, Math.round(160 * h / w));
  const c = mk(sw, sh), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0, sw, sh);
  const d = g.getImageData(0, 0, sw, sh), p = d.data;
  let pm = null;
  if (personMask) { const pc = mk(sw, sh), pg = pc.getContext('2d', { willReadFrequently: true }); pg.drawImage(personMask, 0, 0, sw, sh); pm = pg.getImageData(0, 0, sw, sh).data; }
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], gg = p[i + 1], b = p[i + 2];
    const y = 0.299 * r + 0.587 * gg + 0.114 * b, cb = 128 - 0.1687 * r - 0.3313 * gg + 0.5 * b, cr = 128 + 0.5 * r - 0.4187 * gg - 0.0813 * b;
    let s = (cr > 135 && cr < 180 && cb > 85 && cb < 135 && y > 45) ? 1 : 0;
    if (s && pm) s = pm[i] / 255 > 0.4 ? 1 : 0; // inside the person only
    p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = s * 255;
  }
  g.putImageData(d, 0, 0);
  const out = mk(sw, sh), og = out.getContext('2d'); og.filter = 'blur(2.5px)'; og.drawImage(c, 0, 0); // soft edges
  return out;
}

// centre of the person (0..1), from the mask
function centerOf(mask) {
  const sw = 48, sh = 48, c = mk(sw, sh), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(mask, 0, 0, sw, sh);
  const p = g.getImageData(0, 0, sw, sh).data; let sx = 0, sy = 0, n = 0;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const v = p[(y * sw + x) * 4]; if (v > 100) { sx += x * v; sy += y * v; n += v; } }
  return n > 0 ? [sx / n / sw, sy / n / sh] : null;
}

// make the processed picture for this item at this moment
export async function processItem(it, el, key) {
  if (!needsVision(it) || !el) return null;
  const [w, h] = sizeOf(el); if (w < 2) return null;
  let st = state.get(it.id); if (!st) { st = {}; state.set(it.id, st); }
  if (st.key === key && st.out && st.sig === JSON.stringify(it.vis)) return st.out;
  const v = it.vis;
  // work at most 720 px high (fast), the renderer scales it
  const k = Math.min(1, (String(key)[0] === 'x' ? 1920 : 720) / Math.max(h, String(key)[0] === 'x' ? w : 0)), // the finished video keeps its full sharpness
    W = Math.round(w * k), H = Math.round(h * k);
  const frame = mk(W, H), fg = frame.getContext('2d'); fg.drawImage(el, 0, 0, W, H);
  if (rmOn(v)) try { heal(fg, v, it.crop, st); } catch (e) { console.warn('heal', e); }
  let mask = null;
  if (needsSeg(it)) {
    try { const m = await maskOf(frame); if (m) { mask = mk(W, H); mask.getContext('2d').drawImage(m, 0, 0, W, H); } } catch (e) { mask = null; }
    if (mask && v.reframe) { const c = centerOf(mask); if (c) st.center = st.center ? [st.center[0] * 0.85 + c[0] * 0.15, st.center[1] * 0.85 + c[1] * 0.15] : c; }
  }
  const out = st.out && st.out.width === W && st.out.height === H ? st.out : mk(W, H);
  const og = out.getContext('2d');
  og.save(); og.clearRect(0, 0, W, H); og.globalCompositeOperation = 'source-over'; og.filter = 'none';
  // retouch first (works on the whole frame, skin only)
  let base = frame, skinM = null;
  if (v.retouch) {
    const sm = v.smooth ?? 0.6, wh = v.white ?? 0.4;
    let skin = skinMask(frame, W, H, mask), near = needsPoints(v); if (near) skin = await faceSkin(skin, frame, st);
    const soft = mk(W, H), sg = soft.getContext('2d');
    sg.filter = `blur(${(2 + 5 * sm) * W / 720}px) brightness(${1 + 0.18 * wh}) saturate(${1 - 0.12 * wh})`; sg.drawImage(frame, 0, 0);
    sg.filter = 'none'; sg.globalCompositeOperation = 'destination-in'; sg.drawImage(skin, 0, 0, W, H);
    const r = mk(W, H), rg = r.getContext('2d'); rg.drawImage(frame, 0, 0); rg.globalAlpha = near ? 0.2 + 0.5 * sm : 0.35 + 0.6 * sm; rg.drawImage(soft, 0, 0);
    if (wh > 0) { rg.globalAlpha = 0.25 * wh; rg.globalCompositeOperation = 'screen'; rg.drawImage(soft, 0, 0); }
    base = r; skinM = near ? null : skin;
  }
  if (needsPoints(v)) { const r = mk(W, H), rg = r.getContext('2d'); rg.drawImage(base, 0, 0); await applyFace(rg, frame, v, st, mask, hairOn(v) || skinOn(v) || v.man || (v.body && (v.body.bsmooth || v.body.bright)) ? skinM || skinMask(frame, W, H, mask) : null); base = r; }
  if (v.light) { const l = v.light, r = mk(W, H), n = parseInt(l.c.slice(1), 16); r.getContext('2d').drawImage(light(base, { x: l.x, y: l.y, r: 0.12 + l.r / 100 * 0.9, amt: l.amt / 70, amb: l.amb / 115, c: [n >> 16, (n >> 8) & 255, n & 255] }, l.who ? mask : null), 0, 0); base = r; }
  if (styOn(v)) { const r = mk(W, H); r.getContext('2d').drawImage(stylize(base, v.sty.n, v.sty.a ?? 1), 0, 0); base = r; }
  if (aiOn(v) && mask && !v.cut) { const r = mk(W, H); aiLook(r.getContext('2d'), base, mask, v.ai); base = r; }
  if (v.bgx && mask && !v.cut) { const r = mk(W, H); bgLook(r.getContext('2d'), base, mask, v.bgx, it.id); base = r; }
  if ((v.cut || v.blur) && mask) {
    if (v.blur) { og.filter = `blur(${(6 + 14 * (v.blurAmt ?? 0.6)) * W / 720}px)`; og.drawImage(base, -W * 0.02, -H * 0.02, W * 1.04, H * 1.04); og.filter = 'none'; }
    const person = mk(W, H), pg = person.getContext('2d');
    pg.drawImage(base, 0, 0); pg.globalCompositeOperation = 'destination-in'; pg.filter = 'blur(1px)'; pg.drawImage(mask, 0, 0);
    og.drawImage(person, 0, 0);
  } else og.drawImage(base, 0, 0);
  og.restore();
  st.out = out; st.key = key; st.sig = JSON.stringify(v);
  return out;
}

// what the renderer should draw for this item: the processed picture if ready, else the plain one
export function visEl(it, el) {
  if (!needsVision(it)) return el;
  const st = state.get(it.id);
  if (st && st.out && (st.sig === JSON.stringify(it.vis))) return st.out;
  // Remove BG must never flash the background: wait for the first result
  return it.vis.cut || it.vis.blur || it.vis.bgx ? (st && st.out ? st.out : el) : el;
}
export const centerFor = it => { const st = state.get(it.id); return st && st.center; };
export function forget(id) { state.delete(id); }
