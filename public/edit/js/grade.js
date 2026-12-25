// 🔒 Dec 25 2026 11:25 (owner: Adjust must work the same as on his PC). Own file. The colour engine behind the Adjust tab.
// it.gr = { temp … vig : numbers, dn, hsl: {r:[h,s,l] …}, cv: {l,r,g,b: [[x,y] …]}, wh: {k,sh,mid,hi,ofs: [x,y,light], amt}, lut, lutAmt, skin,
//           auto, corr (amounts of Auto adjust / Color correction with what they measured), off: {adj,hsl,cv,wh,lut}, mask: […] }
// Every light slider is a curve. How strong each one is at its end was measured on his own screen, so 50 here looks like 50 there.
// The picture is made on the graphics chip (WebGL2): the same code runs in the preview and in the finished video.
import { lutTex } from './luts.js';
import { maskCanvas } from './masks.js';

export const GRADE_KEYS = ['temp', 'tint', 'sat', 'exp', 'con', 'hi', 'sh', 'wt', 'bk', 'bri', 'shp', 'cla', 'par', 'fade', 'vig'];
export const BANDS = [['r', 0, '#ef4444'], ['o', 32, '#f59542'], ['y', 58, '#f5ee2e'], ['g', 122, '#3fe14a'], ['c', 178, '#3fe3e0'], ['b', 214, '#3b8fe8'], ['p', 270, '#8b46e8'], ['m', 308, '#ec3be0']];
const X = [0, 10, 20, 35, 50, 75, 100, 130, 160, 190, 215, 235, 255];
const T = { // [at +end, at −end]
  exp: [[0, 28, 52, 86, 124, 165, 198, 225, 241, 250, 254, 255, 255], [0, 2, 5, 8, 14, 23, 33, 46, 61, 78, 100, 130, 165]],
  con: [[0, 0, 1, 4, 9, 32, 83, 165, 215, 241, 250, 254, 255], [44, 50, 56, 63, 74, 89, 104, 123, 141, 158, 174, 187, 195]],
  hi: [[0, 10, 20, 36, 57, 89, 119, 163, 194, 222, 240, 249, 255], [0, 10, 19, 30, 42, 61, 78, 101, 121, 145, 168, 190, 210]],
  sh: [[18, 33, 51, 73, 90, 115, 133, 158, 176, 197, 218, 235, 255], [0, 1, 3, 8, 18, 38, 61, 102, 138, 177, 208, 235, 255]],
  wt: [[0, 18, 38, 65, 98, 148, 196, 246, 253, 255, 255, 255, 255], [0, 7, 14, 24, 34, 51, 68, 88, 108, 128, 145, 158, 172]],
  bk: [[128, 131, 135, 143, 150, 164, 176, 192, 206, 221, 233, 243, 255], [0, 0, 0, 0, 0, 0, 0, 10, 62, 118, 168, 215, 255]],
  bri: [[0, 24, 44, 68, 98, 138, 175, 205, 225, 240, 250, 253, 255], [0, 9, 18, 29, 45, 66, 88, 116, 135, 165, 190, 215, 240]],
  fade: [[70, 71, 72, 75, 80, 90, 104, 129, 155, 178, 197, 209, 220]],
};
const at = (Y, v) => { if (v <= 0) return Y[0]; if (v >= 255) return Y[12]; let i = 1; while (X[i] < v) i++; const p = (v - X[i - 1]) / (X[i] - X[i - 1]); return Y[i - 1] + (Y[i] - Y[i - 1]) * p; };
const soft = v => (v > 210 ? 210 + 45 * (1 - Math.exp(-(v - 210) / 45)) : v); // bright colours bend instead of breaking off
/** smooth line through the points of a curve (never swings over), x and y 0…1 */
export function curveFn(p) {
  const n = p.length; if (n < 2) return x => x;
  const d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / Math.max(1e-4, p[i + 1][0] - p[i][0]));
  m.push(d[0]); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); m.push(d[n - 2]);
  return x => { if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1]; let i = 0; while (x > p[i + 1][0]) i++; const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return Math.max(0, Math.min(1, (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * p[i + 1][1] + (t3 - t2) * h * m[i + 1])); };
}
const line = p => !p || (p.length === 2 && p[0][0] === 0 && p[0][1] === 0 && p[1][0] === 1 && p[1][1] === 1);
const on = (g, k) => !(g.off && g.off[k]);
/** what the wheel point [x, y, light] does to red, green and blue (−1 … 1) */
export function wheelRGB(w) { if (!w) return [0, 0, 0]; const a = Math.atan2(w[1], w[0]), d = Math.min(1, Math.hypot(w[0], w[1])); return [90, 210, 330].map(q => d * Math.cos(a - q * Math.PI / 180) + (w[2] || 0)); }
/** the numbers with Auto adjust and Color correction added */
function numbers(g) {
  const v = {}; for (const k of GRADE_KEYS) v[k] = on(g, 'adj') ? g[k] || 0 : 0;
  for (const a of ['auto', 'corr']) if (g[a] && g[a].on) for (const k in g[a].v) v[k] = Math.max(-50, Math.min(50, (v[k] || 0) + g[a].v[k] * g[a].amt / 100));
  if (g.hq) { v.shp = Math.min(100, (v.shp || 0) + g.hq * 0.42); v.cla = Math.min(100, (v.cla || 0) + g.hq * 0.16); } // 🔒 Dec 25 2026: Enhance quality
  return v;
}
function table(g, v) {
  const o = new Float32Array(1024), cv = on(g, 'cv') && g.cv, wh = on(g, 'wh') && g.wh, k = wh ? (wh.amt ?? 100) / 100 : 0, W = wh && { sh: wheelRGB(wh.sh), mid: wheelRGB(wh.mid), hi: wheelRGB(wh.hi), ofs: wheelRGB(wh.ofs) }, log = wh && wh.k === 'log';
  const f = cv ? { l: line(cv.l) ? null : curveFn(cv.l), 0: line(cv.r) ? null : curveFn(cv.r), 1: line(cv.g) ? null : curveFn(cv.g), 2: line(cv.b) ? null : curveFn(cv.b) } : {};
  const t = v.temp / 50, n = v.tint / 50, gain = t >= 0 ? [1 + 0.47 * t, 1 - 0.22 * t, 1 - 0.76 * t] : [1 + 0.15 * t, 1, 1 - 0.5 * t]; gain[0] *= 1 + 0.07 * n; gain[1] *= 1 - 0.08 * n; gain[2] *= 1 + 0.1 * n;
  for (let c = 0; c < 3; c++) for (let i = 0; i < 256; i++) {
    let x = i * gain[c]; if (gain[c] > 1) x = soft(x);
    for (const q of ['exp', 'con', 'hi', 'sh', 'wt', 'bk', 'bri']) if (v[q]) { const a = Math.min(1, Math.abs(v[q]) / 50); x += (at(T[q][v[q] > 0 ? 0 : 1], x) - x) * a; }
    if (v.fade) x += (at(T.fade[0], x) - x) * v.fade / 100;
    x /= 255; if (f[c]) x = f[c](x); if (f.l) x = f.l(x);
    if (wh) {
      const s = log ? Math.max(0, 1 - x / 0.42) : (1 - x) * (1 - x), h = log ? Math.max(0, (x - 0.55) / 0.45) : x * x, md = log ? Math.max(0, 1 - Math.abs(x - 0.45) / 0.32) : 4 * x * (1 - x);
      x += k * (0.3 * W.sh[c] * s + 0.22 * W.mid[c] * md + 0.34 * W.hi[c] * h + 0.22 * W.ofs[c]);
    }
    o[i * 4 + c] = Math.max(0, Math.min(1, x));
  }
  for (let i = 0; i < 256; i++) o[i * 4 + 3] = 1; return o;
}

const VS = `#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const COMMON = `#version 300 es
precision highp float;precision highp sampler3D;in vec2 uv;out vec4 o;uniform sampler2D src;uniform vec2 px;
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec2 cc(vec3 c){float y=lum(c);return vec2((c.b-y)*.564,(c.r-y)*.713);}`;
const FS = COMMON + `
uniform sampler2D tab,msk;uniform sampler3D cube;uniform vec3 hsl[8];uniform float hue[8];uniform vec4 rect;
uniform float sat,vib,shp,cla,par,vig,seed,dn,cubeA,skin,useH,useC,useM,spill;uniform vec3 keyc;
vec3 tone(vec3 c){vec3 r;for(int i=0;i<3;i++){float x=clamp(c[i],0.,1.)*255.;int a=int(floor(x));int b=min(a+1,255);r[i]=mix(texelFetch(tab,ivec2(a,0),0)[i],texelFetch(tab,ivec2(b,0),0)[i],fract(x));}return r;}
vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-10)),d/(q.x+1e-10),q.x);}
vec3 hsv2rgb(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}
float rnd(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233))+seed)*43758.5453);}
void main(){
 vec4 s=texture(src,uv);vec3 c=s.rgb;
 if(dn>0.){vec3 a=vec3(0.);float w=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec3 q=texture(src,uv+vec2(x,y)*px*1.3).rgb;vec3 d=q-c;float k=exp(-float(x*x+y*y)*.22)*exp(-dot(d,d)*mix(900.,55.,dn));a+=q*k;w+=k;}c=mix(c,a/w,min(1.,dn*1.6));}
 if(shp>0.){vec3 b=(texture(src,uv+vec2(px.x,0.)).rgb+texture(src,uv-vec2(px.x,0.)).rgb+texture(src,uv+vec2(0.,px.y)).rgb+texture(src,uv-vec2(0.,px.y)).rgb)*.25;c+=(s.rgb-b)*shp*1.9;}
 if(cla>0.){vec3 b=vec3(0.);for(int i=0;i<16;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/16.);b+=texture(src,uv+vec2(cos(a),sin(a))*r*px*26.).rgb;}float d=lum(s.rgb)-lum(b)/16.;c+=d*cla*.55;float l=lum(c);c*=1.+cla*.16*(smoothstep(0.,1.,l)-l)*4.;}
 c=clamp(c,0.,1.);vec3 orig=s.rgb;
 if(spill>0.){float m=max(keyc.g,max(keyc.r,keyc.b));if(m==keyc.g)c.g=mix(c.g,min(c.g,(c.r+c.b)*.5+.02),spill);else if(m==keyc.b)c.b=mix(c.b,min(c.b,(c.r+c.g)*.5+.05),spill);else c.r=mix(c.r,min(c.r,(c.g+c.b)*.5+.05),spill);}
 vec2 k=cc(c);float sk=skin*smoothstep(.02,.05,k.y)*(1.-smoothstep(.2,.26,k.y))*(1.-smoothstep(-.02,.03,k.x));
 vec3 t=tone(c);t=mix(t,t*(1.-.35*sk)+c*.35*sk,skin);
 if(useH>.5){vec3 h=rgb2hsv(t);float d=h.x*360.,ws=0.;vec3 a=vec3(0.);for(int i=0;i<8;i++){int j=(i+1)%8;float x0=hue[i],x1=hue[j];if(x1<x0)x1+=360.;float q=d<x0?d+360.:d;if(q>=x0&&q<x1){float f=smoothstep(0.,1.,(q-x0)/(x1-x0));a=mix(hsl[i],hsl[j],f);}}
  float w=smoothstep(.04,.2,h.y);h.x=fract(h.x+a.x*w*.0833);h.y=clamp(h.y*(1.+a.y*w),0.,1.);h.z=clamp(h.z*(1.+a.z*w*.6),0.,1.);t=hsv2rgb(h);}
 if(useC>.5){float n=float(textureSize(cube,0).x);vec3 q=texture(cube,(t*(n-1.)+.5)/n).rgb;t=mix(t,q,cubeA*(1.-.6*sk));}
 float l=lum(t);float mx=max(t.r,max(t.g,t.b)),mn=min(t.r,min(t.g,t.b));float vb=1.+vib*(1.-(mx-mn)*.5);t=mix(vec3(l),t,sat*vb*mix(1.,1./max(sat*vb,1.),sk*.6));
 vec2 q=(uv-rect.xy)/rect.zw;
 if(par>0.){float r=rnd(floor(uv/px/1.6))+rnd(floor(uv/px/1.6)+7.)-1.;t+=r*par*.42*(1.-.35*l);t*=1.-par*.08;}
 if(vig!=0.){float d=length((q-.5)*2.);float w=smoothstep(.35,1.02,d)*abs(vig);t=vig>0.?t*(1.-w):mix(t,vec3(1.),w);}
 t=clamp(t,0.,1.);if(useM>.5)t=mix(orig,t,texture(msk,vec2(q.x,1.-q.y)).a);
 o=vec4(t*s.a,s.a);}`;
const KS = COMMON + `
uniform vec3 keyc;uniform float amt,sha,fea,cle;
float al(vec2 u){vec3 c=texture(src,u).rgb;vec2 k=cc(keyc),v=cc(c);float d=distance(k,v)+max(0.,.04-length(v))*.6;float a=.015+amt*.3,w=.03+fea*.22;return smoothstep(a,a+w,d);}
void main(){float a=al(uv);if(cle>0.){for(int i=0;i<8;i++){float g=float(i)*.785398;a=min(a,al(uv+vec2(cos(g),sin(g))*px*cle*5.));}}
 if(fea>0.){float b=0.;for(int i=0;i<8;i++){float g=float(i)*.785398;b+=al(uv+vec2(cos(g),sin(g))*px*fea*6.);}a=mix(a,b/8.,.6);}
 float l=lum(texture(src,uv).rgb),kl=lum(keyc);float s=sha*clamp(1.-l/max(kl,.05),0.,1.)*(1.-a);o=vec4(0.,0.,0.,max(a,s));}`;

let cv = null, gl = null, P1 = null, P2 = null, bad = false; const TX = {};
function start() {
  if (gl && !gl.isContextLost()) return true; if (bad) return false;
  cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!gl) { bad = true; return false; }
  const make = fs => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error('shader', gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  P1 = make(FS); P2 = make(KS); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  for (const k of ['src', 'tab', 'msk']) { TX[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, TX[k]); const f = k === 'tab' ? gl.NEAREST : gl.LINEAR; for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); }
  TX.cube = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, TX.cube); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, 1, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); lastTab = lastCube = null; return true;
}
export const gradeReady = () => start();
let lastTab = null, lastCube = null;
const bind = (n, k, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(t || gl.TEXTURE_2D, TX[k]); };
function begin(el, need) { // the picture goes in, in the size that is really needed
  const sw = el.videoWidth || el.naturalWidth || el.width, sh = el.videoHeight || el.naturalHeight || el.height; if (!(sw > 1)) return null;
  let k = 1; for (const q of [0.25, 0.35, 0.5, 0.7]) if (sw * q >= need) { k = q; break; } k = Math.min(k, 4096 / Math.max(sw, sh));
  const w = Math.max(2, Math.round(sw * k)), h = Math.max(2, Math.round(sh * k)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h);
  bind(0, 'src'); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el); } catch (e) { return null; } gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  return [w, h];
}
const end = u => { gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); };
const hslOn = g => on(g, 'hsl') && g.hsl && Object.values(g.hsl).some(v => v && (v[0] || v[1] || v[2]));
export function gradeOn(it) {
  const g = it.gr, ky = it.key && it.key.on; if (!g && !ky) return false; if (ky) return true;
  const n = numbers(g); return GRADE_KEYS.some(k => n[k]) || !!g.dn || hslOn(g) || (on(g, 'cv') && g.cv && !['l', 'r', 'g', 'b'].every(k => line(g.cv[k]))) || (on(g, 'wh') && g.wh && ['sh', 'mid', 'hi', 'ofs'].some(k => g.wh[k] && g.wh[k].some(Boolean))) || !!(on(g, 'lut') && g.lut && lutTex(g.lut));
}
/** the picture with its colours changed, or the same picture when nothing is set. need = how many pixels wide it will be shown */
export function gradeEl(it, el, lt, need, crop) {
  if (!gradeOn(it) || !start()) return el; const g = it.gr || {}, sz = begin(el, need); if (!sz) return el; const v = numbers(g), u = P1.u;
  gl.useProgram(P1.p); const sig = JSON.stringify([v, on(g, 'cv') && g.cv, on(g, 'wh') && g.wh]);
  bind(1, 'tab'); if (sig !== lastTab) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 256, 1, 0, gl.RGBA, gl.FLOAT, table(g, v)); lastTab = sig; }
  const L = on(g, 'lut') && g.lut && lutTex(g.lut); bind(2, 'cube', gl.TEXTURE_3D);
  if (L && lastCube !== g.lut) { gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, L.n, L.n, L.n, 0, gl.RGBA, gl.UNSIGNED_BYTE, L.d); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, a, b); lastCube = g.lut; }
  const M = g.mask && g.mask.length ? maskCanvas(g.mask, sz[0], sz[1], 1) : null; if (M) { bind(3, 'msk'); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, M); }
  gl.uniform1i(u.src, 0); gl.uniform1i(u.tab, 1); gl.uniform1i(u.cube, 2); gl.uniform1i(u.msk, 3); const s = Math.max(sz[0], sz[1]) / 1920; gl.uniform2f(u.px, Math.max(1, s) / sz[0], Math.max(1, s) / sz[1]);
  const c = crop || { l: 0, r: 0, t: 0, b: 0 }; gl.uniform4f(u.rect, c.l, c.b, 1 - c.l - c.r, 1 - c.t - c.b);
  gl.uniform1f(u.sat, v.sat > 0 ? 1 + 0.6 * v.sat / 50 : 1 + v.sat / 50); gl.uniform1f(u.vib, 0.3 * Math.abs(v.bri) / 50); gl.uniform1f(u.shp, v.shp / 100); gl.uniform1f(u.cla, v.cla / 100); gl.uniform1f(u.par, v.par / 100); gl.uniform1f(u.vig, v.vig / 50); gl.uniform1f(u.dn, Math.max(g.dn || 0, (g.hq || 0) * 0.4) / 100); gl.uniform1f(u.seed, Math.floor(lt * 24) % 97);
  gl.uniform1f(u.useM, M ? 1 : 0); gl.uniform1f(u.useC, L ? 1 : 0); gl.uniform1f(u.cubeA, (g.lutAmt ?? 100) / 100); gl.uniform1f(u.skin, g.skin ? 1 : 0);
  const H = hslOn(g); gl.uniform1f(u.useH, H ? 1 : 0); if (H) { const a = new Float32Array(24); BANDS.forEach(([k], i) => { const q = g.hsl[k]; if (q) for (let j = 0; j < 3; j++) a[i * 3 + j] = q[j] / 100; }); gl.uniform3fv(u.hsl, a); gl.uniform1fv(u.hue, new Float32Array(BANDS.map(b => b[1]))); }
  const ky = it.key && it.key.on; gl.uniform1f(u.spill, ky ? 1 : 0); if (ky) gl.uniform3fv(u.keyc, it.key.c.map(q => q / 255)); end(); return cv;
}
/** see-through part of a clip with Chroma key: a canvas that is solid where the picture stays */
export function keyMask(it, el, need) {
  if (!it.key || !it.key.on || !start()) return null; const sz = begin(el, need); if (!sz) return null; const u = P2.u, k = it.key; gl.useProgram(P2.p);
  gl.uniform1i(u.src, 0); gl.uniform2f(u.px, 1 / sz[0], 1 / sz[1]); gl.uniform3fv(u.keyc, k.c.map(q => q / 255)); gl.uniform1f(u.amt, (k.amt ?? 20) / 100); gl.uniform1f(u.sha, (k.sha || 0) / 100); gl.uniform1f(u.fea, (k.fea || 0) / 100); gl.uniform1f(u.cle, (k.cle || 0) / 100); end(); return cv;
}
