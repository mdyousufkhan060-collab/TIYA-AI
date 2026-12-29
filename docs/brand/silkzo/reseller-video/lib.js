const cv=document.getElementById('c'); let g=cv.getContext('2d'); const W=1080,H=1920;
const P={ink:'#1E2148',cream:'#FFF4DD',coral:'#FF5A4E',teal:'#0FA38F',yel:'#FFC531',rose:'#F0386B',sky:'#BFE9FF',vio:'#6B3FE0',white:'#fff',grn:'#17B26A'};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), pr=(t,a,d)=>cl((t-a)/d), lerp=(a,b,k)=>a+(b-a)*k;
const eo=x=>1-Math.pow(1-x,3), eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const back=x=>{const c=1.70158;return x<=0?0:x>=1?1:1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const S=Math.sin,C=Math.cos,PI=Math.PI, rnd=i=>{const x=S(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const IM={}; const F=(s,w=700,f='HS')=>`${w} ${s}px ${f},HS`;
function at(x,y,s,r,fn,a=1){if(s===0||a<=0)return;g.save();g.translate(x,y);if(r)g.rotate(r);if(s!==1)g.scale(s,s);if(a<1)g.globalAlpha*=a;fn();g.restore()}
function rr(x,y,w,h,r,c,sc,lw){g.beginPath();g.roundRect(x,y,w,h,r);if(c){g.fillStyle=c;g.fill()}if(sc){g.strokeStyle=sc;g.lineWidth=lw||4;g.stroke()}}
function ci(x,y,r,c,sc,lw){g.beginPath();g.arc(x,y,Math.max(0,r),0,7);if(c){g.fillStyle=c;g.fill()}if(sc){g.strokeStyle=sc;g.lineWidth=lw||4;g.stroke()}}
function el(x,y,a,b,c,r=0){g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fillStyle=c;g.fill()}
function pa(d,c,sc,lw){const p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(sc){g.strokeStyle=sc;g.lineWidth=lw||5;g.lineCap='round';g.lineJoin='round';g.stroke(p)}}
function ln(pts,c,w){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke()}
function tx(s,x,y,sz,c,o={}){g.font=F(sz,o.w||700,o.f);g.textAlign=o.al||'center';g.textBaseline='alphabetic';if(o.st){g.lineJoin='round';g.strokeStyle=o.st;g.lineWidth=o.sw||sz*.22;g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)}
function sh(c,b,y,fn){g.save();g.shadowColor=c;g.shadowBlur=b;g.shadowOffsetY=y;fn();g.restore()}
function grad(a,b,y0=0,y1=H){const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q}
function star(x,y,r,c,k=.35){g.beginPath();for(let i=0;i<8;i++){const q=i*PI/4,z=i%2?r*k:r;g.lineTo(x+S(q)*z,y-C(q)*z)}g.closePath();g.fillStyle=c;g.fill()}
function img(n,x,y,w,h,r=0,sx,sy,sw,shh){g.save();if(r){g.beginPath();g.roundRect(x,y,w,h,r);g.clip()}const i=IM[n];if(sw)g.drawImage(i,sx,sy,sw,shh,x,y,w,h);else g.drawImage(i,x,y,w,h);g.restore()}
function bub(x,y,s,txt,o={}){ // speech bubble, tail bottom; dir -1 left 1 right
 at(x,y,s,o.r||0,()=>{const z=o.sz||54;g.font=F(z,700);const w=g.measureText(txt).width+z*1.3,h=z*1.85,c=o.c||'#fff';
 sh('rgba(30,33,72,.22)',18,8,()=>{g.beginPath();g.roundRect(-w/2,-h,w,h,h*.42);const d=(o.d||0)*w*.22;g.moveTo(d-20,-6);g.lineTo(d+(o.d||0)*26,34);g.lineTo(d+24,-6);g.fillStyle=c;g.fill()});
 tx(txt,0,-h*.33,z,o.tc||P.ink)},o.a==null?1:o.a)}
// ---------- people ----------
function limb(x,y,a1,l1,a2,l2,w,c1,c2,hand){const ex=x+S(a1)*l1,ey=y+C(a1)*l1,hx=ex+S(a2)*l2,hy=ey+C(a2)*l2;ln([[ex,ey],[hx,hy]],c2,w*.82);if(hand)ci(hx,hy,w*.56,hand);ln([[x,y],[ex,ey]],c1,w);return[hx,hy]}
function person(x,y,s,o,t){ // y=foot
 at(x,y,1,0,()=>{g.scale(s*(o.flip?-1:1),s);
 const sk=o.skin||'#D99A6C',top=o.top||P.coral,bot=o.bot||'#33406E',hr=o.hair||'#241A1E',w=o.walk?S(t*11+(o.ph||0)):0,bob=o.walk?-Math.abs(C(t*11+(o.ph||0)))*10:S(t*2.4+(o.ph||0))*3,f=(o.look==null?.35:o.look),bk=o.back;
 if(!o.noleg){el(0,4,95,15,'rgba(30,33,72,.16)');
  const leg=(sx,a)=>{const h=limb(sx,-215,a,105,a*.4-(a<0?.0:.0),100,46,bot,bot);pa(`M${h[0]-24} ${h[1]+12}h44q22 0 24 -20h-68z`,o.shoe||'#2A2340')};leg(-34,w*.45);leg(34,-w*.45)}
 g.translate(0,bob);
 const ar=o.arL||[-.25-w*.5,-.12-w*.5],al=o.arR||[.25+w*.5,.12+w*.5];
 const long=o.dress==='long';
 // back hair
 if(o.hs==='long'&&!bk){pa('M-86 -545q-6 -100 86 -100q92 0 86 100l8 120q-94 40 -188 0z',hr)}
 // far arm
 limb(-72,-395,ar[0],92,ar[1],88,44,o.slv||top,o.fore||sk,sk);
 // torso
 pa(long?'M-84 -400q4 -36 50 -40h68q46 4 50 40l30 262q-114 34 -228 0z':'M-84 -400q4 -36 50 -40h68q46 4 50 40l-6 206q-78 20 -156 0z',top);
 pa(long?'M20 -440h14q46 4 50 40l30 262q-40 12 -74 15z':'M24 -440h10q46 4 50 40l-6 206q-22 6 -44 8z','rgba(30,20,60,.10)');
 if(!bk){ if(o.dress==='shirt'){pa('M-34 -441l34 44l34 -44',null,'rgba(255,255,255,.75)',9);ln([[0,-392],[0,-210]],'rgba(255,255,255,.35)',5)}
  if(o.dress==='panjabi'||long){ln([[0,-436],[0,-350]],'rgba(255,255,255,.55)',6);[-420,-396,-372].forEach(q=>ci(0,q,4.5,'#fff'))}
  if(o.apron){pa('M-52 -400h104l20 200q-72 22 -144 0z',o.apron);rr(-34,-300,68,46,8,'rgba(0,0,0,.12)')}
  if(o.orna)pa('M-70 -440q70 90 140 0l12 28q-80 110 -164 0zM52 -420l34 190l-44 8l-18 -178z',o.orna)}
 // neck + head
 rr(-22,-468,44,48,18,'rgba(0,0,0,.12)');rr(-22,-470,44,44,18,sk);
 at(0,-468,1,o.tilt||0,()=>{g.translate(0,468);
  if(o.hs==='hijab'){pa('M-98 -520q-8 -132 98 -132q106 0 98 132q-2 96 34 128q-132 50 -264 0q36 -32 34 -128z',o.scarf||P.teal);if(!bk)pa('M-62 -545q0 -66 62 -66q62 0 62 66q0 92 -62 96q-62 -4 -62 -96z',sk)}
  else{ if(!bk){ci(-78,-528,16,sk);ci(78,-528,16,sk)}
   pa('M-78 -556q0 -78 78 -78q78 0 78 78v36q0 78 -78 78q-78 0 -78 -78z',bk?hr:sk);
   if(bk){if(o.hs==='long')pa('M-84 -545q-6 -98 84 -98q90 0 84 98l6 130q-90 36 -180 0z',hr);if(o.hs==='bun')ci(0,-640,34,hr);if(o.hs==='cap'){pa('M-84 -560q0 -86 84 -86q84 0 84 86z',o.scarf||P.rose)}}
   else if(o.hs==='cap'){pa('M-84 -566q0 -82 84 -82q84 0 84 82z',o.scarf||P.rose);at(0,0,1,0,()=>{g.scale(f<0?-1:1,1);pa('M0 -580h112q14 14 -6 18h-108z','#C98A10')})}
   else if(o.hs==='old'){pa('M-84 -520q-10 -30 0 -56q14 -10 16 4v40zM84 -520q10 -30 0 -56q-14 -10 -16 4v40z','#E9E6EF');pa('M-60 -500q60 34 120 0q4 74 -60 80q-64 -6 -60 -80z','#F2F0F6')}
   else {pa('M-86 -544q-10 -112 88 -112q100 0 84 112q-16 -10 -20 -42q-66 14 -108 -14q-30 14 -44 56z',hr);if(o.hs==='bun')ci(10,-664,32,hr)}
  }
  if(!bk){const dx=f*22,bl=((t*.31+(o.ph||0)*.37)%1)<.035,m=o.mood||'ok',ey=-532;
   const eye=q=>{ if(m==='sleep'||bl)ln([[q-12,ey],[q,ey+6],[q+12,ey]],P.ink,6); else if(m==='joy')ln([[q-13,ey+4],[q,ey-9],[q+13,ey+4]],P.ink,7); else{ci(q,ey,m==='wow'?14:11,P.ink);ci(q+4,ey-4,4,'#fff')}};eye(dx-30);eye(dx+30);
   const b=m==='tired'||m==='sad'?1:m==='angry'?-1:0;ln([[dx-44,ey-28+b*8],[dx-18,ey-30-b*6]],hr==='#241A1E'?hr:'#4a3a3a',7);ln([[dx+18,ey-30-b*6],[dx+44,ey-28+b*8]],'#4a3a3a',7);
   el(dx-48,-505,13,8,'rgba(255,80,80,.28)');el(dx+48,-505,13,8,'rgba(255,80,80,.28)');
   pa(`M${dx+3} -520q10 14 -4 16`,null,'rgba(90,40,20,.45)',5);
   const tk=o.talk?Math.abs(S(t*13)):0;
   if(o.hs!=='old'||1){ if(tk)el(dx+2,-482,15,5+tk*12,'#7A2430'); else if(m==='sad'||m==='tired')pa(`M${dx-16} -474q18 -16 36 0`,null,'#7A2430',6); else if(m==='wow')el(dx+2,-480,9,12,'#7A2430'); else if(m==='sleep')el(dx+2,-482,7,6,'#7A2430'); else if(m==='joy')pa(`M${dx-22} -492q24 34 46 0z`,'#7A2430'); else pa(`M${dx-18} -486q20 16 38 0`,null,'#7A2430',6)}
   if(o.mus)pa(`M${dx-26} -494q28 -16 56 0q-8 10 -28 6q-20 4 -28 -6z`,hr);
   if(o.glass){ci(dx-30,ey,21,null,P.ink,5);ci(dx+30,ey,21,null,P.ink,5);ln([[dx-9,ey],[dx+9,ey]],P.ink,5)}
   if(m==='tired')for(let i=0;i<3;i++){const k=(t*1.1+i*.33)%1;at(-86+i*86,-600+k*70,1-k*.3,0,()=>pa('M0 -16q12 16 0 24q-12 -8 0 -24z','#5BC4FF'),1-k)}
  }});
 const h=limb(72,-395,al[0],92,al[1],88,44,o.slv||top,o.fore||sk,sk);
 if(o.hold)o.hold(h[0],h[1]);
 })}
function miniPhone(x,y){at(x,y-34,1,.12,()=>{rr(-26,-48,52,96,10,'#14172E');rr(-20,-40,40,78,4,'#EAF3FF');rr(-14,-32,28,28,3,P.rose);rr(-14,2,28,6,2,P.ink);rr(-14,14,18,6,2,P.grn)})}
// ---------- products (base y=0, ~120 tall) ----------
const PR=[
 ()=>{pa('M-34 -112q34 20 68 0l40 26l-20 34l-18 -10v62h-72v-62l-18 10l-20 -34z',P.coral);ci(0,-52,14,'#FFE3B0')},
 ()=>{pa('M-26 -84q0 -40 26 -40t26 40',null,'#7A3B1E',9);pa('M-54 -86h108l10 86h-128z','#C96A34');rr(-14,-70,28,20,5,P.yel)},
 ()=>{pa('M-62 0q-6 -44 12 -56l30 16q26 20 66 22q16 4 14 18z','#2F7BFF');rr(-62,-10,124,12,6,'#fff');ln([[-24,-38],[-10,-28]],'#fff',5);ln([[-34,-32],[-20,-20]],'#fff',5)},
 ()=>{rr(-34,-92,68,92,16,'#FFD98A');rr(-38,-112,76,24,8,'#8A4B2A');rr(-26,-66,52,36,6,'#fff');star(0,-48,14,P.coral)},
 ()=>{['#F0386B','#7A3FE0','#0FA38F'].forEach((c,i)=>rr(-60,-34-i*34,120,32,12,c));rr(-60,-102,30,32,10,P.yel);rr(-60,-34,30,32,10,P.yel)},
 ()=>{pa('M-30 -112h60l14 34q18 60 6 78h-100q-12 -18 6 -78z','#7A3FE0');ln([[-40,-60],[40,-60]],P.yel,7);ln([[0,-112],[0,-62]],'rgba(255,255,255,.5)',5)},
 ()=>{rr(-15,-118,30,118,8,'#33406E');ci(0,-60,36,P.yel);ci(0,-60,27,'#fff');ln([[0,-60],[0,-78]],P.ink,5);ln([[0,-60],[12,-54]],P.ink,5)},
 ()=>{rr(-24,-86,48,86,12,'#FF9EBB');rr(-12,-112,24,28,6,'#E2B04A');rr(-24,-60,48,26,0,'#fff')},
];
const POS=[[215,890],[345,890],[215,1090],[345,1090],[735,890],[865,890],[735,1090],[865,1090]];
function stall(t,o={}){
 // posts & back wall
 rr(118,640,844,560,10,'#F7C98B');for(let i=0;i<9;i++)rr(118+i*94,640,4,560,0,'rgba(140,70,20,.10)');
 rr(410,690,260,510,0,'#EDB573');
 [[150,410],[670,930]].forEach(([a,b])=>[890,1090].forEach(y=>{rr(a-6,y,b-a+12,20,6,'#A6612F');rr(a-6,y+20,b-a+12,10,0,'rgba(90,40,10,.18)')}));
 POS.forEach(([x,y],i)=>{const k=o.pop?back(pr(t,o.pop+i*.13,.4)):1;const hop=o.pop?0:0;at(x,y+hop,(.9+.1*k)*(1+.22*S(PI*pr(t,(o.pop||-9)+i*.13,.35))),0,PR[i])});
}
function tags(t,t0){POS.forEach(([x,y],i)=>{const k=pr(t,t0+i*.09,.55);if(!k)return;const a=S(t*4+i)*.10+ (1-k)*S(k*14)*.8;at(x+34,y-88,eo(k),a,()=>{ln([[0,0],[0,26]],P.ink,4);sh('rgba(30,33,72,.25)',10,5,()=>rr(-32,24,64,76,12,'#fff'));ci(0,38,6,P.ink);tx('?',0,90,48,P.rose,{f:'PP',w:800})})})}
function counter(){sh('rgba(60,30,10,.25)',26,12,()=>rr(96,1196,888,210,14,'#C5763A'));rr(80,1176,920,38,12,'#E9A35C');for(let i=0;i<6;i++)rr(126+i*142,1238,118,142,10,'rgba(120,60,20,.22)')}
function awning(t,sign='রহিম স্টোর'){const n=9,w=944/n;for(let i=0;i<n;i++){const x=68+i*w;g.beginPath();g.moveTo(x+(540-x)*.06,560);g.lineTo(x+w+(540-x-w)*.06,560);g.lineTo(x+w,690+S(t*2+i)*3);g.arc(x+w/2,690+S(t*2+i)*3,w/2,0,PI);g.closePath();g.fillStyle=i%2?'#fff':P.coral;g.fill()}
 rr(88,690,16,720,0,'#8A4B2A');rr(976,690,16,720,0,'#8A4B2A');
 sh('rgba(30,33,72,.25)',18,8,()=>rr(330,500,420,104,20,P.ink));tx(sign,540,572,58,'#FFE08A')}
function bazaar(t,cx=0){g.fillStyle=grad('#8FD8FF','#FFF1D2',0,1300);g.fillRect(-400,-200,W+800,1700);
 ci(880-cx*.1,330,86,'#FFE27A');ci(880-cx*.1,330,120+S(t*2)*6,'rgba(255,226,122,.35)');
 [[120,420,1],[700,300,.8],[420,190,.7]].forEach(([x,y,s],i)=>at((x+t*14+i*50)%1300-60,y,s,0,()=>{g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(0,0,40,0,7);g.arc(48,-18,50,0,7);g.arc(100,0,38,0,7);g.rect(0,0,100,38);g.fill()}));
 const cs=['#F9A66C','#7FCDBB','#F4B8C8','#A9B8F0','#FFD27A','#9BD3A0'];for(let i=-3;i<9;i++){const h=330+rnd(i+9)*260,x=i*180-cx*.25;rr(x,1420-h-200,170,h+200,[14,14,0,0],cs[(i+12)%6]);for(let a=0;a<2;a++)for(let b=0;b<3;b++)rr(x+28+a*66,1420-h-160+b*92,44,54,6,'rgba(255,255,255,.55)')}
 // bunting
 for(let i=-2;i<16;i++){const x=i*90,y=474+Math.pow(((i%6)+6)%6-3,2)*-4;pa(`M${x} ${y}h54l-27 46z`,[P.rose,P.yel,P.teal,P.vio][(i+8)%4])}
 g.fillStyle='#E9B877';g.fillRect(-400,1400,W+800,900);g.fillStyle='#DFA75F';for(let i=0;i<7;i++)rr(-300+i*290+(i%2)*60,1450+i%3*130,170,16,8,'#DFA75F')}
const RAHIM={skin:'#C98658',top:'#2E8BC0',dress:'shirt',apron:'#FFE9C4',mus:1,noleg:1};
function phone(x,y,w,h,fn,r=60){sh('rgba(30,33,72,.35)',50,24,()=>rr(x-16,y-16,w+32,h+32,r+14,'#14172E'));g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();fn();g.restore();rr(x+w/2-70,y+14,140,30,15,'#14172E')}
function finger(x,y,k,s=1){at(x,y,s*(1-.12*k),-.25,()=>{sh('rgba(30,33,72,.35)',16,10,()=>pa('M-20 0q0 -22 20 -22t20 22v84q50 4 62 34q10 60 -22 110h-92q-44 -56 -56 -92q-4 -30 26 -14l42 28z','#E2A77A','#fff',7))});if(k>0)ci(x,y,30+k*60,null,`rgba(240,56,107,${1-k})`,10)}
function rays(x,y,t,c,n=16,R=1600){g.save();g.translate(x,y);g.rotate(t*.12);g.fillStyle=c;for(let i=0;i<n;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,R,i*2*PI/n,(i+.5)*2*PI/n);g.fill()}g.restore()}
function burst(x,y,k,n=22,R=520,seed=1){if(k<=0||k>=1)return;const cs=[P.rose,P.yel,P.teal,P.vio,P.coral];for(let i=0;i<n;i++){const a=i/n*2*PI+rnd(i+seed),d=R*eo(k)*(.45+.55*rnd(i*3+seed));at(x+S(a)*d,y+C(a)*d+k*k*160,1-k,a+k*6,()=>i%3?rr(-12,-7,24,14,4,cs[i%5]):star(0,0,22,cs[i%5]))}}
