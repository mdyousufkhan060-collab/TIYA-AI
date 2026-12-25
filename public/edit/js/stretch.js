// 🔒 Dec 25 2026 (owner 11:25). Own file. Sound that is played faster, slower or along a speed curve, for the finished video.
// keep = the voice keeps its own pitch (as the preview does); otherwise the pitch goes up and down with the speed.
// pos(t) → second of the sound that belongs to output second t. Small pieces of sound are laid one over another where they fit best.
export function warp(chs, sr, dur, pos, keep) {
  const N = Math.max(1, Math.round(dur * sr)), n = chs[0].length, out = chs.map(() => new Float32Array(N));
  if (!keep) {
    const step = 64; for (let i = 0; i < N; i += step) { const a = pos(i / sr) * sr, b = pos((i + step) / sr) * sr; for (let j = 0; j < step && i + j < N; j++) { const p = a + (b - a) * j / step, k = Math.floor(p), f = p - k; if (k >= 0 && k + 1 < n) for (let c = 0; c < chs.length; c++) out[c][i + j] = chs[c][k] * (1 - f) + chs[c][k + 1] * f; } }
    return out;
  }
  const W = Math.round(sr * 0.04) & ~1, H = W / 2, R = Math.round(sr * 0.011), D = 6, win = new Float32Array(W); for (let i = 0; i < W; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / W);
  const m = chs[0]; let prev = null; // where the last piece came from
  for (let o = -H; o < N; o += H) {
    const want = Math.round(pos(Math.max(0, o + H) / sr) * sr) - H; let at = want;
    if (prev != null) { // the piece that continues the last one most smoothly
      const ref = prev + H; let best = -Infinity;
      if (Math.abs(ref - want) <= 2) at = ref; else for (let d = -R; d <= R; d += 4) { const s = want + d; let x = 0, e = 1e-6; for (let j = 0; j < H; j += D) { const a = m[ref + j] || 0, b = m[s + j] || 0; x += a * b; e += b * b; } const q = x / Math.sqrt(e) - Math.abs(d) * 1e-7; if (q > best) { best = q; at = s; } }
    }
    for (let c = 0; c < chs.length; c++) { const S = chs[c], O = out[c]; for (let j = Math.max(0, -o); j < W && o + j < N; j++) { const k = at + j; if (k >= 0 && k < n) O[o + j] += S[k] * win[j]; } }
    prev = at;
  }
  return out;
}
