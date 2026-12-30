// 🔒 Dec 30 2026 13:29 (owner's pictures: Effects › Style and AI effects). Own file. Everything is worked out on the person's own phone or computer, nothing is uploaded, no cost.
//  · Style      it.vis.sty = { n, a }  the whole picture drawn again (cartoon, oil, pencil …), a small program on the graphics chip
//  · AI effects it.vis.ai  = { n, a }  the person is found (vision.js) and stays real; the world around the person changes
// Saved projects use the ids: never rename one.
export const STYLES = { cartoon: 'Cartoon', comic: 'Comic', oil: 'Oil paint', water: 'Watercolor', pencil: 'Pencil', colpen: 'Color pencil', ink: 'Ink', pop: 'Pop art', dots: 'Halftone', pixel: 'Pixel', neon: 'Neon lines', blue: 'Blueprint', poster: 'Poster', glass: 'Stained glass' };
export const AIFX = { colorpop: 'Color pop', outline: 'Outline', neonline: 'Neon outline', aura: 'Aura', dark: 'Dark room', spot: 'Spotlight', zoomblur: 'Zoom blur', paint: 'Painted world', comicw: 'Comic world', sketchw: 'Sketch world', pixelw: 'Pixel world', neonw: 'Neon world', twins: 'Twins', echo: 'Echo', duo: 'Duotone' };
export const styOn = v => !!(v && v.sty && STYLES[v.sty.n]), aiOn = v => !!(v && v.ai && AIFX[v.ai.n]);
const ID = Object.keys(STYLES);
const VS = `#version 300 es
in vec2 p;out vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D s;uniform vec2 sz;uniform int m;uniform float a,k;
vec3 T(vec2 u){return texture(s,u).rgb;}
float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
float R(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(R(i),R(i+vec2(1,0)),f.x),mix(R(i+vec2(0,1)),R(i+vec2(1,1)),f.x),f.y);}
vec3 K(vec2 u,float st){vec3 best=vec3(0.);float bv=1e9;vec2 q=st*k/sz;for(int z=0;z<4;z++){vec2 d=vec2((z&1)==0?-1.:1.,(z&2)==0?-1.:1.);vec3 M=vec3(0.),Q=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 c=T(u+d*vec2(i,j)*q);M+=c;Q+=c*c;}M/=16.;Q=abs(Q/16.-M*M);float v=Q.r+Q.g+Q.b;if(v<bv){bv=v;best=M;}}return best;}
float E(vec2 u,float w){vec2 q=w*k/sz;float tl=L(T(u-q)),t=L(T(u-vec2(0.,q.y))),tr=L(T(u+vec2(q.x,-q.y))),l=L(T(u-vec2(q.x,0.))),r=L(T(u+vec2(q.x,0.))),bl=L(T(u+vec2(-q.x,q.y))),b=L(T(u+vec2(0.,q.y))),br=L(T(u+q));vec2 g=vec2(tr+2.*r+br-tl-2.*l-bl,bl+2.*b+br-tl-2.*t-tr);return length(g);}
float D(vec2 u){float x=0.,n=0.;for(int i=0;i<20;i++){float f=float(i)*2.4,r=sqrt(float(i)+.5)*2.6;x+=L(T(u+vec2(cos(f),sin(f))*r*k/sz));n+=1.;}return clamp(L(T(u))/max(.02,x/n),0.,1.);}
vec3 S(vec3 c,float x){return clamp(mix(vec3(L(c)),c,x),0.,1.);}
vec3 Q(vec3 c,float n){float l=max(L(c),.004),f=l*n,g=(floor(f)+smoothstep(.35,.65,fract(f)))/n;return c*(g/l);}
float dot2(vec2 p,float ang,float w,float v){float c=cos(ang),n=sin(ang);p=mat2(c,-n,n,c)*p/w;vec2 f=fract(p)-.5;float r=sqrt(clamp(v,0.,1.))*.72;return 1.-smoothstep(r-.09,r+.09,length(f));}
void main(){vec3 c=T(uv),r=c;vec2 p=uv*sz/k;
 if(m==0){r=S(Q(K(uv,1.3),6.),1.45);r*=1.06;r*=1.-smoothstep(.32,.75,E(uv,1.3))*.85;}
 else if(m==1){vec3 q=S(Q(K(uv,1.),4.),1.7)*1.12;float d=dot2(p,.6,6.,(.62-L(q))*1.1);r=mix(q,q*.45,d*step(L(q),.6));r*=1.-smoothstep(.28,.6,E(uv,1.5));}
 else if(m==2){vec3 q=K(uv,2.2);vec2 e=vec2(1.6)*k/sz;float h=L(K(uv+e,2.2))-L(q);r=S(q,1.3)*(1.+clamp(h*2.2,-.25,.3));r*=.96+.08*N(vec2(p.x*.9+p.y*.3,p.y*.12-p.x*.05));}
 else if(m==3){vec2 w=(vec2(N(p*.045),N(p*.045+9.))-.5)*7.*k/sz;vec3 q=K(uv+w,2.);q=1.-(1.-S(q,1.25))*.86;q*=1.-smoothstep(.12,.6,E(uv+w,2.2))*.32;float pa=.93+.07*N(p*.55)+.05*(N(p*.03)-.5);r=q*pa+vec3(.03,.028,.02);}
 else if(m==4){float v=pow(D(uv),2.6)*(1.-smoothstep(.35,1.1,E(uv,1.))*.4);float h=N(vec2((p.x+p.y)*.85,(p.x-p.y)*.07));v-=(1.-smoothstep(.12,.62,L(c)))*(.28+.34*h);r=vec3(clamp(v,0.,1.))*vec3(.985,.975,.95)+vec3(.03);}
 else if(m==5){float v=pow(D(uv),2.);float h=N(vec2((p.x+p.y)*.8,(p.x-p.y)*.08));vec3 q=S(c,1.5);r=mix(vec3(.99,.98,.95),q,.42+.42*h*(1.-L(c)*.4))*v;}
 else if(m==6){float l=L(K(uv,1.2)),e=smoothstep(.3,.62,E(uv,1.2));float h=smoothstep(.45,.55,fract((p.x+p.y)*.16));float b=smoothstep(.2,.25,l)*mix(h,1.,smoothstep(.36,.4,l));r=mix(vec3(.07,.06,.08),vec3(.97,.95,.9),b*(1.-e));}
 else if(m==7){float l=L(K(uv,1.3))+.02*(N(p*.4)-.5);vec2 g=step(.5,uv);r=l<.24?vec3(.16,.06,.36):l<.44?vec3(.93,.11,.42):l<.66?vec3(1.,.55,.12):l<.83?vec3(1.,.87,.24):vec3(.99,.97,.88);float d=dot2(p,.78,7.,.3);if(l<.44)r=mix(r,r*1.35+.06,d);}
 else if(m==8){float l=L(T((floor(p/4.)*4.+2.)*k/sz));float d=dot2(p,.785,5.4,1.05-l*1.12);r=mix(vec3(.97,.95,.91),vec3(.08),d);}
 else if(m==9){vec2 g=(floor(p/8.)+.5)*8.*k/sz;r=floor(S(T(g),1.35)*7.+.5)/7.;vec2 f=fract(p/8.);r*=.94+.1*step(f.y,.86)*step(f.x,.86);}
 else if(m==10){float e=smoothstep(.1,.6,E(uv,1.2)),g=smoothstep(.05,.7,E(uv,3.5));vec3 h=.5+.5*cos(6.283*(uv.x*.5+uv.y*.55+vec3(.0,.36,.62)));r=c*.09+h*e*1.25+h*g*.38+vec3(e*e*.35);}
 else if(m==11){float e=smoothstep(.09,.5,E(uv,1.));vec2 f=abs(fract(p/26.)-.5);float g=smoothstep(.47,.5,max(f.x,f.y))*.13;r=mix(vec3(.03,.16,.42)+L(c)*.09+g,vec3(.9,.96,1.),e);}
 else if(m==12){float l=L(K(uv,1.8));vec3 q=mix(vec3(.05,.17,.3),vec3(.82,.13,.15),smoothstep(.24,.27,l));q=mix(q,vec3(.44,.65,.67),smoothstep(.44,.47,l));r=mix(q,vec3(.98,.9,.72),smoothstep(.62,.65,l));}
 else{float w=15.;vec2 g=p/w,i=floor(g),bp=vec2(0.);float d1=9.,d2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=i+vec2(x,y),q=n+.15+.7*vec2(R(n),R(n+7.));float d=distance(g,q);if(d<d1){d2=d1;d1=d;bp=q;}else if(d<d2)d2=d;}r=S(T(bp*w*k/sz),1.7)*1.1*(1.08-.25*d1);r=mix(vec3(.05,.05,.07),r,smoothstep(.05,.13,d2-d1));}
 o=vec4(clamp(mix(c,r,a),0.,1.),1.);}`;
let cv, gl, U = null, tex, bad = false;
function start() {
  if (gl && !gl.isContextLost()) return true; if (bad) return false; cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }); if (!gl) { bad = true; return false; }
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error('style', gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { bad = true; gl = null; return false; } gl.useProgram(p); U = k => gl.getUniformLocation(p, k);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); tex = gl.createTexture(); return true;
}
/** the picture in a style → a canvas (draw it away before the next call). The strokes keep their size on the picture, small preview or full video alike */
export function stylize(c, n, a = 1) {
  const m = ID.indexOf(n); if (m < 0 || !start()) return c; if (cv.width !== c.width || cv.height !== c.height) { cv.width = c.width; cv.height = c.height; } gl.viewport(0, 0, cv.width, cv.height);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, v);
  gl.uniform1i(U('s'), 0); gl.uniform2f(U('sz'), c.width, c.height); gl.uniform1i(U('m'), m); gl.uniform1f(U('a'), a); gl.uniform1f(U('k'), Math.max(0.35, Math.min(c.width, c.height) / 480)); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
}
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tint = (person, col) => { const c = mk(person.width, person.height), g = c.getContext('2d'); g.drawImage(person, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; };
const around = (g, c, r, n = 20) => { for (let i = 0; i < n; i++) { const q = i / n * Math.PI * 2; g.drawImage(c, Math.cos(q) * r, Math.sin(q) * r); } };
/** g = the picture to draw on, base = the real picture, mask = the person (white, see-through around) */
export function aiLook(g, base, mask, v) {
  const W = base.width, H = base.height, q = Math.min(W, H) / 480, a = v.a ?? 1, P = mk(W, H), pg = P.getContext('2d'); pg.drawImage(base, 0, 0); pg.globalCompositeOperation = 'destination-in'; pg.filter = `blur(${Math.max(0.6, q * 0.8)}px)`; pg.drawImage(mask, 0, 0, W, H);
  g.drawImage(base, 0, 0); const bg = f => { g.save(); g.globalAlpha = a; f(); g.restore(); }, fil = f => bg(() => { g.filter = f; g.drawImage(base, 0, 0); }), world = n => bg(() => g.drawImage(stylize(base, n), 0, 0)), full = c => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
  switch (v.n) {
    case 'colorpop': fil('grayscale(1) contrast(1.08)'); break;
    case 'outline': { const c = tint(P, '#fff'); bg(() => { g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 8 * q; around(g, c, 6 * q, 8); g.shadowColor = 'transparent'; around(g, c, 6 * q); }); break; }
    case 'neonline': { fil('brightness(.42) saturate(.8)'); const c = tint(P, '#ff2d6f'), w = tint(P, '#ffd9e5'); bg(() => { g.globalCompositeOperation = 'screen'; g.filter = `blur(${15 * q}px)`; around(g, c, 9 * q, 6); g.filter = `blur(${4 * q}px)`; around(g, c, 5 * q, 10); g.filter = 'none'; g.globalCompositeOperation = 'source-over'; around(g, w, 2.6 * q, 14); }); break; }
    case 'aura': { fil('brightness(.62)'); bg(() => { g.globalCompositeOperation = 'screen'; for (const [c, r, b] of [['#6d28d9', 46, 38], ['#ec4899', 26, 22], ['#fde047', 9, 9]]) { const t = tint(P, c); g.filter = `blur(${b * q}px)`; around(g, t, r * q, 8); } }); break; }
    case 'dark': fil('brightness(.22) saturate(.7)'); break;
    case 'spot': fil('brightness(.3)'); bg(() => { const r = g.createLinearGradient(0, 0, 0, H); r.addColorStop(0, 'rgba(255,240,205,.75)'); r.addColorStop(1, 'rgba(255,240,205,.08)'); g.globalCompositeOperation = 'screen'; g.filter = `blur(${10 * q}px)`; g.fillStyle = r; g.beginPath(); g.moveTo(W * 0.44, -20); g.lineTo(W * 0.56, -20); g.lineTo(W * 0.98, H); g.lineTo(W * 0.02, H); g.fill(); }); break;
    case 'zoomblur': g.save(); for (let i = 1; i <= 10; i++) { const s = 1 + i * 0.035 * a; g.globalAlpha = 1 / (i + 1); g.drawImage(base, W / 2 - W * s / 2, H / 2 - H * s / 2, W * s, H * s); } g.restore(); break;
    case 'paint': world('oil'); break; case 'comicw': world('comic'); break; case 'sketchw': world('pencil'); break; case 'pixelw': world('pixel'); break; case 'neonw': world('neon'); break;
    case 'twins': fil('brightness(.7)'); bg(() => { for (const d of [-1, 1]) g.drawImage(P, W * 0.08 + d * W * 0.3, H * 0.13, W * 0.84, H * 0.84); }); break;
    case 'echo': bg(() => { for (const [s, z] of [[1.42, 0.22], [1.28, 0.36], [1.14, 0.55]]) { g.globalAlpha = z * a; g.drawImage(P, W / 2 - W * s / 2, H * 0.62 - H * s * 0.62, W * s, H * s); } }); break;
    case 'duo': bg(() => { g.filter = 'grayscale(1) contrast(1.2)'; g.drawImage(base, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'multiply'; full('#ff3d7f'); g.globalCompositeOperation = 'lighten'; full('#24126a'); }); break;
  }
  g.drawImage(P, 0, 0);
}
