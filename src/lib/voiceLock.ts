/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 6 2026 01:14): MY VOICE — ROSE answers only his voice.
 * He reads 5 short lines once (Settings › Voice & language › 11 MY VOICE); ROSE keeps a "voice print" (a 256-number
 * summary of his voice) ON THIS DEVICE only (localStorage), never on the server. With "Only my voice" on, every
 * sentence is compared with the print first: another person, the TV, YouTube or room noise gets no reply.
 * Model: public/models/speaker.onnx (WeSpeaker ResNet34, VoxCeleb; fbank 80 × 25 ms / 10 ms, Hamming, mean-normalised),
 * run with onnxruntime-web from the CDN, the same way as the "রোজ" wake word (roseWake.ts). Tested Dec 6 2026:
 * same person 0.65–0.76, different people ≤ 0.33 → NORMAL needs 0.45.
 * Anything that fails (model not loaded, very short sound) never blocks him — it lets the sentence through.
 * Own file; used by usePremiumVoice.ts, clientApi.ts (live voice) and settings/MyVoicePage.tsx.
 */
import type { Ort, Sess } from './roseWake';

const ORT_VER = '1.22.0';
const ORT_CDNS = [`https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VER}/dist/`, `https://unpkg.com/onnxruntime-web@${ORT_VER}/dist/`];
const MODEL = '/models/speaker.onnx';
const KEY_PRINT = 'rose_voice_print';
const KEY_ON = 'rose_voice_only';
const KEY_STRICT = 'rose_voice_strict';
export type Strict = 'low' | 'normal' | 'high';
const TH: Record<Strict, number> = { low: 0.35, normal: 0.45, high: 0.55 };
/** shorter than this, a sound cannot be judged fairly → let it through */
const MIN_SAMPLES = 16000 * 0.8;
const MAX_SAMPLES = 16000 * 8;

let ort: Ort | null = null;
let sess: Sess | null = null;
let loading: Promise<boolean> | null = null;

export function loadVoiceModel(): Promise<boolean> {
  if (sess) return Promise.resolve(true);
  if (loading) return loading;
  loading = (async () => {
    for (const base of ORT_CDNS) {
      try {
        const m = (await import(/* @vite-ignore */ `${base}ort.wasm.min.mjs`)) as unknown as Ort;
        m.env.wasm.wasmPaths = base;
        m.env.wasm.numThreads = 1;
        sess = await m.InferenceSession.create(MODEL, { executionProviders: ['wasm'] });
        ort = m;
        return true;
      } catch (e) {
        console.warn('[voiceLock] load failed from', base, e);
      }
    }
    loading = null;
    return false;
  })();
  return loading;
}

// ---- Kaldi-style fbank (80 mel, 25 ms / 10 ms, Hamming, pre-emphasis 0.97, mean-normalised) ----
const N = 512;
const MEL: Float32Array[] = (() => {
  const mel = (f: number) => 1127 * Math.log(1 + f / 700);
  const lo = mel(20), hi = mel(8000), d = (hi - lo) / 81;
  const out: Float32Array[] = [];
  for (let b = 0; b < 80; b++) {
    const l = lo + b * d, c = lo + (b + 1) * d, r = lo + (b + 2) * d;
    const row = new Float32Array(N / 2 + 1);
    for (let i = 0; i < N / 2; i++) {
      const m = mel((i * 16000) / N);
      row[i] = Math.max(0, Math.min((m - l) / (c - l), (r - m) / (r - c)));
    }
    out.push(row);
  }
  return out;
})();
const HAM = Float32Array.from({ length: 400 }, (_, i) => 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / 399));
const REV = (() => { const r = new Uint16Array(N); for (let i = 0, j = 0; i < N; i++) { r[i] = j; let b = N >> 1; while (j & b) { j ^= b; b >>= 1; } j |= b; } return r; })();

function power512(fr: Float64Array, out: Float64Array): void {
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) re[REV[i]] = i < fr.length ? fr[i] : 0;
  for (let size = 2; size <= N; size <<= 1) {
    const half = size >> 1, ang = (-2 * Math.PI) / size;
    for (let s = 0; s < N; s += size) {
      for (let k = 0; k < half; k++) {
        const wr = Math.cos(ang * k), wi = Math.sin(ang * k);
        const a = s + k, b = a + half;
        const tr = re[b] * wr - im[b] * wi, ti = re[b] * wi + im[b] * wr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
  }
  for (let i = 0; i <= N / 2; i++) out[i] = re[i] * re[i] + im[i] * im[i];
}

/** x = 16 kHz samples in int16 scale → frames × 80 (row-major) */
export function fbank(x: Float32Array): { data: Float32Array; frames: number } {
  const frames = x.length < 400 ? 0 : 1 + Math.floor((x.length - 400) / 160);
  const data = new Float32Array(frames * 80);
  const fr = new Float64Array(400), p = new Float64Array(N / 2 + 1);
  for (let t = 0; t < frames; t++) {
    let mean = 0;
    for (let i = 0; i < 400; i++) { fr[i] = x[t * 160 + i]; mean += fr[i]; }
    mean /= 400;
    for (let i = 0; i < 400; i++) fr[i] -= mean;
    for (let i = 399; i > 0; i--) fr[i] -= 0.97 * fr[i - 1];
    fr[0] -= 0.97 * fr[0];
    for (let i = 0; i < 400; i++) fr[i] *= HAM[i];
    power512(fr, p);
    for (let b = 0; b < 80; b++) {
      const row = MEL[b];
      let e = 0;
      for (let i = 0; i < N / 2; i++) if (row[i]) e += row[i] * p[i];
      data[t * 80 + b] = Math.log(Math.max(e, 1.1920929e-7));
    }
  }
  for (let b = 0; b < 80; b++) {
    let m = 0;
    for (let t = 0; t < frames; t++) m += data[t * 80 + b];
    m /= frames || 1;
    for (let t = 0; t < frames; t++) data[t * 80 + b] -= m;
  }
  return { data, frames };
}

/** the voice summary of one sound (unit length), or null */
/** only the parts with a voice in them (quiet gaps out), so silence never waters the summary down */
function voiced(x: Float32Array): Float32Array {
  const B = 320; // 20 ms
  const rms: number[] = [];
  for (let i = 0; i + B <= x.length; i += B) { let e = 0; for (let j = i; j < i + B; j++) e += x[j] * x[j]; rms.push(Math.sqrt(e / B)); }
  const top = [...rms].sort((a, b) => b - a)[Math.floor(rms.length * 0.1)] || 0;
  const out: number[] = [];
  rms.forEach((r, k) => { if (r >= top * 0.12 && r > 60) for (let j = k * B; j < k * B + B; j++) out.push(x[j]); });
  return Float32Array.from(out);
}

export async function embed(x0: Float32Array): Promise<Float32Array | null> {
  const x = voiced(x0);
  if (x.length < MIN_SAMPLES) return null;
  if (!(await loadVoiceModel()) || !ort || !sess) return null;
  const f = fbank(x.length > MAX_SAMPLES ? x.subarray(x.length - MAX_SAMPLES) : x);
  const out = await sess.run({ [sess.inputNames[0]]: new ort.Tensor('float32', f.data, [1, f.frames, 80]) });
  const e = Float32Array.from(out[sess.outputNames[0]].data);
  let n = 0;
  for (const v of e) n += v * v;
  n = Math.sqrt(n) || 1;
  for (let i = 0; i < e.length; i++) e[i] /= n;
  return e;
}

// ---- sound helpers ----
export function wavB64ToPcm(b64: string): Float32Array {
  const bin = atob(b64);
  const n = (bin.length - 44) >> 1;
  const out = new Float32Array(Math.max(0, n));
  for (let i = 0; i < n; i++) out[i] = ((bin.charCodeAt(44 + 2 * i) | (bin.charCodeAt(45 + 2 * i) << 8)) << 16) >> 16;
  return out;
}
export function int16ToPcm(chunks: Int16Array[]): Float32Array {
  const total = chunks.reduce((a, c) => a + c.length, 0);
  const out = new Float32Array(total);
  let o = 0;
  for (const c of chunks) { for (let i = 0; i < c.length; i++) out[o + i] = c[i]; o += c.length; }
  return out;
}

// ---- his settings (this device only) ----
const ls = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* ignore */ } };
export function getPrint(): Float32Array | null {
  try { const a = JSON.parse(ls(KEY_PRINT) || 'null'); return Array.isArray(a) && a.length === 256 ? Float32Array.from(a) : null; } catch { return null; }
}
/** average of his recorded lines → the print; turns "Only my voice" on */
export function savePrint(parts: Float32Array[]): boolean {
  if (!parts.length) return false;
  const p = new Float32Array(256);
  for (const e of parts) for (let i = 0; i < 256; i++) p[i] += e[i];
  let n = 0;
  for (const v of p) n += v * v;
  n = Math.sqrt(n) || 1;
  lsSet(KEY_PRINT, JSON.stringify(Array.from(p, (v) => Math.round((v / n) * 1e5) / 1e5)));
  lsSet(KEY_ON, '1');
  return true;
}
export function clearPrint(): void { lsSet(KEY_PRINT, null); lsSet(KEY_ON, null); }
export const hasPrint = () => Boolean(getPrint());
export const voiceOnlyOn = () => ls(KEY_ON) === '1' && hasPrint();
export const setVoiceOnly = (on: boolean) => lsSet(KEY_ON, on ? '1' : '0');
export const getStrict = (): Strict => { const v = ls(KEY_STRICT); return v === 'low' || v === 'high' ? v : 'normal'; };
export const setStrict = (s: Strict) => lsSet(KEY_STRICT, s);

/** 0..1 how much this sound is his voice; null = cannot tell */
export async function voiceScore(x: Float32Array): Promise<number | null> {
  const p = getPrint();
  if (!p) return null;
  const e = await embed(x);
  if (!e) return null;
  let s = 0;
  for (let i = 0; i < 256; i++) s += e[i] * p[i];
  return s;
}

/**
 * Dec 6 2026 (owner: "৬-৭ বার বলার পরে উত্তর দেয়, দেরিতে বলে"): the check used up to 20 s of sound since the last
 * reply — mostly silence, room noise and ROSE's own echo — so his real voice scored low and ROSE stayed quiet.
 * Now: (1) only the frames where someone is actually speaking are compared; (2) after his voice passed once, the next
 * 2 minutes are trusted, only a clearly different voice (score < 0.25) is stopped; (3) if he is turned away twice within
 * 40 s, the next try goes through (he is insisting, it is him). LOCKED.
 */
export function voicedOnly(x: Float32Array): Float32Array {
  const F = 480; // 30 ms frames at 16 kHz
  const n = Math.floor(x.length / F);
  if (n < 10) return x;
  const rms: number[] = [];
  for (let f = 0; f < n; f++) {
    let s = 0;
    for (let i = f * F; i < (f + 1) * F; i++) s += x[i] * x[i];
    rms.push(Math.sqrt(s / F));
  }
  const sorted = [...rms].sort((a, b) => a - b);
  const floor = sorted[Math.floor(n * 0.2)] || 0;
  // int16 scale (live chunks) or -1..1 scale (wav): the bar follows the sound itself
  const scale = sorted[n - 1] > 2 ? 32768 : 1;
  const bar = Math.max(floor * 2.5, 0.01 * scale);
  const keep: number[] = [];
  for (let f = 0; f < n; f++) if (rms[f] > bar || (rms[f - 1] ?? 0) > bar || (rms[f + 1] ?? 0) > bar) keep.push(f);
  const out = new Float32Array(keep.length * F);
  keep.forEach((f, k) => out.set(x.subarray(f * F, (f + 1) * F), k * F));
  return out;
}
let trustedUntil = 0;
const rejects: number[] = [];
/** true = his voice (or cannot tell, or the lock is off); false = someone / something else → no reply */
export async function isOwner(x: Float32Array): Promise<boolean> {
  if (!voiceOnlyOn()) return true;
  try {
    const v = voicedOnly(x);
    const s = await voiceScore(v);
    const now = Date.now();
    if (s === null) return true;
    if (s >= TH[getStrict()]) { trustedUntil = now + 120000; rejects.length = 0; return true; }
    if (now < trustedUntil && s >= 0.25) return true;
    while (rejects.length && now - rejects[0] > 40000) rejects.shift();
    if (rejects.length >= 2 && s >= 0.2) { rejects.length = 0; trustedUntil = now + 60000; return true; }
    rejects.push(now);
    return false;
  } catch {
    return true;
  }
}
/** within the trusted window his reply need not wait for the check (no delay) */
export const ownerTrustedNow = () => !voiceOnlyOn() || Date.now() < trustedUntil;
export const isOwnerWav = (b64: string) => isOwner(wavB64ToPcm(b64));
