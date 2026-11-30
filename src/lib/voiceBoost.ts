// LOCKED (owner, Dec 1 2026 1:28 AM): change only when MD YOUSUF KHAN asks.
/**
 * FAR VOICE (owner, Dec 1 2026: "মোবাইল একটু দূরে রাখলে যেন ক্লিয়ার নেয়"). Own file, used by quietMic.ts.
 * 1) A softer voice (phone a little away) now starts a sentence: the start level was 0.02, far speech is often
 *    0.01–0.02, so it was never heard. Noise is still ignored: the level must also be well above the room's own noise.
 * 2) Every sentence is made LOUD and even before it is sent (peak brought up to 90%, at most ×10), so a far,
 *    quiet voice reaches the listening model as clearly as a near one.
 * 3) The voice band now goes up to 7 kHz (was 4 kHz): স, শ, ছ, চ live above 4 kHz and were being cut off.
 */
export const MIN_START_LEVEL = 0.011;
export const NOISE_TIMES = 2.6;
export const VOICE_TOP_HZ = 7000;

/** louder, even sentence; never louder than ×10 and never clipped */
export function boost(all: Float32Array): Float32Array {
  let peak = 0;
  for (let i = 0; i < all.length; i++) { const a = Math.abs(all[i]); if (a > peak) peak = a; }
  if (peak < 1e-4) return all;
  const gain = Math.min(10, 0.9 / peak);
  if (gain <= 1.05) return all;
  const out = new Float32Array(all.length);
  for (let i = 0; i < all.length; i++) out[i] = all[i] * gain;
  return out;
}
