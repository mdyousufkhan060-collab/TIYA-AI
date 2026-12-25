# Own music for the editor's templates. Notes are written here; instruments = FluidR3 (MIT) + drums made with numpy.
import numpy as np, tinysoundfont as ts, subprocess, sys, zlib
SR=44100; SF='/tmp/fsf/SF3/FluidR3.sf3'
rng=np.random.default_rng(7)
NOTE={n:i for i,n in enumerate(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])}
def chord(key,deg,minor,sev=False):
    sc=[0,2,3,5,7,8,10] if minor else [0,2,4,5,7,9,11]
    f=lambda k:key+sc[k%7]+12*(k//7)
    return [f(deg),f(deg+2),f(deg+4)]+([f(deg+6)] if sev else [])
def scale(key,minor,k,penta=False):
    sc=([0,3,5,7,10] if minor else [0,2,4,7,9]) if penta else ([0,2,3,5,7,8,10] if minor else [0,2,4,5,7,9,11])
    return key+sc[k%len(sc)]+12*(k//len(sc))
# ---- drums ----
def env(n,d): return np.exp(-np.arange(n)/SR/d)
def kick(d=.32,f0=150,f1=46,p=1): n=int(SR*d*2); f=f1+(f0-f1)*np.exp(-np.arange(n)/SR/.035); return np.tanh(1.6*np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,d*.55))*p
def b808(f,d=.7): n=int(SR*d); g=f*(1+1.2*np.exp(-np.arange(n)/SR/.02)); return np.tanh(2.6*np.sin(2*np.pi*np.cumsum(g)/SR)*np.minimum(1,(n-np.arange(n))/2500)*np.exp(-np.arange(n)/SR/(d*1.1)))*.75
def hp(x,k=.92): y=np.empty_like(x); y[0]=x[0]; y[1:]=x[1:]-k*x[:-1]; return y
def hat(d=.03): n=int(SR*d*5); return hp(hp(rng.standard_normal(n)))*env(n,d)*.22
def snare(d=.12): n=int(SR*d*5); return (hp(rng.standard_normal(n),.6)*env(n,d)*.42+np.sin(2*np.pi*190*np.arange(n)/SR)*env(n,.06)*.5)
def clap(): 
    n=int(SR*.4); x=hp(rng.standard_normal(n),.7); e=np.zeros(n)
    for t in(0,.011,.023): i=int(t*SR); e[i:]+=np.exp(-np.arange(n-i)/SR/(.007 if t<.02 else .09))
    return x*e*.34
def shaker(): n=int(SR*.07); return hp(rng.standard_normal(n))*np.hanning(n)*.13
def cow(f): n=int(SR*.35); t=np.arange(n)/SR; return (np.sign(np.sin(2*np.pi*f*t))+np.sign(np.sin(2*np.pi*f*1.482*t)))*env(n,.11)*.13
def riser(d): n=int(SR*d); x=rng.standard_normal(n); a=np.linspace(0,1,n); y=np.cumsum(x*.05); y=x*(a**2)*.2; return hp(y,.5)
def crash(): n=int(SR*2.2); return hp(rng.standard_normal(n),.8)*env(n,.55)*.24
def tom(f): n=int(SR*.6); g=f*(1+.5*np.exp(-np.arange(n)/SR/.05)); return np.sin(2*np.pi*np.cumsum(g)/SR)*env(n,.16)
def tabla(k): 
    if k=='na': n=int(SR*.3); t=np.arange(n)/SR; return (np.sin(2*np.pi*392*t)+.5*np.sin(2*np.pi*784*t)+.3*np.sin(2*np.pi*1176*t))*env(n,.07)*.38
    n=int(SR*.55); g=88+34*(1-np.exp(-np.arange(n)/SR/.12)); return np.sin(2*np.pi*np.cumsum(g)/SR)*env(n,.2)*.9
class Song:
    def __init__(s,bpm,bars,swing=0): s.b=60/bpm; s.bars=bars; s.len=bars*4*s.b; s.N=int((s.len+3)*SR); s.ev=[]; s.dr=np.zeros((s.N,2)); s.kicks=[]; s.sw=swing; s.ch={}
    def t(s,bar,beat): 
        q=beat*2; 
        if s.sw and abs(q-round(q))<.01 and round(q)%2==1: beat+=s.sw
        return (bar*4+beat)*s.b
    def n(s,inst,bar,beat,note,dur,vel=.7): s.ev.append((s.t(bar,beat)+rng.uniform(0,.006),inst,int(note),dur*s.b,vel))
    def d(s,x,bar,beat,g=1,pan=0):
        i=int(s.t(bar,beat)*SR); x=x[:max(0,s.N-i)]; s.dr[i:i+len(x),0]+=x*g*(1-max(0,pan)); s.dr[i:i+len(x),1]+=x*g*(1+min(0,pan))
    def k(s,bar,beat,g=1,**kw): s.kicks.append(s.t(bar,beat)); s.d(kick(**kw),bar,beat,g)
    def render(s,mix,name,side=0,rev=.18,fade=1.6):
        by={}
        for e in s.ev: by.setdefault(e[1],[]).append(e)
        out=np.zeros((s.N,2))
        for inst,E in by.items():
            prog,vol,pan=mix[inst]; sy=ts.Synth(samplerate=SR,gain=0); sf=sy.sfload(SF); bank=0
            sy.program_select(0,sf,0,prog); sy.control_change(0,7,110) if hasattr(sy,'control_change') else None
            A=[]; 
            for t,_,n,d,v in E: A+=[(t,1,n,v),(t+d,0,n,0)]
            A.sort(key=lambda a:(a[0],a[1])); buf=np.zeros((s.N,2)); pos=0
            def gen(to):
                nonlocal pos
                to=min(s.N,to)
                if to>pos: buf[pos:to]=np.frombuffer(sy.generate(to-pos),dtype=np.float32).reshape(-1,2); pos=to
            for t,on,n,v in A:
                gen(int(t*SR)); (sy.noteon(0,n,max(1,int(v*127))) if on else sy.noteoff(0,n))
            gen(s.N); pk=np.abs(buf).max() or 1; buf=buf/pk*vol; buf[:,0]*=1-max(0,pan); buf[:,1]*=1+min(0,pan); 
            if side and inst not in('lead',): buf=buf*s.duck(side)[:,None]
            out+=buf
        # small room
        wet=np.zeros_like(out)
        for ms,g in((29,.5),(41,.42),(57,.36),(83,.3),(113,.24),(151,.18),(211,.13),(293,.09)):
            k=int(SR*ms/1000); wet[k:,0]+=out[:-k,1 if ms%2 else 0]*g; wet[k:,1]+=out[:-k,0 if ms%2 else 1]*g
        out=out+wet*rev+s.dr*.62
        L=int(s.len*SR); out=out[:L+int(SR*.0)]; f=int(fade*SR); out[-f:]*=np.linspace(1,0,f)[:,None]**1.5
        out=np.tanh(out/np.abs(out).max()*1.35); 
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','highpass=f=28,loudnorm=I=-15:TP=-1.2:LRA=9','-ar','44100','-c:a','libmp3lame','-b:a','112k',f'out/{name}.mp3'],stdin=subprocess.PIPE); p.communicate(out.astype(np.float32).tobytes()); print(name,round(L/SR,1),flush=True)
    def duck(s,a):
        g=np.ones(s.N); n=int(SR*.24); c=1-a*(1-np.linspace(0,1,n)**.7)
        for t in s.kicks: i=int(t*SR); m=min(n,s.N-i); g[i:i+m]=np.minimum(g[i:i+m],c[:m])
        return g
P=dict(piano=0,epiano=4,glock=9,vibes=11,organ=16,accord=21,nylon=24,steel=25,egtr=27,dist=30,bass=33,pbass=34,sbass=38,viol=40,pizz=45,harp=46,strs=48,sstr=50,choir=52,brass=61,tuba=58,clar=71,flute=73,recor=74,saw=81,sq=80,pad=89,warm=88,sitar=104,uke=24,bell=14,box=10,mar=12)
M=lambda **k:{n:(P.get(v[0],v[0]) if isinstance(v[0],str) else v[0],v[1],v[2]) for n,v in k.items()}
S={}
def song(f): S[f.__name__]=f; return f
def mel(s,inst,bars,key,minor,seed,penta=True,o=1,dens=.62,vel=.72,start=0,step=.5,rep=2):
    r=np.random.default_rng(seed); motif=[]; k=int(r.integers(2,6))
    for b in range(rep):
        t=0
        while t<4:
            d=float(r.choice([step,step*2,step*2,step*3])); d=min(d,4-t)
            if r.random()<dens or t==0: k=int(np.clip(k+r.integers(-2,3),0,9)); motif.append((b,t,k,d))
            t+=d
    for bar in range(start,bars,rep):
        for b,t,k0,d in motif:
            if bar+b<bars: s.n(inst,bar+b,t,scale(key+12*o,minor,k0,penta),d*.92,vel)
def pads(s,inst,prog,key,minor,a,b,o=0,v=.5):
    for bar in range(a,b):
        for x in chord(key+12*o,prog[bar%len(prog)],minor): s.n(inst,bar,0,x,3.95,v)
def strum(s,inst,prog,key,minor,a,b,pat=(0,1,1.5,2.5,3,3.5),o=0,v=.62):
    for bar in range(a,b):
        c=chord(key+12*o,prog[bar%len(prog)],minor); c=c+[c[0]+12]
        for i,t in enumerate(pat):
            for j,x in enumerate(c if i%2==0 else c[::-1]): s.n(inst,bar,t+j*.025,x,.45,v*(1 if t%1==0 else .72))
def arp(s,inst,prog,key,minor,a,b,o=1,v=.6,step=.5,pat=(0,1,2,3,2,1)):
    for bar in range(a,b):
        c=chord(key+12*o,prog[bar%len(prog)],minor); c=c+[c[0]+12]; n=int(4/step)
        for i in range(n): s.n(inst,bar,i*step,c[pat[i%len(pat)]],step*1.6,v*(1 if i%4==0 else .8))
def bassl(s,inst,prog,key,minor,a,b,pat=((0,1.4),(1.5,.5),(2,1.4),(3.5,.5)),v=.8,o=-1):
    for bar in range(a,b):
        r=chord(key+12*o,prog[bar%len(prog)],minor)[0]
        for t,d in pat: s.n(inst,bar,t,r,d*.9,v)
def four(s,a,b,hats=True,cl=True,g=1):
    for bar in range(a,b):
        for q in range(4): s.k(bar,q,g)
        if cl: s.d(clap(),bar,1); s.d(clap(),bar,3)
        if hats:
            for q in range(4): s.d(hat(.05),bar,q+.5,1,.2)
            for q in range(8): s.d(hat(.015),bar,q*.5+.25,.5,-.2)
def pop(s,a,b,sh=True,g=.9):
    for bar in range(a,b):
        s.k(bar,0,g); s.k(bar,2.5,g*.8); s.d(snare(),bar,1,.75); s.d(snare(),bar,3,.75)
        for q in range(8): s.d(hat(.02) if not sh else shaker(),bar,q*.5,.8 if q%2 else 1,.15)
C,D,E,F,G,A,B=60,62,64,65,67,69,71

@song
def sunny_day():
    s=Song(112,20); p=[0,4,5,3]; strum(s,'uke',p,C,0,0,20); bassl(s,'bass',p,C,0,4,20); pop(s,4,20); mel(s,'lead',20,C,0,3,start=4); [s.d(clap(),b,1) or s.d(clap(),b,3) for b in range(0,4)]; s.render(M(uke=('uke',.5,-.2),bass=('bass',.45,0),lead=('glock',.33,.2)),'sunny_day')
@song
def golden_hour():
    s=Song(92,16); p=[0,5,3,4]; arp(s,'g',p,G-12,0,0,16,o=0,step=.5); pads(s,'pad',p,G-12,0,4,16); bassl(s,'bass',p,G-12,0,4,16,pat=((0,1.8),(2,1.8))); mel(s,'lead',16,G-12,0,11,start=4,dens=.5)
    for b in range(4,16): s.k(b,0,.7); s.k(b,2,.5); [s.d(shaker(),b,q*.5,.8) for q in range(8)]
    s.render(M(g=('steel',.5,-.15),pad=('strs',.2,0),bass=('pbass',.4,0),lead=('flute',.28,.15)),'golden_hour')
@song
def night_drive():
    s=Song(104,18); p=[0,5,2,6]; pads(s,'pad',p,A-12,1,0,18,v=.6); arp(s,'arp',p,A-12,1,0,18,step=.25,o=1,pat=(0,2,1,3)); 
    for b in range(2,18): [s.n('bass',b,q*.5,chord(A-36,p[b%4],1)[0],.42,.8) for q in range(8)]
    four(s,4,18); mel(s,'lead',18,A-12,1,5,start=6,dens=.5); s.render(M(pad=('pad',.3,0),arp=('saw',.16,.3),bass=('sbass',.5,0),lead=('sq',.16,-.1)),'night_drive',side=.5,rev=.3)
@song
def velocity():
    s=Song(142,24); m=[0,0,3,5,0,0,7,5]; rt=[A-36,A-36,F-36,G-36]
    pat=[(0,0),(.75,3),(1.5,5),(2,3),(2.75,7),(3.5,5)]
    f=lambda n:440*2**((n-69)/12)
    for b in range(24):
        for t,k in pat: s.d(cow(f(A+k-(2 if b%4==3 else 0))),b,t,1,.2 if t%1 else -.2)
        if b>=4:
            s.d(b808(f(rt[b//2%4]),.75),b,0); s.d(b808(f(rt[b//2%4]),.5),b,1.75); s.d(b808(f(rt[b//2%4]+(12 if b%2 else 0)),.45),b,2.75)
            s.k(b,0); s.k(b,1.75,.8); s.k(b,2.75,.7); s.d(clap(),b,2,1.2); s.d(snare(),b,2,.5)
            for q in range(16): s.d(hat(.014),b,q*.25,.9 if q%4 else 1.2,.1)
            if b%4==3: [s.d(hat(.012),b,3+q*.125,.9) for q in range(8)]
    s.d(riser(4*s.b*1.0),3,0); s.d(crash(),4,0); pads(s,'pad',[0,0,5,6],A-24,1,0,24,v=.5); s.render(M(pad=('choir',.2,0)),'velocity',side=.4)
@song
def slow_motion():
    s=Song(72,12); p=[5,3,0,4]; arp(s,'p',p,F-12,0,0,12,step=.5,o=1,v=.55); [s.n('p',b,0,chord(F-24,p[b%4],0)[0],3.6,.7) for b in range(12)]; pads(s,'st',p,F-12,0,3,12,v=.6); mel(s,'v',12,F-12,0,21,start=4,dens=.45,step=1); s.render(M(p=('piano',.6,0),st=('strs',.32,0),v=('viol',.2,.1)),'slow_motion',rev=.4,fade=3)
@song
def love_note():
    s=Song(78,13); p=[0,4,5,3]; arp(s,'p',p,D-12,0,0,13,step=.5,o=1,pat=(0,2,3,2)); [s.n('p',b,0,chord(D-24,p[b%4],0)[0],3.6,.7) for b in range(13)]; mel(s,'l',13,D-12,0,8,start=2,o=2,dens=.5); pads(s,'st',p,D-12,0,5,13); s.render(M(p=('piano',.6,-.05),l=('box',.24,.2),st=('sstr',.24,0)),'love_note',rev=.35,fade=3)
@song
def best_friends():
    s=Song(120,20); p=[3,0,4,5]; strum(s,'g',p,E-12,0,0,20,pat=(0,.5,1,1.5,2,2.5,3,3.5)); bassl(s,'b',p,E-12,0,2,20,pat=((0,.5),(.5,.5),(1,.5),(1.5,.5),(2,.5),(2.5,.5),(3,.5),(3.5,.5)),v=.7)
    for b in range(20):
        for t in(0,1,2,3): s.k(b,t,.8) if b>=4 else 0
        s.d(clap(),b,1); s.d(clap(),b,3)
        if b>=4: [s.d(hat(.03),b,q+.5,.9) for q in range(4)]
    mel(s,'l',20,E-12,0,14,start=4,o=1,dens=.7); s.render(M(g=('egtr',.4,-.2),b=('bass',.42,0),l=('sq',.13,.2)),'best_friends')
@song
def home_time():
    s=Song(96,16); p=[0,3,0,4]; arp(s,'p',p,F-12,0,0,16,step=.5,pat=(0,2,1,2)); [s.n('b',b,0,chord(F-24,p[b%4],0)[0],1.8,.7) or s.n('b',b,2,chord(F-24,p[b%4],0)[2],1.6,.6) for b in range(2,16)]; mel(s,'l',16,F,0,4,start=2,o=1,dens=.6); [s.d(shaker(),b,q*.5,.9) for b in range(4,16) for q in range(8)]; [s.d(clap(),b,3,.5) for b in range(8,16)]; s.render(M(p=('piano',.48,0),b=('pbass',.42,0),l=('mar',.36,.2)),'home_time')
@song
def road_trip():
    s=Song(124,22); p=[0,3,5,4]; strum(s,'g',p,D-12,0,0,22,pat=(0,.75,1.5,2,2.75,3.5)); four(s,4,22,hats=False,cl=True,g=.9); bassl(s,'b',p,D-12,0,4,22,pat=((0,.9),(1,.9),(2,.9),(3,.9))); [s.d(shaker(),b,q*.25,.9) for b in range(4,22) for q in range(16)]; mel(s,'l',22,D-12,0,31,start=8,o=1,dens=.6); s.render(M(g=('steel',.5,-.2),b=('bass',.42,0),l=('clar',.22,.2)),'road_trip',side=.2)
@song
def big_stage():
    s=Song(90,15); p=[0,5,2,6]; 
    for b in range(15):
        for q in range(8): s.n('st',b,q*.5,chord(D-12,p[b%4],1)[q%3],.4,.75 if q%2==0 else .6)
    pads(s,'br',p,D-24,1,4,15,v=.75); pads(s,'ch',p,D-12,1,6,15,v=.6)
    for b in range(2,15): [s.d(tom(f),b,t,g) for t,f,g in((0,62,1.2),(.75,70,.7),(1.5,62,1),(2,58,1.2),(3,75,.8),(3.5,85,.9))]
    s.d(crash(),4,0); s.d(crash(),8,0); s.render(M(st=('strs',.45,-.1),br=('brass',.4,.1),ch=('choir',.28,0)),'big_stage',rev=.35,fade=2.4)
@song
def runway():
    s=Song(122,20); p=[0,0,5,6]; four(s,0,20); 
    for b in range(2,20): [s.n('b',b,t,chord(F-36,p[b%4],1)[0]+x,.3,.85) for t,x in((.5,0),(.75,12),(1.5,0),(2.5,0),(2.75,12),(3.5,7))]
    for b in range(4,20): [s.n('k',b,t,x,.3,.7) for t in(.5,1.75,3) for x in chord(F-12,p[b%4],1,True)]
    mel(s,'l',20,F-12,1,17,start=8,dens=.4); s.render(M(b=('sbass',.5,0),k=('epiano',.34,-.2),l=('vibes',.24,.25)),'runway',side=.5)
@song
def game_on():
    s=Song(140,24); p=[0,0,5,6]
    for b in range(24):
        r=chord(E-24,p[b%4],1)[0]
        for t in(0,.5,.75,1.5,2,2.5,3,3.5): [s.n('g',b,t,r+x,.34 if t!=1.5 else .5,.85) for x in(0,7,12)]
        s.n('b',b,0,r-12,3.6,.8)
        if b>=2: s.k(b,0); s.k(b,1.5,.8); s.k(b,2.5,.8); s.d(snare(.16),b,1,1); s.d(snare(.16),b,3,1); [s.d(hat(.04),b,q*.5,1.1) for q in range(8)]
        if b%8==0 and b: s.d(crash(),b,0)
    mel(s,'l',24,E-12,1,9,start=8,dens=.6); s.render(M(g=('dist',.42,-.2),b=('bass',.4,0),l=('dist',.2,.3)),'game_on',rev=.1)
@song
def rise_up():
    s=Song(100,17); p=[5,3,0,4]; arp(s,'p',p,G-12,0,0,17,step=.5,o=1); pads(s,'st',p,G-12,0,4,17,v=.65)
    for b in range(4,17): [s.n('c',b,q*.5,chord(G-24,p[b%4],0)[0],.4,.7) for q in range(8)]
    for b in range(8,17): s.k(b,0); s.k(b,1.5,.7); s.k(b,2,.9); s.d(tom(90),b,3,.8); s.d(snare(),b,1,.6); s.d(snare(),b,3,.7)
    s.d(riser(4*s.b),7,0); s.d(crash(),8,0); mel(s,'l',17,G-12,0,33,start=8,o=1,dens=.45,step=1); s.render(M(p=('piano',.5,0),st=('strs',.36,0),c=('strs',.26,-.2),l=('brass',.24,.15)),'rise_up',rev=.28,fade=2.4)
@song
def snow_bells():
    s=Song(118,20); p=[0,3,4,0]; arp(s,'b',p,G-12,0,0,20,step=.5,o=2,pat=(3,2,1,2)); pads(s,'st',p,G-12,0,4,20,v=.5); bassl(s,'ba',p,G-12,0,4,20,pat=((0,.9),(2,.9))); mel(s,'l',20,G,0,6,start=2,o=1,dens=.75)
    j=lambda:hp(rng.standard_normal(int(SR*.12)))*env(int(SR*.12),.03)*np.sin(2*np.pi*5200*np.arange(int(SR*.12))/SR)*.3
    for b in range(20): [s.d(j(),b,q*.5,1.1 if q%2==0 else .7) for q in range(8)]
    s.render(M(b=('glock',.3,.2),st=('strs',.28,0),ba=('pbass',.4,0),l=('bell',.36,-.1)),'snow_bells',rev=.3)
@song
def countdown():
    s=Song(128,22); p=[5,3,0,4]
    for b in range(22):
        c=chord(C,p[b%4],0)
        if b<4 or b>=6:
            for t in(0,.75,1.5,2.25,3,3.5): [s.n('k',b,t,x,.4,.75) for x in c+[c[0]+12]]
    s.d(riser(8*s.b),4,0); [s.d(snare(.05),4+q//8,(q%8)*.5,.3+q*.03) for q in range(16)]; [s.d(snare(.05),5,2+q*.125,.6) for q in range(16)]
    four(s,6,22); s.d(crash(),6,0); s.d(crash(),14,0); bassl(s,'b',p,C,0,6,22,o=-2,pat=((.5,.45),(1.5,.45),(2.5,.45),(3.5,.45))); mel(s,'l',22,C,0,12,start=6,o=1,dens=.75); s.render(M(k=('saw',.3,0),b=('sbass',.5,0),l=('saw',.2,.1)),'countdown',side=.7)
@song
def party_time():
    s=Song(126,20); p=[0,3,4,4]; four(s,2,20); 
    for b in range(20): [s.n('br',b,t,x,.3,.8) for t in(0,.75,1.5) for x in chord(A-12,p[b%4],0)]
    bassl(s,'b',p,A-12,0,2,20,pat=((0,.4),(.5,.4),(1.5,.4),(2,.4),(2.5,.4),(3.5,.4))); mel(s,'l',20,A-12,0,19,start=4,o=1,dens=.8); s.render(M(br=('brass',.34,0),b=('bass',.45,0),l=('mar',.36,.2)),'party_time',side=.3)
@song
def funny_walk():
    s=Song(108,18); p=[0,4,0,4]
    for b in range(18):
        c=chord(C-12,p[b%4],0); s.n('t',b,0,c[0]-12,.5,.85); s.n('t',b,2,c[2]-24,.5,.8); [s.n('z',b,t,x,.25,.7) for t in(1,3) for x in c]
        if b>=2: s.d(hat(.02),b,1,.8); s.d(hat(.02),b,3,.8); s.d(clap(),b,3.5,.35) if b%4==3 else 0
    mel(s,'l',18,C,0,27,penta=False,start=2,o=0,dens=.85); s.render(M(t=('tuba',.5,-.1),z=('pizz',.4,.1),l=('clar',.34,.2)),'funny_walk',rev=.12)
@song
def lofi_study():
    s=Song(80,13,swing=.07); p=[1,4,0,5]
    for b in range(13):
        for x in chord(C-12,p[b%4],0,True): s.n('e',b,0,x,1.8,.55); s.n('e',b,2.5,x,1.2,.45)
        s.n('b',b,0,chord(C-24,p[b%4],0)[0],1.4,.75); s.n('b',b,2.5,chord(C-24,p[b%4],0)[2]-12,1.2,.65)
        if b: s.k(b,0,.8); s.k(b,2.5,.6); s.d(snare(.08),b,1,.5); s.d(snare(.08),b,3,.5); [s.d(hat(.015),b,q*.5,.7) for q in range(8)]
    mel(s,'l',13,C-12,0,41,start=2,o=1,dens=.45); n=rng.standard_normal(s.N)*.004; s.dr[:,0]+=n; s.dr[:,1]+=n; s.render(M(e=('epiano',.5,0),b=('pbass',.45,0),l=('vibes',.28,.2)),'lofi_study',rev=.25)
@song
def shop_now():
    s=Song(116,19); p=[0,4,5,3]
    for b in range(19): [s.n('p',b,t,x,.3,.72) for t in(0,.5,1,1.5,2,2.5,3,3.5) for x in chord(D-12,p[b%4],0)]
    pop(s,2,19); bassl(s,'b',p,D-12,0,2,19); mel(s,'l',19,D-12,0,2,start=4,o=1,dens=.65); s.render(M(p=('piano',.42,-.1),b=('bass',.42,0),l=('glock',.3,.2)),'shop_now')
@song
def flash_sale():
    s=Song(132,22); p=[0,0,3,4]; four(s,0,22); 
    for b in range(22): [s.n('a',b,q*.25,scale(E-12,1,[0,2,4,2,5,4,2,0][q%8]+(0 if b%4<2 else 1),True)+12,.2,.7) for q in range(16)]
    bassl(s,'b',p,E-12,1,2,22,o=-2,pat=((.5,.4),(1.5,.4),(2.5,.4),(3.25,.3),(3.5,.4))); s.d(riser(4*s.b),7,0); s.d(crash(),8,0); [s.n('st',b,t,x,.3,.8) for b in range(8,22) for t in(0,1.5) for x in chord(E-12,p[b%4],1)]; s.render(M(a=('sq',.2,.2),b=('sbass',.5,0),st=('saw',.26,0)),'flash_sale',side=.6)
@song
def luxury():
    s=Song(108,18); p=[0,5,3,6]
    for b in range(18):
        for x in chord(C-12,p[b//2%4],1,True): s.n('pad',b,0,x,3.9,.5)
        s.n('b',b,0,chord(C-36,p[b//2%4],1)[0],1.2,.85); s.n('b',b,1.75,chord(C-36,p[b//2%4],1)[0],.6,.7); s.n('b',b,3,chord(C-36,p[b//2%4],1)[2],.8,.7)
        if b>=2: s.k(b,0); s.k(b,2,.9); s.d(clap(),b,1,.6); s.d(clap(),b,3,.6); [s.d(hat(.02),b,q*.5+.25,.7,.3) for q in range(8)]
    mel(s,'l',18,C-12,1,52,start=4,o=1,dens=.4,step=.5); s.render(M(pad=('warm',.3,0),b=('sbass',.52,0),l=('piano',.38,.1)),'luxury',side=.35,rev=.35)
@song
def baul_breeze():
    s=Song(104,18); p=[0,0,3,4]
    for b in range(18):
        for x in chord(D-12,p[b%4],0): s.n('h',b,0,x,3.9,.5)
        [s.n('d',b,q*.5,[D-12,D-5,D,D-5][q%4],.45,.6) for q in range(8)]
        for t,k,g in((0,'ge',1),(.5,'na',.7),(1,'na',.9),(1.75,'ge',.6),(2,'ge',.9),(2.5,'na',.7),(3,'na',.9),(3.5,'na',.6)): s.d(tabla(k),b,t,g*.9) if b>=2 else 0
    mel(s,'f',18,D-12,0,61,start=2,o=1,dens=.72,vel=.8); s.render(M(h=('accord',.24,-.1),d=('sitar',.3,.15),f=('flute',.42,0)),'baul_breeze',rev=.25)
@song
def eid_moon():
    s=Song(98,16); p=[0,3,6,0]
    for b in range(16):
        [s.n('n',b,t,x,.8,.65) for t,x in zip((0,.5,1,1.5,2,2.5,3,3.5),[*chord(D-12,p[b%4],1),D,*chord(D-12,p[b%4],1)[::-1],D-12])]
        for t,k,g in((0,'ge',1),(1,'na',.8),(1.5,'na',.6),(2.5,'ge',.7),(3,'na',.9)): s.d(tabla(k),b,t,g*.8) if b>=2 else 0
    pads(s,'st',p,D-12,1,4,16,v=.5); mel(s,'l',16,D-12,1,71,penta=False,start=2,o=1,dens=.6); [s.d(shaker(),b,q*.5,.8) for b in range(4,16) for q in range(8)]; s.render(M(n=('nylon',.48,-.1),st=('strs',.26,0),l=('flute',.34,.15)),'eid_moon',rev=.3)
@song
def noor_light():
    s=Song(66,11); p=[0,5,3,4]; pads(s,'pad',p,D-12,1,0,11,v=.6); pads(s,'ch',p,D-12,1,2,11,v=.5); arp(s,'h',p,D-12,1,1,11,step=1,o=1,v=.5); mel(s,'f',11,D-12,1,81,start=2,o=1,dens=.4,step=1); s.render(M(pad=('warm',.42,0),ch=('choir',.3,0),h=('harp',.36,.2),f=('flute',.26,-.1)),'noor_light',rev=.5,fade=3.5)
names=sys.argv[1:] or list(S)
for k in names: rng=np.random.default_rng(zlib.crc32(k.encode())); S[k]()
