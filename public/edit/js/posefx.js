// 🔒 Dec 25 2026 (owner 13:16). Own file. Finds the body (33 points) for Retouch › Body: arms, shoulders, waist, hips, legs … On the device.
// Body points = Google MediaPipe Pose (Apache-2.0), files on our own site (/edit/vendor/pose).
const V = '/edit/vendor/pose/'; let turnOf = null, pP = null, ps = null, last = null, busy = Promise.resolve();
export function loadPose(before) {
  if (pP) return pP; pP = (async () => {
    if (before) await before.catch(() => {}); if (!window.Pose) await new Promise((r, j) => { const s = document.createElement('script'); s.src = V + 'pose.js'; s.onload = r; s.onerror = () => j(new Error('pose')); document.head.appendChild(s); });
    ps = new window.Pose({ locateFile: f => V + f }); ps.setOptions({ modelComplexity: 0, smoothLandmarks: false, enableSegmentation: false, minDetectionConfidence: 0.4, minTrackingConfidence: 0.4, selfieMode: false }); ps.onResults(r => { last = r.poseLandmarks || null; }); await ps.initialize(); return ps;
  })(); pP.catch(() => { pP = null; }); return pP;
}
/** the body in a picture: list of [x, y, how sure] in parts of the width, or null */
export function poseOf(c, st) {
  const run = busy.then(async () => { await loadPose(); last = null; if (turnOf !== st) { try { ps.reset(); } catch (e) {} turnOf = st; } await ps.send({ image: c }); const k = c.height / c.width; if (!last) { st.pose = null; return null; } const f = last.map(p => [p.x, p.y * k, p.visibility ?? 1]), o = st.pose, w = Math.hypot(f[11][0] - f[23][0], f[11][1] - f[23][1]) || 0.2;
    st.pose = o && Math.hypot(o[11][0] - f[11][0], o[11][1] - f[11][1]) < w * 0.5 ? f.map((p, i) => { const m = Math.min(1, 0.3 + Math.hypot(p[0] - o[i][0], p[1] - o[i][1]) / w * 6); return [o[i][0] + (p[0] - o[i][0]) * m, o[i][1] + (p[1] - o[i][1]) * m, p[2]]; }) : f; return st.pose; });
  busy = run.catch(() => {}); return run;
}
const mid = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** v = it.vis.body → { ops, legY, leg } for warp() (vfx.js) */
export function bodyOps(p, v, asp) {
  const o = [], g = k => v[k] || 0, SL = p[11], SR = p[12], HL = p[23], HR = p[24], S = mid(SL, SR), H = mid(HL, HR), tor = dist(S, H) || 0.2, sw = Math.max(dist(SL, SR), tor * 0.45), ax = [(H[0] - S[0]) / tor, (H[1] - S[1]) / tor], nx = [-ax[1], ax[0]], sd = (q, m) => ((q[0] - m[0]) * nx[0] + (q[1] - m[1]) * nx[1] >= 0 ? 1 : -1), ok = i => p[i][2] > 0.35;
  const push = (q, r, x, y) => o.push([[q[0], q[1], r, 0], [x, y, 0, 0]]), size = (q, r, k) => o.push([[q[0], q[1], r, 1], [k, 0, 0, 0]]), limb = (a, b, r, k) => o.push([[a[0], a[1], r, 3], [b[0], b[1], k, 0]]);
  const face = mid(p[7], p[8]), hs = Math.max(dist(p[7], p[8]), tor * 0.24), chin = mid(face, mid(p[9], p[10]), 1.9);
  if (g('head')) size(mid(face, [face[0], face[1] - hs * 0.25]), hs * 1.7, -0.3 * g('head')); if (g('neck')) limb(chin, mid(chin, S, 0.95), sw * 0.42, -0.5 * g('neck'));
  if (g('arms')) for (const [a, b, c] of [[11, 13, 15], [12, 14, 16]]) { if (ok(b)) limb(p[a], p[b], tor * 0.23, -0.5 * g('arms')); if (ok(b) && ok(c)) limb(p[b], p[c], tor * 0.19, -0.45 * g('arms')); }
  if (g('straight')) for (const q of [SL, SR]) { const s = sd(q, S); push([q[0] + nx[0] * s * sw * 0.05, q[1] + nx[1] * s * sw * 0.05], sw * 0.42, nx[0] * s * sw * 0.035 * g('straight') - ax[0] * sw * 0.07 * g('straight'), nx[1] * s * sw * 0.035 * g('straight') - ax[1] * sw * 0.07 * g('straight')); }
  if (g('wide')) for (const q of [SL, SR]) { const s = sd(q, S); push(q, sw * 0.62, nx[0] * s * sw * 0.1 * g('wide'), nx[1] * s * sw * 0.1 * g('wide')); }
  if (g('slim')) { limb(mid(S, H, -0.02), mid(S, H, 1.15), sw * 1.05, -0.3 * g('slim')); }
  const side = (t, w, r, k) => { const c = mid(S, H, t); for (const s of [1, -1]) push([c[0] + nx[0] * s * w, c[1] + nx[1] * s * w], r, nx[0] * s * k, nx[1] * s * k); };
  if (g('waist')) side(0.66, sw * 0.42, tor * 0.38, -sw * 0.13 * g('waist')); if (g('hips')) side(1.02, sw * 0.46, tor * 0.42, sw * 0.11 * g('hips')); if (g('chest')) size(mid(S, H, 0.3), sw * 0.6, 0.26 * g('chest'));
  if (g('slimlegs')) for (const [a, b, c] of [[23, 25, 27], [24, 26, 28]]) { if (ok(b)) limb(p[a], p[b], tor * 0.3, -0.45 * g('slimlegs')); if (ok(b) && ok(c)) limb(p[b], p[c], tor * 0.24, -0.45 * g('slimlegs')); }
  const legs = Math.max(0, g('legs')); return { ops: o, legY: Math.min(0.94, H[1] / asp), leg: 1 + 0.18 * legs };
}
