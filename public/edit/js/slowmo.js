// 🔒 Dec 25 2026 (owner 13:00). Own file. Smooth slow-mo: new pictures are made between the real ones (the movement is measured, both neighbours are led along it).
// The result is a new video file with the same seconds, so sound, cuts and keyframes stay where they are. All on the device.
import { probeMedia, change } from './store.js';
import { Mp4Writer } from './mp4.js';
import { openVideo, closeVideo } from './track.js';
import * as player from './player.js';
const FS = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D A,B,F;uniform float t;
void main(){vec4 f=texture(F,uv);vec2 fa=f.xy,fb=f.zw;vec2 ua=uv-t*fa,ub=uv-(1.-t)*fb;vec4 g=texture(F,ua);vec4 h=texture(F,ub);float e=length(g.xy+texture(F,ua+g.xy).zw)+length(h.zw+texture(F,ub+h.zw).xy);
 vec3 a=texture(A,ua).rgb,b=texture(B,ub).rgb;vec3 w=mix(a,b,t);float d=length(a-b);float k=smoothstep(.02,.07,e)*smoothstep(.12,.35,d);vec3 n=t<.5?texture(A,uv-t*g.xy).rgb:texture(B,uv-(1.-t)*h.zw).rgb;o=vec4(mix(w,n,k),1.);}`;
const VS = `#version 300 es
in vec2 p;out vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
function chip(W, H) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, alpha: false, antialias: false }); if (!gl) return null; const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error('shader', gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); const T = [0, 1, 2].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); gl.uniform1i(gl.getUniformLocation(p, 'ABF'[i]), i); return t; }); const ut = gl.getUniformLocation(p, 't');
  return { cv, pic: (i, c) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); }, flow: (d, w, h) => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T[2]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, d); }, draw: t => { gl.uniform1f(ut, t); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv; }, end: () => { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } };
}
const half = (I, w, h) => { const W = w >> 1, H = h >> 1, o = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * 2 * w + x * 2; o[y * W + x] = (I[i] + I[i + 1] + I[i + w] + I[i + w + 1]) / 4; } return { I: o, w: W, h: H }; };
/** movement from a to b: how far each block of 4 × 4 went (in px of the small picture) */
function flow(A, B) {
  let U = null, V = null, gw = 0, gh = 0;
  for (let l = A.length - 1; l >= 0; l--) {
    const { I, w, h } = A[l], J = B[l].I, S = 4, nw = Math.ceil(w / S), nh = Math.ceil(h / S), u = new Float32Array(nw * nh), v = new Float32Array(nw * nh), R = l === A.length - 1 ? 5 : 2;
    for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
      const cx = x * S + 2, cy = y * S + 2, cand = [[0, 0]]; if (U) { const q = Math.min(gw - 1, x >> 1), r = Math.min(gh - 1, y >> 1); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = Math.max(0, Math.min(gw - 1, q + a)), Y = Math.max(0, Math.min(gh - 1, r + b)); cand.push([Math.round(U[Y * gw + X] * 2), Math.round(V[Y * gw + X] * 2)]); } } if (x) cand.push([Math.round(u[y * nw + x - 1]), Math.round(v[y * nw + x - 1])]); if (y) cand.push([Math.round(u[(y - 1) * nw + x]), Math.round(v[(y - 1) * nw + x])]);
      const p0 = cand[1] || cand[0], err = (dx, dy) => { let s = 0; for (let b = -5; b <= 5; b += 2) for (let a = -5; a <= 5; a += 2) { const X = Math.max(0, Math.min(w - 1, cx + a)), Y = Math.max(0, Math.min(h - 1, cy + b)), P = Math.max(0, Math.min(w - 1, X + dx)), Q = Math.max(0, Math.min(h - 1, Y + dy)); s += Math.abs(I[Y * w + X] - J[Q * w + P]); } return s / 36 + (Math.abs(dx - p0[0]) + Math.abs(dy - p0[1])) * 0.12; };
      let be = 1e9, bx = 0, by = 0; for (const [a, b] of cand) { const e = err(a, b); if (e < be) { be = e; bx = a; by = b; } } const ox = bx, oy = by; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const e = err(ox + a, oy + b); if (e < be) { be = e; bx = ox + a; by = oy + b; } }
      let fx = bx, fy = by; if (l === 0) { const e0 = be, L = err(bx - 1, by), Q = err(bx + 1, by), T = err(bx, by - 1), D = err(bx, by + 1), sb = (m, p) => { const k = m + p - 2 * e0; return k > 0.05 ? Math.max(-0.5, Math.min(0.5, (m - p) / (2 * k))) : 0; }; fx += sb(L, Q); fy += sb(T, D); } u[y * nw + x] = fx; v[y * nw + x] = fy;
    }
    const med = f => { const o = new Float32Array(f.length), k = []; for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) { k.length = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) k.push(f[Math.max(0, Math.min(nh - 1, y + b)) * nw + Math.max(0, Math.min(nw - 1, x + a))]); k.sort((m, n) => m - n); o[y * nw + x] = k[4]; } return o; }; U = med(u); V = med(v); gw = nw; gh = nh;
  } return { u: U, v: V, w: gw, h: gh };
}
async function config(W, H, fps) { for (const codec of ['avc1.640033', 'avc1.4d0033', 'avc1.640028', 'avc1.4d0028', 'avc1.42e028']) for (const hw of ['prefer-hardware', 'no-preference']) { const c = { codec, width: W, height: H, bitrate: Math.round(W * H * 9), framerate: fps, avc: { format: 'avc' }, hardwareAcceleration: hw, latencyMode: 'quality' }; try { const r = await VideoEncoder.isConfigSupported(c); if (r.supported) return r.config; } catch (e) {} } return null; }
export const canSlow = () => typeof VideoEncoder === 'function' && typeof VideoFrame === 'function';
/** n = pictures made out of one (2 … 8) */
export async function makeSmooth(it, n, onStep, isOff = () => false) {
  if (!canSlow()) return 'device'; const v = await openVideo(it); if (!v) return 'open'; const k = Math.min(1, 1080 / Math.min(v.videoWidth, v.videoHeight)), W = Math.round(v.videoWidth * k / 2) * 2, H = Math.round(v.videoHeight * k / 2) * 2, cfg = await config(W, H, 30 * n); if (!cfg) { closeVideo(v); return 'device'; } const gl = chip(W, H); if (!gl) { closeVideo(v); return 'device'; }
  const a = it.in, b = Math.min(it.out, v.duration), wr = new Mp4Writer({ width: W, height: H }, null); let err = null; const en = new VideoEncoder({ output: (c, m) => wr.addVideoChunk(c, m), error: e => { err = e; } }); en.configure(cfg);
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, C = [mk(), mk()], sw = 192, sh = Math.max(32, Math.round(192 * H / W / 8) * 8), s = document.createElement('canvas'); s.width = sw; s.height = sh; const sx = s.getContext('2d', { willReadFrequently: true }), pyr = c => { sx.drawImage(c, 0, 0, sw, sh); const d = sx.getImageData(0, 0, sw, sh).data, I = new Float32Array(sw * sh); for (let i = 0; i < I.length; i++) I[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11; const o = [{ I, w: sw, h: sh }]; for (let q = 0; q < 2; q++) o.push(half(o[q].I, o[q].w, o[q].h)); return o; };
  const go = t => new Promise(r => { let d = false, mt = null; const f = () => { if (d) return; d = true; r(mt ?? t); }; if (v.requestVideoFrameCallback) { v.requestVideoFrameCallback((_, m) => { mt = m.mediaTime; f(); }); v.addEventListener('seeked', () => setTimeout(f, 60), { once: true }); } else v.addEventListener('seeked', f, { once: true }); v.currentTime = t; setTimeout(f, 1500); });
  let frames = 0; const add = async (c, t, d) => { while (en.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 4)); const f = new VideoFrame(c, { timestamp: Math.round(t * 1e6), duration: Math.round(d * 1e6) }); en.encode(f, { keyFrame: frames++ % 30 === 0 }); f.close(); };
  let P = null, tp = 0, last = 0, turn = 0; const step = 1 / 30;
  for (let t = a + 0.001; t < b; t += step) {
    if (isOff() || err) break; const mt = await go(t); if (P && mt - tp < 0.004) continue; const c = C[turn]; c.getContext('2d').drawImage(v, 0, 0, W, H); const Q = pyr(c); gl.pic(turn, c);
    if (!P) await add(c, 0, Math.max(0.01, mt)); // the first picture stands until the clip begins, so the seconds stay the same
    else {
      let diff = 0; for (let i = 0; i < Q[2].I.length; i++) diff += Math.abs(Q[2].I[i] - P[2].I[i]); diff /= Q[2].I.length; const dt = mt - tp, cut = diff > 45, O = C[1 - turn];
      if (!cut) { const f = flow(P, Q), g = flow(Q, P), D = new Float32Array(f.w * f.h * 4); for (let i = 0; i < f.w * f.h; i++) { D[i * 4] = f.u[i] / sw; D[i * 4 + 1] = f.v[i] / sh; D[i * 4 + 2] = g.u[i] / sw; D[i * 4 + 3] = g.v[i] / sh; } gl.flow(D, f.w, f.h); gl.pic(0, O); gl.pic(1, c); }
      for (let i = 1; i < n; i++) await add(cut ? O : gl.draw(i / n), tp + dt * i / n, dt / n); await add(c, mt, dt / n); last = mt;
    }
    P = Q; tp = mt; turn = 1 - turn; onStep && onStep((t - a) / (b - a)); if (frames % (n * 2) < n) await new Promise(r => setTimeout(r, 0));
  }
  if (P && !isOff() && !err) await add(C[1 - turn], tp + 0.02, Math.max(0.05, b - tp + 0.3)); try { await en.flush(); } catch (e) { err = err || e; } try { en.close(); } catch (e) {} gl.end(); closeVideo(v); if (isOff()) return 'off'; if (err || frames < 2) return 'fail';
  const blob = wr.finish(), m = await probeMedia(new File([blob], 'smooth.mp4', { type: 'video/mp4' }), 'Smooth slow-mo'); if (!m) return 'fail';
  change(() => { it.slowm = { o: it.media, n, own: !it.denoise }; if (!it.denoise) { it.denoise = true; it.cleanMedia = it.media; it.voiceMode = 'fx:none'; it.snd = {}; } it.media = m.id; it.out = Math.min(it.out, Math.max(it.in + 0.05, m.dur)); }); player.forget(it.id); player.refresh(); return true;
}
export function dropSmooth(it) { change(() => { const s = it.slowm; it.media = s.o; delete it.slowm; if (it.cleanMedia === s.o && !(it.snd && Object.keys(it.snd).length)) { it.denoise = false; delete it.cleanMedia; delete it.voiceMode; delete it.snd; } }); player.forget(it.id); player.refresh(); }
