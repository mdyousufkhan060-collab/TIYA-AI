// MY ROSE BD Editing — Color match (Dec 24 2026, owner: finish the grey buttons). Adjust › Smart › Color match.
// The clip's light, contrast, colour strength and warmth are brought to another clip of the same project, so two shots taken
// in different light look like one. The look is searched with the editor's own Adjust sliders (br, ct, sat, warm), so the
// preview and the export show the same and Customize can fine-tune it. Runs on the device; own file.
import { media } from './store.js';
import { filterString } from './render.js';

const N = 48;
async function picture(it, at) {
  const m = media.get(it.media); if (!m) return null;
  if (m.kind === 'image') return m.img || null;
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = m.url;
  const wait = (ev, ms) => new Promise(r => { const f = () => { clearTimeout(t); v.removeEventListener(ev, f); r(); }; const t = setTimeout(f, ms); v.addEventListener(ev, f); });
  if (v.readyState < 2) await wait('loadeddata', 8000);
  const w = wait('seeked', 4000); try { v.currentTime = it.in + (it.out - it.in) * at; } catch (e) { return null; } await w;
  return v.videoWidth ? v : null;
}
function pixels(els, filter) {
  const c = document.createElement('canvas'); c.width = N * els.length; c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
  x.filter = filter || 'none'; els.forEach((e, i) => x.drawImage(e, i * N, 0, N, N));
  return x.getImageData(0, 0, c.width, N).data;
}
/** light, contrast, colour strength, warmth of a picture (0–1) */
export function look(d) {
  let l = 0, l2 = 0, s = 0, w = 0; const n = d.length / 4;
  for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, y = 0.299 * r + 0.587 * g + 0.114 * b; l += y; l2 += y * y; s += Math.max(r, g, b) - Math.min(r, g, b); w += r - b; }
  l /= n; return [l, Math.sqrt(Math.max(0, l2 / n - l * l)), s / n, w / n];
}
const far = (a, b) => 3 * (a[0] - b[0]) ** 2 + 3 * (a[1] - b[1]) ** 2 + 2 * (a[2] - b[2]) ** 2 + 3 * (a[3] - b[3]) ** 2;

/** returns {br, ct, sat, warm} for `it` so that it looks like `ref`, or null */
export async function matchColor(it, ref) {
  if (!('filter' in CanvasRenderingContext2D.prototype)) return null;
  const grab = async c => { const out = []; for (const at of [0.2, 0.5, 0.8]) { const p = await picture(c, at); if (!p) continue; const k = document.createElement('canvas'); k.width = k.height = N; k.getContext('2d').drawImage(p, 0, 0, N, N); out.push(k); if (p.tagName === 'IMG') break; } return out; };
  const [mine, want] = [await grab(it), await grab(ref)]; if (!mine.length || !want.length) return null;
  const goal = look(pixels(want, filterString({ adj: { ...ref.adj, blur: 0 } })));
  const keep = { hl: it.adj && it.adj.hl, fade: it.adj && it.adj.fade };
  const cost = a => far(look(pixels(mine, filterString({ adj: { ...keep, ...a } }))), goal) + 0.004 * (a.br ** 2 + a.ct ** 2 + a.sat ** 2 + a.warm ** 2);
  let best = { br: 0, ct: 0, sat: 0, warm: 0 }, c = cost(best); const start = c;
  for (let step = 0.4; step > 0.015; step /= 2) for (let again = 0; again < 3; again++) {
    let moved = false;
    for (const k of ['br', 'ct', 'sat', 'warm']) for (const d of [step, -step]) { const t = { ...best, [k]: Math.max(-0.9, Math.min(0.9, best[k] + d)) }, q = cost(t); if (q < c - 1e-7) { best = t; c = q; moved = true; } }
    if (!moved) break;
  }
  for (const k in best) best[k] = +best[k].toFixed(2);
  return { adj: best, before: start, after: c };
}
