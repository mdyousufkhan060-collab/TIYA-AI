// MY ROSE BD Editing — one-tap sound cleaning on the device: Reduce noise, Isolate voice, Enhance voice.
// The maths is in voicedsp.js; the cleaned sound is kept as its own file and played instead of the original.
import { media, uid, loadInfo, emit } from './store.js';
import { decode } from './audiomix.js';
import { cleanChannel } from './voicedsp.js';
import { pureVoice } from './purevoice.js'; // 🔒 Dec 25 2026 16:52: Reduce noise = only the voice stays

export function wavBlob(chs, sr) {
  const n = chs[0].length, c = chs.length, ab = new ArrayBuffer(44 + n * c * 2), v = new DataView(ab);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * c * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, c, true); v.setUint32(24, sr, true); v.setUint32(28, sr * c * 2, true); v.setUint16(32, c * 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, n * c * 2, true);
  let o = 44; for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) { const s = Math.max(-1, Math.min(1, chs[k][i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
  return new Blob([ab], { type: 'audio/wav' });
}

const working = new Map();
const NAMES = { noise: 'clean', isolate: 'voice only', enhance: 'clear voice' };
// returns the media id of the cleaned sound for a media and mode (made once, then reused)
export async function cleanMediaFor(mid, onStep, mode = 'noise') {
  const m = media.get(mid); if (!m) return null;
  m.cleanIds = m.cleanIds || {};
  const slot = mode === 'noise' ? 'noise2' : mode; // 🔒 Dec 30 2026: sounds cleaned before the voice guard are made again
  if (m.cleanIds[slot] && media.get(m.cleanIds[slot])) return m.cleanIds[slot];
  const key = mid + '|' + mode;
  if (working.has(key)) return working.get(key);
  const job = (async () => {
    const buf = await decode(mid); if (!buf) return null;
    const n = Math.min(2, buf.numberOfChannels), chs = [];
    if (mode === 'noise') { const r = await pureVoice(buf, p => onStep && onStep(p)).catch(e => { console.warn('pure voice', e && e.message); return null; }); if (r) chs.push(...r); } // old way only when this device cannot run it
    const sr = chs.length ? 48000 : buf.sampleRate;
    if (!chs.length) for (let c = 0; c < n; c++) chs.push(await cleanChannel(buf.getChannelData(c), buf.sampleRate, mode, p => onStep && onStep((c + p) / n)));
    const blob = wavBlob(chs, sr);
    const id = uid();
    const cm = { id, blob, url: URL.createObjectURL(blob), kind: 'audio', name: (m.name || 'sound') + ' (' + NAMES[mode] + ')', dur: buf.duration, w: 0, h: 0, thumb: '' };
    await loadInfo(cm); cm.dur = buf.duration; media.set(id, cm);
    m.cleanIds[slot] = id; if (mode === 'noise') m.cleanId = id; emit('clean');
    return id;
  })();
  working.set(key, job);
  try { return await job; } finally { working.delete(key); }
}
