// 🔒 Dec 25 2026 (owner 13:00). Own file. Two picture jobs on the graphics chip: bend the picture (Face shape, Body) and new light (Relight).
const VS = `#version 300 es
in vec2 p;out vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const N = 88;
// a = middle x, y, reach, kind (0 push · 1 size · 2 size along and across · 3 thickness of a limb from a.xy to b.xy) · b = numbers of the kind. Lengths are parts of the picture's width.
const WARP = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D src;uniform float asp;uniform int n;uniform vec4 a[${N}],b[${N}];uniform vec4 leg;uniform vec3 str;
void main(){vec2 p=vec2(uv.x,uv.y*asp),m=vec2(0.);
 if(leg.y>1.){float h=1.-(1.-leg.x)*leg.y;float y=uv.y;float s=y>h?1.-(1.-y)/leg.y:y+(leg.x-h);float w=smoothstep(h-.06,h+.06,y);s=mix(y+(leg.x-h),1.-(1.-y)/leg.y,w);p.y=clamp(s,0.,1.)*asp;}
 if(str.z!=1.){float h=str.y-str.x,t=str.x-(str.z-1.)*h*.5,b=str.y+(str.z-1.)*h*.5,y=p.y/asp,s;if(y<t)s=str.z>1.?y+(str.x-t):y*str.x/t;else if(y>b)s=str.z>1.?y-(b-str.y):1.-(1.-y)*(1.-str.y)/(1.-b);else s=str.x+(y-t)/str.z;p.y=clamp(s,0.,1.)*asp;}
 for(int i=0;i<n;i++){if(a[i].w>2.5){vec2 s=b[i].xy-a[i].xy;float l=max(dot(s,s),1e-6),t=dot(p-a[i].xy,s)/l;vec2 c=a[i].xy+s*clamp(t,0.,1.),q=p-c;float r=dot(q,q)/(a[i].z*a[i].z);if(r>=1.)continue;float e=smoothstep(-.12,.12,t)*(1.-smoothstep(.88,1.12,t));m-=q*b[i].z*(1.-r)*(1.-r)*e;continue;}
  vec2 d=p-a[i].xy;float q=dot(d,d)/(a[i].z*a[i].z);if(q>=1.)continue;float f=(1.-q)*(1.-q);
  if(a[i].w<.5)m-=b[i].xy*f;else if(a[i].w<1.5)m-=d*b[i].x*f;else{float c=cos(b[i].w),s=sin(b[i].w);vec2 l=vec2(d.x*c+d.y*s,-d.x*s+d.y*c)*b[i].xy*f;m-=vec2(l.x*c-l.y*s,l.x*s+l.y*c);}}
 p+=m;o=texture(src,vec2(p.x,p.y/asp));}`;
const LIGHT = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D src,msk;uniform float asp,amt,amb,rad,useM,dep;uniform vec3 pos,col;uniform float lv;
float h(vec2 u){return dot(textureLod(src,u,lv).rgb*.4+textureLod(src,u,lv+1.4).rgb*.6,vec3(.3,.59,.11));}
void main(){vec4 s=texture(src,uv);vec2 e=vec2(.02,.02/asp);float x=h(uv+vec2(e.x,0.))-h(uv-vec2(e.x,0.)),y=h(uv+vec2(0.,e.y))-h(uv-vec2(0.,e.y));
 x=clamp(x,-.16,.16);y=clamp(y,-.16,.16);
 vec3 n=normalize(vec3(-x*dep,-y*dep,1.));vec3 l=vec3(pos.x-uv.x,(pos.y-uv.y)*asp,pos.z);float d=length(l);l/=d;float f=1./(1.+pow(length(vec2(pos.x-uv.x,(pos.y-uv.y)*asp))/rad,2.4));
 float k=max(0.,dot(n,l))*f;float m=useM>.5?texture(msk,uv).r:1.;vec3 c=s.rgb*(1.-amb*(1.-min(1.,k*1.1)));vec3 g=c*col*k*amt*1.5;g+=col*k*k*amt*.1;c=1.-(1.-c)*(1.-clamp(g,0.,1.)*(.35+.65*c));
 c=mix(c,c*mix(vec3(1.),col,.35),k*amt*.5);o=vec4(mix(s.rgb,clamp(c,0.,1.),m),1.);}`;
let cv, gl, P = {}, T = {}, bad = false;
function start() {
  if (gl && !gl.isContextLost()) return true; if (bad) return false; cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: true, premultipliedAlpha: true }); if (!gl) { bad = true; return false; }
  const make = fs => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error('shader', gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return { p, u: k => gl.getUniformLocation(p, k) }; };
  P = { w: make(WARP), l: make(LIGHT) }; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  T = { s: gl.createTexture(), m: gl.createTexture() }; return true;
}
export const vfxReady = () => start();
function put(slot, t, c, mip) { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); if (mip) gl.generateMipmap(gl.TEXTURE_2D); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); }
const size = c => { if (cv.width !== c.width || cv.height !== c.height) { cv.width = c.width; cv.height = c.height; } gl.viewport(0, 0, cv.width, cv.height); };
/** ops: [[a4],[b4]] … · body: { legY, leg (longer legs), s1, s2, s (a stretched part) } → canvas (draw it away before the next call) */
export function warp(c, ops, body) {
  if (!start()) return c; size(c); const p = P.w; gl.useProgram(p.p); put(0, T.s, c); const n = Math.min(N, ops.length), A = new Float32Array(N * 4), B = new Float32Array(N * 4); for (let i = 0; i < n; i++) { A.set(ops[i][0], i * 4); B.set(ops[i][1], i * 4); }
  gl.uniform1i(p.u('src'), 0); gl.uniform1f(p.u('asp'), c.height / c.width); gl.uniform1i(p.u('n'), n); gl.uniform4fv(p.u('a'), A); gl.uniform4fv(p.u('b'), B); const b = { legY: 1, leg: 1, s1: 0, s2: 1, s: 1, ...body };
  gl.uniform4f(p.u('leg'), b.legY, b.leg, 0, 0); gl.uniform3f(p.u('str'), b.s1, b.s2, b.s); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
}
/** o: { x, y 0…1, z height, r reach, c [r,g,b], amt 0…1, amb 0…1 } mask = person or null */
export function light(c, o, mask) {
  if (!start()) return c; size(c); const p = P.l; gl.useProgram(p.p); put(0, T.s, c, true); put(1, T.m, mask || c); gl.uniform1i(p.u('src'), 0); gl.uniform1i(p.u('msk'), 1); gl.uniform1f(p.u('asp'), c.height / c.width); gl.uniform1f(p.u('amt'), o.amt); gl.uniform1f(p.u('amb'), o.amb); gl.uniform1f(p.u('rad'), o.r); gl.uniform1f(p.u('dep'), 2.2); gl.uniform1f(p.u('useM'), mask ? 1 : 0); gl.uniform1f(p.u('lv'), Math.log2(Math.max(2, c.width / 45)));
  gl.uniform3f(p.u('pos'), o.x, o.y, o.z ?? 0.35); gl.uniform3f(p.u('col'), ...o.c.map(q => q / 255)); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
}
