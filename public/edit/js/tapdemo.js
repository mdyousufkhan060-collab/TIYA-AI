// MY ROSE BD Editing — moving tiles for the PRO text animations (owner, Dec 24 2026).
// Each tile draws "Hello" with the real renderer (drawText), so the tile moves exactly like the video and the export.
// Weak phones / "reduce motion": the tile shows one still frame instead of moving.
import { drawText } from './render.js';
import { tapInfo, calmTiles } from './textanimpro.js';

const LIVE = new Set(); let on = false, scanT = 0;
const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => { for (const e of es) { if (e.isIntersecting) LIVE.add(e.target); else LIVE.delete(e.target); } kick(); }, { rootMargin: '80px' }) : null;
function item(cv, lt) {
  const k = cv.dataset.k, id = cv.dataset.id, a = tapInfo(id) || {};
  const it = { id: 'demo', kind: 'text', text: cv.dataset.w || 'Hello', x: 0.5, y: 0.5, size: 360, color: '#ffffff', stroke: '#000000', strokeW: 0.08, weight: 800, font: 'Poppins', rot: 0, opacity: 1, dur: 2.4, anim: { in: 'none', out: 'none', combo: 'none', dur: Math.min(1.1, a.dur || 0.7) } };
  if (k === 'in') it.anim.in = id; else if (k === 'out') it.anim.out = id; else it.anim.combo = id;
  return it;
}
function paint(cv, now) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, k = cv.dataset.k;
  let lt = calmTiles() ? (k === 'out' ? 0.2 : 1.6) : (now / 1000) % (k === 'combo' ? 4 : 2.4);
  c.clearRect(0, 0, W, H);
  try { drawText(c, item(cv, lt), W, H, lt, null); } catch (e) {}
}
function tick(now) {
  on = false;
  for (const cv of LIVE) { if (!cv.isConnected) { LIVE.delete(cv); continue; } paint(cv, now); }
  if (LIVE.size && !calmTiles()) { on = true; requestAnimationFrame(tick); }
}
function kick() { if (!on && LIVE.size) { on = true; requestAnimationFrame(tick); } }
function scan() { scanT = 0; document.querySelectorAll('canvas.tapcv:not([data-on])').forEach(cv => { cv.dataset.on = '1'; if (io) io.observe(cv); else paint(cv, 1600); }); }
/** tile markup for catTiles' demo() */
export function tapDemo(id, kind) {
  if (!scanT) scanT = setTimeout(scan, 30);
  const a = tapInfo(id), w = a && a.mode === 'Line' ? 'Hello\nWorld' : a && a.mode === 'W' ? 'Hi there' : 'Hello';
  return `<div class="dm tapdm"><canvas class="tapcv" width="180" height="180" data-id="${id}" data-k="${kind}" data-w="${w}"></canvas></div>`;
}
