// 🔒 Dec 25 2026 16:20 — the shape of the sound inside the clips of the computer timeline. Own file.
// Read once per file, one after another, never while something plays; very long or very large files stay without it.
import { media, emit } from './store.js';
import * as player from './player.js';
export const RATE = 50; // values per second
const have = new Map(), line = []; let busy = false;
async function work() {
  if (busy) return; busy = true;
  while (line.length) {
    if (player.isPlaying() || document.hidden) { await new Promise(r => setTimeout(r, 400)); continue; }
    const id = line.shift(), m = media.get(id); let out = null;
    try {
      if (m && m.blob.size < 160e6 && m.dur < 1200) {
        const b = await new OfflineAudioContext(1, 1, 8000).decodeAudioData(await m.blob.arrayBuffer()), d = b.getChannelData(0), hop = 8000 / RATE, n = Math.floor(d.length / hop); out = new Float32Array(n); let top = 0.05;
        for (let i = 0; i < n; i++) { let v = 0; for (let k = i * hop, e = k + hop; k < e; k++) { const q = Math.abs(d[k]); if (q > v) v = q; } out[i] = v; if (v > top) top = v; } for (let i = 0; i < n; i++) out[i] /= top;
      }
    } catch { out = null; } // no sound in this file
    have.set(id, out); emit('strip');
  } busy = false;
}
/** Float32Array of peaks, null = no sound, undefined = not ready yet */
export function peaks(id) { if (have.has(id)) return have.get(id); if (!line.includes(id)) { line.push(id); setTimeout(work, 300); } return undefined; }
