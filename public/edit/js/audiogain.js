// 🔒 Dec 25 2026 (owner 11:25). Own file. How loud a clip is. The slider is in dB as on his PC (−60 … +20). A page can play a video at most at 100 %,
// so only a clip that is louder, or that fills one ear from the other, goes through the sound mixer of the browser; all others play as before.
export const CHANNELS = { none: 'None', left: 'Left channel to both', right: 'Right channel to both', swap: 'Swap left and right', mono: 'Mix both (mono)' };
export const toDb = v => (v <= 0.001 ? -60 : 20 * Math.log10(v)), fromDb = d => (d <= -60 ? 0 : Math.pow(10, d / 20));
/** gain of an item: volume × what Normalize loudness worked out */
export const loudOf = it => (it.hd || it.mt ? 0 : 1) * ( // hd = hidden, mt = muted (track buttons on the PC, Dec 25 2026)
  it.volume ?? 1) * (it.norm && it.norm.on ? it.norm.g : 1);
/** connects a → b with the chosen ears */
export function channelNodes(ctx, a, chan) {
  if (!chan || chan === 'none') return a;
  const up = ctx.createGain(); up.channelCount = 2; up.channelCountMode = 'explicit'; up.channelInterpretation = 'speakers'; a.connect(up);
  const s = ctx.createChannelSplitter(2), m = ctx.createChannelMerger(2); up.connect(s);
  if (chan === 'left') { s.connect(m, 0, 0); s.connect(m, 0, 1); } else if (chan === 'right') { s.connect(m, 1, 0); s.connect(m, 1, 1); } else if (chan === 'swap') { s.connect(m, 0, 1); s.connect(m, 1, 0); }
  else { const g = ctx.createGain(); g.gain.value = 0.5; s.connect(g, 0); s.connect(g, 1); g.connect(m, 0, 0); g.connect(m, 0, 1); } return m;
}
let ac = null; const R = new WeakMap();
export function setLoud(e, v, chan) {
  chan = chan && chan !== 'none' ? chan : ''; let r = R.get(e);
  if (!r && (v > 1.001 || chan)) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); r = { src: ac.createMediaElementSource(e), g: ac.createGain(), chan: null }; r.g.connect(ac.destination); R.set(e, r); } catch (x) { r = null; } }
  if (r) {
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    if (r.chan !== chan) { r.src.disconnect(); if (r.end) r.end.disconnect(); r.end = channelNodes(ac, r.src, chan); r.end.connect(r.g); r.chan = chan; }
    if (Math.abs(r.g.gain.value - v) > 0.001) r.g.gain.setTargetAtTime(v, ac.currentTime, 0.015); if (e.volume !== 1) e.volume = 1; e.muted = v <= 0.001; return;
  }
  const q = Math.min(1, v); if (e.volume !== q) e.volume = q; e.muted = q <= 0.001;
}
/** Normalize loudness: gain that brings this part of the sound to −14 LUFS (BS.1770 K-weighting, gated), without breaking the peaks */
export async function normGain(buf, a, b, target = -14) {
  const sr = 48000, n = Math.max(1, Math.round(Math.min(b - a, buf.duration - a) * sr)); if (n < sr * 0.4) return null;
  const c = new OfflineAudioContext(2, n, sr), s = c.createBufferSource(); s.buffer = buf; const hs = c.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 1500; hs.gain.value = 4; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38; hp.Q.value = 0.5;
  s.connect(hs); hs.connect(hp); hp.connect(c.destination); s.start(0, a, b - a); const o = await c.startRendering(), L = o.getChannelData(0), Q = o.getChannelData(1), W = Math.round(sr * 0.4), H = W / 4, z = [];
  for (let i = 0; i + W <= n; i += H) { let e = 0; for (let j = i; j < i + W; j += 2) e += L[j] * L[j] + Q[j] * Q[j]; z.push(e / (W / 2)); }
  const lu = q => -0.691 + 10 * Math.log10(q + 1e-12), avg = q => q.reduce((x, y) => x + y, 0) / Math.max(1, q.length); let k = z.filter(q => lu(q) > -70); if (!k.length) return null; const g1 = lu(avg(k)) - 10; k = k.filter(q => lu(q) > g1); const now = lu(avg(k));
  let pk = 0; for (let ch = 0; ch < buf.numberOfChannels; ch++) { const d = buf.getChannelData(ch); for (let i = Math.floor(a * buf.sampleRate), z2 = Math.min(d.length, Math.floor(b * buf.sampleRate)); i < z2; i++) { const q = Math.abs(d[i]); if (q > pk) pk = q; } }
  return { g: Math.min(Math.pow(10, (target - now) / 20), 0.95 / Math.max(1e-4, pk), 12), lufs: now };
}
