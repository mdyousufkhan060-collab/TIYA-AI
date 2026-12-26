// 🔒 Dec 26 2026 15:53 (owner: what the other big editor has and ours does not). Own file. How an item moves between two keyframes:
// evenly, slowly at first, slowly at the end, with a bounce back … kept on the first keyframe of the two as e = [x1, y1, x2, y2].
// Only numbers here (no other file), so keyframes.js, the preview and the export all use the same curve.
export const CURVES = [
  ['none', 'None', null], ['linear', 'Linear', [0, 0, 1, 1]],
  ['in', 'Ease In', [0.42, 0, 1, 1]], ['qin', 'Quad In', [0.55, 0.085, 0.68, 0.53]], ['cin', 'Cubic In', [0.55, 0.055, 0.675, 0.19]],
  ['out', 'Ease Out', [0, 0, 0.58, 1]], ['qout', 'Quad Out', [0.25, 0.46, 0.45, 0.94]], ['cout', 'Cubic Out', [0.215, 0.61, 0.355, 1]],
  ['ease', 'Ease', [0.42, 0, 0.58, 1]], ['qio', 'Quad Ease', [0.455, 0.03, 0.515, 0.955]], ['cio', 'Cubic Ease', [0.645, 0.045, 0.355, 1]],
  ['circ', 'Circular Ease', [0.785, 0.135, 0.15, 0.86]], ['bin', 'Rebound In', [0.6, -0.28, 0.735, 0.045]], ['bout', 'Rebound Out', [0.175, 0.885, 0.32, 1.275]],
];
const at = (a, b, u) => ((1 - 3 * b + 3 * a) * u + (3 * b - 6 * a)) * u * u + 3 * a * u;
/** how far (0…1, a little outside with Rebound) after the part p of the time */
export function ease(e, p) {
  if (!e || p <= 0 || p >= 1) return p <= 0 ? 0 : p >= 1 ? 1 : p;
  let lo = 0, hi = 1, u = p; for (let i = 0; i < 26; i++) { const x = at(e[0], e[2], u); if (Math.abs(x - p) < 1e-5) break; if (x < p) lo = u; else hi = u; u = (lo + hi) / 2; }
  return at(e[1], e[3], u);
}
export const nameOf = e => { if (!e) return 'none'; const c = CURVES.find(q => q[2] && q[2].every((v, i) => Math.abs(v - e[i]) < 1e-3)); return c ? c[0] : 'custom'; };
/** the line for a small picture, box w × h with room above and below */
export function path(e, w = 48, h = 48, m = 9) { const E = e || [0, 0, 1, 1]; let d = ''; for (let i = 0; i <= 24; i++) { const u = i / 24; d += `${i ? 'L' : 'M'}${(m + at(E[0], E[2], u) * (w - 2 * m)).toFixed(1)} ${(h - m - at(E[1], E[3], u) * (h - 2 * m)).toFixed(1)}`; } return d; }
