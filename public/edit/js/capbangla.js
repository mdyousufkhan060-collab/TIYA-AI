// 🔒 Dec 25 2026 (owner: the words must be right and sit exactly under the voice, free). Own file.
// Bangla speech → words with the real time of every word, on the user's own device: no key, no limit.
// Model: "Bangla Zipformer" by SayedShaun (Hugging Face, CC BY-SA 4.0, used unchanged, fixed version): 71 MB, 14.4 % word errors
// in its own test. The Whisper-small Bangla model used before: 290 MB, 36.7 %. Runs with ONNX Runtime Web (MIT) inside capworker.js.
const HOME = 'https://huggingface.co/SayedShaun/bangla-zipformer-onnx/resolve/d3698b7410692c27d99592235fca2bfa824d0940/';
const SR = 16000, WIN = 400, HOP = 160, FFT = 512, MEL = 80, BEAM = 4;

// ---------- sound → features (the same numbers as Kaldi's fbank: 80 bands, 25 ms every 10 ms) ----------
const hamm = Float64Array.from({ length: WIN }, (_, i) => Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * i / (WIN - 1)), 0.85));
const mel = f => 1127 * Math.log(1 + f / 700);
const BANDS = (() => { const lo = mel(20), hi = mel(SR / 2 - 400), d = (hi - lo) / (MEL + 1), out = []; for (let b = 0; b < MEL; b++) { const l = lo + b * d, c = l + d, r = c + d, w = []; let from = -1; for (let k = 0; k < FFT / 2; k++) { const m = mel(k * SR / FFT); if (m > l && m < r) { if (from < 0) from = k; w.push(m <= c ? (m - l) / d : (r - m) / d); } } out.push([Math.max(0, from), w]); } return out; })();
const COS = Float64Array.from({ length: FFT / 2 }, (_, i) => Math.cos(2 * Math.PI * i / FFT)), SIN = Float64Array.from({ length: FFT / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / FFT));
function fft(re, im) {
  for (let i = 1, j = 0; i < FFT; i++) { let b = FFT >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; } }
  for (let n = 2; n <= FFT; n <<= 1) { const h = n >> 1, st = FFT / n; for (let i = 0; i < FFT; i += n) for (let k = 0; k < h; k++) { const c = COS[k * st], s = SIN[k * st], p = i + k, q = p + h, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } }
}
export function fbank(x) {
  const N = x.length, T = Math.floor((N + HOP / 2) / HOP), out = new Float32Array(T * MEL), f = new Float64Array(WIN), re = new Float64Array(FFT), im = new Float64Array(FFT), pw = new Float64Array(FFT / 2);
  for (let t = 0; t < T; t++) {
    const st = t * HOP + HOP / 2 - WIN / 2; let mean = 0;
    for (let i = 0; i < WIN; i++) { let k = st + i; while (k < 0 || k >= N) k = k < 0 ? -k - 1 : 2 * N - 1 - k; mean += f[i] = x[k]; } mean /= WIN;
    for (let i = 0; i < WIN; i++) f[i] -= mean; for (let i = WIN - 1; i > 0; i--) f[i] -= 0.97 * f[i - 1]; f[0] -= 0.97 * f[0];
    re.fill(0); im.fill(0); for (let i = 0; i < WIN; i++) re[i] = f[i] * hamm[i]; fft(re, im); for (let k = 0; k < FFT / 2; k++) pw[k] = re[k] * re[k] + im[k] * im[k];
    for (let b = 0; b < MEL; b++) { const [from, w] = BANDS[b]; let e = 0; for (let k = 0; k < w.length; k++) e += pw[from + k] * w[k]; out[t * MEL + b] = Math.log(Math.max(e, 1.1920929e-7)); }
  }
  return [out, T];
}

// ---------- the model, kept in the browser after the first download ----------
async function files(names, say) {
  let store = null; try { store = await caches.open('rose-captions-bn-1'); } catch (e) { /* private window: downloaded again next time */ }
  const got = {}, need = {}, tell = () => { let a = 0, b = 0; for (const [l, t] of Object.values(need)) { a += l; b += t; } if (b) say(a / b, Math.round(b / 1048576)); };
  await Promise.all(names.map(async n => {
    const hit = store && await store.match(HOME + n); if (hit) { got[n] = new Uint8Array(await hit.arrayBuffer()); return; }
    const r = await fetch(HOME + n); if (!r.ok) throw new Error('model file ' + r.status); const total = +r.headers.get('content-length') || 0, rd = r.body.getReader(), parts = []; let l = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); l += value.length; need[n] = [l, Math.max(total, l)]; tell(); }
    if (total && l < total && !r.headers.get('content-encoding')) throw new Error('download stopped');
    const u = new Uint8Array(l); let o = 0; for (const p of parts) { u.set(p, o); o += p.length; } got[n] = u; if (store) try { await store.put(HOME + n, new Response(u)); } catch (e) { /* no room: works now, downloaded again next time */ }
  })); return got;
}
let M = null;
/** ort = ONNX Runtime Web, say(0…1, MB) while the model comes down */
export async function loadBangla(ort, say) {
  if (M) return; const F = await files(['tokens.txt', 'int8/encoder.onnx', 'int8/decoder.onnx', 'int8/joiner.onnx'], say), open = n => ort.InferenceSession.create(F[`int8/${n}.onnx`], { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  const tok = []; for (const l of new TextDecoder().decode(F['tokens.txt']).split('\n')) { const i = l.lastIndexOf(' '); if (i >= 0 && l.length > i + 1) tok[+l.slice(i + 1)] = l.slice(0, i); }
  const enc = await open('encoder'), dec = await open('decoder'), join = await open('joiner'); M = { ort, enc, dec, join, tok };
}

// ---------- features → words ----------
const add = (a, b) => { const m = Math.max(a, b); return m + Math.log1p(Math.exp(Math.min(a, b) - m)); };
/** x = 16 kHz sound of one piece → [{ w, s, e }] in seconds from its start */
export async function hearBangla(x0) {
  // a little quiet before and after: without it the first word is often heard wrong
  const PAD = 0.3, x = new Float32Array(x0.length + 2 * PAD * SR); for (let i = 0; i < x.length; i++) x[i] = (((i * 7919) % 1009) / 1009 - 0.5) * 2e-4; x0.forEach((v, i) => { x[i + PAD * SR] += v; });
  const { ort, enc, dec, join, tok } = M, { Tensor } = ort, [feat, T] = fbank(x); if (T < 12) return [];
  const eo = await enc.run({ [enc.inputNames[0]]: new Tensor('float32', feat, [1, T, MEL]), [enc.inputNames[1]]: new Tensor('int64', BigInt64Array.from([BigInt(T)]), [1]) }), E = eo[enc.outputNames[0]], D = E.dims[2], n = Math.min(E.dims[1], Number(eo[enc.outputNames[1]].data[0])), step = T * HOP / SR / n;
  // what the decoder says after two given tokens (asked once per pair)
  const memo = new Map(), after = async (a, b) => { const k = a * 1000 + b; let v = memo.get(k); if (!v) { const o = await dec.run({ [dec.inputNames[0]]: new Tensor('int64', BigInt64Array.from([BigInt(a), BigInt(b)]), [1, 2]) }); v = Float32Array.from(o[dec.outputNames[0]].data); memo.set(k, v); } return v; };
  let H = [{ y: [], t: [], p: 0, k: '' }];
  for (let i = 0; i < n; i++) {
    const m = H.length, a = new Float32Array(m * D), b = new Float32Array(m * D); for (let h = 0; h < m; h++) { const y = H[h].y; a.set(E.data.subarray(i * D, i * D + D), h * D); b.set(await after(y.length > 1 ? y[y.length - 2] : y.length ? 0 : -1, y.length ? y[y.length - 1] : 0), h * D); }
    const o = await join.run({ [join.inputNames[0]]: new Tensor('float32', a, [m, D]), [join.inputNames[1]]: new Tensor('float32', b, [m, D]) }), L = o[join.outputNames[0]], V = L.dims.at(-1), d = L.data, best = [];
    for (let h = 0; h < m; h++) { let top = -Infinity, z = 0; for (let v = 0; v < V; v++) top = Math.max(top, d[h * V + v]); for (let v = 0; v < V; v++) z += Math.exp(d[h * V + v] - top); z = top + Math.log(z); for (let v = 0; v < V; v++) { const p = H[h].p + d[h * V + v] - z; if (best.length < BEAM || p > best[best.length - 1][0]) { let q = best.length; while (q && best[q - 1][0] < p) q--; best.splice(q, 0, [p, h, v]); if (best.length > BEAM) best.pop(); } } }
    const N = new Map(); for (const [p, h, v] of best) { const c = H[h], g = v === 0 || v === 2 ? { ...c, p } : { y: [...c.y, v], t: [...c.t, i], p, k: c.k + ',' + v }, old = N.get(g.k); if (old) old.p = add(old.p, p); else N.set(g.k, g); } H = [...N.values()];
  }
  const w = H.sort((q, r) => r.p / (r.y.length + 1) - q.p / (q.y.length + 1))[0], out = [];
  w.y.forEach((v, i) => { let s = tok[v] || ''; const at = w.t[i] * step; if (s.startsWith('▁') || !out.length) { s = s.replace(/^▁/, ''); out.push({ w: s, s: at, e: at + step }); } else { const l = out[out.length - 1]; l.w += s; l.e = at + step; } });
  const W = out.filter(q => q.w.trim()); W.forEach((q, i) => { const nx = W[i + 1]; q.e = Math.min(q.e + 0.16, nx ? Math.max(nx.s, q.s + 0.05) : x.length / SR); });
  const end = x0.length / SR; for (const q of W) { q.s = Math.min(end - 0.05, Math.max(0, q.s - PAD)); q.e = Math.min(end, Math.max(q.s + 0.05, q.e - PAD)); }
  // the greeting is said fast and often heard half: both words together can only be this one
  W.forEach((q, i) => { const nx = W[i + 1]; if (nx && /^(আ|বা|অ)?স{1,2}া?লাম[াুো]?$/.test(q.w) && /^আল(াই|ি|ে|া)?কুম[।,]?$/.test(nx.w)) { q.w = 'আসসালামু'; nx.w = 'আলাইকুম' + (/[।,]$/.test(nx.w) ? nx.w.slice(-1) : ''); } }); return W;
}
