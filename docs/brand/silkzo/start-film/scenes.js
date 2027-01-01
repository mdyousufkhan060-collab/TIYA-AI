const T=[0,5.5,9.28,15.36,20.8,22.75,27.3,33.3,37.2,44.1,47.0,49.33,55.22,59.85,65.6];
const K={ink:'#111',gold:'#FFC21A',deep:'#E59A00',pale:'#FFF6DC',red:'#E5282F',grn:'#12A150',white:'#fff',blue:'#1877F2'};
const A=i=>TL.p[i][0], Z=i=>TL.p[i][1], SEGM=s=>[...new Intl.Segmenter('bn').segment(s)].map(x=>x.segment);
const talk=t=>TL.p.some(q=>t>q[0]&&t<q[1])?1:0;
async function ready(){await Promise.all([F(40),F(40,600),F(40,800,'PP'),F(40,700,'PP'),F(40,600,'PP')].map(f=>document.fonts.load(f,'কA')));
 const up=['facebook','messenger'];await Promise.all(['main','print','footer','polo','jeans','set1','tee','panj','set2','box','set3',...up].map(n=>new Promise((r,j)=>{const i=new Image;i.onload=r;i.onerror=j;i.src=up.includes(n)?'../a/'+n+'.png':'a/'+n+'.webp';IM[n]=i})));return 'ok '+T[14]}
function pic(n,x,y,w,o={}){const i=IM[n],h=w*i.height/i.width;at(x,y,o.s??1,o.r||0,()=>{if(o.sh!==0){g.save();g.shadowColor='rgba(60,35,0,.38)';g.shadowBlur=46;g.shadowOffsetY=30;g.drawImage(i,-w/2,-h/2,w,h);g.restore()}else g.drawImage(i,-w/2,-h/2,w,h)},o.a??1)}
function band(x,w,c,k=.5){g.beginPath();g.moveTo(x,0);g.lineTo(x+w,0);g.lineTo(x+w-H*k,H);g.lineTo(x-H*k,H);g.closePath();g.fillStyle=c;g.fill()}
function bg(m,t){
 if(m=='gold'){g.fillStyle=grad('#FFD84A','#FFB70F');g.fillRect(0,0,W,H);for(let i=0;i<6;i++){const x=((i*420+t*90)%2520)-120;band(x,150,'rgba(255,255,255,.20)');band(x+185,26,'rgba(255,255,255,.32)')}}
 else{g.fillStyle=grad('#FFFFFF','#FFF3CF');g.fillRect(0,0,W,H);for(let i=0;i<6;i++){const x=((i*420+t*90)%2520)-120;band(x,130,'rgba(255,194,26,.17)');band(x+165,22,'rgba(255,194,26,.42)')}}
 for(let i=0;i<22;i++){const x=rnd(i)*W,y=(rnd(i+50)*H-t*(30+40*rnd(i+9)))%H,yy=y<0?y+H:y;star(x,yy,8+14*rnd(i+3)*(1+.4*S(t*4+i)),m=='gold'?'rgba(255,255,255,.75)':'rgba(240,165,0,.6)')}
}
// words that jump in one after another. line=[[word,colour]...]
function kt(line,y,sz,t,t0,o={}){g.font=F(sz,700);const sp=sz*.24;let w=-sp;const ws=line.map(q=>{const m=g.measureText(q[0]).width;w+=m+sp;return m});let k=Math.min(1,(o.max||960)/w),x=W/2-w*k/2;
 line.forEach((q,i)=>{const p=pr(t,t0+i*(o.st||.09),.34);if(p>0){const b=back(p);at(x+ws[i]*k/2,y+(1-eo(p))*70,(.6+.4*b)*k,0,()=>{tx(q[0],0,0,sz,q[1]||K.ink,{st:o.line,sw:sz*.2})},cl(p*2))}x+=(ws[i]+sp)*k})}
function plate(txt,y,sz,p,bgc,fc,x=W/2,r=0){if(p<=0)return;g.font=F(sz,700);const w=g.measureText(txt).width+sz*1.1;at(x,y,back(p),r,()=>{sh('rgba(60,35,0,.3)',26,14,()=>rr(-w/2,-sz*.95,w,sz*1.72,sz*.28,bgc));tx(txt,0,sz*.3,sz,fc)},cl(p*3))}
function tick(x,y,r,p){if(p<=0)return;at(x,y,back(p),0,()=>{ci(0,0,r,K.grn);const q=pr(p,.2,.8);ln([[-r*.42,r*.02],[-r*.1,r*.36],[lerp(-r*.1,r*.46,q),lerp(r*.36,-r*.34,q)]],'#fff',r*.22)})}

// ---------- small things of this film ----------
const MAN={skin:'#C98658',top:'#2E8BC0',dress:'shirt',bot:'#2b2f55'}, GIRL={skin:'#D99A6C',top:'#D9376E',dress:'long',hs:'hijab',scarf:'#0FA38F',bot:'#7a1f45'};
function note(x,y,s,r,a=1){at(x,y,s,r,()=>{sh('rgba(0,60,20,.28)',16,8,()=>rr(-95,-48,190,96,12,'#2FAE66'));rr(-83,-37,166,74,8,null,'#CFF5DD',4);ci(0,0,27,'#CFF5DD');tx('৳',0,15,42,'#17824A')},a)}
function coin(x,y,r,t,a=1){at(x,y,1,0,()=>{g.scale(Math.max(.18,Math.abs(C(t))),1);ci(0,0,r,K.deep);ci(0,0,r*.82,'#FFD65A');tx('৳',0,r*.36,r,K.deep)},a)}
function lock(x,y,s,r,open=0){at(x,y,s,r,()=>{at(0,-60,1,0,()=>{g.translate(open*46,-open*26);ln([[-52,30],[-52,-20]],'#555',26);g.beginPath();g.arc(0,-20,52,PI,0);g.strokeStyle='#555';g.lineWidth=26;g.stroke();if(!open)ln([[52,30],[52,-20]],'#555',26)});sh('rgba(0,0,0,.35)',26,14,()=>rr(-92,-40,184,150,26,K.gold));ci(0,20,20,K.ink);rr(-8,24,16,48,6,K.ink)})}
function cross(x,y,r,p){if(p<=0)return;at(x,y,lerp(2,1,eo(p)),0,()=>{ln([[-r,-r],[r,r]],'#fff',r*.5);ln([[r,-r],[-r,r]],'#fff',r*.5);ln([[-r,-r],[r,r]],K.red,r*.32);ln([[r,-r],[-r,r]],K.red,r*.32)},cl(p*2))}
function shop(x,y,s,name,t,lit=1){at(x,y,s,0,()=>{sh('rgba(60,35,0,.35)',40,22,()=>rr(-330,-330,660,560,18,'#fff'));rr(-300,-110,600,340,8,'#FFF1CC');
 for(let i=0;i<8;i++){const w=660/8,q=-330+i*w;g.beginPath();g.moveTo(q,-230);g.lineTo(q+w,-230);g.lineTo(q+w,-130+S(t*3+i)*3);g.arc(q+w/2,-130+S(t*3+i)*3,w/2,0,PI);g.closePath();g.fillStyle=i%2?'#fff':K.red;g.fill()}
 rr(-330,-350,660,130,18,K.ink);tx(name,0,-262,74,K.gold);rr(-300,190,600,24,6,K.deep)})}
function num(n,t,t0){const p=pr(t,t0,.3);if(p>0)at(140,300,back(p),-.06,()=>{sh('rgba(60,35,0,.3)',24,12,()=>ci(0,0,80,K.ink));tx(n,0,34,104,K.gold)})}
function frameP(px,py,w,h,r,fn,z=1){at(px,py,z,r,()=>{sh('rgba(60,35,0,.4)',60,34,()=>rr(-w/2-18,-h/2-18,w+36,h+36,64,'#111'));g.save();g.beginPath();g.roundRect(-w/2,-h/2,w,h,48);g.clip();g.fillStyle='#fff';g.fillRect(-w/2,-h/2,w,h);fn(w,h);g.restore();rr(-60,-h/2+10,120,24,12,'#111')})}
function van(x,y,s,t){at(x,y,s,0,()=>{sh('rgba(60,35,0,.35)',40,20,()=>{rr(-400,-230,560,410,26,'#141414');pa('M170,-120 L300,-120 Q330,-120 345,-90 L392,20 Q400,36 400,56 L400,180 L170,180Z',K.gold)});g.save();g.beginPath();g.roundRect(-400,-230,560,410,26);g.clip();pa('M-400,180 L160,-60 L160,-10 L-290,180Z',K.gold);pa('M-250,180 L160,10 L160,40 L-180,180Z','#fff');g.restore();const f=IM.footer,fw=330;g.drawImage(f,-290,-205,fw,fw*f.height/f.width);
 pa('M205,-90 L292,-90 L336,14 L205,14Z','#DFF3FF');rr(376,80,26,34,8,'#fff');[-250,265].forEach(q=>{ci(q,186,66,'#0c0c0c');ci(q,186,32,'#ddd');at(q,186,1,t*16,()=>{ln([[-24,0],[24,0]],'#777',9);ln([[0,-24],[0,24]],'#777',9)})})})}
function carton(x,y,w,s,r){at(x,y,s*w/300,r,()=>{sh('rgba(60,35,0,.3)',30,16,()=>rr(-150,-125,300,250,12,'#C98F55'));rr(-150,-125,300,62,12,'#DDA66B');rr(-34,-125,68,112,4,'#F0D3A6');rr(-120,60,90,36,6,'rgba(90,50,20,.35)')})}
function lorry(x,y,s,t){at(x,y,s,0,()=>{sh('rgba(60,35,0,.35)',40,20,()=>{rr(-400,-230,560,410,26,'#7C879C');pa('M170,-120 L300,-120 Q330,-120 345,-90 L392,20 Q400,36 400,56 L400,180 L170,180Z','#98A3B8')});rr(-360,-190,480,26,8,'rgba(255,255,255,.25)');pa('M205,-90 L292,-90 L336,14 L205,14Z','#DFF3FF');[-250,265].forEach(q=>{ci(q,186,66,'#0c0c0c');ci(q,186,32,'#ddd');at(q,186,1,t*16,()=>{ln([[-24,0],[24,0]],'#777',9);ln([[0,-24],[0,24]],'#777',9)})})})}
const road=t=>{g.fillStyle='#2A2A2A';g.fillRect(0,1290,W,76);for(let i=-1;i<8;i++)rr(i*180-(t*900%180)+0,1323,100,10,5,K.gold)};
const sceneF=[
 function(u,t){ // no money for goods
  bg('gold',t); const b=pr(t,A(2)-.18,.4);
  if(b<1){g.save();g.translate(-b*b*1300,0);
   kt([['ব্যবসা',K.ink],['করতে',K.ink],['চান?',K.red]],400,140,t,.05,{line:'#fff'});
   kt([['পণ্য',K.ink],['কেনার',K.ink],['টাকা',K.grn],['নেই?',K.red]],560,118,t,A(1),{line:'#fff'});
   const w=eo(pr(t,0,.4));person(540,1690+(1-w)*700,1.42,{...MAN,mood:t<A(1)?'ok':'sad',look:t<A(1)?.3:-.1,tilt:t<A(1)?.04*S(t*4):-.07,arL:[-1.05,-2.3],arR:t<A(1)?[1.05,2.3]:[.9,1.5+.06*S(t*6)]},t);
   if(t>=A(1)-.1){const o=pr(t,A(1)-.1,.35);at(828,1180,back(o),.1+.04*S(t*7),()=>{sh('rgba(60,35,0,.35)',26,14,()=>pa('M-120 -20h240v110q0 24 -24 24h-192q-24 0 -24 -24z','#8A4B2A'));pa('M-120 -20l22 -74h196l22 74z','#A9643C');pa('M-96 -22l14 -44h164l14 44z','#3a1c0e');rr(70,26,60,40,12,K.gold)});
    for(let i=0;i<2;i++){const q=pr(t,A(1)+.35+i*.3,1.1);if(q>0&&q<1)at(830+(i?70:-40)*q+S(q*12)*20,1080-q*330,.9,S(q*16)*.5,()=>{pa('M-8 0q-30 -38 -46 -6q-4 26 46 10zM8 0q30 -38 46 -6q4 26 -46 10z','#9AA3B8');el(0,6,8,22,'#5b6277')},1-q)}}
   for(let i=0;i<4;i++){const q=pr(t,.35+i*.12,1.5);if(q>0&&q<1)note(240+i*200+q*(i<2?-500:500),880-S(q*PI)*220-q*300,.9,q*3*(i%2?1:-1),1-q*q)}
   g.restore()}
  if(b>0){const p=back(b);rays(540,1050,t,'rgba(255,255,255,.28)');kt([['তাহলে'],['এই'],['ভিডিওটা']],430,128,t,A(2),{line:'#fff'});
   person(540+(1-p)*900,1760,1.5,{...MAN,mood:'joy',look:0,talk:0,arL:[-.35,-.2],arR:[1.15,1.62+.1*S(t*12)],tilt:.05*S(t*5)},t);
   plate('আপনার জন্য!',650,138,pr(t,A(2)+.75,.32),K.ink,K.gold,540,-.04+.015*S(t*8));burst(540,650,pr(t,A(2)+.8,1),26,620,3)}
 },
 function(u,t){ // the biggest fear
  bg('white',t); kt([['কাপড়ের'],['ব্যবসায়']],380,128,t,A(3)-.1); kt([['সবচেয়ে'],['বড়'],['ভয়',K.red],['কী?',K.red]],540,128,t,A(4));
  const L=['polo','tee','panj','jeans','set2'];const k=Math.min(4,Math.floor(u/.72)),v=u-k*.72,sk=t>A(4)?S(t*46)*8:0;
  for(let i=0;i<3;i++){const q=(t*.55+i*.33)%1;ci(540,1120,200+q*560,null,`rgba(229,40,47,${.28*(1-q)})`,22)}
  pic(L[k],540+sk,1120,k==4?860:700,{s:back(pr(v,0,.3)),r:.05*S(t*3)+(k%2?.06:-.06)*(1-eo(pr(v,0,.3)))*6});
  const q=pr(t,A(4)+.75,.3);if(q>0){at(880,800,back(q),.16+.05*S(t*9),()=>tx('?',0,100,300,K.red,{st:'#fff',sw:40,f:'PP',w:800}));at(190,1480,back(pr(t,A(4)+.95,.3)),-.2+.05*S(t*9+1),()=>tx('?',0,80,230,K.ink,{st:'#fff',sw:34,f:'PP',w:800}))}
 },
 function(u,t){ // money goes into goods and is stuck
  const st=t<A(6)-.15?0:1; bg(st?'white':'gold',t);
  if(!st){kt([['আগে'],['টাকা',K.grn],['দিয়ে'],['মাল'],['কিনতে'],['হয়']],380,116,t,A(5)-.08,{line:'#fff',st:.11,max:1000});
   person(235,1700,1.25,{...MAN,mood:'sad',look:.8,arR:[1.25,1.6+.1*S(t*10)],arL:[-.2,-.1]},t);
   for(let i=0;i<9;i++){const q=pr(t,A(5)+i*.2,.6);if(q>0&&q<1)note(lerp(420,800,q),lerp(1150,1180,q)-S(q*PI)*300,.9,q*5)}
   const Q=['tee','polo','jeans','panj','tee','polo','jeans'];Q.forEach((n,i)=>{const p=pr(t,A(5)+.35+i*.22,.32);if(p>0)pic(n,790+(i%2?110:-90),1540-Math.floor(i/2)*190-(1-back(p))*500,270,{r:(i%2?.1:-.1),sh:i>4?1:0})})}
  else{kt([['বিক্রি'],['না'],['হলে?',K.red]],380,138,t,A(6)-.05);
   ['jeans','polo','tee','panj','jeans','tee','polo'].forEach((n,i)=>pic(n,270+(i%3)*270,1560-Math.floor(i/3)*230+4*S(t*3+i),330,{r:[-.1,.06,.1][i%3],sh:i<3?1:0}));
   const c=pr(t,A(7)-.12,.35);
   if(c<=0){for(let i=0;i<3;i++){const q=(u*.9+i*.33)%1;at(260+i*280,860-q*240,1+.2*q,(i-1)*.1,()=>tx('০ অর্ডার',0,0,70,K.red,{st:'#fff',sw:18}),1-q*q)}}
   else{const e=back(c);g.fillStyle=`rgba(255,246,220,${.5*c})`;g.fillRect(0,620,W,1300);
    [-1,1].forEach(d=>{for(let i=0;i<15;i++){const x=540+d*(i-7)*84,y=1130+(i-7)*62;at(x+(1-eo(c))*d*700,y,1,d*.64,()=>{g.beginPath();g.ellipse(0,0,50,28,0,0,7);g.strokeStyle='#6b6b6b';g.lineWidth=17;g.stroke();g.strokeStyle='#a9a9a9';g.lineWidth=6;g.stroke()})}});
    for(let i=0;i<3;i++)note(540+(i-1)*150,930+Math.abs(i-1)*24,1.25,(i-1)*.22);lock(540,1180,1.75*e*(1+.03*S(t*20)*(1-pr(t,A(7)+.3,.5))),.03*S(t*18));
    plate('সব টাকা আটকে গেল',1600,96,pr(t,A(7)+.1,.3),K.red,'#fff',540,-.02)}}
 },
 function(u,t){ // turn the rule round
  bg('gold',t); const f=pr(t,A(8)+.35,.75),d=pr(t,A(9)-.12,.35);
  if(d<1){rays(540,980,t,'rgba(255,255,255,.3)');const an=eio(f)*PI*2;at(540,980,(.95+.1*S(f*PI))*(1+d*.4),an,()=>{g.beginPath();g.arc(0,0,330,.5,2.7);g.strokeStyle=K.ink;g.lineWidth=70;g.lineCap='round';g.stroke();g.beginPath();g.arc(0,0,330,.5+PI,2.7+PI);g.strokeStyle=K.red;g.stroke();
    [[2.7,K.ink],[2.7+PI,K.red]].forEach(([q,c])=>at(C(q)*330,S(q)*330,1,q+PI/2,()=>pa('M0 -10l-95 0l95 130l95 -130z',c)))},1-d);
   at(540,980,1-d,0,()=>{g.rotate(f>.5?0:0);tx('নিয়ম',0,48,150,K.ink,{st:'#fff',sw:30})},1-d);kt([['এবার'],['নিয়মটা'],['উল্টে',K.red],['দিন',K.red]],400,128,t,A(8)-.08,{line:'#fff'})}
  if(d>0){const e=pr(t,A(10)-.12,.35);
   at(540,520,back(d),0,()=>{sh('rgba(60,35,0,.28)',34,18,()=>rr(-470,-270,940,540,40,'#fff'));pic('set3',-200,-30,430,{sh:0,r:.02*S(t*3)});pic('box',240,-10,330,{sh:0,s:1+.03*S(t*5)});},cl(d*3));
   plate('মাল আমাদের কাছে',790,92,pr(t,A(9)+.25,.3),K.ink,K.gold,540,-.015);
   if(e>0){at(0,(1-back(e))*700,1,0,()=>{shop(540,1270,.98,'আপনার নাম',t)});person(540,1478,.56,{...GIRL,mood:'joy',look:0,arL:[-1.9,-2.7+.25*S(t*10)],arR:[1.9,2.7-.25*S(t*10)]},t);plate('দোকান আপনার নামে!',1590,92,pr(t,A(10)+.35,.3),K.red,'#fff',540,.015);burst(540,1300,pr(t,A(10)+.3,1),22,560,5)}}
 },
 function(u,t){ // how? easy
  bg('white',t); const e=pr(t,A(12)-.12,.25);
  if(e<1)at(540,960,(1+.05*S(t*10))*(1-e),0,()=>{at(0,-90,back(pr(t,A(11)-.15,.3)),-.05,()=>tx('কীভাবে?',0,60,240,K.ink,{st:K.gold,sw:46}))});
  if(e>0){rays(540,960,t,'rgba(255,194,26,.3)');at(540,900,back(e),-.05,()=>tx('খুব সহজ!',0,60,240,K.red,{st:'#fff',sw:50}));['১','২','৩','৪'].forEach((n,i)=>{const p=pr(t,A(12)+.1+i*.09,.28);if(p>0)at(210+i*220,1290,back(p),0,()=>{ci(0,0,86,K.ink);tx(n,0,34,110,K.gold)})});burst(540,900,pr(t,A(12),.9),24,620,8)}
 },
 function(u,t){ // 1 website
  bg('gold',t); num('১',t,A(13)-.05); kt([['আপনার'],['নামে'],['ওয়েবসাইট',K.red]],520,112,t,A(14)-.05,{line:'#fff'});
  const p=back(pr(t,A(13)-.05,.45)),fr=pr(t,A(15)-.1,.3);
  frameP(540,1150+(1-p)*1000,600,960,.012*S(t*2),(w,h)=>{g.fillStyle='#F1F1F1';g.fillRect(-w/2,-h/2,w,112);rr(-w/2+28,-h/2+44,w-56,54,27,'#fff','#ddd',2);const s=SEGM('আপনার-নাম.com'),n=Math.floor(pr(t,A(14)-.1,.95)*s.length);ci(-w/2+62,-h/2+71,9,K.grn);tx(s.slice(0,n).join('')+(Math.floor(t*4)%2&&n<s.length?'|':''),-w/2+88,-h/2+82,32,'#222',{al:'left',w:600});
   const q=pr(t,A(14)+.65,.35);if(q>0){g.fillStyle='#111';g.fillRect(-w/2,-h/2+112,w*eo(q),150);if(q>.6){tx('আপনার দোকান',0,-h/2+208,66,K.gold)}}
   for(let i=0;i<4;i++){const a=pr(t,A(14)+.85+i*.09,.28);if(a>0)at(-w/2+155+(i%2)*290,-h/2+425+Math.floor(i/2)*310,back(a),0,()=>{rr(-135,-140,270,285,20,K.pale,'#F3DFA4',2);tx('+',0,38,120,'#E3C36B',{f:'PP'})},a)}});
  if(fr>0)at(800,800,back(fr)*(1+.03*S(t*10)),.14,()=>{for(let i=0;i<14;i++)at(0,0,1,i*PI/7+t*.5,()=>pa('M0 -205l34 60h-68z',K.red));ci(0,0,165,K.red);ci(0,0,146,null,'#fff',6);tx('১৫ দিন',0,-8,92,'#fff');tx('ফ্রি',0,88,104,K.gold)});
 },
 function(u,t){ // 2 clothes in, own profit
  bg('white',t); num('২',t,A(16)-.05); const b=pr(t,A(18)-.14,.35);
  if(b<1){g.save();g.translate(-b*b*1200,0);kt([['Silkzo-র'],['কাপড়'],['তুলে',K.red],['নিন',K.red]],520,116,t,A(17)-.05);
   const p=back(pr(t,A(16),.4));frameP(660,1160+(1-p)*900,560,900,.02,(w,h)=>{g.fillStyle='#111';g.fillRect(-w/2,-h/2,w,150);tx('আপনার দোকান',0,-h/2+108,58,K.gold);for(let i=0;i<4;i++)rr(-w/2+22+(i%2)*264,-h/2+175+Math.floor(i/2)*355,252,335,20,K.pale,'#F3DFA4',2)});
   const N=['polo','tee','jeans','panj'];N.forEach((n,i)=>{const a=pr(t,A(17)+.1+i*.36,.5);if(a<=0)return;const e=eio(a),x=660-132+(i%2)*264,y=1160-450+175+165+Math.floor(i/2)*355;pic(n,lerp(150,x,e),lerp(1560,y,e)-S(e*PI)*420,lerp(200,n=='polo'?205:232,e),{r:(1-e)*-2.4,sh:a<1?1:0,s:a==1?1+.12*S(pr(t,A(17)+.6+i*.36,.25)*PI):1})});
   pic('box',170,1620,330,{s:back(pr(t,A(16)+.1,.35))*(1+.05*Math.max(0,S((t-A(17))/.36*2*PI))),r:-.05});g.restore()}
  if(b>0){const e=back(b);kt([['নিজের'],['লাভ',K.grn],['নিজে'],['বসান',K.red]],520,124,t,A(18)+.1);
   at(540+(1-e)*900,1170,1,0,()=>{sh('rgba(60,35,0,.3)',44,24,()=>rr(-440,-490,880,1010,44,'#fff'));rr(-400,-450,800,470,30,K.pale);pic('polo',0,-215,350,{sh:0,r:.03*S(t*3)});
    rr(-400,60,800,120,24,'#F3F3F3');tx('কাপড়ের দাম',-360,140,62,K.ink,{al:'left',w:600});tx('৳ ✓',360,140,62,K.ink,{al:'right'});
    const q=pr(t,A(18)+.75,.35);if(q>0){at(0,265,back(q)*(1+.02*S(t*9)),0,()=>{rr(-400,-62,800,124,24,'#E3F8EA',K.grn,7);tx('+ আপনার লাভ',-360,24,70,K.grn,{al:'left'})});for(let i=0;i<4;i++){const c=pr(t,A(18)+1.05+i*.2,.35);if(c>0)coin(170+i*62,265-(1-c)*(1-c)*600,42,(1-c)*9)}}
    const z=pr(t,A(18)+1.75,.3);if(z>0)at(0,415,back(z),0,()=>{rr(-400,-62,800,124,24,K.ink);tx('আপনার দোকানের দাম',0,24,70,K.gold)})});}
 },
 function(u,t){ // 3 share, order
  bg('gold',t); num('৩',t,A(19)-.05); const w2=A(20)+1.3,o=pr(t,w2-.1,.35);
  if(t<w2-.1)kt([['Facebook-এ',K.blue],['শেয়ার'],['করুন']],520,112,t,A(20)-.05,{line:'#fff'});else kt([['কাস্টমার'],['অর্ডার',K.red],['দেবে']],520,124,t,w2,{line:'#fff'});
  const p=back(pr(t,A(19),.4)),sx=o>0?S(t*40)*5*(1-pr(t,w2+.9,.5)):0;
  frameP(540+sx,1180+(1-p)*900,620,980,0,(w,h)=>{g.fillStyle='#EEF1F6';g.fillRect(-w/2,-h/2,w,h);rr(-w/2,-h/2,w,130,0,'#fff');g.drawImage(IM.facebook,-w/2+30,-h/2+42,76,76);tx('facebook',-w/2+124,-h/2+100,54,K.blue,{al:'left',f:'PP',w:700});
   rr(-w/2+20,-h/2+155,w-40,640,26,'#fff');ci(-w/2+80,-h/2+215,36,K.ink);tx('আ',-w/2+80,-h/2+231,42,K.gold);tx('আপনার দোকান',-w/2+134,-h/2+232,46,K.ink,{al:'left'});rr(-w/2+40,-h/2+270,w-80,400,18,K.pale);pic('set1',0,-h/2+470,400,{sh:0,s:1+.03*S(t*3)});
   const q=pr(t,A(20)+.55,.25);at(0,-h/2+730,1-.08*S(q*PI),0,()=>{rr(-250,-44,500,88,20,K.blue);tx('শেয়ার',0,19,56,'#fff')});if(q>0&&q<1)ci(0,-h/2+730,60+q*260,null,`rgba(24,119,242,${1-q})`,12)});
  if(o<=0)finger(660,1470-30*S(pr(t,A(20)+.3,.5)*PI),pr(t,A(20)+.55,.3),1.3);
  for(let i=0;i<9;i++){const q=pr(t,A(20)+.65+i*.07,.9);if(q>0&&q<1){const an=-PI/2+(i-4)*.42;at(540+C(an)*q*640,1410+S(an)*q*900,.9,0,()=>{ci(0,0,44,'#fff');g.drawImage(IM.facebook,-34,-34,68,68)},1-q*q)}}
  if(o>0)[0,1,2].forEach(i=>{const a=pr(t,w2+i*.34,.35);if(a>0)at(540+(1-back(a))*(i%2?900:-900),940+i*230,1,(i%2?.02:-.02),()=>{sh('rgba(0,70,30,.35)',30,16,()=>rr(-440,-90,880,180,36,i==2?K.ink:K.grn));ci(-345,0,58,'#fff');tick(-345,0,44,pr(t,w2+.2+i*.34,.3));tx('নতুন অর্ডার এসেছে!',-262,26,74,i==2?K.gold:'#fff',{al:'left'})})});
 },
 function(u,t){ // 4 talk, confirm, one button
  const b=pr(t,A(22)+2.15,.3),c=pr(t,A(23)-.12,.35); bg(c>0?'gold':'white',t); if(c<=0)num('৪',t,A(21)-.05);
  if(b<=0){kt([['কাস্টমারের'],['সাথে'],['কথা',K.red],['বলুন',K.red]],520,104,t,A(22)-.05);
   person(270,1700,1.3,{...GIRL,mood:'joy',look:.7,talk:t>A(22)&&t<A(22)+1.3?1:0,arR:[1.0,2.55],hold:miniPhone,arL:[-.3,-.1]},t);person(820,1700,1.3,{...MAN,top:'#6B3FE0',mood:'ok',look:-.7,talk:t>A(22)+1.3?1:0,flip:0,arL:[-1.0,-2.55],arR:[.25,.1]},t);
   for(let i=0;i<3;i++){const q=(t*1.4+i*.33)%1;ci(540,1010,40+q*170,null,`rgba(18,161,80,${.7*(1-q)})`,12)}ci(540,1010,58,K.grn);at(540,1010,1.1,.1*S(t*20),()=>pa('M-26 -22q-8 12 8 34q20 24 40 18q10 -6 4 -14l-12 -10l-10 6q-12 -6 -18 -20l8 -8l-8 -14q-6 -4 -12 8z','#fff'));
   bub(300,850,back(pr(t,A(22)+.15,.3)),'সাইজটা ঠিক আছে?',{sz:54,d:-.4});bub(770,850,back(pr(t,A(22)+.95,.3)),'জি, নেব!',{sz:58,d:.4,c:K.gold})}
  else if(c<=0){kt([['একটা'],['বোতাম',K.red],['চাপুন',K.red]],520,128,t,A(22)+2.35);
   const k=pr(t,A(22)+3.15,.28),sent=pr(t,A(22)+3.35,.3);
   at(540,1130,back(b),0,()=>{sh('rgba(60,35,0,.3)',44,24,()=>rr(-450,-420,900,900,44,'#fff'));tx('অর্ডার',-400,-320,72,K.ink,{al:'left'});rr(150,-392,250,92,24,'#E3F8EA');tx('নিশ্চিত ✓',275,-328,52,K.grn);rr(-400,-260,800,310,28,K.pale);pic('tee',-230,-105,260,{sh:0});[0,1,2].forEach(i=>rr(-50,-200+i*72,[380,300,220][i],34,17,'#E9D9A8'));
    at(0,265,(1-.07*S(k*PI))*(1+.02*S(t*9)*(k?0:1)),0,()=>{sh('rgba(120,0,0,.35)',30,16,()=>rr(-360,-100,720,200,46,sent>0?K.grn:K.red));tx(sent>0?'পাঠানো হলো ✓':'SEND',0,sent>0?34:44,sent>0?96:118,'#fff',sent>0?{}:{f:'PP',w:800})});if(k>0&&k<1)ci(0,265,80+k*420,null,`rgba(229,40,47,${1-k})`,18)});
   if(sent<1)finger(lerp(1000,830,eo(pr(t,A(22)+2.5,.5))),lerp(1850,1470,eo(pr(t,A(22)+2.5,.5))),k,1.7)}
  else{rays(540,1100,t,'rgba(255,255,255,.3)');kt([['ব্যস!',K.red]],420,210,t,A(23)-.05,{line:'#fff'});
   person(540,1600,1.35,{...GIRL,mood:'joy',look:.1,arL:[-1.5,-2.5],arR:[1.0,2.3+.08*S(t*6)],hold:(x,y)=>at(x,y-10,1.1,0,()=>{rr(-34,-46,68,64,10,'#fff');pa('M34 -34q30 4 24 26q-8 16 -24 12',null,'#fff',10);rr(-28,-40,56,16,6,'#9A4B1E');[0,1].forEach(i=>pa(`M${-12+i*24} -58q${10*S(t*5+i)} -18 0 -36`,null,'rgba(90,60,40,.5)',6))})},t);
   plate('আপনার কাজ শেষ!',1590,118,pr(t,A(24)+.05,.3),K.ink,K.gold,540,-.02);burst(540,700,pr(t,A(23),1.1),26,700,9)}
 },
 function(u,t){ // we pack, we send
  const c=pr(t,A(26)-.14,.3); bg('white',t);
  if(c<=0){kt([['প্যাকেট'],['করব'],['আমরা',K.red]],430,134,t,A(25)-.06);const f=pr(t,A(25)+.05,.45),q=pr(t,A(25)+.5,.3);
   pic('box',540,1180,760,{s:back(pr(t,A(25)-.2,.3))*(1+.1*S(q*PI)),r:-.03+.02*S(t*5)});if(f<1)[['tee',-200],['jeans',540],['polo',1280]].forEach(([n,x],i)=>pic(n,lerp(x,540,eo(f)),lerp(700,1120,f)-S(f*PI)*240,380*(1-.55*f),{r:(1-f)*(i-1)*1.2}));
   if(q>0)for(let i=0;i<14;i++){const an=i/14*6.28,d=420+eo(q)*170;star(540+C(an)*d,1180+S(an)*d,42*(1-pr(t,A(25)+.7,.4)),K.gold)}}
  else{kt([['কুরিয়ারে'],['পাঠাব'],['আমরা',K.red]],430,128,t,A(26)-.05);road(t);const o=pr(t,Z(26)-.1,.35);for(let i=0;i<7;i++){const q=(t*3+i*.37)%1;rr(60-q*200,920+i*52,170*(1-q),10,5,'rgba(229,154,0,'+(.7*(1-q))+')')}van(lerp(-620,560,eo(c))+o*o*1300,1040+5*S(t*26),1.15,t);
   plate('অর্ডার যাচ্ছে কাস্টমারের কাছে',1560,66,pr(t,A(26)+.25,.3),K.ink,K.gold)}
 },
 function(u,t){ // profit is yours
  bg('gold',t); rays(540,1100,t,'rgba(255,255,255,.34)'); 
  for(let i=0;i<14;i++){const q=(u*.6+rnd(i))%1,x=rnd(i+30)*W;if(u>.12)coin(x,-80+q*2050,34+rnd(i+9)*22,t*5+i)}
  kt([['লাভটা',K.grn],['আপনার!',K.red]],430,180,t,A(27)+.05,{line:'#fff',st:.75});
  person(540,1560,1.35,{...MAN,mood:'joy',look:0,arL:[-2.0,-2.75+.2*S(t*11)],arR:[2.0,2.75-.2*S(t*11)],tilt:.05*S(t*9)},t);
  plate('আপনি যা বসিয়েছেন, পুরোটাই',1600,76,pr(t,A(27)+.55,.3),K.ink,K.gold,540,-.015);
 },
 function(u,t){ // three things not needed
  const st=t<A(29)-.14?0:t<A(30)-.14?1:2, v=t-[A(28),A(29),A(30)][st]+.14; bg(st%2?'gold':'white',t); const N=['মাল জমানো লাগবে না','গুদাম লাগবে না','কুরিয়ারের পেছনে দৌড় নয়'];
  const p=back(pr(v,0,.3));
  if(st==0){['box','box','box','box','box','box'].forEach((n,i)=>{const r=[0,0,0,1,1,2][i],c=[0,1,2,0,1,0][i];carton(540+(c-(2-r)/2)*300,1400-r*245,285,back(pr(v,i*.06,.28)),.02*S(t*4+i))});cross(540,1160,270,pr(v,.85,.25))}
  if(st==1){at(540,1160,p*1.25,0,()=>{sh('rgba(60,35,0,.35)',40,22,()=>pa('M-360 -110L0 -330L360 -110V270H-360Z','#8D97AD'));pa('M-390 -100L0 -350L390 -100L360 -60L0 -290L-360 -60Z',K.ink);rr(-210,-40,420,310,8,'#5C657A');for(let i=0;i<5;i++)rr(-200,-28+i*60,400,12,4,'rgba(255,255,255,.28)');tx('গুদাম',0,-110,82,'#fff')});cross(540,1160,270,pr(v,.5,.25))}
  if(st==2){road(t);lorry(820-40*S(t*2)+(1-p)*500,1150+4*S(t*26),.66,t);person(lerp(-150,230,eo(pr(v,0,.5))),1310,1.0,{...MAN,walk:1.6,mood:'tired',look:.9,ph:1,arR:[1.1+.4*S(t*12),2.0]},t*1.5);for(let i=0;i<5;i++){const q=(t*2.6+i*.37)%1;rr(60-q*160,820+i*66,130*(1-q),9,4,'rgba(229,154,0,'+(.7*(1-q))+')')}cross(540,1060,270,pr(v,1.15,.25))}
  plate(N[st],480,st==2?84:100,pr(v,.05,.28),K.ink,K.gold,540,-.015);
  for(let i=0;i<3;i++){const on=i<=st;ci(440+i*100,1580,26,on?K.red:'rgba(0,0,0,.16)');if(on)at(440+i*100,1580,1,0,()=>{ln([[-10,-10],[10,10]],'#fff',6);ln([[10,-10],[-10,10]],'#fff',6)})}
 },
 function(u,t){ // all yours, Silkzo behind
  const c=pr(t,A(33)-.14,.35); bg(c>0?'gold':'white',t);
  const row=(y,t0,a,b)=>{const p=pr(t,t0-.1,.3);if(p>0)at(540+(1-back(p))*-900,y,1,0,()=>{sh('rgba(60,35,0,.22)',24,12,()=>rr(-440,-80,880,160,34,'#fff'));tx(a,-390,30,86,K.ink,{al:'left'});tx(b,300,30,86,K.red,{al:'right'})});tick(905+(1-back(p))*-900,y,50,pr(t,t0+.22,.3))};
  if(c<1){g.save();g.globalAlpha=1-c;shop(540,1420,1.3*back(pr(t,A(31)-.15,.35)),'আপনার নাম',t);row(440,A(31),'দোকান','আপনার');row(640,A(32),'নাম','আপনার');row(840,A(32)+.85,'কাস্টমারও','আপনার');const q=pr(t,A(32)+.85,.5);if(q>0)[[200,GIRL],[540,{...MAN,top:'#6B3FE0'}],[880,{...GIRL,top:'#E59A00',scarf:'#6B3FE0'}]].forEach(([x,o],i)=>person(x,1800+(1-eo(q))*700,.82,{...o,mood:'joy',look:(1-i)*.5,ph:i},t));g.restore()}
  if(c>0){rays(540,900,t,'rgba(255,255,255,.34)');kt([['পেছনে'],['আছে']],450,150,t,A(33)-.05,{line:'#fff'});const L=IM.print,p=back(pr(t,A(33)+.45,.35)),lw=900;
   at(540,1010,back(pr(t,A(33)+.35,.35))*(1+.015*S(t*5)),0,()=>{sh('rgba(60,35,0,.45)',60,30,()=>ci(0,0,300,'#000'));g.save();g.beginPath();g.arc(0,0,285,0,7);g.clip();g.drawImage(IM.main,-285,-285,570,570);g.restore()});
   if(p>0)at(540,1490,p,0,()=>{sh('rgba(60,35,0,.3)',34,18,()=>rr(-490,-125,980,250,44,'#fff'));g.drawImage(L,-lw/2,-lw*L.height/L.width/2,lw,lw*L.height/L.width)});burst(540,1010,pr(t,A(33)+.5,1),28,760,12)}
 },
 function(u,t){ // write a comment
  bg('white',t); const c=pr(t,A(35)-.14,.35);
  kt(c>0?[['কমেন্টে'],['লিখুন',K.red]]:[['শুরু'],['করতে'],['চান?',K.red]],430,150,t,c>0?A(35)-.05:A(34)+.3);
  pic('set2',300-(1-back(pr(t,A(34)-.1,.4)))*800,1000-c*300+8*S(t*3),lerp(600,430,c),{r:-.05+.015*S(t*2)});pic('set1',775+(1-back(pr(t,A(34),.4)))*800,990-c*295+8*S(t*3+2),lerp(650,460,c),{r:.04+.015*S(t*2+1)});
  if(c<=0){person(540,1620,1.0,{...GIRL,mood:'joy',look:0,talk:0,arL:[-.9,-1.9+.15*S(t*9)],arR:[.9,1.9-.15*S(t*9)]},t)}
  else{const s=SEGM('আগ্রহী'),n=Math.ceil(pr(t,A(36)-.1,.5)*s.length),se=pr(t,Z(36)+.15,.3);
   at(540,1110+(1-back(c))*800,1,0,()=>{sh('rgba(60,35,0,.3)',44,24,()=>rr(-480,-170,960,400,44,'#fff'));ci(-390,-70,58,K.ink);tx('আ',-390,-46,68,K.gold);rr(-310,-130,750,120,60,'#F0F2F5');tx(n?s.slice(0,n).join('')+(se?'':Math.floor(t*4)%2?'|':''):'কমেন্ট লিখুন…',-262,-46,n?84:60,n?K.ink:'#8a8d91',{al:'left',w:n?700:600});at(330,130,(1+.03*S(t*9))*(1-.1*S(pr(t,Z(36)+.15,.25)*PI)),0,()=>{rr(-130,-58,260,116,30,K.blue);tx('পাঠান',0,24,66,'#fff')})});
   if(se>0){const f=pr(t,Z(36)+.3,.35);at(470,1445,back(f),0,()=>{sh('rgba(0,0,0,.2)',26,12,()=>rr(-400,-76,800,152,60,K.gold));ci(-310,0,54,K.ink);tx('আ',-310,24,64,K.gold);tx('আগ্রহী',-220,34,98,K.ink,{al:'left'});tick(300,0,46,pr(t,Z(36)+.6,.3))},cl(f*3))}}
  if(t>Z(36)+.75){const z=pr(t,Z(36)+.75,.35);at(540,1590,back(z),0,()=>{rr(-330,-52,660,104,26,K.ink);tx('silkzo.com',0,24,66,K.gold,{f:'PP',w:800})},cl(z*3))}
 }];
const BIG=[3,5,12];
function draw(t){t=cl(t,0,T[14]-.001);let i=13;while(t<T[i])i--;g.save();g.fillStyle='#fff';g.fillRect(0,0,W,H);
 const z=1.013+.012*S(t*1.3)+.07*(1-eo(pr(t-T[i],0,.28)))*(BIG.includes(i)?0:1);g.translate(W/2,H/2);g.scale(z,z);g.translate(-W/2,-H/2);sceneF[i](t-T[i],t);g.restore();
 for(let k=1;k<14;k++){const q=(t-T[k]+(BIG.includes(k)?.24:.13))/(BIG.includes(k)?.48:.26);if(q<=0||q>=1)continue;
  if(BIG.includes(k)){const e=q<.5?eo(q*2)*.5:.5+Math.pow(q*2-1,3)*.5,x=lerp(-2400,W+H*.5+400,e);band(x-60,2100,K.ink);band(x+120,1740,K.gold);band(x+1900,90,K.gold);if(q>.3&&q<.7)at(540,960,.8+.6*Math.abs(q-.5),0,()=>{ci(0,0,190,'#000');g.save();g.beginPath();g.arc(0,0,180,0,7);g.clip();g.drawImage(IM.main,-180,-180,360,360);g.restore()})}
  else{const d=k%2?1:-1,x=lerp(-900,W+H*.5+200,d>0?q:1-q);band(x,520,K.ink);band(x+560,70,K.gold);band(x-130,70,K.gold)}}
}
function frame(t){draw(t);return cv.toDataURL('image/jpeg',.93)}
