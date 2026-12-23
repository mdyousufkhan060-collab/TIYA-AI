// MY ROSE BD Editing — Reduce noise (one tap): removes steady background noise (fan, AC, hiss, road hum)
// from a video's or song's sound, right on the device. Spectral subtraction: learn the noise from the
// quietest moments, then take it out of every moment. The cleaned sound is kept as its own file.
import { media, uid, loadInfo, emit } from './store.js';
import { decode } from './audiomix.js';

function fft(re, im, inv) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = 2 * Math.PI / len * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}

async function cleanChannel(x, onStep) {
  const N = 1024, H = 256, win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  const frames = Math.max(1, Math.floor((x.length - N) / H) + 1), bins = N / 2 + 1;
  // 1) loudness of each frequency in each moment
  const mags = new Float32Array(frames * bins), energy = new Float32Array(frames);
  const re = new Float32Array(N), im = new Float32Array(N);
  for (let f = 0; f < frames; f++) {
    const o = f * H; for (let i = 0; i < N; i++) { re[i] = (x[o + i] || 0) * win[i]; im[i] = 0; }
    fft(re, im, false); let e = 0;
    for (let k = 0; k < bins; k++) { const m = Math.hypot(re[k], im[k]); mags[f * bins + k] = m; e += m; }
    energy[f] = e;
    if (f % 2000 === 0) { onStep && onStep(f / frames * 0.4); await new Promise(r => setTimeout(r, 0)); }
  }
  // 2) noise = average of the quietest 15% moments
  const order = Array.from(energy.keys()).sort((a, b) => energy[a] - energy[b]).slice(0, Math.max(1, Math.floor(frames * 0.15)));
  const noise = new Float32Array(bins);
  for (const f of order) for (let k = 0; k < bins; k++) noise[k] += mags[f * bins + k];
  for (let k = 0; k < bins; k++) noise[k] /= order.length;
  // 3) take the noise out (a little extra, with a soft floor so voices don't sound robotic)
  const out = new Float32Array(x.length), norm = new Float32Array(x.length);
  const gPrev = new Float32Array(bins).fill(1);
  for (let f = 0; f < frames; f++) {
    const o = f * H; for (let i = 0; i < N; i++) { re[i] = (x[o + i] || 0) * win[i]; im[i] = 0; }
    fft(re, im, false);
    for (let k = 0; k < bins; k++) {
      const m = mags[f * bins + k] || 1e-9;
      let g = Math.max(0.08, (m - 1.8 * noise[k]) / m);
      g = 0.6 * g + 0.4 * gPrev[k]; gPrev[k] = g;  // smooth over time: no "water" sound
      re[k] *= g; im[k] *= g;
      if (k > 0 && k < N / 2) { re[N - k] = re[k]; im[N - k] = -im[k]; }
    }
    fft(re, im, true);
    for (let i = 0; i < N; i++) { out[o + i] += re[i] * win[i]; norm[o + i] += win[i] * win[i]; }
    if (f % 2000 === 0) { onStep && onStep(0.4 + f / frames * 0.6); await new Promise(r => setTimeout(r, 0)); }
  }
  for (let i = 0; i < out.length; i++) out[i] = norm[i] > 1e-6 ? out[i] / norm[i] : 0;
  return out;
}

function wavBlob(chs, sr) {
  const n = chs[0].length, c = chs.length, ab = new ArrayBuffer(44 + n * c * 2), v = new DataView(ab);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * c * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, c, true); v.setUint32(24, sr, true); v.setUint32(28, sr * c * 2, true); v.setUint16(32, c * 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, n * c * 2, true);
  let o = 44; for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) { const s = Math.max(-1, Math.min(1, chs[k][i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
  return new Blob([ab], { type: 'audio/wav' });
}

const working = new Map();
// returns the media id of the cleaned sound for a media (made once)
export async function cleanMediaFor(mid, onStep) {
  const m = media.get(mid); if (!m) return null;
  if (m.cleanId && media.get(m.cleanId)) return m.cleanId;
  if (working.has(mid)) return working.get(mid);
  const job = (async () => {
    const buf = await decode(mid); if (!buf) return null;
    const chs = [];
    for (let c = 0; c < Math.min(2, buf.numberOfChannels); c++) chs.push(await cleanChannel(buf.getChannelData(c), p => onStep && onStep((c + p) / Math.min(2, buf.numberOfChannels))));
    const blob = wavBlob(chs, buf.sampleRate);
    const id = uid();
    const cm = { id, blob, url: URL.createObjectURL(blob), kind: 'audio', name: (m.name || 'sound') + ' (clean)', dur: buf.duration, w: 0, h: 0, thumb: '' };
    await loadInfo(cm); cm.dur = buf.duration; media.set(id, cm);
    m.cleanId = id; emit('clean');
    return id;
  })();
  working.set(mid, job);
  try { return await job; } finally { working.delete(mid); }
}
