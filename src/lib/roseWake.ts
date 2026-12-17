/**
 * "রোজ" WAKE WORD on the device (owner MD YOUSUF KHAN asked, Dec 3 2026 1:13 PM) — free, offline after the first load.
 * openWakeWord: mic (16 kHz) → melspectrogram.onnx → embedding_model.onnx → rose.onnx (trained for ROSE: "Rose",
 * "রোজ", "ও রোজ", "Hey Rose"). Runs inside the page, so the SAME file works in the PC app (WebView2) and the
 * Android app (WebView). Nothing is sent anywhere: the sound never leaves the device.
 * Models: public/models/*.onnx (same files as the Android app's assets/wake/). Runtime: onnxruntime-web, loaded only when the wake word is first used.
 * Own file; the PC flow that uses it is lib/roseWakeBridge.ts.
 * ON (owner asked to test, Dec 3 2:38 PM) with model v1. A stronger model from tools/wakeword (Colab) can replace
 * public/models/rose.onnx later. Turn off on one device: localStorage rose_wake_on = '0'.
 */

// small local types: onnxruntime-web comes from the CDN at run time (no npm package, the build is unchanged)
type Tensor = { data: Float32Array };
export type Sess = { inputNames: string[]; outputNames: string[]; run(feeds: Record<string, unknown>): Promise<Record<string, Tensor>> };
export type Ort = {
  env: { wasm: { wasmPaths: string; numThreads: number } };
  Tensor: new (type: 'float32', data: Float32Array, dims: number[]) => unknown;
  InferenceSession: { create(url: string, opt?: unknown): Promise<Sess> };
};

import { vtrace } from './voiceTrace';
import { roseLocked } from './businessLock';

const ORT_VER = '1.22.0';
const ORT_CDNS = [`https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VER}/dist/`, `https://unpkg.com/onnxruntime-web@${ORT_VER}/dist/`];
const MODEL_DIR = '/models/';
/** score 0..1 needed to count as "রোজ" (model v1, Dec 3: 0.6 = few false wakes; Android WakeWord.kt uses the same) */
// 🔒 Dec 17 2026 16:10 (owner: "মাঝেমধ্যে নিজে নিজেই কথা বলে"): the trace showed wrong wakes from room sound at 0.60–0.68
// (then nothing said → idle_rest, or she answered room talk); his real calls scored 0.74–0.81. One call now needs 0.7;
// "রোজ … রোজ" (two calls of 0.5+ within 4 s) still wakes her.
export const WAKE_THRESHOLD = 0.7;
const COOL_MS = 2000; // one call = one wake
const NEAR = 0.3; // 🔒 Dec 13 2026: a weak sound (noted only)
// 🔒 Dec 13 2026 23:45 (owner: "অফ থাকলে না ডাকলেও কতক্ষণ পর খুলে যাচ্ছে — নাম ধরে না ডাকা পর্যন্ত টোটাল স্টপ"):
// room sound scored 0.30–0.41 twice and woke her. Now a call said twice counts only if BOTH are strong (0.5+) within 4 s.
const TWICE_MIN = 0.5;
const TWICE_MS = 4000;
let peak = 0;
let lastNear = 0;

let ort: Ort | null = null;
let mel: Sess | null = null;
let emb: Sess | null = null;
let rose: Sess | null = null;
let loading: Promise<boolean> | null = null;

let lastWake = 0;
/** time (ms) of the last "রোজ" the model heard */
export const lastWakeAt = () => lastWake;
/** true if "রোজ" was heard in the last `ms` milliseconds */
export const wokeWithin = (ms: number) => Date.now() - lastWake < ms;
/** the Android app's own listener (WakeWord.kt) heard "রোজ" */
export const markWake = () => { lastWake = Date.now(); };
const WAKE_DEFAULT_ON = true;
export const wakeOff = () => {
  try {
    const v = localStorage.getItem('rose_wake_on');
    return v === '1' ? false : v === '0' ? true : !WAKE_DEFAULT_ON;
  } catch { return !WAKE_DEFAULT_ON; }
};

async function loadModels(): Promise<boolean> {
  if (rose) return true;
  if (loading) return loading;
  loading = (async () => {
    for (const base of ORT_CDNS) {
      try {
        const m = (await import(/* @vite-ignore */ `${base}ort.wasm.min.mjs`)) as unknown as Ort;
        m.env.wasm.wasmPaths = base;
        m.env.wasm.numThreads = 1; // no cross-origin isolation needed
        const opt = { executionProviders: ['wasm'] };
        const [a, b, c] = await Promise.all(
          ['melspectrogram.onnx', 'embedding_model.onnx', 'rose.onnx'].map(n => m.InferenceSession.create(MODEL_DIR + n, opt)),
        );
        ort = m; mel = a; emb = b; rose = c;
        return true;
      } catch (e) {
        console.warn('[roseWake] load failed from', base, e);
      }
    }
    loading = null;
    return false;
  })();
  return loading;
}

/** openWakeWord streaming features, same steps as openwakeword/utils.py AudioFeatures (80 ms = 1280 samples) */
export class Features {
  constructor(private o: Ort, private mel: Sess, private emb: Sess, private rose: Sess) {
    for (let i = 0; i < 76; i++) this.melBuf.push(new Float32Array(32).fill(1));
  }
  raw = new Float32Array(0);          // int16-scale samples, last ~2 s
  melBuf: Float32Array[] = [];        // rows of 32
  feats: Float32Array[] = [];         // rows of 96

  async push1280(chunk: Float32Array): Promise<void> {
    const keep = 1280 + 480;
    const r = new Float32Array(Math.min(this.raw.length + chunk.length, 32000));
    const all = new Float32Array(this.raw.length + chunk.length);
    all.set(this.raw); all.set(chunk, this.raw.length);
    r.set(all.subarray(all.length - r.length));
    this.raw = r;
    if (this.raw.length < 400) return;
    const x = this.raw.subarray(Math.max(0, this.raw.length - keep));
    const { o, mel, emb } = this;
    const mo = await mel.run({ [mel.inputNames[0]]: new o.Tensor('float32', Float32Array.from(x), [1, x.length]) });
    const m = mo[mel.outputNames[0]].data;
    for (let i = 0; i + 32 <= m.length; i += 32) {
      const row = new Float32Array(32);
      for (let j = 0; j < 32; j++) row[j] = m[i + j] / 10 + 2;
      this.melBuf.push(row);
    }
    if (this.melBuf.length > 970) this.melBuf.splice(0, this.melBuf.length - 970);
    if (this.melBuf.length < 76) return;
    const win = new Float32Array(76 * 32);
    const start = this.melBuf.length - 76;
    for (let i = 0; i < 76; i++) win.set(this.melBuf[start + i], i * 32);
    const eo = await emb.run({ [emb.inputNames[0]]: new o.Tensor('float32', win, [1, 76, 32, 1]) });
    this.feats.push(Float32Array.from(eo[emb.outputNames[0]].data));
    if (this.feats.length > 16) this.feats.splice(0, this.feats.length - 16);
  }

  async score(): Promise<number> {
    if (this.feats.length < 16) return 0;
    const f = new Float32Array(16 * 96);
    this.feats.forEach((r, i) => f.set(r, i * 96));
    const out = await this.rose.run({ [this.rose.inputNames[0]]: new this.o.Tensor('float32', f, [1, 16, 96]) });
    return out[this.rose.outputNames[0]].data[0];
  }
}

const WORKLET = `class P extends AudioWorkletProcessor{process(i){const c=i[0]&&i[0][0];if(c)this.port.postMessage(c.slice(0));return true}}registerProcessor('rose-wake-tap',P)`;

let ctx: AudioContext | null = null;
let stream: MediaStream | null = null;
let node: AudioNode | null = null;
let running = false;

export const wakeRunning = () => running;

/**
 * Start listening for "রোজ". `onWake(score)` runs once per call (2 s cool-down).
 * Returns false if the models or the mic could not start (the old name check by words still works).
 */
export async function startWake(onWake: (score: number) => void): Promise<boolean> {
  if (running) return true;
  if (wakeOff()) return false;
  if (roseLocked()) return false; // 🔒 Dec 14 2026: Business free month over (lib/businessLock.ts)
  running = true;
  peak = 0;
  try {
    if (!(await loadModels())) { running = false; return false; }
    if (!running) return false; // stopped while loading
    const { ECHO_ALL } = await import('./echoAll');
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: ECHO_ALL, noiseSuppression: false, autoGainControl: true, channelCount: 1 },
    });
    if (!running) { stopWake(); return false; }
    ctx = new AudioContext({ sampleRate: 16000 });
    const src = ctx.createMediaStreamSource(stream);
    const feats = new Features(ort!, mel!, emb!, rose!);
    let pend = new Float32Array(0);
    let busy = false;
    const queue: Float32Array[] = [];
    const pump = async () => {
      if (busy) return;
      busy = true;
      try {
        while (queue.length && running) {
          await feats.push1280(queue.shift()!);
          const s = await feats.score();
          // 🔒 Dec 13 2026 17:36 (owner: "পাঁচ ছয়বার ডাকার পরে রোজ উত্তর দিচ্ছে"): a clear "রোজ" (0.6) wakes at once;
          // a weaker "রোজ" said TWICE within 4 s wakes too only if both are 0.5+ (Dec 13 23:45). Every wake / near-miss is noted (voice_trace)
          const now = Date.now();
          if (s >= NEAR && s > peak) peak = s;
          if (s < NEAR && peak > 0) { // one call ended: decide on its highest score
            const p = peak; peak = 0;
            if (now - lastWake > COOL_MS) {
              const again = p < WAKE_THRESHOLD && p >= TWICE_MIN && lastNear > 0 && now - lastNear < TWICE_MS;
              if (p >= WAKE_THRESHOLD || again) {
                lastWake = now; lastNear = 0;
                vtrace('wake', `${again ? 'twice ' : ''}${p.toFixed(2)}`);
                try { onWake(p); } catch (e) { console.warn('[roseWake] onWake', e); }
              } else { if (p >= TWICE_MIN) lastNear = now; vtrace('wake_near', p.toFixed(2)); }
            }
          }
        }
      } catch (e) {
        console.warn('[roseWake] run', e);
      }
      busy = false;
    };
    const take = (c: Float32Array) => {
      const a = new Float32Array(pend.length + c.length);
      a.set(pend); a.set(c, pend.length);
      let i = 0;
      for (; i + 1280 <= a.length; i += 1280) {
        const ch = new Float32Array(1280);
        for (let j = 0; j < 1280; j++) ch[j] = Math.max(-1, Math.min(1, a[i + j])) * 32767;
        queue.push(ch);
      }
      pend = a.slice(i);
      if (queue.length > 25) queue.splice(0, queue.length - 25); // never fall far behind
      void pump();
    };
    try {
      await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' })));
      const w = new AudioWorkletNode(ctx, 'rose-wake-tap');
      w.port.onmessage = e => take(e.data as Float32Array);
      src.connect(w);
      node = w;
    } catch {
      const sp = ctx.createScriptProcessor(2048, 1, 1);
      sp.onaudioprocess = e => take(e.inputBuffer.getChannelData(0));
      src.connect(sp);
      sp.connect(ctx.destination);
      node = sp;
    }
    return true;
  } catch (e) {
    console.warn('[roseWake] start', e);
    stopWake();
    return false;
  }
}

export function stopWake(): void {
  running = false;
  try { node?.disconnect(); } catch { /* */ }
  node = null;
  try { stream?.getTracks().forEach(t => t.stop()); } catch { /* */ }
  stream = null;
  try { void ctx?.close(); } catch { /* */ }
  ctx = null;
}
