// MY ROSE BD Editing — animation library (1000 animations), built from motion parts:
// movement direction · zoom · turn · flip · squash · tilt · blur · shake, each with its own speed curve.
// In (350) · Out (350, the same moves leaving) · Combo (200 loops) · Text (100: letter by letter / word by word).
// One maths function is used by the preview, the export and the moving tiles, so what you see is what you get.

// ---------- speed curves ----------
const c1 = 1.70158, c3 = c1 + 1;
export const EASE = {
  linear: p => p,
  soft: p => 1 - Math.pow(1 - p, 3),
  fast: p => 1 - Math.pow(1 - p, 5),
  smooth: p => p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  back: p => 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2),
  elastic: p => p === 0 ? 0 : p === 1 ? 1 : Math.pow(2, -10 * p) * Math.sin((p * 10 - 0.75) * (2 * Math.PI) / 3) + 1,
  bounce: p => { const n = 7.5625, d = 2.75; if (p < 1 / d) return n * p * p; if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75; if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375; return n * (p -= 2.625 / d) * p + 0.984375; },
  expo: p => p === 1 ? 1 : 1 - Math.pow(2, -10 * p),
};
const EASE_NAME = { soft: 'Soft', fast: 'Quick', smooth: 'Smooth', back: 'Pop', elastic: 'Elastic', bounce: 'Bounce', expo: 'Rush', linear: 'Steady' };
const DIRS = { L: [-1, 0, 'Left'], R: [1, 0, 'Right'], U: [0, -1, 'Up'], D: [0, 1, 'Down'], UL: [-1, -1, 'Up left'], UR: [1, -1, 'Up right'], DL: [-1, 1, 'Down left'], DR: [1, 1, 'Down right'] };

// a move = where it starts; it always ends at rest. fields: x,y (part of frame), s (scale), r (deg), fx, fy (flip scale), k (tilt deg), b (blur 0..1), sh (shake), a0 (start see-through)
const IN = [];
const add = (sec, id, n, m) => IN.push({ sec, id, n, ...m });
const dk = Object.keys(DIRS);
// 1 Slide
for (const d of dk) for (const e of ['soft', 'fast', 'back', 'elastic', 'bounce']) add('Slide', `sl-${d}-${e}`, `Slide ${DIRS[d][2]} · ${EASE_NAME[e]}`, { x: DIRS[d][0], y: DIRS[d][1], e, a0: 1 });
// 2 Glide (short move + fade)
for (const d of dk) for (const [dist, nm] of [[0.15, 'Short'], [0.4, 'Long']]) for (const e of ['soft', 'expo']) add('Glide', `gl-${d}-${nm}-${e}`, `Glide ${DIRS[d][2]} · ${nm}${e === 'expo' ? ' rush' : ''}`, { x: DIRS[d][0] * dist, y: DIRS[d][1] * dist, e, a0: 0 });
// 3 Zoom in / out
for (const [s, nm] of [[0, 'Tiny'], [0.3, 'Small'], [0.6, 'Close']]) for (const e of ['soft', 'back', 'elastic', 'bounce', 'expo']) add('Zoom', `zi-${s}-${e}`, `Zoom in · ${nm} · ${EASE_NAME[e]}`, { s, e, a0: s < 0.5 ? 0 : 0.3 });
for (const [s, nm] of [[1.25, 'Gentle'], [1.6, 'Wide'], [2.4, 'Big'], [4, 'Huge']]) for (const e of ['soft', 'back', 'elastic', 'expo']) add('Zoom', `zo-${s}-${e}`, `Zoom out · ${nm} · ${EASE_NAME[e]}`, { s, e, a0: 0 });
// 4 Zoom + slide
for (const d of dk) for (const [s, nm] of [[0.3, 'grow'], [1.8, 'shrink']]) for (const e of ['soft', 'back']) add('Zoom slide', `zs-${d}-${nm}-${e}`, `Zoom ${nm} ${DIRS[d][2]}${e === 'back' ? ' · Pop' : ''}`, { x: DIRS[d][0] * 0.6, y: DIRS[d][1] * 0.6, s, e, a0: 0 });
// 5 Rotate
for (const r of [-45, 45, -90, 90, -180, 180, -360, 360, 720]) for (const [s, nm] of [[1, ''], [0.2, ' + zoom']]) for (const e of ['soft', 'back']) add('Rotate', `ro-${r}-${s}-${e}`, `Rotate ${Math.abs(r)}° ${r < 0 ? '↺' : '↻'}${nm}${e === 'back' ? ' · Pop' : ''}`, { r, s, e, a0: 0 });
// 6 Rotate + slide (roll in)
for (const d of dk) for (const r of [-180, 180, -360]) add('Roll', `rl-${d}-${r}`, `Roll ${DIRS[d][2]} · ${Math.abs(r)}° ${r < 0 ? '↺' : '↻'}`, { x: DIRS[d][0], y: DIRS[d][1], r, e: 'soft', a0: 0.4 });
// 7 Flip
for (const [ax, nm] of [['x', 'Flip'], ['y', 'Flip up']]) for (const f of [-1, 0]) for (const e of ['soft', 'back', 'elastic', 'bounce']) for (const s of [1, 0.6]) add('Flip', `fl-${ax}${f}-${e}-${s}`, `${nm}${f === -1 ? ' over' : ' open'} · ${EASE_NAME[e]}${s < 1 ? ' · zoom' : ''}`, { [ax === 'x' ? 'fx' : 'fy']: f, s, e, a0: f === -1 ? 0.2 : 1 });
// 8 Blur in
for (const [b, nm] of [[0.25, 'Soft'], [0.55, 'Dream'], [1, 'Heavy']]) for (const [m, mn] of [[{}, ''], [{ s: 1.3 }, ' zoom'], [{ s: 0.7 }, ' grow'], [{ y: 0.2 }, ' rise'], [{ y: -0.2 }, ' drop'], [{ x: -0.25 }, ' left'], [{ x: 0.25 }, ' right']]) add('Blur', `bl-${b}-${mn.trim() || 'plain'}`, `Blur in · ${nm}${mn}`, { b, ...m, e: 'soft', a0: 0 });
// 9 Pop & squash
for (const [fx, fy, nm] of [[1.6, 0.4, 'Wide'], [0.4, 1.6, 'Tall'], [0, 1, 'Stretch side'], [1, 0, 'Stretch up'], [1.3, 1.3, 'Big'], [0.2, 0.2, 'Burst']]) for (const e of ['back', 'elastic', 'bounce']) add('Pop', `po-${nm.replace(/ /g, '')}-${e}`, `Pop ${nm} · ${EASE_NAME[e]}`, { fx, fy, e, a0: 0.2 });
// 10 Tilt (skew)
for (const k of [-30, 30, -60, 60]) for (const [m, mn] of [[{}, ''], [{ x: -0.6 }, ' from left'], [{ x: 0.6 }, ' from right']]) for (const e of ['soft', 'back']) add('Tilt', `tl-${k}-${mn.trim() || 'c'}-${e}`, `Tilt ${Math.abs(k)}° ${k < 0 ? '◁' : '▷'}${mn}${e === 'back' ? ' · Pop' : ''}`, { k, ...m, e, a0: 0 });
// 11 Shake in
for (const [sh, nm] of [[0.03, 'Soft'], [0.07, 'Medium'], [0.14, 'Strong']]) for (const [m, mn] of [[{}, ''], [{ s: 0.6 }, ' + zoom'], [{ r: 20 }, ' + twist'], [{ b: 0.4 }, ' + blur']]) add('Shake', `sh-${sh}-${mn.trim() || 'p'}`, `Shake in · ${nm}${mn}`, { sh, ...m, e: 'soft', a0: 0.3 });
// 12 Drop & rise (with gravity)
for (const [y, nm] of [[-1, 'Drop'], [1, 'Rise']]) for (const e of ['bounce', 'elastic', 'back', 'fast']) for (const [m, mn] of [[{}, ''], [{ r: 15 }, ' tilt'], [{ s: 0.7 }, ' grow']]) add('Drop', `dr-${y}-${e}-${mn.trim() || 'p'}`, `${nm}${mn} · ${EASE_NAME[e]}`, { y, ...m, e, a0: 1 });
// 13 Fade
for (const [m, mn] of [[{}, 'Fade'], [{ s: 1.08 }, 'Fade · settle'], [{ s: 0.92 }, 'Fade · grow'], [{ b: 0.15 }, 'Fade · soft focus'], [{ r: -6 }, 'Fade · tilt'], [{ y: 0.05 }, 'Fade · lift']]) for (const e of ['soft', 'linear', 'smooth']) add('Fade', `fa-${mn.replace(/[^a-z]/gi, '')}-${e}`, `${mn}${e !== 'soft' ? ' · ' + EASE_NAME[e] : ''}`, { ...m, e, a0: 0 });
// 14 Swirl (spin + blur + zoom)
for (const r of [-540, 540, -270, 270]) for (const [s, nm] of [[0, 'from center'], [3, 'from front']]) for (const e of ['soft', 'expo']) add('Swirl', `sw-${r}-${s}-${e}`, `Swirl ${nm} ${r < 0 ? '↺' : '↻'}${e === 'expo' ? ' · Rush' : ''}`, { r, s, b: 0.5, e, a0: 0 });
export const IN_COUNT = IN.length;
// keep exactly 350 In (sections stay in order)
IN.length = Math.min(IN.length, 350);

// ---------- loops (Combo) ----------
const COMBO = [];
const W = { sin: t => Math.sin(t), abs: t => -Math.abs(Math.sin(t)), saw: t => ((t / Math.PI) % 2) - 1, beat: t => { const x = (t / (2 * Math.PI)) % 1; return x < 0.12 ? Math.sin(x / 0.12 * Math.PI) : x > 0.25 && x < 0.37 ? 0.6 * Math.sin((x - 0.25) / 0.12 * Math.PI) : 0; } };
const MOVES = [
  ['Rock', { r: 6 }], ['Swing', { r: 14 }], ['Bounce', { y: 0.05, w: 'abs' }], ['Float', { y: 0.025, x: 0.012 }], ['Breathe', { s: 0.06 }], ['Pulse', { s: 0.1, w: 'abs' }],
  ['Shake', { x: 0.012, y: 0.008, f: 6 }], ['Jelly', { sx: 0.12, sy: -0.12 }], ['Wiggle', { r: 4, f: 4 }], ['Spin', { spin: 360 }], ['Orbit', { x: 0.03, y: 0.03, orbit: 1 }],
  ['Tilt', { k: 8 }], ['Wave', { k: 6, y: 0.015 }], ['Heartbeat', { s: 0.12, w: 'beat' }], ['Sway', { x: 0.03 }], ['Zoom pulse', { s: 0.15 }], ['Drift', { x: 0.02, y: 0.02, f: 0.5 }],
  ['Flip loop', { fx: 1 }], ['Squash', { sy: 0.12, sx: -0.06, w: 'abs' }], ['Pendulum', { r: 22, x: 0.02 }], ['Hover', { y: 0.02, s: 0.02 }], ['Twist', { r: 10, s: 0.04 }],
];
const STR = [['Soft', 0.5], ['', 1], ['Strong', 1.8]], SPD = [['Slow', 0.5], ['', 1], ['Fast', 1.8]], SPD1 = [['', 1], ['Fast', 1.8]];
for (const [mn, m] of MOVES) for (const [sn, sv] of STR) for (const [pn, pv] of SPD1) COMBO.push({ sec: m.spin || m.orbit || m.fx ? 'Spin' : m.s || m.sx || m.sy ? 'Pulse' : m.r || m.k ? 'Swing' : 'Move', id: `c-${mn.replace(/ /g, '')}-${sn || 'M'}-${pn || 'N'}`, n: [mn, sn, pn].filter(Boolean).join(' · '), parts: [{ ...m, amp: sv, sp: pv }] });
// pairs of moves (two loops at once)
const PAIRS = [['Rock', 'Breathe'], ['Float', 'Tilt'], ['Bounce', 'Squash'], ['Swing', 'Zoom pulse'], ['Sway', 'Wiggle'], ['Orbit', 'Pulse'], ['Hover', 'Rock'], ['Drift', 'Breathe'], ['Wave', 'Float'], ['Pendulum', 'Pulse'], ['Jelly', 'Bounce'], ['Twist', 'Hover']];
for (const [a, b] of PAIRS) for (const [sn, sv] of STR) for (const [pn, pv] of SPD) { if (COMBO.length >= 200) break; const A = MOVES.find(x => x[0] === a)[1], B = MOVES.find(x => x[0] === b)[1]; COMBO.push({ sec: 'Mix', id: `c-${a}+${b}-${sn || 'M'}-${pn || 'N'}`.replace(/ /g, ''), n: `${a} + ${b}${sn ? ' · ' + sn : ''}${pn ? ' · ' + pn : ''}`, parts: [{ ...A, amp: sv, sp: pv }, { ...B, amp: sv * 0.8, sp: pv * 1.3 }] }); }
COMBO.length = Math.min(COMBO.length, 200);

// ---------- text: letter by letter / word by word ----------
const TEXTA = [];
const pickT = ['sl-D-back', 'sl-U-back', 'sl-L-soft', 'sl-R-soft', 'zi-0-back', 'zi-0-elastic', 'zo-2.4-soft', 'ro-180-1-back', 'ro--90-0.2-soft', 'fl-x-1-back-1', 'fl-y0-elastic-1', 'bl-0.55-plain', 'bl-1-rise', 'po-Burst-back', 'po-Tall-elastic', 'po-Wide-bounce', 'tl-30-c-back', 'sh-0.07-p', 'dr--1-bounce-p', 'dr-1-back-p', 'fa-Fade-soft', 'fa-Fadelift-soft', 'sw-540-0-soft', 'gl-D-Short-soft', 'gl-U-Short-soft'];
for (const id of pickT) { const b = IN.find(x => x.id === id); if (!b) continue; for (const [mode, mn] of [['L', 'Letters'], ['W', 'Words']]) for (const [st, sn] of [[0.06, ''], [0.14, ' · slow']]) { if (TEXTA.length >= 100) break; TEXTA.push({ sec: mode === 'L' ? 'Letters' : 'Words', id: `t${mode}-${st}-${id}`, n: `${mn}: ${b.n}${sn}`, base: id, mode, stagger: st }); } }
for (const id of IN.map(x => x.id)) { if (TEXTA.length >= 100) break; if (TEXTA.some(t => t.base === id)) continue; TEXTA.push({ sec: 'Letters', id: `tL-0.08-${id}`, n: `Letters: ${IN.find(x => x.id === id).n}`, base: id, mode: 'L', stagger: 0.08 }); }

const byId = new Map();
for (const a of IN) byId.set(a.id, a);
const comboById = new Map(COMBO.map(c => [c.id, c]));
const textById = new Map(TEXTA.map(t => [t.id, t]));
export const LIB_COUNT = { in: IN.length, out: IN.length, combo: COMBO.length, text: TEXTA.length };

// sections for the panel: { section: { id: name } }
const group = (list, pre = '') => { const g = {}; for (const a of list) (g[a.sec] = g[a.sec] || {})[pre + a.id] = a.n; return g; };
export const IN_CATS = () => group(IN);
export const OUT_CATS = () => { const g = {}; for (const a of IN) (g[a.sec] = g[a.sec] || {})[a.id] = a.n.replace(/^(Slide|Glide|Zoom|Roll|Drop|Rise|Fade|Swirl|Blur in|Shake in|Pop|Tilt|Flip|Rotate)/, m => ({ 'Blur in': 'Blur out', 'Shake in': 'Shake out', Drop: 'Fall', Rise: 'Lift' }[m] || m)) + ' (out)'; return g; };
export const COMBO_CATS = () => group(COMBO);
export const TEXT_CATS = () => group(TEXTA);
export const isLib = id => byId.has(id) || comboById.has(id) || textById.has(id);
export const textAnim = id => textById.get(id) || null;

// state at progress p (0 = start of entrance, 1 = at rest)
export function inState(id, p, s) {
  const a = byId.get(id); if (!a) return false;
  p = Math.max(0, Math.min(1, p));
  const q = (EASE[a.e] || EASE.soft)(p), r = 1 - q;
  if (a.x) s.dx += a.x * r;
  if (a.y) s.dy += a.y * r;
  if (a.s != null && a.s !== 1) s.scale *= Math.max(0.001, a.s + (1 - a.s) * q);
  if (a.r) s.rot += a.r * r;
  if (a.fx != null) s.sx *= a.fx + (1 - a.fx) * q;
  if (a.fy != null) s.sy *= a.fy + (1 - a.fy) * q;
  if (a.k) s.skew += a.k * r;
  if (a.b) s.blur += a.b * (1 - Math.min(1, p * 1.15));
  if (a.sh) { const amp = a.sh * (1 - p); s.dx += Math.sin(p * 60) * amp; s.dy += Math.cos(p * 47) * amp * 0.6; }
  const a0 = a.a0 ?? 0;
  s.alpha *= a0 + (1 - a0) * Math.min(1, p * 2.2);
  return true;
}
export function comboState(id, t, s) {
  const c = comboById.get(id); if (!c) return false;
  for (const m of c.parts) {
    const f = (m.f || 1) * m.sp, A = m.amp, w = W[m.w || 'sin'], ph = t * Math.PI * 2 * 0.8 * f;
    const v = w(ph), v2 = Math.cos(ph);
    if (m.x) s.dx += (m.orbit ? v2 : v) * m.x * A;
    if (m.y) s.dy += (m.orbit ? v : (m.x && !m.w ? Math.sin(ph * 0.7) : v)) * m.y * A;
    if (m.r) s.rot += v * m.r * A;
    if (m.s) s.scale *= 1 + (m.w ? -v : v) * m.s * A * (m.w ? 1 : 0.5) + (m.w ? 0 : 0);
    if (m.sx) s.sx *= 1 + v * m.sx * A;
    if (m.sy) s.sy *= 1 + v * m.sy * A;
    if (m.k) s.skew += v * m.k * A;
    if (m.spin) s.rot += ((t * m.sp * 0.5) % 1) * m.spin;
    if (m.fx) s.sx *= Math.cos(t * Math.PI * m.sp);
  }
  return true;
}
// per letter / word state for text animations (i = index, n = count)
export function textPartState(tid, lt, span, i, s) {
  const t = textById.get(tid); if (!t) return false;
  return inState(t.base, (lt - i * t.stagger) / Math.max(0.12, span), s);
}
export function newState() { return { alpha: 1, scale: 1, dx: 0, dy: 0, rot: 0, chars: 1, sx: 1, sy: 1, skew: 0, blur: 0 }; }
