// 🔒 Dec 26 2026 15:53. Own file. "Export selected clips": only what is chosen becomes a video; the project stays as it is.
import { S, layout, canvasSize, findItem } from './store.js';
import * as player from './player.js';
import * as ops from './deskops.js';
import { exportVideo, canExport } from './export.js';
import { saveBlob } from './desktools.js';
import { toast } from './tools.js';
let busy = false;
export async function exportSelected(short = 1080, fps = 30) {
  if (busy) return toast('One export is already running'); const ids = new Set(ops.chosen()), P = S.P, cp = x => JSON.parse(JSON.stringify(x)), L = layout(P).filter(l => ids.has(l.clip.id) && !l.clip.gap), rest = [...P.overlays, ...P.texts, ...(P.fxs || [])].filter(x => ids.has(x.id));
  if (!L.length && !rest.length) return toast(ids.size ? 'Choose a clip or text too, not only sound' : 'Choose something on the timeline first'); if (!canExport()) return toast('This browser cannot export video. Use the latest Chrome or Edge', 4000);
  const t0 = L.length ? L[0].start : Math.min(...rest.map(x => x.start)), map = new Map(); let at = 0; const clips = L.map((l, i) => { const c = cp(l.clip), n = L[i + 1]; if (!n || n.i !== l.i + 1) c.trans = { type: 'none', dur: 0.5 }; map.set(l.clip.id, at - l.start); at += l.dur - (n && n.i === l.i + 1 ? l.transOut || 0 : 0); return c; });
  const move = x => { const l = L.filter(q => x.start >= q.start - 0.001).pop(), d = l ? map.get(l.clip.id) : -t0; return { ...cp(x), start: Math.max(0, x.start + d) }; }, take = k => (P[k] || []).filter(x => ids.has(x.id) && findItem(x.id)).map(move), [w, h] = canvasSize(P, 1080);
  const sub = { id: P.id, name: P.name, ratio: 'custom', ratioWH: [w, h], bg: P.bg, bgMode: P.bgMode, clips, overlays: take('overlays'), texts: take('texts'), audios: take('audios'), fxs: take('fxs'), beats: [], endBanner: false }; player.pause(); busy = true;
  try { const r = await exportVideo(sub, { short, fps, bitrate: 12, endBanner: false, isCancelled: () => false, onProgress: p => toast('Exporting the chosen part… ' + Math.round(p * 100) + '%', 60000) }); saveBlob(r.blob, r.ext || 'mp4'); toast('Saved in Downloads', 3000); } catch (e) { console.error(e); toast('Did not work: ' + String(e.message || e).slice(0, 80), 5000); } finally { busy = false; player.refresh(); }
}
