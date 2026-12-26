#!/usr/bin/env python3
# Dec 26 2026: makes the editor's own sound effects (no sound of anybody else) → public/edit/sfx/*.mp3 and js/sfxlist.js
import numpy as np, subprocess, os, json
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; R=np.random.default_rng(7); OUT='public/edit/sfx'; os.makedirs(OUT,exist_ok=True)
T=lambda d:np.arange(int(SR*d))/SR
def nz(d): return R.standard_normal(int(SR*d))
def filt(x,lo=None,hi=None,o=2):
    if lo and hi: s=butter(o,[lo/(SR/2),min(hi,SR/2-200)/(SR/2)],'band',output='sos')
    elif lo: s=butter(o,lo/(SR/2),'high',output='sos')
    else: s=butter(o,hi/(SR/2),'low',output='sos')
    return sosfilt(s,x)
def ph(f): return 2*np.pi*np.cumsum(f)/SR
def dec(d,k): return np.exp(-T(d)*k)
def env(d,a,r):
    t=T(d); return np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
def sweepn(d,f0,f1,shape=None,q=.5):
    # noise whose colour moves (overlap-add of band-passed blocks)
    n=nz(d); o=np.zeros_like(n); B=2048; w=np.hanning(B)
    for i in range(0,len(n)-B,B//2):
        k=i/len(n); f=f0*(f1/f0)**k; S=np.fft.rfft(n[i:i+B]*w); fr=np.fft.rfftfreq(B,1/SR)+1
        o[i:i+B]+=np.fft.irfft(S*np.exp(-(np.log(fr/f)/q)**2),B)*w
    return o*(shape if shape is not None else 1)
def verb(x,s=.6,w=.25):
    ir=nz(s)*dec(s,6/s); ir=filt(ir,200,6000); y=fftconvolve(x,ir); y/=np.abs(y).max()+1e-9; z=np.concatenate([x/ (np.abs(x).max()+1e-9),np.zeros(len(ir)-1)]); return z*(1-w)+y*w
def add(L,d):
    o=np.zeros(int(SR*d))
    for s,x in L:
        i=int(s*SR); n=min(len(x),len(o)-i)
        if n>0:o[i:i+n]+=x[:n]
    return o
def tone(f,d,k,h=(1,)): t=T(d); return sum(a*np.sin(2*np.pi*f*(i+1)*t) for i,a in enumerate(h))*np.exp(-t*k)
def bell(f,d,k): t=T(d); return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*k*m**.6) for m,a in((1,1),(2.0,.5),(2.76,.35),(5.4,.2)))
def sq(f,d,k=0): t=T(d); return np.sign(np.sin(2*np.pi*f*t))*np.exp(-t*k)
def saw(f): return 2*((np.cumsum(f)/SR)%1)-1
bump=lambda d,p=.5:np.interp(T(d)/d,[0,p,1],[0,1,0])**1.6
S=[]
def s(k,n,c,x,pop=0): S.append((k,n,c,x,pop))
# whoosh
s('whoosh_soft','Soft whoosh','Whoosh',sweepn(.8,300,2600,bump(.8)),1); s('whoosh_fast','Fast whoosh','Whoosh',sweepn(.38,700,5200,bump(.38,.6)),1); s('whoosh_deep','Deep whoosh','Whoosh',sweepn(1.3,90,900,bump(1.3,.55))+.4*sweepn(1.3,300,2500,bump(1.3)))
s('whoosh_back','Reverse whoosh','Whoosh',sweepn(1.1,4500,350,np.linspace(0,1,int(SR*1.1))**2.4)); s('swish','Swish','Whoosh',sweepn(.25,2500,8500,bump(.25,.4))); s('double_swish','Double swish','Whoosh',add([(0,sweepn(.24,2000,7000,bump(.24))),(.2,sweepn(.28,2500,9000,bump(.28)))],.5)); s('air_pass','Air pass','Whoosh',sweepn(1.8,250,1300,bump(1.8,.5),.8))
# ding
s('ding','Ding','Ding',bell(1318,1.6,3.2),1); s('success','Success','Ding',add([(0,bell(784,1,4)),(.11,bell(988,1,4)),(.22,bell(1318,1.5,3))],1.7),1); s('notify','Notification','Ding',add([(0,bell(1175,.7,6)),(.13,bell(1568,.9,5))],1.1),1); s('order_bell','Order bell','Ding',add([(0,bell(2093,1.2,3.5)),(.16,bell(2093,1.6,3))],1.8)); s('doorbell','Door bell','Ding',add([(0,bell(659,1.6,2.5)),(.55,bell(523,2,2.2))],2.4)); s('sparkle','Sparkle','Ding',add([(i*.055,bell(1568*2**(R.choice([0,2,4,7,9,12])/12),.7,7)*.7) for i in range(14)],1.5),1)
# click / camera
s('click','Click','Click',filt(nz(.05)*dec(.05,120),1500,9000)); s('pop','Pop','Click',np.sin(ph(np.linspace(950,170,int(SR*.12))))*dec(.12,26),1); s('bubble','Bubble','Click',np.sin(ph(np.linspace(260,1150,int(SR*.15))))*bump(.15,.3)); s('typing','Typing','Click',add([(i*.105+R.random()*.045,filt(nz(.045)*dec(.045,110),900,7000)*(.6+R.random()*.4)) for i in range(18)],2.1)); s('switch','Switch','Click',add([(0,filt(nz(.03)*dec(.03,160),2000,9000)),(.07,filt(nz(.05)*dec(.05,100),700,5000))],.16)); s('camera','Camera shutter','Click',add([(0,filt(nz(.05)*dec(.05,90),1200,8000)),(.085,filt(nz(.09)*dec(.09,55),700,6000)),(.09,tone(180,.06,60)*.4)],.25),1)
# funny
b=lambda f0,f1,d,wob=0,wr=12:saw(np.linspace(f0,f1,int(SR*d))*(1+wob*np.sin(2*np.pi*wr*T(d))))
s('boing','Boing','Funny',np.sin(ph(260+190*np.sin(2*np.pi*(13-7*T(1)) *T(1))*np.exp(-T(1)*2.6)))*dec(1,3.4),1); s('sad_horn','Sad trombone','Funny',add([(i*.36,filt(b(f,f*.985 if i<3 else f*.86,d,.012 if i<3 else .03,6),120,1700)*env(d,.03,.08)) for i,(f,d) in enumerate([(233,.34),(220,.34),(208,.34),(196,1.1)])],2.3),1); s('slide_up','Slide whistle up','Funny',np.sin(ph(np.geomspace(420,1900,int(SR*.7))*(1+.012*np.sin(2*np.pi*7*T(.7)))))*env(.7,.04,.06)); s('slide_down','Slide whistle down','Funny',np.sin(ph(np.geomspace(1900,330,int(SR*.9))*(1+.012*np.sin(2*np.pi*7*T(.9)))))*env(.9,.04,.1)); s('squeak','Squeak','Funny',np.sin(ph(1300+500*np.sin(2*np.pi*4.5*T(.3))))*env(.3,.01,.06)); s('honk','Honk','Funny',add([(0,filt(b(311,300,.2),250,2600)*env(.2,.01,.04)),(.26,filt(b(311,290,.34),250,2600)*env(.34,.01,.06))],.64)); s('quack','Quack','Funny',add([(i*.27,filt(b(270,185,.17,.05,30),600,2400)*env(.17,.012,.05)) for i in range(3)],.75),1); s('drum_joke','Joke drum','Funny',add([(0,tone(190,.18,22)+.4*filt(nz(.18)*dec(.18,25),900,7000)),(.17,tone(150,.2,18)+.3*filt(nz(.2)*dec(.2,25),800,6000)),(.42,filt(nz(1.1)*dec(1.1,4.5),5200))],1.5),1)
# cartoon
s('run_feet','Cartoon run','Cartoon',add([(i*.075,tone(300+90*(i%2),.06,55)+.2*filt(nz(.06)*dec(.06,70),1500,6000)) for i in range(17)],1.35)); s('spring','Spring','Cartoon',np.sin(ph(420*(1+.5*np.sin(2*np.pi*24*T(.8)))*np.exp(-T(.8)*.6)))*dec(.8,4)); s('stars_head','Dizzy stars','Cartoon',add([(i*.13,bell(1800+500*np.sin(i*1.9),.4,9)*.7) for i in range(12)],1.9)); s('gulp','Gulp','Cartoon',np.sin(ph(np.concatenate([np.linspace(320,120,int(SR*.12)),np.linspace(120,420,int(SR*.1))])))*env(int(SR*.12)/SR+int(SR*.1)/SR,.01,.03)); s('zip','Zip','Cartoon',np.sin(ph(np.geomspace(300,3600,int(SR*.22))))*bump(.22,.7)); s('splat','Splat','Cartoon',filt(nz(.35)*dec(.35,14),150,1800)+.7*np.sin(ph(np.linspace(260,60,int(SR*.35))))*dec(.35,13))
# game
s('coin','Coin','Game',add([(0,sq(988,.08)*.5),(.08,sq(1319,.45,7)*.5)],.55),1); s('level_up','Level up','Game',add([(i*.085,sq(f,.12 if i<5 else .5,3 if i<5 else 5)*.4) for i,f in enumerate([523,659,784,1047,1319,1568])],1),1); s('game_over','Game over','Game',add([(i*.2,sq(f,.19 if i<3 else .7,2 if i<3 else 4)*.4) for i,f in enumerate([523,494,466,392])],1.35)); s('jump','Jump','Game',np.sign(np.sin(ph(np.geomspace(220,880,int(SR*.22)))))*dec(.22,6)*.4); s('laser','Laser','Game',np.sign(np.sin(ph(np.geomspace(2600,180,int(SR*.3)))))*dec(.3,8)*.4); s('wrong','Wrong answer','Game',add([(0,filt(b(155,155,.22)+b(164,164,.22),90,2200)*env(.22,.01,.03)),(.28,filt(b(146,146,.5)+b(155,155,.5),90,2200)*env(.5,.01,.08))],.8),1); s('right','Right answer','Game',add([(0,bell(1047,.6,6)),(.12,bell(1319,.6,6)),(.24,bell(1568,1.1,4))],1.3))
# cinema
s('boom','Boom','Cinema',verb(np.sin(ph(np.geomspace(120,30,int(SR*1.6))))*dec(1.6,2.4)+.35*filt(nz(1.6)*dec(1.6,9),None,900),1.2,.3),1); s('impact','Trailer hit','Cinema',verb(np.sin(ph(np.geomspace(85,34,int(SR*1.3))))*dec(1.3,2.6)+.5*filt(nz(1.3)*dec(1.3,12),60,3500)+.18*sum(tone(f,1.3,3.5) for f in(311,466,622)),1.8,.42),1); s('riser','Riser','Cinema',sweepn(2.6,200,7000,np.linspace(0,1,int(SR*2.6))**2)+.18*saw(np.geomspace(110,880,int(SR*2.6)))*np.linspace(0,1,int(SR*2.6))**2,1); s('braam','Deep horn','Cinema',verb(filt(sum(saw(np.full(int(SR*2),f)) for f in(55,55.4,82.6,110.3)),50,900)*env(2,.05,1),1.4,.3)); s('suspense','Suspense','Cinema',filt(sum(saw(np.full(int(SR*3.2),f)*(1+.004*np.sin(2*np.pi*5*T(3.2)))) for f in(220,233,311)),180,1800)*np.linspace(.1,1,int(SR*3.2))*env(3.2,.4,.15)); s('clock','Clock ticking','Cinema',add([(i*.5,filt(nz(.03)*dec(.03,170),1800 if i%2 else 2600,9000)+.2*tone(2100 if i%2 else 2700,.03,120)) for i in range(8)],4)); s('heartbeat','Heartbeat','Cinema',add([(i*.85+j*.24,np.sin(ph(np.geomspace(85,42,int(SR*.2))))*dec(.2,14)*(1-.3*j)) for i in range(4) for j in range(2)],3.3))
# people / nature / money
def clap(d,rate,a):
    L=[]
    for _ in range(int(d*rate)): L.append((R.random()*d,filt(nz(.05)*dec(.05,75),800+R.random()*700,3000+R.random()*3500)*(.3+R.random()*.7)))
    x=add(L,d+.1); return x*np.interp(np.arange(len(x))/SR,[0,a,d*.65,d+.1],[0,1,1,0])
s('applause','Applause','Cheers',verb(clap(3.4,170,.4),.7,.2),1); s('few_claps','Small claps','Cheers',verb(clap(2,14,.1),.4,.2)); s('drum_roll','Drum roll','Cheers',add([(i*.034,(filt(nz(.05)*dec(.05,55),300,6500)+.4*tone(185,.05,45))*(.35+.65*i/62)) for i in range(62)]+[(2.12,filt(nz(1.2)*dec(1.2,3.6),4200)+tone(110,1.2,6))],3.3),1); s('ta_da','Ta-da','Cheers',verb(add([(0,sum(filt(b(f,f,.16),150,3600) for f in(262,330,392))*env(.16,.01,.04)),(.2,sum(filt(b(f,f,1.1,.006,6),150,3800) for f in(349,440,523,698))*env(1.1,.02,.5))],1.4),.7,.25),1)
s('rain','Rain','Nature',(filt(nz(5),900,9000)*.5+add([(R.random()*4.9,filt(nz(.02)*dec(.02,200),2500,10000)*R.random()) for _ in range(420)],5))*env(5,.6,.8)); s('wind','Wind','Nature',filt(nz(5),180,900)*(.55+.45*np.sin(2*np.pi*.33*T(5)+1))*env(5,.8,1)); s('birds','Birds','Nature',add([(q+i*.11,np.sin(ph(3300+1100*np.sin(2*np.pi*(9+i)*T(.09)+i)))*bump(.09)) for q in(0,.9,1.7,2.9) for i in range(5)],3.8)); s('thunder','Thunder','Nature',verb(filt(nz(3.2)*np.interp(T(3.2),[0,.06,.4,.6,3.2],[0,1,.45,.7,0])**1.4,None,420),1.6,.35)); s('water_drop','Water drop','Nature',verb(np.sin(ph(np.concatenate([np.geomspace(900,420,int(SR*.03)),np.geomspace(420,1500,int(SR*.07))])))*bump((int(SR*.03)+int(SR*.07))/SR,.3),.5,.3)); s('fire','Fire','Nature',(filt(nz(4),80,700)*.35+add([(R.random()*3.9,filt(nz(.03)*dec(.03,140),1000,8000)*R.random()**2*2) for _ in range(150)],4))*env(4,.4,.6))
s('cash','Cash register','Shop',add([(0,filt(nz(.06)*dec(.06,70),900,7000)),(.1,filt(nz(.05)*dec(.05,80),900,7000)),(.2,bell(1865,1.3,3.6)),(.23,bell(2349,1.2,4)*.6)],1.6),1); s('coins_fall','Coins falling','Shop',add([(.02+i*.06+R.random()*.04,bell(2600+R.random()*2300,.3,14)*(.5+R.random()*.5)) for i in range(16)],1.4)); s('door_open','Shop door','Shop',add([(0,bell(1397,.9,4)),(.1,bell(1760,1,4)),(.24,bell(1397,1.1,4)*.7)],1.5)); s('scan','Scan beep','Shop',np.sin(2*np.pi*1950*T(.13))*env(.13,.004,.01))
rows=[]
for k,n,c,x,p in S:
    x=np.nan_to_num(x); x=x-x.mean(); f=int(.004*SR); x[:f]*=np.linspace(0,1,f); x[-f*3:]*=np.linspace(1,0,f*3); x=x/np.abs(x).max()*.86; r=np.sqrt((x**2).mean())
    if r>.24: x*=.24/r
    raw=(x*32767).astype('<i2').tobytes(); subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',f'{OUT}/{k}.mp3'],input=raw,check=True); rows.append([k,n,c,round(len(x)/SR,1),p])
open('public/edit/js/sfxlist.js','w').write('// 🔒 Dec 26 2026. The editor\'s own sound effects, made by our own program (docs/tools/sfx-maker.py): free for every video. [file, name, kind, seconds, trending]\nexport const SFXLIST = '+json.dumps(rows,ensure_ascii=False).replace('], [','],\n  [')+';\n')
print(len(rows),{r[2] for r in rows})
