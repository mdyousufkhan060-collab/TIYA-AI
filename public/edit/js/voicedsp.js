// MY ROSE BD Editing — sound cleaning maths (no browser parts, so it can be tested on its own).
// Modes:
//   'noise'   Reduce noise  — removes fan / AC / hiss / hum / road noise, keeps the voice natural
//   'isolate' Isolate voice — keeps only the voice: background music, crowd and noise pushed far down
//   'enhance' Enhance voice — clean + clear + louder voice (studio-like): noise out, mud cut, presence up, even level
// How: short-time FFT (2048, 75% overlap). The noise is learned all the time (minimum tracking), so changing
// noise is followed too. Each frequency gets a smooth Wiener gain with a floor, so no "water"/robot sound.

export function fft(re, im, inv) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = 2 * Math.PI / len * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang), h = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < h; k++) {
        const a = i + k, b = a + h, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}

export const MODES = {
  noise: { over: 1.5, floor: 0.08, lowCut: 70, hiCut: 0, gate: 0, eq: false },
  isolate: { over: 2.2, floor: 0.025, lowCut: 90, hiCut: 9000, gate: 1, eq: false },
  enhance: { over: 1.6, floor: 0.06, lowCut: 85, hiCut: 0, gate: 0.4, eq: true },
};

const tick = () => new Promise(r => setTimeout(r, 0));

export async function cleanChannel(x, sr, mode = 'noise', onStep) {
  const M = MODES[mode] || MODES.noise;
  const N = sr > 32000 ? 2048 : 1024, H = N / 4, bins = N / 2 + 1, hz = sr / N;
  const win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = Math.sqrt(0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); // sqrt-Hann in and out
  const frames = Math.max(1, Math.ceil(x.length / H) + 1);
  const pad = N - H;
  const re = new Float32Array(N), im = new Float32Array(N);
  const P = new Float32Array(frames * bins); // power
  // 1) power of every frequency in every moment
  for (let f = 0; f < frames; f++) {
    const o = f * H - pad;
    for (let i = 0; i < N; i++) { const j = o + i; re[i] = (j >= 0 && j < x.length ? x[j] : 0) * win[i]; im[i] = 0; }
    fft(re, im, false);
    for (let k = 0; k < bins; k++) P[f * bins + k] = re[k] * re[k] + im[k] * im[k];
    if (f % 1500 === 0) { onStep && onStep(f / frames * 0.35); await tick(); }
  }
  // 2) noise: smoothed power, lowest value inside a ~1.6 s window (minimum statistics) + start guess from the quietest 10%
  const S = new Float32Array(bins), noise = new Float32Array(frames * bins);
  const D = Math.max(8, Math.round(1.6 * sr / H)), sub = Math.max(2, Math.round(D / 8));
  const energy = new Float32Array(frames);
  for (let f = 0; f < frames; f++) { let e = 0; for (let k = 2; k < bins; k++) e += P[f * bins + k]; energy[f] = e; }
  const quiet = Array.from(energy.keys()).sort((a, b) => energy[a] - energy[b]).slice(0, Math.max(3, Math.floor(frames * 0.1)));
  const base = new Float32Array(bins);
  for (const f of quiet) for (let k = 0; k < bins; k++) base[k] += P[f * bins + k] / quiet.length;
  const subMin = [], curMin = new Float32Array(bins).fill(Infinity);
  for (let k = 0; k < bins; k++) S[k] = base[k];
  for (let f = 0; f < frames; f++) {
    for (let k = 0; k < bins; k++) { S[k] = 0.85 * S[k] + 0.15 * P[f * bins + k]; if (S[k] < curMin[k]) curMin[k] = S[k]; }
    if ((f + 1) % sub === 0) { subMin.push(Float32Array.from(curMin)); if (subMin.length > 8) subMin.shift(); curMin.fill(Infinity); }
    for (let k = 0; k < bins; k++) {
      let m = curMin[k]; for (const s of subMin) if (s[k] < m) m = s[k];
      // tracked minimum × bias; never far above the quiet-part guess (keeps long notes / long words safe)
      let nz = Math.min(m * 1.7, base[k] * 3);
      if (!isFinite(nz)) nz = base[k];
      noise[f * bins + k] = Math.max(nz, base[k] * 0.5, 1e-12);
    }
  }
  // smooth noise over frequency (3 bins)
  // 3) gains (decision-directed Wiener) + clean
  const out = new Float32Array(x.length + N), norm = new Float32Array(x.length + N);
  const prevClean = new Float32Array(bins), gPrev = new Float32Array(bins).fill(1), g = new Float32Array(bins), g2 = new Float32Array(bins);
  const lo = Math.round(M.lowCut / hz), hi = M.hiCut ? Math.round(M.hiCut / hz) : bins;
  const sp0 = Math.round(300 / hz), sp1 = Math.round(3400 / hz);
  const eqG = new Float32Array(bins).fill(1);
  if (M.eq) for (let k = 0; k < bins; k++) {
    const f = k * hz; let d = 0;
    d += -2.5 * Math.exp(-Math.pow(Math.log2(f / 260 + 1e-9), 2) / 0.18); // less "boxy/muddy"
    d += 4 * Math.exp(-Math.pow(Math.log2(f / 3200 + 1e-9), 2) / 0.35);   // presence: words clear
    d += f > 7000 ? 2 * Math.min(1, (f - 7000) / 3000) : 0;                 // a little air
    eqG[k] = Math.pow(10, d / 20);
  }
  let gateG = 1;
  for (let f = 0; f < frames; f++) {
    const o = f * H - pad;
    for (let i = 0; i < N; i++) { const j = o + i; re[i] = (j >= 0 && j < x.length ? x[j] : 0) * win[i]; im[i] = 0; }
    fft(re, im, false);
    let sE = 0, nE = 0;
    for (let k = 0; k < bins; k++) {
      const p = P[f * bins + k], n = noise[f * bins + k] * M.over;
      const post = p / n, prio = Math.max(0.98 * prevClean[k] / n + 0.02 * Math.max(post - 1, 0), 1e-3);
      let gk = prio / (1 + prio);
      gk = Math.max(M.floor, gk);
      if (k < lo) gk *= k < lo * 0.7 ? 0.02 : 0.3;
      if (k > hi) gk *= 0.15;
      g[k] = gk;
      if (k >= sp0 && k <= sp1) { sE += p; nE += noise[f * bins + k]; }
    }
    // smooth over frequency (stops "musical" twinkles) and a little over time
    for (let k = 0; k < bins; k++) { const a = g[Math.max(0, k - 1)], c = g[Math.min(bins - 1, k + 1)]; g2[k] = 0.25 * a + 0.5 * g[k] + 0.25 * c; }
    // voice gate (isolate / enhance): frames with no voice get pushed down more
    if (M.gate) {
      const snr = sE / (nE * 2.5 + 1e-12);
      const tgt = snr > 2 ? 1 : snr > 1 ? 0.5 : 1 - 0.85 * M.gate;
      gateG = tgt > gateG ? 0.5 * gateG + 0.5 * tgt : 0.92 * gateG + 0.08 * tgt;
    }
    for (let k = 0; k < bins; k++) {
      let gk = g2[k] > gPrev[k] ? 0.7 * g2[k] + 0.3 * gPrev[k] : 0.5 * g2[k] + 0.5 * gPrev[k];
      gPrev[k] = gk;
      prevClean[k] = gk * gk * P[f * bins + k];
      gk *= gateG * eqG[k];
      re[k] *= gk; im[k] *= gk;
      if (k > 0 && k < N / 2) { re[N - k] = re[k]; im[N - k] = -im[k]; }
    }
    fft(re, im, true);
    for (let i = 0; i < N; i++) { const j = o + i + N; if (j >= 0) { out[j] += re[i] * win[i]; norm[j] += win[i] * win[i]; } }
    if (f % 1500 === 0) { onStep && onStep(0.35 + f / frames * 0.6); await tick(); }
  }
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) { const j = i + N; y[i] = norm[j] > 1e-3 ? out[j] / norm[j] : 0; }
  if (mode !== 'noise') level(y, sr, mode === 'enhance');
  else makeup(x, y, sr);
  onStep && onStep(1);
  return y;
}

// Reduce noise keeps the voice as loud as it was: match the loud parts (voice) of before and after
function makeup(x, y, sr) {
  const B = Math.round(0.2 * sr), a = [], b = [];
  for (let i = 0; i + B <= x.length; i += B) { let s1 = 0, s2 = 0; for (let j = i; j < i + B; j++) { s1 += x[j] * x[j]; s2 += y[j] * y[j]; } a.push(s1); b.push(s2); }
  if (a.length < 2) return;
  const idx = Array.from(b.keys()).sort((p, q) => b[q] - b[p]).slice(0, Math.max(1, Math.ceil(b.length * 0.25)));
  let sx = 0, sy = 0; for (const i of idx) { sx += a[i]; sy += b[i]; }
  if (sy < 1e-12) return;
  const g = Math.min(1.6, Math.max(1, Math.sqrt(sx / sy) * 0.92));
  for (let i = 0; i < y.length; i++) { const v = y[i] * g; y[i] = v > 0.99 ? 0.99 : v < -0.99 ? -0.99 : v; }
}
// even, louder voice: soft compressor + loudness to about -16 LUFS-ish, peaks kept under -1 dB
function level(y, sr, comp) {
  if (comp) {
    const att = Math.exp(-1 / (0.005 * sr)), rel = Math.exp(-1 / (0.12 * sr)); let env = 0;
    const th = Math.pow(10, -24 / 20), ratio = 3;
    for (let i = 0; i < y.length; i++) {
      const a = Math.abs(y[i]); env = a > env ? att * env + (1 - att) * a : rel * env + (1 - rel) * a;
      if (env > th) { const gdb = (20 * Math.log10(env / th)) * (1 / ratio - 1); y[i] *= Math.pow(10, gdb / 20); }
    }
  }
  // loudness from the louder half of 400 ms blocks
  const B = Math.round(0.4 * sr), rms = [];
  for (let i = 0; i + B <= y.length; i += B) { let s = 0; for (let j = i; j < i + B; j++) s += y[j] * y[j]; rms.push(Math.sqrt(s / B)); }
  if (!rms.length) return;
  rms.sort((a, b) => b - a); const top = rms.slice(0, Math.max(1, Math.ceil(rms.length / 2)));
  const r = top.reduce((a, b) => a + b, 0) / top.length; if (r < 1e-5) return;
  let gain = Math.pow(10, -18 / 20) / r; gain = Math.min(gain, 8);
  let pk = 0; for (let i = 0; i < y.length; i++) pk = Math.max(pk, Math.abs(y[i]));
  const lim = Math.pow(10, -1 / 20);
  for (let i = 0; i < y.length; i++) { let v = y[i] * gain; if (Math.abs(v) > lim * 0.8) { const s = Math.sign(v), a = Math.abs(v) - lim * 0.8; v = s * (lim * 0.8 + lim * 0.2 * Math.tanh(a / (lim * 0.2))); } y[i] = v; }
}
