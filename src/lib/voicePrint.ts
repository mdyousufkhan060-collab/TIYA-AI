/**
 * 🔒 Dec 11 2026 12:20 (owner OK: "মোবাইলে হালকা, পিসিতে বড় … দুইটা দুই রকম"): ROSE learns HIS VOICE (Personal VAD idea).
 * After "আমার কণ্ঠ শেখো" ROSE keeps a voice print made from ~20 s of his own talk (only on this device, localStorage,
 * never sent anywhere). Then, while the live voice listens, a sound that is clearly NOT him (TV, radio, another person)
 * is sent as silence; his voice passes (and, if quiet / far, is lifted a little).
 * Phone = LIGHT (16 bands, every 2nd block); PC app = FULL (32 bands + change-over-time + spread, every block, stricter TV check).
 * Safe by design: no print → nothing changes; unsure → his voice is let through; once he is recognised the gate stays open
 * for his whole sentence (3 s). Own file; clientApi.gateNoise calls it.
 */
const KEY = 'rose_voiceprint_v1';
const isPc = () => Boolean((globalThis as unknown as { __TAURI__?: unknown }).__TAURI__);
const BANDS = () => (isPc() ? 32 : 16);
const N = 512; // FFT size at 16 kHz (32 ms)

type Print = { v: 1; bands: number; mean: number[]; spread: number[]; pitch: number; at: number; frames: number };

let cache: Print | null | undefined;
export function voicePrint(): Print | null {
  if (cache !== undefined) return cache;
  try { const p = JSON.parse(localStorage.getItem(KEY) || 'null') as Print | null; cache = p && p.bands === BANDS() ? p : null; } catch { cache = null; }
  return cache;
}
export function forgetVoice() { try { localStorage.removeItem(KEY); } catch { /* */ } cache = null; }

// ---- features ----
const melFb = new Map<number, Array<[number, number, number]>>();
function bandsOf(b: number): Array<[number, number, number]> {
  const hit = melFb.get(b); if (hit) return hit;
  const mel = (f: number) => 2595 * Math.log10(1 + f / 700), inv = (m: number) => 700 * (10 ** (m / 2595) - 1);
  const lo = mel(80), hi = mel(7600), pts = Array.from({ length: b + 2 }, (_, i) => Math.round((inv(lo + ((hi - lo) * i) / (b + 1)) * N) / 16000));
  const out = Array.from({ length: b }, (_, i) => [pts[i], pts[i + 1], pts[i + 2]] as [number, number, number]);
  melFb.set(b, out); return out;
}
function fftMag(x: Float32Array): Float32Array {
  const re = new Float32Array(N), im = new Float32Array(N);
  for (let i = 0; i < N; i++) re[i] = x[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
  for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
  for (let len = 2; len <= N; len <<= 1) {
    const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < N; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
  const m = new Float32Array(N / 2); for (let i = 0; i < N / 2; i++) m[i] = re[i] * re[i] + im[i] * im[i];
  return m;
}
function pitchOf(x: Float32Array): number {
  // autocorrelation 80–400 Hz
  let best = 0, lagBest = 0, e = 0;
  for (let i = 0; i < x.length; i++) e += x[i] * x[i];
  if (e < 1e-4) return 0;
  for (let lag = 40; lag <= 200; lag++) { let s = 0; for (let i = 0; i + lag < x.length; i++) s += x[i] * x[i + lag]; if (s > best) { best = s; lagBest = lag; } }
  return best / e > 0.3 ? 16000 / lagBest : 0;
}
/** one block of 16 kHz int16 PCM (binary string) → band vector (log energies, level removed) + pitch */
export function featuresOf(bin: string): { vec: number[]; pitch: number } | null {
  const n = bin.length >> 1; if (n < N) return null;
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) { let v = (bin.charCodeAt(i * 2 + 1) << 8) | bin.charCodeAt(i * 2); if (v >= 0x8000) v -= 0x10000; x[i] = v / 32768; }
  const b = BANDS(), fb = bandsOf(b), acc = new Array(b).fill(0);
  let frames = 0;
  const step = isPc() ? N / 2 : N; // PC looks at twice as many windows
  for (let s = 0; s + N <= n; s += step) {
    const m = fftMag(x.subarray(s, s + N));
    fb.forEach(([a, c, d], k) => { let e = 0; for (let i = a; i < d && i < m.length; i++) e += m[i] * (i < c ? (i - a + 1) / (c - a + 1) : (d - i) / (d - c + 1)); acc[k] += e; });
    frames++;
  }
  const lg = acc.map((e) => Math.log(1e-9 + e / frames));
  const avg = lg.reduce((a, v) => a + v, 0) / b;
  return { vec: lg.map((v) => v - avg), pitch: pitchOf(x.subarray(0, Math.min(n, 2048))) };
}
const cos = (a: number[], b: number[]) => { let s = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; } return s / Math.sqrt(x * y || 1); };

// ---- enrolment: ~20 s of HIS voiced blocks ----
let learn: { vecs: number[][]; pitches: number[]; until: number; done?: (ok: boolean) => void } | null = null;
export function startVoiceLearn(onDone?: (ok: boolean) => void) { learn = { vecs: [], pitches: [], until: Date.now() + 60000, done: onDone }; }
export const voiceLearning = () => !!learn;

// ---- live decision ----
let win: number[][] = [];
let pw: number[] = []; // recent pitches
let openUntil = 0;
let tick = 0;
let last: 'pass' | 'block' = 'pass';
let lastAt = 0;
let pausedUntil = 0; // reserved: pause the print (0 = never paused)
/**
 * Called for a block that is LOUD enough to pass the gate (not her echo). Returns:
 *   'pass'  → send it (his voice, or not sure),
 *   'block' → clearly not him (TV / another person) → send silence.
 */
export function voiceCheck(bin: string): 'pass' | 'block' {
  // learning: collect his voice
  if (learn) {
    const f = featuresOf(bin);
    if (f && f.pitch) { learn.vecs.push(f.vec); learn.pitches.push(f.pitch); }
    const enough = learn.vecs.length >= (isPc() ? 80 : 60); // ≈ 20 s of talk
    if (enough || Date.now() > learn.until) {
      const ok = learn.vecs.length >= 25;
      if (ok) {
        const b = learn.vecs[0].length, mean = new Array(b).fill(0), spread = new Array(b).fill(0);
        learn.vecs.forEach((v) => v.forEach((x, i) => (mean[i] += x / learn!.vecs.length)));
        learn.vecs.forEach((v) => v.forEach((x, i) => (spread[i] += ((x - mean[i]) ** 2) / learn!.vecs.length)));
        const ps = [...learn.pitches].sort((a, c) => a - c);
        const p: Print = { v: 1, bands: b, mean, spread: spread.map(Math.sqrt), pitch: ps[ps.length >> 1], at: Date.now(), frames: learn.vecs.length };
        try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* */ }
        cache = p;
      }
      const d = learn.done; learn = null; d?.(ok);
    }
    return 'pass';
  }
  // 🔒 Dec 11 2026 16:55: while blocking/lift are off, do no work at all on the live mic (no extra phone CPU)
  return 'pass';
  // eslint-disable-next-line no-unreachable
  const p = voicePrint();
  if (!p) return 'pass';
  const now = Date.now();
  if (now < pausedUntil) return 'pass';
  if (now < openUntil) return 'pass'; // he was recognised: keep his whole sentence
  if (!isPc() && (tick++ & 1) && now - lastAt < 800) return last; // phone: look at every 2nd block (light), the other keeps the last decision
  if (now - lastAt > 800) { win = []; pw = []; last = 'pass'; } // a new sound after a pause: judge it fresh
  lastAt = now;
  const f = featuresOf(bin);
  if (!f) return (last = 'pass');
  win.push(f.vec); if (win.length > (isPc() ? 6 : 4)) win.shift();
  const m = new Array(f.vec.length).fill(0); win.forEach((v) => v.forEach((x, i) => (m[i] += x / win.length)));
  // PC: weigh each band by how steady it is in his voice (spread) — stricter, more exact
  const w = isPc() ? p.spread.map((s) => 1 / (0.5 + s)) : null;
  const sim = w ? cos(m.map((x, i) => x * w[i]), p.mean.map((x, i) => x * w[i])) : cos(m, p.mean);
  if (f.pitch) { pw.push(f.pitch); if (pw.length > 5) pw.shift(); }
  const med = pw.length ? [...pw].sort((a, c) => a - c)[pw.length >> 1] : 0;
  const pitchOk = !med || !p.pitch || Math.abs(Math.log(med / p.pitch)) < 0.42;
  const pitchFar = pw.length >= 2 && !!p.pitch && Math.abs(Math.log(med / p.pitch)) > 0.5; // a clearly other voice (most TV / women / children for a man, and the reverse)
  const me = isPc() ? 0.8 : 0.75, notMe = isPc() ? 0.55 : 0.45;
  if (sim >= me && pitchOk) { openUntil = now + 3000; blockedSec = []; return (last = 'pass'); }
  // block only when TWO signs agree (other band shape AND clearly other pitch), or the shape is far off — never on one weak sign
  // 🔒 Dec 11 2026 14:50 (owner, phone: after learning, MIRA did not hear him): the LIGHT phone print is not sure enough to
  // shut his voice out, so on the PHONE it never blocks (his voice always goes through, like before learning). PC keeps the check.
  // 🔒 Dec 11 2026 14:52 (owner, PC too: "চিল্লাইতাছি, আমার কথা নিচ্ছে না"): blocking is OFF everywhere until a real
  // speaker model is in place — the print only recognises him (far-voice lift). His voice ALWAYS goes through.
  void notMe; void pitchFar;
  return (last = 'pass');
  return (last = 'pass'); // not sure → let it through (never lose his words)
}

/** his voice was recognised in the last 3 s (used to lift a quiet / far voice a little) */
export const voiceIsMe = () => Date.now() < openUntil;

/** 🔒 Dec 11 2026: the live-voice tool — the AI calls it when he asks ROSE to learn / forget his voice (any wording) */
export function buildVoiceLearnTool(): Record<string, unknown> {
  return {
    name: 'learn_my_voice',
    description: 'ROSE learns (or forgets) HIS voice so that TV, radio and other people are not taken as his words. Call when he asks in any wording ("আমার কণ্ঠ শেখো", "আমার ভয়েস চিনে রাখো", "টিভির কথা নিও না, শুধু আমার কথা শোনো", "learn my voice"; forget = "আমার কণ্ঠ ভুলে যাও"). After start, tell him in one line to talk normally for about 20 seconds (anything, e.g. about his day) while the TV is off.',
    parameters: { type: 'OBJECT', properties: { forget: { type: 'BOOLEAN', description: 'true = forget the saved voice' } } },
  };
}
export function runVoiceLearn(args: any, onDone: (ok: boolean) => void): Record<string, unknown> {
  if (args?.forget === true) { forgetVoice(); return { ok: true, instruction: 'Say in one line that ROSE forgot his voice and will listen to everyone again.' }; }
  startVoiceLearn(onDone);
  return { ok: true, instruction: `Say only: "ঠিক আছে, এখন টিভি বন্ধ রেখে প্রায় ২০ সেকেন্ড স্বাভাবিকভাবে কথা বলুন — যেকোনো কথা।" Then listen. (${isPc() ? 'PC: full voice print' : 'phone: light voice print'})` };
}
