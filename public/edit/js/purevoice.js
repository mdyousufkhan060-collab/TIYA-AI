// 🔒 Dec 25 2026 16:52 (owner: "cars, buses, music, everything goes, only the person's voice stays"). Own file.
// A small trained voice model (DeepFilterNet3, free licence) on the user's own device: nothing is uploaded, no key, no limit.
const SR = 48000, WARM = SR * 2;
async function at48(buf) { if (buf.sampleRate === SR) return buf; const c = new OfflineAudioContext(Math.min(2, buf.numberOfChannels), Math.max(1, Math.ceil(buf.duration * SR)), SR), s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination); s.start(); return c.startRendering(); }
function piece(x, a, b, onP) {
  return new Promise((ok, no) => {
    const w = new Worker(new URL('./purevoice-worker.js?v=1', import.meta.url), { type: 'module' }), from = Math.max(0, a - WARM), part = x.slice(from, b); let t = setTimeout(() => end(no, new Error('did not start')), 180000); const end = (f, v) => { clearTimeout(t); w.terminate(); f(v); };
    w.onerror = e => end(no, new Error(e.message || 'worker')); w.onmessage = e => { const d = e.data; if (d.ready) { clearTimeout(t); onP(0.02); } else if (d.p != null) onP(d.p); else if (d.out) end(ok, d.out); else end(no, new Error(d.err)); }; w.postMessage({ x: part, warm: a - from }, [part.buffer]);
  });
}
/** a short lonely sound far below the voice (a horn, a knock that slipped through) is not a word: silence it */
export function islands(y) {
  const H = 480, n = Math.floor(y.length / H), e = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let k = i * H, z = k + H; k < z; k++) s += y[k] * y[k]; e[i] = 10 * Math.log10(s / H + 1e-12); }
  const loud = Array.from(e).filter(v => v > -60).sort((a, b) => a - b); if (!loud.length) return y; const top = loud[Math.floor(loud.length * 0.9)], on = top - 38, L = []; let a = -1, quiet = 0;
  for (let i = 0; i <= n; i++) { const s = i < n && e[i] > on; if (s) { if (a < 0) a = i; quiet = 0; } else if (a >= 0 && (++quiet >= 30 || i === n)) { L.push([a, i - quiet + 1]); a = -1; quiet = 0; } }
  const mute = new Uint8Array(n).fill(1); for (const [p, q] of L) { let m = -99; for (let i = p; i < q; i++) m = Math.max(m, e[i]); if (!(m < top - 11 && q - p < 130)) for (let i = Math.max(0, p - 12); i < Math.min(n, q + 25); i++) mute[i] = 0; }
  let g = 1; const k = 1 / (SR * 0.04); for (let i = 0; i < n * H; i++) { const t = mute[(i / H) | 0] ? 0 : 1; g += Math.max(-k, Math.min(k, t - g)); y[i] *= g; } return y;
}
/** AudioBuffer → [left, right] at 48 kHz with only the voice; onStep(0…1) */
export async function pureVoice(buf, onStep = () => {}) {
  const b = await at48(buf), L = b.getChannelData(0), R = b.numberOfChannels > 1 ? b.getChannelData(1) : null; let d = 0, s = 1e-9, el = 0, er = 0;
  if (R) for (let i = 0; i < L.length; i += 7) { d += (L[i] - R[i]) ** 2; s += L[i] * L[i] + R[i] * R[i]; el += L[i] * L[i]; er += R[i] * R[i]; }
  const oneEar = R && (el < er * 0.003 || er < el * 0.003), src = []; if (!R || d / s < 0.0001) src.push(L); else if (oneEar) src.push(el > er ? L : R); else { const m = new Float32Array(L.length); for (let i = 0; i < m.length; i++) m[i] = (L[i] + R[i]) / 2; src.push(m); } // a voice is in the middle
  const x = src[0], cores = navigator.hardwareConcurrency || 2, mem = navigator.deviceMemory || 4, n = x.length < SR * 25 ? 1 : Math.max(1, Math.min(mem < 6 ? 2 : 4, Math.floor(cores / 2), Math.ceil(x.length / (SR * 15)))), p = new Array(n).fill(0), size = Math.ceil(x.length / n);
  const out = await Promise.all(p.map((_, i) => piece(x, i * size, Math.min(x.length, (i + 1) * size), v => { p[i] = v; onStep(p.reduce((a, q) => a + q, 0) / n); }))), y = new Float32Array(x.length); let o = 0; for (const q of out) { y.set(q, o); o += q.length; } // each piece hears 2 s before it, so the joins are not heard
  islands(y); let pk = 0; for (let i = 0; i < y.length; i++) pk = Math.max(pk, Math.abs(y[i])); if (pk > 0.99) for (let i = 0; i < y.length; i++) y[i] *= 0.99 / pk; onStep(1);
  if (oneEar) { const z = new Float32Array(y.length); return el > er ? [y, z] : [z, y]; } return R ? [y, y] : [y];
}
