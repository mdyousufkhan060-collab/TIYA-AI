// 🔒 Dec 25 2026 11:25 (owner: Speed must work the same as on his PC). Own file. Speed curves: the maths only, no page parts.
// it.sc = { n: 'montage', p: [[x, speed], …] }   x = place in the clip's own footage (0…1), speed 0.1 … 10.
// Between two points the speed changes softly in time and its average is the middle of the two, so one part lasts
// 2·dx / (v1 + v2). Checked with a 120 s clip: Montage 1:23, Hero 0:58, Bullet 0:43, Jump cut 2:57, Flash in / out 1:05.
// Everything that asks "which moment of the file is shown now" uses srcOf / ltOf / rateOf from here, with or without a curve.
export const CURVES = {
  custom: { n: 'Custom', p: [[0, 1], [0.25, 1], [0.5, 1], [0.75, 1], [1, 1]] },
  montage: { n: 'Montage', p: [[0, 0.9], [0.1, 0.9], [0.5, 6.8], [0.65, 0.3], [0.8, 1], [1, 1]] },
  hero: { n: 'Hero', p: [[0, 1], [0.35, 5.5], [0.45, 0.5], [0.55, 0.5], [0.65, 5.5], [1, 1]] },
  bullet: { n: 'Bullet', p: [[0, 5.2], [0.4, 5.2], [0.46, 0.5], [0.54, 0.5], [0.6, 5.2], [1, 5.2]] },
  jump: { n: 'Jump cut', p: [[0, 0.6], [0.43, 0.6], [0.5, 6.1], [0.57, 0.6], [1, 0.6]] },
  flashin: { n: 'Flash in', p: [[0, 5.2], [0.4, 5.2], [0.6, 1], [1, 1]] },
  flashout: { n: 'Flash out', p: [[0, 1], [0.4, 1], [0.6, 5.2], [1, 5.2]] },
};
const seen = new WeakMap(); // the parts of a curve are worked out once
function parts(sc) {
  let r = seen.get(sc); if (r) return r;
  r = []; let t = 0; const p = sc.p; // one second of footage; the caller multiplies
  for (let i = 1; i < p.length; i++) { const dx = p[i][0] - p[i - 1][0]; if (dx < 1e-6) continue; const v1 = p[i - 1][1], v2 = p[i][1], d = 2 * dx / (v1 + v2); r.push({ x: p[i - 1][0], dx, v1, v2, t, d }); t += d; }
  r.total = t; seen.set(sc, r); return r;
}
const run = (q, u) => q.d * (q.v1 * u + (q.v2 - q.v1) * (u * u * u - u * u * u * u / 2)); // footage used up to u (0…1) of this part
const len = it => Math.max(0.001, it.out - it.in);
export const hasCurve = it => !!(it && it.sc && it.sc.p && it.sc.p.length > 1);
export const curveDur = it => len(it) * parts(it.sc).total;
/** seconds of footage used at local second lt */
export function usedAt(it, lt) {
  if (!hasCurve(it)) return lt * (it.speed || 1);
  const R = parts(it.sc), L = len(it), t = lt / L; if (t <= 0) return lt * R[0].v1; if (t >= R.total) return L + (lt - R.total * L) * R[R.length - 1].v2;
  let q = R[0]; for (const x of R) if (t >= x.t) q = x; else break;
  return (q.x + run(q, (t - q.t) / q.d)) * L;
}
/** the other way: local second at which `s` seconds of footage are used */
export function timeAt(it, s) {
  if (!hasCurve(it)) return s / (it.speed || 1);
  const R = parts(it.sc), L = len(it), x = s / L; if (x <= 0) return s / R[0].v1; if (x >= 1) return R.total * L + (s - L) / R[R.length - 1].v2;
  let q = R[0]; for (const z of R) if (x >= z.x) q = z; else break;
  let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (q.x + run(q, m) < x) a = m; else b = m; }
  return (q.t + q.d * (a + b) / 2) * L;
}
export const srcOf = (it, lt) => (it.reverse ? it.out - usedAt(it, lt) : (it.in || 0) + usedAt(it, lt));
export const ltOf = (it, src) => timeAt(it, it.reverse ? it.out - src : src - (it.in || 0));
export function rateOf(it, lt) {
  if (!hasCurve(it)) return it.speed || 1;
  const R = parts(it.sc), t = Math.max(0, Math.min(R.total - 1e-6, lt / len(it))); let q = R[0]; for (const x of R) if (t >= x.t) q = x; else break;
  const u = (t - q.t) / q.d; return q.v1 + (q.v2 - q.v1) * u * u * (3 - 2 * u);
}
export const avgRate = it => (hasCurve(it) ? 1 / parts(it.sc).total : it.speed || 1);
/** speed at place x of the footage (for the drawing of the curve) */
export function speedAtX(sc, x) { const f = { in: 0, out: 1, sc }; return rateOf(f, timeAt(f, Math.max(0, Math.min(0.99999, x)))); }
/** cut a curve at place x (split): [left, right]. The speed at the cut is chosen for each side so that both keep exactly the time they had */
export function cutCurve(sc, x) {
  const f = { in: 0, out: 1, sc }, R = parts(sc), t = timeAt(f, x), q = R.find(z => x < z.x + z.dx) || R[R.length - 1], a = x - q.x, b = q.dx - a, ta = t - q.t, tb = q.d - ta, ok = v => +Math.max(0.05, Math.min(10, v)).toFixed(4);
  const L = sc.p.filter(z => z[0] < x - 1e-4).map(z => [z[0] / x, z[1]]), M = sc.p.filter(z => z[0] > x + 1e-4).map(z => [(z[0] - x) / (1 - x), z[1]]), vl = ok(ta > 1e-6 ? 2 * a / ta - q.v1 : q.v1), vr = ok(tb > 1e-6 ? 2 * b / tb - q.v2 : q.v2);
  return [{ n: 'custom', p: [...(L.length ? L : [[0, vl]]), [1, vl]] }, { n: 'custom', p: [[0, vr], ...(M.length ? M : [[1, vr]])] }];
}
/** local seconds at which the speed changes direction (Velocity effects) */
export function beatsOf(it) { if (!hasCurve(it)) return [0]; const L = len(it); return parts(it.sc).filter((q, i, a) => i && Math.abs(q.v1 - a[i - 1].v1) > 0.3).map(q => q.t * L); }
