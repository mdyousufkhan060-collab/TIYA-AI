const T=[0,4.6,10.6,16.8,22.6,29.2,34.2,39.4];
const K={ink:'#111',gold:'#FFC21A',deep:'#E59A00',pale:'#FFF6DC',red:'#E5282F',grn:'#12A150',white:'#fff'};
const SEG=[...new Intl.Segmenter('bn').segment('আপনার-নাম.com')].map(x=>x.segment);
async function ready(){await Promise.all([F(40),F(40,600),F(40,800,'PP'),F(40,700,'PP'),F(40,600,'PP')].map(f=>document.fonts.load(f,'কA')));
 await Promise.all(['main','print','footer','polo','jeans','set1','tee','panj','set2','box','set3','facebook','messenger'].map(n=>new Promise((r,j)=>{const i=new Image;i.onload=r;i.onerror=j;i.src='a/'+n+'.png';IM[n]=i})));return 'ok '+T[7]}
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
const sceneF=[
 function(u,t){ // hook
  bg('gold',t); const out=pr(u,2.55,.5);
  const S0=[[232,1372,290,'tee',0],[848,1372,290,'tee',.18],[540,1352,300,'panj',.36],[232,1000,290,'tee',.62],[848,1000,290,'tee',.76],[540,978,300,'panj',.92]];
  const bd=back(pr(u,0,.35));[1140,1512].forEach(y=>at(540,y+(1-bd)*500,1,0,()=>{sh('rgba(60,35,0,.35)',26,18,()=>rr(-505,0,1010,40,8,'#fff'));g.fillStyle='rgba(0,0,0,.10)';g.fillRect(-505,28,1010,12)}));[-1,1].forEach(q=>{g.fillStyle='#fff';g.fillRect(540+q*492-13,760+(1-bd)*900,26,860)});
  S0.forEach((q,i)=>{const p=pr(u,.15+q[4],.38);if(!p)return;const y=q[1]-(1-p*p)*1500,sq=p==1?1+.05*S(cl(pr(u,.53+q[4],.25))*PI):1,d=i%2?1:-1,e=out*out;pic(q[3],q[0]+e*d*1100,y+e*(-300+i*90),q[2],{s:sq,r:e*d*1.4+.02*S(t*3+i)})});
  kt([['নিজের',K.ink],['কাপড়ের',K.ink],['ব্যবসা',K.red]],420,112,u,.05,{line:'#fff'});
  const x=pr(u,1.75,.35); if(x>0&&out<1){at(540,1130,lerp(2.6,1,eo(x)),-.08,()=>{ln([[-330,-330],[330,330]],'#fff',96);ln([[330,-330],[-330,330]],'#fff',96);ln([[-330,-330],[330,330]],K.red,62);ln([[330,-330],[-330,330]],K.red,62)},cl(x*2)*(1-out))}
  if(u>2.6){const p=pr(u,2.75,.4);at(540,770,back(p),0,()=>{sh('rgba(60,35,0,.3)',40,22,()=>rr(-480,-235,960,500,40,'#fff'));},cl(p*3));
   kt([['একটা',K.ink],['কাপড়ও',K.red]],730,150,u,2.85,{max:820});kt([['কিনে',K.ink],['রাখতে',K.ink],['হবে',K.ink],['না!',K.red]],920,128,u,3.05,{max:850});}
 },
 function(u,t){ // new clothes
  const L=[['polo','পোলো','POLO',760],['tee','টি-শার্ট','T-SHIRT',820],['set1','হুডি','HOODIE',1010],['jeans','জিন্স','JEANS',860],['panj','পাঞ্জাবি','PANJABI',760]],d=1.1,i=cl(Math.floor(u/d),0,4),v=u-i*d; bg(i%2?'gold':'white',t);
  g.save();g.globalAlpha=.9;for(let k=0;k<4;k++){const q=(k%2?1:-1);g.save();g.beginPath();g.rect(0,560+k*245,W,245);g.clip();tx(L[i][2]+'  '+L[i][2]+'  '+L[i][2],W/2+q*(t*150%600-300),770+k*245,220,i%2?'rgba(255,255,255,.42)':'rgba(255,194,26,.26)',{f:'PP',w:800});g.restore()}g.restore();
  const p=back(pr(v,0,.38)),o=pr(v,d-.16,.16); const dir=i%2?1:-1;
  pic(L[i][0],540+(1-p)*dir*900-o*o*dir*700,1030+12*S(t*5),L[i][3],{s:.92+.16*pr(v,0,d),r:(1-p)*dir*.5+.035*S(t*2.4)});
  kt([['Silkzo-র'],['নতুন'],['পোশাক'],['আসছে',K.red]],370,104,u,.05,{line:i%2?'#fff':undefined});
  plate(L[i][1],1515,112,pr(v,.12,.3),K.ink,K.gold,540,-.02);
  for(let k=0;k<5;k++)rr(540-190+k*80,1655,60,14,7,k<=i?K.ink:'rgba(0,0,0,.18)');
 },
 function(u,t){ // own website
  bg('white',t);
  kt([['শুধু'],['একটা'],['ওয়েবসাইট',K.red],['নিন']],350,104,u,.05); kt([['নিজের',K.white],['নামে',K.white]],0,1,u,99);
  plate('আপনার নিজের নামে',475,64,pr(u,.7,.35),K.gold,K.ink);
  const p=back(pr(u,.15,.5)),px=540,py=1075+(1-p)*1000,w=620,h=1010;
  at(px,py,1,.012*S(t*2),()=>{sh('rgba(60,35,0,.4)',60,34,()=>rr(-w/2-18,-h/2-18,w+36,h+36,64,'#111'));g.save();g.beginPath();g.roundRect(-w/2,-h/2,w,h,48);g.clip();g.fillStyle='#fff';g.fillRect(-w/2,-h/2,w,h);
   g.fillStyle='#F1F1F1';g.fillRect(-w/2,-h/2,w,92);rr(-w/2+28,-h/2+20,w-56,54,27,'#fff','#ddd',2);
   const s=SEG,n=Math.floor(cl(pr(u,.6,1))*s.length);ci(-w/2+62,-h/2+47,9,K.grn);tx(s.slice(0,n).join('')+(u<1.9&&Math.floor(t*4)%2?'|':''),-w/2+88,-h/2+58,31,'#222',{al:'left',w:600});
   const hp=pr(u,1.35,.4);if(hp>0){g.fillStyle='#111';g.fillRect(-w/2,-h/2+92,w*eo(hp),118);if(hp>.6)tx('আপনার দোকান',0,-h/2+170,58,K.gold)}
   for(let i=0;i<6;i++){const a=pr(u,1.5+i*.06,.25);if(a>0){const x=-w/2+22+(i%2)*298,y=-h/2+230+Math.floor(i/2)*258;at(x+139,y+120,.8+.2*back(a),0,()=>{rr(-139,-120,278,240,18,'#FFF6DC','#F3DFA4',2)},a)}}
   g.restore()});
  const N=['polo','tee','set1','jeans','panj','set2'],Z=[190,210,250,220,180,240];
  const bx=pr(u,1.5,.4),bo=pr(u,5.1,.4); 
  for(let i=0;i<6;i++){const a=pr(u,2.05+i*.42,.55);if(a<=0)continue;const e=eio(a),x=-w/2+22+(i%2)*298+139+px,y=-h/2+230+Math.floor(i/2)*258+120+py;pic(N[i],lerp(870,x,e),lerp(1500,y,e)-S(e*PI)*330,lerp(150,Z[i],e),{r:(1-e)*2.2,sh:a<1?1:0,s:a==1?1+.12*S(pr(u,2.6+i*.42,.25)*PI):1})}
  if(bx>0)pic('box',870+bo*400,1560,340,{s:back(bx)*(1+.05*Math.max(0,S((u-2.05)/.42*2*PI))*(u<4.7&&u>2?1:0)),r:.06});
  plate('সব পোশাক আপনার ওয়েবসাইটে',1690,60,pr(u,4.4,.35),K.ink,K.gold,W/2);
 },
 function(u,t){ // your job
  bg('gold',t); kt([['আপনার'],['কাজ'],['শুধু'],['এটুকু',K.red]],370,118,u,.05,{line:'#fff'});
  const card=(y,p,n,s,dr)=>{if(p<=0)return;at(540+(1-back(p))*(n=='১'?-900:900),y,1,0,()=>{sh('rgba(60,35,0,.28)',34,18,()=>rr(-470,-105,940,210,30,'#fff'));ci(-370,0,68,K.ink);tx(n,-370,26,84,K.gold);tx(s,-265,28,86,K.ink,{al:'left'});dr()},1)};
  card(570,pr(u,.55,.45),'১','কাস্টমার আনুন',()=>{});card(810,pr(u,1.05,.45),'২','বিক্রি করুন',()=>{});
  const b=(x,y,w,h,c,p,fn)=>{if(p<=0)return;at(x,y,back(p),0,()=>{sh('rgba(60,35,0,.25)',24,12,()=>rr(-w/2,-h/2,w,h,34,c));fn()},cl(p*3))};
  b(375,1110,630,250,'#fff',pr(u,1.75,.35),()=>{rr(-292,-102,204,204,20,K.pale);pic('polo',-190,0,150,{sh:0,r:.05*S(t*3)});tx('ভাই, এই পোলোটা',-62,-14,48,K.ink,{al:'left',w:600});tx('কি আছে?',-62,52,48,K.ink,{al:'left',w:600})});
  if(u>2.45&&u<2.95)b(870,1340,190,96,K.ink,pr(u,2.45,.2),()=>{for(let i=0;i<3;i++)ci(-40+i*40,-8*Math.max(0,S(t*12-i)),11,K.gold)});
  b(700,1345,640,130,K.ink,pr(u,2.95,.35),()=>tx('জি আছে, অর্ডার দিন',0,20,58,'#fff'));
  const o=pr(u,3.75,.4);if(o>0){at(540,1555,back(o)*(1+.02*S(t*9)),0,()=>{sh('rgba(0,70,30,.35)',34,18,()=>rr(-420,-88,840,176,36,K.grn));tx('নতুন অর্ডার এসেছে!',50,28,80,'#fff');at(-345,0,1,.25*S(t*22)*(1-pr(u,3.9,1)),()=>{pa('M0,-40 C26,-40 30,-14 32,14 L42,26 L-42,26 L-32,14 C-30,-14 -26,-40 0,-40Z','#fff');ci(0,34,10,'#fff')})});
   for(let i=0;i<30;i++){const q=pr(u,3.8,1.6);const an=rnd(i)*6.28,d=eo(q)*(300+600*rnd(i+7));at(540+C(an)*d,1500+S(an)*d*.8+q*q*300,1,q*9*rnd(i),()=>rr(-12,-8,24,16,3,[K.red,'#fff',K.ink,K.grn][i%4]),1-q)}}
 },
 function(u,t){ // the rest is ours
  bg('white',t); kt([['বাকি'],['সব'],['আমাদের',K.red]],370,136,u,.05);
  const A=.55,D=1.75; const st=u<A+D?0:u<A+2*D?1:2, v=u-A-st*D;
  if(st==0&&v>0){const p=back(pr(v,0,.45)),o=pr(v,D-.25,.25);pic('set2',540-o*o*1100,930+10*S(t*5),900,{s:p,r:.03*S(t*2.5)})}
  if(st==1){const sq=pr(v,.72,.3),bp=pr(v,0,.35);const f=pr(v,.25,.5);if(f<1)pic('tee',lerp(-220,540,eo(f)),lerp(900,960,f)-S(f*PI)*330,420*(1-.5*f),{r:-1.2*(1-f)});const o=pr(v,D-.25,.25);pic('box',540+o*o*1200,960,660,{s:back(bp)*(1+.09*S(sq*PI)),r:-.04+.03*S(t*3)});if(sq>0)for(let i=0;i<12;i++){const an=i/12*6.28,d=380+eo(sq)*160;star(540+C(an)*d,960+S(an)*d,34*(1-pr(v,.9,.5)),K.gold)}}
  if(st==2){const e=eo(pr(v,0,.7)),o=pr(v,2.1,.6),x=lerp(-700,540,e)+o*o*1500,y=960+5*S(t*26);
   g.fillStyle='#2A2A2A';g.fillRect(0,1190,W,70);for(let i=-1;i<8;i++){rr(i*180-(t*900%180),1220,100,10,5,K.gold)}
   for(let i=0;i<6;i++){const q=(t*3+i*.37)%1;rr(x-520-q*260,860+i*52,150*(1-q),9,4,'rgba(229,154,0,'+(.7*(1-q))+')')}
   at(x,y,1.12,0,()=>{sh('rgba(60,35,0,.35)',40,20,()=>{rr(-400,-230,560,410,26,'#141414');pa('M170,-120 L300,-120 Q330,-120 345,-90 L392,20 Q400,36 400,56 L400,180 L170,180Z',K.gold)});g.save();g.beginPath();g.roundRect(-400,-230,560,410,26);g.clip();pa('M-400,180 L160,-60 L160,-10 L-290,180Z',K.gold);pa('M-250,180 L160,10 L160,40 L-180,180Z','#fff');g.restore();const f=IM.footer,fw=330;g.drawImage(f,-290,-205,fw,fw*f.height/f.width);
    pa('M205,-90 L292,-90 L336,14 L205,14Z','#DFF3FF');rr(376,80,26,34,8,'#fff');[-250,265].forEach(q=>{ci(q,186,66,'#0c0c0c');ci(q,186,32,'#ddd');at(q,186,1,t*16,()=>{ln([[-24,0],[24,0]],'#777',9);ln([[0,-24],[0,24]],'#777',9)})})})}
  const N=['পোশাক আমাদের','প্যাকিং আমাদের','কুরিয়ার আমাদের'];
  N.forEach((s,i)=>{const p=pr(u,A+i*D+.12,.4);if(p<=0)return;const y=1395+i*122,on=st==i;at(540+(1-back(p))*-900,y,on?1.04:1,0,()=>{sh('rgba(60,35,0,.22)',20,10,()=>rr(-400,-54,800,108,24,on?K.gold:'#fff'));tx(s,-245,24,70,K.ink,{al:'left'})});tick(218+(1-back(p))*-900,y,36,pr(u,A+i*D+.45,.35))});
 },
 function(u,t){ // message the page
  bg('gold',t); kt([['এই'],['ব্যবসাটা'],['করতে'],['চান?',K.red]],380,112,u,.05,{line:'#fff'});
  const p=back(pr(u,.35,.5));at(540,870+(1-p)*900,1,0,()=>{sh('rgba(60,35,0,.32)',50,28,()=>rr(-450,-330,900,720,44,'#fff'));g.save();g.beginPath();g.roundRect(-450,-330,900,300,[44,44,0,0]);g.clip();g.fillStyle='#111';g.fillRect(-450,-330,900,300);const q=IM.set1;pic('set1',210,-160,420,{sh:0});pic('tee',-250,-120,300,{sh:0});g.restore();
   ci(-290,0,122,'#fff');g.save();g.beginPath();g.arc(-290,0,110,0,7);g.clip();g.drawImage(IM.main,-400,-110,220,220);g.restore();tx('Silkzo',-140,70,92,K.ink,{al:'left',f:'PP',w:800});tx('facebook.com/silkzo.official',-400,185,41,'#555',{al:'left',f:'PP',w:600});
   const pu=1+.035*S(t*8)-.08*S(pr(u,1.75,.3)*PI);at(0,298,pu,0,()=>{rr(-400,-62,800,124,30,'#0A7CFF');g.drawImage(IM.messenger,-255,-40,80,80);tx('মেসেজ দিন',50,24,74,'#fff')});
   const r=pr(u,1.75,.6);if(r>0&&r<1)ci(0,298,60+r*330,null,'rgba(10,124,255,'+(1-r)*.8+')',16)});
  const m=pr(u,2.35,.4);if(m>0)at(620,1430,back(m),0,()=>{sh('rgba(0,40,110,.3)',30,16,()=>rr(-420,-80,840,160,[60,60,14,60],'#0A7CFF'));tx('আমিও বিক্রি করতে চাই',0,25,72,'#fff')},cl(m*3));
  plate('আজই মেসেজ দিন',1625,70,pr(u,3.1,.35),K.ink,K.gold);
 },
 function(u,t){ // end
  bg('white',t);
  const a=back(pr(u,.1,.5)),b=back(pr(u,.25,.5));pic('set2',300-(1-a)*800,1120+8*S(t*3),600,{r:-.05+.015*S(t*2)});pic('set1',775+(1-b)*800,1105+8*S(t*3+2),650,{r:.04+.015*S(t*2+1)});
  const L=IM.print,p=back(pr(u,.3,.5)),lw=860;at(540,440,p*(1+.012*S(t*3)),0,()=>g.drawImage(L,-lw/2,-lw*L.height/L.width/2,lw,lw*L.height/L.width),cl(p*2));
  kt([['নতুন',K.ink],['পোশাক,',K.ink],['খুব',K.red],['শিগগির',K.red]],735,112,u,.7);
  plate('পেজের সাথেই থাকুন',1478,80,pr(u,1.5,.35),K.ink,K.gold);
  const q=pr(u,1.9,.4);if(q>0)at(540,1622,back(q),0,()=>{sh('rgba(60,35,0,.22)',22,10,()=>rr(-480,-58,960,116,26,'#fff'));g.drawImage(IM.facebook,-450,-36,72,72);tx('silkzo.official',-360,17,46,K.ink,{al:'left',f:'PP',w:700});ln([[62,-30],[62,30]],'#ddd',4);tx('silkzo.com',285,17,52,K.deep,{f:'PP',w:800})},cl(q*3));
 }];
function draw(t){t=cl(t,0,T[7]-.001);let i=6;while(t<T[i])i--;g.save();g.fillStyle='#fff';g.fillRect(0,0,W,H);
 const z=1.013+.012*Math.sin(t*1.3);g.translate(W/2,H/2);g.scale(z,z);g.translate(-W/2,-H/2);sceneF[i](t-T[i],t);g.restore();
 for(let k=1;k<7;k++){const q=(t-T[k]+.24)/.48;if(q>0&&q<1){const e=q<.5?eo(q*2)*.5:.5+Math.pow(q*2-1,3)*.5,x=lerp(-2400,W+H*.5+200+200,e);band(x-60,2100,K.ink);band(x+120,1740,K.gold);band(x+1900,90,K.gold);if(q>.3&&q<.7){const L=IM.main;at(540,960,.8+.6*Math.abs(q-.5),0,()=>{ci(0,0,190,'#000');g.save();g.beginPath();g.arc(0,0,180,0,7);g.clip();g.drawImage(L,-180,-180,360,360);g.restore()})}}}
}
function frame(t){draw(t);return cv.toDataURL('image/jpeg',.93)}
