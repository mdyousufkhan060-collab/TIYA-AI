// MY ROSE BD Editing — mixes all sounds of the project into one track (for export), and finds beats in music.
import { media, layout, clipDur } from './store.js';
import { hasCurve, usedAt } from './speedcurve.js'; // 🔒 Dec 25 2026: speed curve, pitch, channels, loudness
import { warp } from './stretch.js';
import { loudOf, channelNodes } from './audiogain.js';
import { kfVolume } from './keyframes.js';

const decoded = new Map(); // media id -> AudioBuffer | null
let actx = null;
function ac() { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); return actx; }

export async function decode(mid) {
  if (decoded.has(mid)) return decoded.get(mid);
  const m = media.get(mid); if (!m || m.kind === 'image') { decoded.set(mid, null); return null; }
  let buf = null;
  try { const ab = await m.blob.arrayBuffer(); buf = await ac().decodeAudioData(ab); } catch (e) { buf = null; } // a video without sound
  decoded.set(mid, buf);
  return buf;
}
export const forgetSound = mid => decoded.delete(mid); // Dec 26 2026: quick tools give the memory back
function reversed(buf) {
  const r = new AudioBuffer({ length: buf.length, numberOfChannels: buf.numberOfChannels, sampleRate: buf.sampleRate });
  for (let c = 0; c < buf.numberOfChannels; c++) { const s = buf.getChannelData(c), d = r.getChannelData(c); for (let i = 0, n = s.length; i < n; i++) d[i] = s[n - 1 - i]; }
  return r;
}

// returns AudioBuffer of length `total` seconds (or null if the project has no sound at all)
export async function mixProject(P, total, sampleRate = 48000, onStep) {
  const parts = [];
  for (const l of layout(P)) parts.push({ it: l.clip, start: l.start, dur: l.dur, tin: l.transIn, tout: l.transOut });
  for (const o of P.overlays) parts.push({ it: o, start: o.start, dur: clipDur(o) });
  for (const a of P.audios) parts.push({ it: a, start: a.start, dur: clipDur(a) });
  for (const x of parts) if (x.it.denoise && x.it.cleanMedia && media.get(x.it.cleanMedia)) x.it = { ...x.it, media: x.it.cleanMedia };
  const useful = parts.filter(x => (x.it.volume ?? 1) > 0 && x.it.media && media.get(x.it.media) && media.get(x.it.media).kind !== 'image' && x.start < total);
  if (!useful.length) return null;
  const off = new OfflineAudioContext(2, Math.max(1, Math.ceil(total * sampleRate)), sampleRate);
  let any = false, i = 0;
  for (const x of useful) {
    onStep && onStep(i++ / useful.length);
    let buf = await decode(x.it.media); if (!buf) continue;
    const it = x.it, sp = it.speed || 1;
    if (it.reverse) buf = reversed(buf);
    const v = loudOf(it), s = x.start, e = Math.min(total, x.start + x.dur), bent = hasCurve(it) || Math.abs(sp - 1) > 1e-3;
    const from = it.reverse ? Math.max(0, buf.duration - it.out) : it.in;
    if (from >= buf.duration) continue;
    if (bent) { // faster / slower / curve: made here as the preview plays it (own pitch, or pitch with the speed)
      const chs = []; for (let c = 0; c < Math.min(2, buf.numberOfChannels); c++) chs.push(buf.getChannelData(c));
      const w = warp(chs, buf.sampleRate, e - s, t => from + usedAt(it, t), !it.pitch), nb = new AudioBuffer({ length: w[0].length, numberOfChannels: w.length, sampleRate: buf.sampleRate }); w.forEach((d, c) => nb.copyToChannel(d, c)); buf = nb;
    }
    const src = off.createBufferSource(); src.buffer = buf;
    const g = off.createGain(); channelNodes(off, src, it.chan).connect(g); let tail = g;
    const vk = kfVolume(it, x.dur); // volume keyframes: their own gain, so the fades stay as they are
    if (vk) { const q = off.createGain(); q.gain.setValueAtTime(vk[0][1], s); for (const [t, z] of vk) q.gain.linearRampToValueAtTime(z, s + Math.max(0.001, t)); g.connect(q); tail = q; }
    tail.connect(off.destination);
    const fi = Math.max(it.fadeIn || 0, x.tin || 0), fo = Math.max(it.fadeOut || 0, x.tout || 0);
    g.gain.setValueAtTime(fi ? 0 : v, s);
    if (fi) g.gain.linearRampToValueAtTime(v, Math.min(e, s + fi));
    if (fo && e - fo > s) { g.gain.setValueAtTime(v, e - fo); g.gain.linearRampToValueAtTime(0, e); }
    if (bent) src.start(s, 0, e - s); else src.start(s, from, Math.min(e - s, buf.duration - from));
    any = true;
  }
  if (!any) return null;
  return await off.startRendering();
}

// simple beat finder: loud moments compared to the moving average
export async function findBeats(mid, inT, outT) {
  const buf = await decode(mid); if (!buf) return [];
  const sr = buf.sampleRate, ch = buf.getChannelData(0), hop = Math.round(sr * 0.02);
  const start = Math.floor(inT * sr), end = Math.min(ch.length, Math.floor(outT * sr));
  const en = [];
  for (let i = start; i < end; i += hop) { let s = 0; for (let j = i; j < Math.min(end, i + hop); j++) s += ch[j] * ch[j]; en.push(s / hop); }
  const beats = []; const win = 40; let last = -1;
  for (let k = 1; k < en.length - 1; k++) {
    let avg = 0, n = 0; for (let j = Math.max(0, k - win); j < Math.min(en.length, k + win); j++) { avg += en[j]; n++; } avg /= n;
    if (en[k] > avg * 1.6 && en[k] >= en[k - 1] && en[k] >= en[k + 1] && en[k] > 1e-5) {
      const tt = k * 0.02; if (last < 0 || tt - last > 0.28) { beats.push(+tt.toFixed(2)); last = tt; }
    }
  }
  return beats;
}
