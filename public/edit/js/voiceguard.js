// 🔒 Dec 30 2026 13:13 (owner: "নয়েজ কাটতে গেলে আমার ভয়েস কাটে"). VOICE GUARD, own file. The voice model (purevoice.js) took a voice recorded on a phone for half noise and pressed it down by 10 dB, so words were
// cut and thin. Here the noise is measured where the person is silent (the model says where that is); while he speaks nothing more than that noise is taken away. In the pauses the model decides alone.
// guard(x, y): x = the sound as it was, y = what the model left. Runs in voiceguard-worker.js, piece by piece, so a long video stays light.
const N = 2048, H = 512, B = N / 2 + 1, SR = 48000, FR = SR / H, OVER = 3, TOP = 38;
const cosT = new Float32Array(N / 2), sinT = new Float32Array(N / 2), rev = new Uint16Array(N), win = new Float32Array(N);
for (let i = 0; i < N / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / N); sinT[i] = Math.sin(2 * Math.PI * i / N); }
for (let i = 0; i < N; i++) { let r = 0; for (let b = 1, v = i; b < N; b <<= 1, v >>= 1) r = (r << 1) | (v & 1); rev[i] = r; win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N); }
function fft(re, im, inv) {
  for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, q = N / s; for (let i = 0; i < N; i += s) for (let k = 0; k < h; k++) { const c = cosT[k * q], d = inv ? sinT[k * q] : -sinT[k * q], a = i + k, b = a + h, x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
}
/** how loud every moment of y is; from it: where the person speaks (with room before and after a word) */
function speech(y) {
  const n = Math.floor(y.length / H) + 1, e = new Float32Array(n), a = new Uint8Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let k = Math.max(0, i * H - H), z = Math.min(y.length, i * H + H); k < z; k++) s += y[k] * y[k]; e[i] = 10 * Math.log10(s / H + 1e-14); }
  const T = Float32Array.from(e).sort()[Math.floor(n * 0.92)] - TOP, r = Math.round(0.17 * FR); let any = 0; for (let i = 0; i < n; i++) if (e[i] > T && e[i] > -90) { any = 1; for (let k = Math.max(0, i - r); k <= Math.min(n - 1, i + r); k++) a[k] = 1; } return any ? a : null;
}
const box = (a, n, w, o) => { let s = 0; const h = w >> 1; for (let i = 0; i < Math.min(n, h); i++) s += a[i]; for (let i = 0; i < n; i++) { if (i + h < n) s += a[i + h]; if (i - h - 1 >= 0) s -= a[i - h - 1]; o[i] = s / w; } };
/** one part [from, to) of the sound, read with 4 s beside it; k = how much of the guard is needed (0…1) */
function part(x, y, on, from, to, all, k, look) {
  const i0 = Math.max(0, Math.floor(from / H) - Math.round(4 * FR)), i1 = Math.min(on.length, Math.ceil(to / H) + Math.round(4 * FR)), n = i1 - i0, PX = new Float32Array(n * B), PY = new Float32Array(n * B), XR = look ? null : new Float32Array(n * B), XI = look ? null : new Float32Array(n * B), re = new Float32Array(N), im = new Float32Array(N), tmp = new Float32Array(B);
  for (let i = 0; i < n; i++) { // both sounds in one go: x is the real part, y the other
    const o = (i0 + i) * H - N / 2; for (let j = 0; j < N; j++) { const p = o + j, w = p >= 0 && p < x.length ? win[j] : 0; re[j] = w ? x[p] * w : 0; im[j] = w ? y[p] * w : 0; } fft(re, im, false);
    for (let f = 0; f < B; f++) { const g = (N - f) & (N - 1), ar = (re[f] + re[g]) / 2, ai = (im[f] - im[g]) / 2, br = (im[f] + im[g]) / 2, bi = (re[g] - re[f]) / 2; PX[i * B + f] = ar * ar + ai * ai; PY[i * B + f] = br * br + bi * bi; if (XR) { XR[i * B + f] = ar; XI[i * B + f] = ai; } }
  }
  // the noise beside every moment = the mean of the pauses near it, else of the whole sound
  const NZ = new Float32Array(n * B), W = Math.round(6 * FR) | 1, h = W >> 1, sum = new Float64Array(B); let c = 0; const put = (i, v) => { if (i < 0 || i >= n || on[i0 + i]) return; c += v; for (let f = 0; f < B; f++) sum[f] += v * PX[i * B + f]; };
  if (all) for (let i = 0; i < h; i++) put(i, 1); if (!all) { const g = new Float64Array(B); let m = 0; for (let i = 0; i < n; i++) if (!on[i0 + i]) { m++; for (let f = 0; f < B; f++) g[f] += PX[i * B + f]; } return { g, m }; }
  for (let i = 0; i < n; i++) { put(i + h, 1); put(i - h - 1, -1); const q = Math.min(1, c / 20), d = Math.max(1, c); for (let f = 0; f < B; f++) tmp[f] = Math.max(0, sum[f]) / d * q + all[f] * (1 - q); for (let f = 0; f < B; f++) NZ[i * B + f] = (tmp[Math.max(0, f - 2)] + tmp[Math.max(0, f - 1)] + tmp[f] + tmp[Math.min(B - 1, f + 1)] + tmp[Math.min(B - 1, f + 2)]) / 5; }
  const gain = i => { const G = new Float32Array(B), a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let s = 0; for (let q = -2; q <= 2; q++) s += on[Math.min(on.length - 1, Math.max(0, i0 + i + q))] / 5; const P = new Float32Array(B); for (let f = 0; f < B; f++) P[f] = (PX[a * B + f] + PX[i * B + f] + PX[b * B + f]) / 3; for (let f = 0; f < B; f++) { const p = (P[Math.max(0, f - 1)] + P[f] + P[Math.min(B - 1, f + 1)]) / 3; G[f] = Math.sqrt(Math.max(0, 1 - OVER * NZ[i * B + f] / (p + 1e-14))) * s; } return G; };
  const own = (i, f) => Math.min(1, Math.sqrt(PY[i * B + f] / (PX[i * B + f] + 1e-14)));
  if (look) { let s = 0, m = 0; for (let i = 0; i < n; i += 3) if (on[i0 + i]) { const G = gain(i); for (let f = 6; f < 300; f++) if (G[f] > 0.8) { s += PX[i * B + f] ** 0.3 * Math.max(0, G[f] - own(i, f)); m += PX[i * B + f] ** 0.3; } } return { s, m }; }
  const out = new Float32Array(to - from), wt = new Float32Array(to - from);
  for (let i = 0; i < n; i++) {
    const o = (i0 + i) * H - N / 2; if (o + N <= from || o >= to) continue; const g = gain(i), G = new Float32Array(B); for (let f = 0; f < B; f++) G[f] = Math.max(own(i, f), g[f] * k);
    for (let f = 0; f < B; f++) { const q = (G[Math.max(0, f - 1)] + G[f] + G[Math.min(B - 1, f + 1)]) / 3; re[f] = XR[i * B + f] * q; im[f] = XI[i * B + f] * q; } for (let f = B; f < N; f++) { re[f] = re[N - f]; im[f] = -im[N - f]; } fft(re, im, true);
    for (let j = 0; j < N; j++) { const p = o + j - from; if (p >= 0 && p < out.length) { out[p] += re[j] / N * win[j]; wt[p] += win[j] * win[j]; } }
  }
  for (let i = 0; i < out.length; i++) out[i] /= Math.max(1e-3, wt[i]); return out;
}
export function guard(x, y, step = () => {}) {
  const on = speech(y), S = SR * 20, m = Math.min(x.length, y.length); if (!on || m < SR / 2) return y; const cuts = []; for (let a = 0; a < m; a += S) cuts.push([a, Math.min(m, a + S)]);
  const all = new Float32Array(B); let c = 0; const pick = cuts.filter((_, i) => i % Math.max(1, Math.ceil(cuts.length / 6)) === 0); // the whole sound's noise, from up to six places
  for (const [a, b] of pick) { const r = part(x, y, on, a, b, null); c += r.m; for (let f = 0; f < B; f++) all[f] += r.g[f]; } if (c) for (let f = 0; f < B; f++) all[f] /= c;
  let s = 0, w = 0; for (const [a, b] of pick) { const r = part(x, y, on, a, b, all, 1, true); s += r.s; w += r.m; } const k = w ? Math.max(0, Math.min(1, (s / w - 0.04) / 0.14)) : 0; step(0.3); guard.k = k; if (k < 0.02) return y; // the model kept the voice well: leave it
  const out = new Float32Array(y.length); cuts.forEach(([a, b], i) => { out.set(part(x, y, on, a, b, all, k), a); step(0.3 + 0.7 * (i + 1) / cuts.length); }); return out;
}
