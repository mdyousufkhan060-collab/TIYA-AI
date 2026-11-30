/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026): AI NOISE FILTER for ROSE's microphone — like a good DJ / studio mic.
 * RNNoise (the open-source AI noise filter used by Jitsi, Discord-style apps; Apache-2.0, free, runs on the phone/PC,
 * no internet, no cost) cuts fans, traffic, horns, TV and crowd noise and keeps only the person's voice.
 * Works on 48 kHz sound in frames of 480 samples. If it cannot load, the mic simply works as before (never breaks).
 * Own file, so nothing else changes it. Used by quietMic.ts.
 */
type DenoiseState = { processFrame: (f: Float32Array) => number; destroy?: () => void };

let loading: Promise<{ createDenoiseState: () => DenoiseState; frameSize?: number } | null> | null = null;
function loadRnnoise() {
  if (!loading) {
    loading = import('@shiguredo/rnnoise-wasm')
      .then((m: any) => m.Rnnoise.load())
      .catch((e: unknown) => {
        console.warn('[ROSE] noise filter could not load, mic works without it', e);
        return null;
      });
  }
  return loading;
}
/** start loading early (on the first voice start) so the first sentence is already clean */
export const preloadDenoise = () => void loadRnnoise();

export type Denoiser = { process: (data: Float32Array) => Float32Array; vad: () => number; destroy: () => void };

/** a streaming noise filter: give any length of 48 kHz sound, get the same length back (cleaned, ~10 ms later) */
/** Nov 30 2026 7:00 PM (owner: "ভয়েস আরো খারাপ হইছে"): the AI filter cut parts of his words, so it is OFF until it is
 * tuned and tested on his phone. true = on. Everything else works the same without it. */
export const DENOISE_ON = false;

export async function makeDenoiser(rate: number): Promise<Denoiser | null> {
  if (!DENOISE_ON) return null;
  if (rate !== 48000) return null;
  const rn = await loadRnnoise();
  if (!rn) return null;
  let st: DenoiseState;
  try {
    st = rn.createDenoiseState();
  } catch {
    return null;
  }
  const N = rn.frameSize || 480;
  let inBuf = new Float32Array(0);
  let outBuf = new Float32Array(N); // one frame of silence first = the small delay
  let lastVad = 0;
  const frame = new Float32Array(N);
  return {
    process(data) {
      const a = new Float32Array(inBuf.length + data.length);
      a.set(inBuf);
      a.set(data, inBuf.length);
      let at = 0;
      const made: Float32Array[] = [];
      while (a.length - at >= N) {
        for (let i = 0; i < N; i++) frame[i] = a[at + i] * 32768;
        try {
          lastVad = st.processFrame(frame) || 0;
        } catch {
          /* keep going */
        }
        const out = new Float32Array(N);
        for (let i = 0; i < N; i++) out[i] = frame[i] / 32768;
        made.push(out);
        at += N;
      }
      inBuf = a.slice(at);
      const ob = new Float32Array(outBuf.length + made.length * N);
      ob.set(outBuf);
      made.forEach((m, i) => ob.set(m, outBuf.length + i * N));
      const take = Math.min(data.length, ob.length);
      const res = new Float32Array(data.length);
      res.set(ob.subarray(0, take), data.length - take);
      outBuf = ob.slice(take);
      return res;
    },
    vad: () => lastVad,
    destroy: () => {
      try {
        st.destroy?.();
      } catch {
        /* ignore */
      }
    },
  };
}
