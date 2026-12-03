/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 9:57 AM): PC SPEECH GATE — only in the ROSE Windows app.
 * ROSE used to decide "he is talking" by loudness alone, so a fan, music or a loud room started a sentence and a soft
 * voice from far away did not. Now the AI voice detector (RNNoise's speech probability, already in ROSE, no internet)
 * must also say "this is a human voice"; with that check ROSE can listen to a much SOFTER voice from farther away.
 * Only the decision changes — his sound itself is sent untouched (the old filter that cut words stays OFF).
 * If it cannot load, the mic works exactly as before. Own file; used by quietMic.ts.
 */
type St = { processFrame: (f: Float32Array) => number; destroy?: () => void };
let loading: Promise<{ createDenoiseState: () => St; frameSize?: number } | null> | null = null;

export const isPcApp = () => Boolean((window as unknown as { __TAURI__?: unknown }).__TAURI__);
/** softer start level on the PC (the gate keeps noise out) */
export const PC_START_LEVEL = 0.006;
export const PC_NOISE_TIMES = 1.8;

export type PcVad = { feed: (data: Float32Array) => void; speech: () => boolean; destroy: () => void };

export async function makePcVad(rate: number): Promise<PcVad | null> {
  if (!isPcApp() || rate !== 48000) return null;
  if (!loading) {
    loading = import('@shiguredo/rnnoise-wasm').then((m: any) => m.Rnnoise.load()).catch(() => null);
  }
  const rn = await loading;
  if (!rn) return null;
  let st: St;
  try { st = rn.createDenoiseState(); } catch { return null; }
  const N = rn.frameSize || 480; // 10 ms
  const frame = new Float32Array(N);
  let rest = new Float32Array(0);
  const recent: number[] = []; // the last ~250 ms of speech probabilities
  return {
    feed(data) {
      const a = new Float32Array(rest.length + data.length);
      a.set(rest);
      a.set(data, rest.length);
      let at = 0;
      while (a.length - at >= N) {
        for (let i = 0; i < N; i++) frame[i] = a[at + i] * 32768; // processFrame changes the frame; it is a copy
        let p = 0;
        try { p = st.processFrame(frame) || 0; } catch { /* keep going */ }
        recent.push(p);
        if (recent.length > 25) recent.shift();
        at += N;
      }
      rest = a.slice(at);
    },
    // a human voice: several of the last frames are clearly speech
    speech: () => recent.filter((p) => p > 0.6).length >= 4,
    destroy: () => { try { st.destroy?.(); } catch { /* ignore */ } },
  };
}
