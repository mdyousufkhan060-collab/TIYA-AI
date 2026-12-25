/**
 * 🔒 Dec 25 2026 (owner OK 23:25, ROSE-team-entry-demo): how each one ARRIVES — our own drawings, one small canvas, no files.
 * ROSE = petals gather and a rose opens · MIRA = messages fly in and become her ring · ARIN = parcels race down the road ·
 * ZAYAN = film strips and 3-2-1 · NAIRA = numbers rain, a scan, a tick · RAFI = darkness, a spark, storm, broken glass (no laugh).
 * Everything is measured from the ball (cx, cy, r) and the screen (W, H), so phone and PC use the same code.
 * draw(t) is only a function of time. Used by EntryScene.tsx.
 */
export interface SceneArgs { x: CanvasRenderingContext2D; W: number; H: number; cx: number; cy: number; r: number; color: string; light: boolean; img: HTMLImageElement | null; name: string; sub: string }
export const SCENE_LEN: Record<string, number> = { rose: 3.7, mira: 3.2, arin: 3.2, zayan: 3.2, naira: 3.3, iris: 4.0 };

const PI = Math.PI, T2 = PI * 2;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const pr = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const eo = (t: number) => 1 - Math.pow(1 - t, 3);
const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const bk = (t: number) => (t <= 0 ? 0 : 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rn = (s: number) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export const hexA = (h: string, a = 1) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;

export function makeScene(id: string, S: SceneArgs): (t: number) => void {
  const { x, W, H, cx, cy, r: R, color: c, img } = S;
  const k = R / 268;
  const FF = getComputedStyle(document.body).fontFamily || 'sans-serif'; // the app's own letters, so the name lands on the home's name
  const light = S.light && id !== 'iris'; // RAFI always comes out of the dark
  const ink = light ? '#141414' : '#ffffff';
  const paper = light ? '#ffffff' : '#030305';
  const glows: Record<string, HTMLCanvasElement> = {};
  const glow = (X: number, Y: number, r: number, col: string, a = 1) => {
    if (a <= 0 || r <= 0) return;
    let g = glows[col];
    if (!g) {
      g = glows[col] = document.createElement('canvas'); g.width = g.height = 128;
      const q = g.getContext('2d')!; const d = q.createRadialGradient(64, 64, 0, 64, 64, 64);
      d.addColorStop(0, hexA(col, 1)); d.addColorStop(0.25, hexA(col, 0.45)); d.addColorStop(0.6, hexA(col, 0.1)); d.addColorStop(1, hexA(col, 0));
      q.fillStyle = d; q.fillRect(0, 0, 128, 128);
    }
    x.save(); x.globalCompositeOperation = light ? 'source-over' : 'lighter'; x.globalAlpha = cl(light ? a * 0.6 : a); x.drawImage(g, X - r, Y - r, r * 2, r * 2); x.restore();
  };
  const circ = (X: number, Y: number, r: number) => { x.beginPath(); x.arc(X, Y, Math.max(0, r), 0, T2); };
  const far = Math.hypot(W, H);
  const bg = (a = 0.4) => { x.fillStyle = paper; x.fillRect(0, 0, W, H); glow(cx, cy, far * 0.5, c, a); glow(0, H, far * 0.33, c, a * 0.35); glow(W, H, far * 0.3, c, a * 0.3); };
  const dust = (t: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const y = (rn(i + 9) * H - t * (30 + rn(i) * 90) * k + H * 9) % H, X = rn(i + 50) * W + Math.sin(t + i) * 20 * k;
      x.fillStyle = i % 3 || light ? hexA(c, 0.8 * rn(i + 3)) : `rgba(255,255,255,${0.7 * rn(i + 7)})`; circ(X, y, (1.5 + rn(i + 2) * 3.5) * k); x.fill();
    }
  };
  const photo = (a: number, s = 1) => {
    if (a <= 0 || !img) return;
    x.save(); x.globalAlpha = a; circ(cx, cy, R * s); x.clip(); x.drawImage(img, cx - R * s * 1.03, cy - R * s * 1.03, R * s * 2.06, R * s * 2.06); x.restore();
  };
  const ring = (p: number, t: number, a: number) => {
    if (a <= 0) return;
    x.save(); x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = 6 * k; x.shadowColor = c; x.shadowBlur = 14 * k;
    x.beginPath(); x.arc(cx, cy, R * 1.04, -PI / 2, -PI / 2 + T2 * p); x.stroke();
    x.shadowBlur = 0; x.lineWidth = 5 * k;
    for (let i = 0; i < 3; i++) { const o = t * 0.8 + (i * T2) / 3; x.beginPath(); x.arc(cx, cy, R * 1.16, o, o + 1.45 * p); x.stroke(); }
    x.lineWidth = 4 * k;
    for (let i = 0; i < 90 && i / 90 <= p; i++) {
      const g = (i * T2) / 90 - PI / 2, l = (i % 5 ? 20 : 36) * k; x.globalAlpha = a * (i % 5 ? 0.45 : 0.95);
      x.beginPath(); x.moveTo(cx + Math.cos(g) * R * 1.3, cy + Math.sin(g) * R * 1.3); x.lineTo(cx + Math.cos(g) * (R * 1.3 + l), cy + Math.sin(g) * (R * 1.3 + l)); x.stroke();
    }
    x.restore();
  };
  const ny = Math.min(cy + R * 1.8, H - 190 * k);
  const title = (t: number, shake = 0) => {
    if (t <= 0) return;
    x.save(); x.font = `800 ${116 * k}px ${FF}`; x.textBaseline = 'middle'; x.textAlign = 'center';
    const sp = 32 * k; const ws = [...S.name].map((q) => x.measureText(q).width); const w = ws.reduce((a, b) => a + b + sp, -sp);
    let X = cx - w / 2;
    [...S.name].forEach((q, i) => {
      const p = pr(t, i * 0.09, i * 0.09 + 0.35);
      if (p > 0) {
        const s = mix(1.7, 1, eo(p));
        x.save(); x.globalAlpha = p; x.shadowColor = c; x.shadowBlur = light ? 0 : 30 * k; x.fillStyle = light ? c : '#fff';
        x.translate(X + ws[i] / 2 + (shake ? (rn(Math.floor(t * 60)) - 0.5) * shake * k : 0), ny + (1 - eo(p)) * 90 * k); x.scale(s, s); x.fillText(q, 0, 0); x.restore();
      }
      X += ws[i] + sp;
    });
    const p = pr(t, 0.45, 0.8);
    if (p > 0) { x.globalAlpha = p; x.fillStyle = c; x.fillRect(cx - 260 * k * eo(p), ny + 88 * k, 520 * k * eo(p), 4 * k); x.font = `700 ${46 * k}px ${FF}`; x.fillText(S.sub, cx, ny + 142 * k); }
    x.restore();
  };
  const flash = (p: number, a = 1) => { if (p > 0 && p < 1) { x.fillStyle = hexA(light ? c : '#ffffff', (1 - p) * a * (light ? 0.5 : 1)); x.fillRect(0, 0, W, H); } };

  const petal = (l: number, w: number) => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(w, -l * 0.25, w * 0.95, -l * 0.95, 0, -l); x.bezierCurveTo(-w * 0.95, -l * 0.95, -w, -l * 0.25, 0, 0); };
  const rose = (t: number) => {
    bg(0.25 + 0.35 * pr(t, 0.8, 1.6)); dust(t, 45);
    for (let i = 0; i < 70; i++) {
      const st = rn(i) * 0.9, p = io(pr(t, st, st + 1.1)); if (p >= 1 || t < st) continue;
      const a0 = rn(i + 4) * T2, ro = mix(far * 0.57, 30 * k, p), a = a0 + p * 3.4;
      x.save(); x.translate(cx + Math.cos(a) * ro, cy + Math.sin(a) * ro); x.rotate(a * 2 + t * 4); x.scale(1, Math.abs(Math.cos(t * 5 + i)) * 0.7 + 0.3); x.globalAlpha = 0.95;
      petal((62 + rn(i + 6) * 50) * k, 30 * k); x.fillStyle = i % 4 ? c : hexA(c, 0.5); x.fill(); x.restore();
    }
    const f = pr(t, 2.35, 2.75);
    x.save(); x.globalAlpha = 1 - f;
    if (f < 1) for (let L = 5; L >= 0; L--) {
      const p = bk(pr(t, 1.15 + (5 - L) * 0.1, 1.75 + (5 - L) * 0.1)); if (p <= 0) continue;
      const n = 5 + L, l = (70 + L * 52) * p * k, g = x.createLinearGradient(0, 0, 0, -l);
      g.addColorStop(0, '#3a0a20'); g.addColorStop(0.7, c); g.addColorStop(1, '#fff0f6');
      for (let i = 0; i < n; i++) { x.save(); x.translate(cx, cy); x.rotate((i * T2) / n + L * 0.5 + t * 0.25 * (L % 2 ? 1 : -1)); petal(l, l * 0.52); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 3 * k; x.stroke(); x.restore(); }
    }
    x.restore();
    glow(cx, cy, 700 * k * pr(t, 2.1, 2.5), light ? c : '#ffffff', (1 - pr(t, 2.4, 2.9)) * 0.9); photo(f); ring(eo(pr(t, 2.35, 2.95)), t, f); title(t - 2.35);
  };

  const bub = (w: number, h: number, me: boolean, a: number, kind: number, t: number) => {
    x.save(); x.globalAlpha = a; x.fillStyle = me ? c : light ? '#ffffff' : '#0c1615'; x.strokeStyle = c; x.lineWidth = 4 * k; x.beginPath(); x.rect(-w / 2, -h / 2, w, h); x.fill(); x.stroke();
    const s = me ? 1 : -1; x.beginPath(); x.moveTo(s * (w / 2 - 34 * k), h / 2); x.lineTo(s * (w / 2 - 4 * k), h / 2 + 26 * k); x.lineTo(s * (w / 2 - 4 * k), h / 2); x.fillStyle = me ? c : light ? '#fff' : '#0c1615'; x.fill();
    x.fillStyle = me ? '#08201d' : c;
    if (kind === 0) for (let i = 0; i < 3; i++) { circ((-32 + i * 32) * k, Math.sin(t * 10 + i) * 7 * k, 9 * k); x.fill(); }
    else if (kind === 1) { x.fillRect(-w * 0.34, -15 * k, w * 0.62, 9 * k); x.fillRect(-w * 0.34, 8 * k, w * 0.4, 9 * k); }
    else { x.strokeStyle = x.fillStyle; x.lineWidth = 8 * k; for (const d of [-14, 14]) { x.beginPath(); x.moveTo((-20 + d) * k, 0); x.lineTo((-6 + d) * k, 15 * k); x.lineTo((20 + d) * k, -16 * k); x.stroke(); } }
    x.restore();
  };
  const mira = (t: number) => {
    bg(0.4); dust(t, 30); const f = pr(t, 1.95, 2.35), n = 14, wide = W > H;
    x.strokeStyle = hexA(c, 0.5 * pr(t, 1.1, 1.5)); x.lineWidth = 3 * k;
    for (let i = 0; i < n; i++) {
      const st = i * 0.055, p = bk(pr(t, st, st + 0.55)), q = io(pr(t, 1.05, 1.75)), me = i % 2 === 1, a = (i * T2) / n - PI / 2 + t * 0.35;
      const off = wide ? (0.15 + rn(i) * 0.2) * W : (0.19 + rn(i) * 0.09) * W, sx = me ? cx + off : cx - off, sy = H * 0.09 + i * H * 0.058;
      const X = mix(mix(me ? W * 1.3 : -W * 0.3, sx, p), cx + Math.cos(a) * R * (wide ? 2.05 : 1.45), q), Y = mix(sy, cy + Math.sin(a) * R * 1.45, q), s = mix(1, 0.5, q);
      x.beginPath(); x.moveTo(cx, cy); x.lineTo(X, Y); x.stroke();
      x.save(); x.translate(X, Y); x.scale(s, s); bub((300 + rn(i + 3) * 110) * k, 96 * k, me, 1 - 0.5 * f, t < 0.75 + i * 0.05 ? (i % 3 ? 1 : 0) : 2, t); x.restore();
    }
    glow(cx, cy, 500 * k * pr(t, 1.7, 2.05), light ? c : '#ffffff', (1 - pr(t, 2, 2.5)) * 0.9); photo(f); ring(eo(f), t, f); title(t - 1.95);
  };

  const cube = (X: number, Y: number, s: number) => {
    x.lineWidth = Math.max(1, s * 0.025); x.strokeStyle = light ? '#ffffff' : '#ffe6cc';
    const F = (p: number[][], col: string) => { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(X + q[0] * s, Y + q[1] * s) : x.moveTo(X + q[0] * s, Y + q[1] * s))); x.closePath(); x.fillStyle = col; x.fill(); x.stroke(); };
    const top = [[0, -0.55], [0.5, -0.3], [0, -0.05], [-0.5, -0.3]], right = [[0.5, -0.3], [0, -0.05], [0, 0.5], [0.5, 0.25]];
    F(top, c); F(top, 'rgba(255,255,255,.5)'); F([[-0.5, -0.3], [0, -0.05], [0, 0.5], [-0.5, 0.25]], c); F(right, c); F(right, 'rgba(0,0,0,.38)');
    F([[-0.06, -0.52], [0.06, -0.58], [0.06, -0.5], [-0.06, -0.44]], '#fff'); x.fillStyle = '#fff'; x.fillRect(X - s * 0.33, Y + s * 0.02, s * 0.16, s * 0.16);
  };
  const arin = (t: number) => {
    bg(0.35); const f = pr(t, 1.95, 2.35), q = 1 - f, dn = H - cy;
    x.save(); x.globalAlpha = q * pr(t, 0, 0.3); x.strokeStyle = hexA(c, 0.75); x.lineWidth = 3 * k;
    for (let i = -9; i <= 9; i++) { x.beginPath(); x.moveTo(cx + i * 16 * k, cy); x.lineTo(cx + i * W * 0.24, H); x.stroke(); }
    for (let i = 0; i < 14; i++) { const z = ((i + t * 7) % 14) / 14, y = cy + Math.pow(z, 2.4) * dn; x.globalAlpha = q * z; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    for (let i = 0; i < 34; i++) { const z = (rn(i) + t * 1.9) % 1, a = rn(i + 8) * PI + PI, r0 = z * z * far * 0.6; x.globalAlpha = q * z; x.strokeStyle = i % 3 ? c : ink; x.lineWidth = (2 + z * 5) * k; x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.8); x.lineTo(cx + Math.cos(a) * (r0 + 90 * z * k), cy + Math.sin(a) * (r0 + 90 * z * k) * 0.8); x.stroke(); }
    x.restore();
    for (let i = 0; i < 9; i++) { const st = 0.1 + i * 0.17, p = pr(t, st, st + 0.95); if (p <= 0 || p >= 1) continue; const z = Math.pow(1 - p, 2.2); x.globalAlpha = cl(p * 8); cube(cx + ((i % 3) - 1) * mix(20 * k, W * 0.4, z), cy + mix(10 * k, dn * 0.95, z), mix(26, 380, z) * k); }
    x.globalAlpha = 1; glow(cx, cy, mix(60, 430, pr(t, 0.3, 2)) * k, c, 0.8 * q);
    if (f > 0) { for (let i = 0; i < 6; i++) { const a = (i * T2) / 6 + t * 1.1; x.globalAlpha = f; cube(cx + Math.cos(a) * R * 1.52, cy + Math.sin(a) * R * 1.52, 72 * bk(f) * k); } x.globalAlpha = 1; }
    glow(cx, cy, 600 * k * pr(t, 1.75, 2.05), light ? c : '#ffffff', (1 - pr(t, 2, 2.5)) * 0.9); photo(f); ring(eo(f), t, f); title(t - 1.95);
  };

  const strip = (y: number, rot: number, t: number, d: number) => {
    x.save(); x.translate(cx, y); x.rotate(rot); const hw = far * 0.7;
    x.fillStyle = light ? '#ffffff' : '#0c0a04'; x.fillRect(-hw, -105 * k, hw * 2, 210 * k); x.strokeStyle = c; x.lineWidth = 4 * k; x.strokeRect(-hw, -105 * k, hw * 2, 210 * k);
    const w = 250 * k, o = ((t * 900 * k * d) % w + w) % w, n = Math.ceil(hw / w);
    for (let i = -n; i <= n; i++) { const X = i * w + o; x.fillStyle = hexA(c, 0.18 + 0.3 * rn(i + 20)); x.fillRect(X, -62 * k, 225 * k, 124 * k); x.fillStyle = light ? c : '#fff'; for (let j = 0; j < 4; j++) { x.fillRect(X + (j * 62 + 8) * k, -94 * k, 30 * k, 20 * k); x.fillRect(X + (j * 62 + 8) * k, 74 * k, 30 * k, 20 * k); } }
    x.restore();
  };
  const zayan = (t: number) => {
    bg(0.3); const f = pr(t, 1.95, 2.35), g = pr(t, 1.75, 2.05), s = eo(pr(t, 0, 0.4)), out = H * 0.4;
    strip(mix(-300 * k, H * 0.13, s) - g * out, -0.14, t, 1); strip(mix(H * 1.3, H * (W > H ? 0.86 : 0.72), s) + g * out, 0.12, t, -1); if (H > W) strip(mix(H * 1.4, H * 0.88, s) + g * out, -0.08, t, 1);
    if (t < 1.75) {
      const n = 3 - Math.floor(t / 0.55), u = (t % 0.55) / 0.55, q = 340 * k; x.save(); x.fillStyle = light ? '#ffffff' : '#f4ead0'; circ(cx, cy, q * eo(pr(t, 0, 0.25))); x.fill(); x.fillStyle = hexA(c, 0.75); x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, q, -PI / 2, -PI / 2 + u * T2); x.fill();
      x.strokeStyle = '#1a1405'; x.lineWidth = 5 * k; circ(cx, cy, 300 * k); x.stroke(); circ(cx, cy, 250 * k); x.stroke(); x.beginPath(); x.moveTo(cx - q, cy); x.lineTo(cx + q, cy); x.moveTo(cx, cy - q); x.lineTo(cx, cy + q); x.stroke();
      x.fillStyle = '#120d02'; x.font = `800 ${330 * k}px ${FF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (n > 0) x.fillText(String(n), cx, cy + 14 * k); x.restore();
    }
    flash(pr(t, 1.72, 2.15), 0.8); photo(f, bk(f)); ring(eo(f), t, f);
    if (f > 0) for (let i = 0; i < 45; i++) { const u = pr(t, 1.95, 3.1), a = rn(i) * T2, d = eo(u) * (400 + rn(i + 2) * 600) * k; x.save(); x.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d + u * u * 300 * k); x.rotate(i + t * 6); x.globalAlpha = 1 - u; x.fillStyle = [ink, c, '#FB7A1E', '#38BDF8'][i % 4]; x.fillRect(-9 * k, -16 * k, 18 * k, 32 * k); x.restore(); }
    title(t - 1.95);
  };

  const DG = '০১২৩৪৫৬৭৮৯';
  const naira = (t: number) => {
    bg(0.35); const f = pr(t, 2, 2.4), q = 1 - pr(t, 1, 1.7), step = 57 * k, cols = Math.min(34, Math.ceil(W / step)), gap = W / cols;
    x.save(); x.font = `700 ${42 * k}px ${FF}`; x.textAlign = 'center';
    if (q > 0) for (let i = 0; i < cols; i++) { const v = (500 + rn(i) * 700) * k; for (let j = 0; j < 11; j++) { const y = ((rn(i + 30) * H + t * v - j * 56 * k + H * 3) % (H + 300 * k)) - 100 * k; x.globalAlpha = pr(t, 0, 0.3) * q * (1 - j / 11); x.fillStyle = j ? c : ink; x.fillText(DG[Math.floor(rn(i * 31 + j + Math.floor(t * 9)) * 10)], gap * (i + 0.5), y); } }
    x.restore();
    const sc = pr(t, 0.55, 1.55);
    if (sc > 0 && sc < 1) { const y = mix(-60 * k, H, io(sc)), g = x.createLinearGradient(0, y - 260 * k, 0, y); g.addColorStop(0, hexA(c, 0)); g.addColorStop(1, hexA(c, 0.5)); x.fillStyle = g; x.fillRect(0, y - 260 * k, W, 260 * k); x.fillStyle = light ? c : '#fff'; x.fillRect(0, y, W, 6 * k); }
    for (let i = 0; i < 40; i++) { const p = bk(pr(t, 0.95 + i * 0.013, 1.45 + i * 0.013)), l = (50 + 130 * Math.abs(Math.sin(i * 1.7 + t * 2.5))) * p * (1 - 0.45 * f) * k; if (p <= 0) continue; x.save(); x.translate(cx, cy); x.rotate((i * T2) / 40); x.fillStyle = i % 4 ? hexA(c, 0.85) : light ? hexA(c, 0.45) : '#fff'; x.fillRect(-10 * k, -R * 1.36 - l, 20 * k, Math.max(0, l)); x.restore(); }
    const w = pr(t, 1.35, 1.8);
    if (w > 0 && f < 1) { x.save(); x.globalAlpha = 1 - f; x.strokeStyle = light ? c : '#fff'; x.shadowColor = c; x.shadowBlur = light ? 0 : 40 * k; x.lineWidth = 44 * k; x.setLineDash([560 * k]); x.lineDashOffset = 560 * k * (1 - eo(w)); x.beginPath(); x.moveTo(cx - 140 * k, cy); x.lineTo(cx - 40 * k, cy + 105 * k); x.lineTo(cx + 155 * k, cy - 115 * k); x.stroke(); x.restore(); }
    photo(f); if (f > 0) { x.save(); x.globalAlpha = f; x.strokeStyle = c; x.lineWidth = 7 * k; circ(cx, cy, R * 1.04); x.stroke(); x.restore(); } title(t - 2);
  };

  const bolt = (a: number, l: number, s: number, w: number) => {
    let X = cx, Y = cy; x.beginPath(); x.moveTo(X, Y); for (let i = 0; i < 12; i++) { a += (rn(s + i * 3.3) - 0.5) * 1.1; X += (Math.cos(a) * l) / 12; Y += (Math.sin(a) * l) / 12; x.lineTo(X, Y); }
    x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = hexA(c, 0.35); x.lineWidth = w * 4 * k; x.stroke(); x.strokeStyle = c; x.lineWidth = w * 1.8 * k; x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = w * 0.7 * k; x.stroke(); x.restore();
  };
  const rafi = (t: number) => {
    const st = Math.floor(t * 14), hit = [0.95, 1.35, 1.6, 2.35].reduce((m, h) => (t > h && t < h + 0.35 ? Math.max(m, 1 - (t - h) / 0.35) : m), 0);
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.save(); x.translate((rn(Math.floor(t * 77)) - 0.5) * 50 * hit * k, (rn(Math.floor(t * 99)) - 0.5) * 50 * hit * k);
    glow(cx, cy, (30 + Math.sin(t * 20) * 8 + pr(t, 0.2, 0.9) * 60) * k, c, pr(t, 0.15, 0.4)); if (t > 0.15) { circ(cx, cy, 6 * k); x.fillStyle = '#fff'; x.fill(); }
    if (t > 0.95) {
      const s = pr(t, 0.95, 2.4); glow(cx, cy, far * 0.6, c, 0.25 + 0.5 * hit); const n = t < 2.35 ? 9 : 6;
      for (let i = 0; i < n; i++) if (rn(st * 7 + i) > 0.32) bolt((i * T2) / n + rn(st + i), mix(far * 0.23, far * 0.6, s) * (t > 2.35 ? 0.75 : 1), st * 13 + i * 7, t < 2.35 ? 7 : 5);
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2.5 * k;
      for (let i = 0; i < 16; i++) { let a = (i * T2) / 16 + rn(i) * 0.3, X = cx, Y = cy; x.beginPath(); x.moveTo(X, Y); const m = Math.floor(eo(pr(t, 1.35, 1.9)) * 8); for (let j = 0; j < m; j++) { a += (rn(i * 9 + j) - 0.5) * 0.7; X += Math.cos(a) * far * 0.08; Y += Math.sin(a) * far * 0.08; x.lineTo(X, Y); } x.stroke(); }
    }
    const g = eo(pr(t, 1.6, 2.4));
    if (g > 0) {
      const Q = R * g; const d = x.createRadialGradient(cx, cy, 0, cx, cy, Q); d.addColorStop(0, c); d.addColorStop(0.35, hexA(c, 0.5)); d.addColorStop(1, '#060000'); x.fillStyle = '#060000'; circ(cx, cy, Q); x.fill(); x.fillStyle = d; x.fill(); x.save(); circ(cx, cy, Q); x.clip(); x.strokeStyle = hexA(c, 0.8); x.lineWidth = 2.5 * k;
      for (let i = 0; i < 9; i++) { const a = ((i / 9) * PI + t * 1.3) % PI; x.beginPath(); x.ellipse(cx, cy, Math.abs(Math.cos(a)) * Q, Q, 0, 0, T2); x.stroke(); }
      for (let i = -3; i <= 3; i++) { const a = (i * PI) / 8; x.beginPath(); x.ellipse(cx, cy + Q * Math.sin(a), Q * Math.cos(a), Q * Math.cos(a) * 0.17, 0, 0, T2); x.stroke(); }
      x.fillStyle = '#fff'; for (let i = 0; i < 50; i++) { const la = Math.asin(rn(i) * 2 - 1), lo = rn(i + 70) * T2 + t * 1.3; if (Math.cos(lo) > -0.1) { circ(cx + Math.cos(la) * Math.sin(lo) * Q, cy + Math.sin(la) * Q, 5 * k); x.fill(); } }
      x.restore(); x.strokeStyle = c; x.lineWidth = 8 * k; x.shadowColor = c; x.shadowBlur = 40 * k; circ(cx, cy, Q); x.stroke(); x.shadowBlur = 0;
    }
    title(t - 2.4, hit * 60 + (rn(st * 3) > 0.85 ? 26 : 0)); x.restore();
    x.fillStyle = 'rgba(0,0,0,.28)'; for (let y = (t * 90 * k) % (8 * k); y < H; y += 8 * k) x.fillRect(0, y, W, 3 * k);
    if (hit > 0 || rn(st * 5) > 0.88) for (let i = 0; i < 6; i++) { const cv = x.canvas, y = Math.floor(rn(st + i * 9) * cv.height * 0.9), h = Math.floor(cv.height * (0.01 + rn(st + i) * 0.04)); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(cv, 0, y, cv.width, h, (rn(st * 3 + i) - 0.5) * cv.width * 0.13, y, cv.width, h); x.restore(); }
    // only two white flashes in the whole scene (easy on the eyes)
    const fl = Math.max(...[0.95, 2.35].map((h) => (t > h ? 1 - (t - h) / 0.35 : 0))); if (fl > 0.72) { x.fillStyle = `rgba(255,235,230,${(fl - 0.72) * 2.4})`; x.fillRect(0, 0, W, H); }
  };
  return ({ rose, mira, arin, zayan, naira, iris: rafi } as Record<string, (t: number) => void>)[id] || rose;
}
