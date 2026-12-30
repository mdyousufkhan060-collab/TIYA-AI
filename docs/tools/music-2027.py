# Dec 30 2026: our own New Year music for the editor (styles people use now: afro house, Brazilian phonk, amapiano, slow piano, garage, Bangla dhol). Notes written here, nobody's song.
# run: cd <work dir with out/> && python3 docs/tools/music-2027.py [names]
import sys,os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'music-maker.py')).read(); exec(src[:src.index('names=sys.argv')]); S={}
hz=lambda n:440*2**((n-69)/12)
def new(f): S[f.__name__]=f; return f
def logdrum(n,d=.5): # soft wooden bass of amapiano
    m=int(SR*d); t=np.arange(m)/SR; f=hz(n)*(1+.9*np.exp(-t/.012)); return np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/(d*.42)))*np.minimum(1,(m-np.arange(m))/900)*.8
def boom(d=2.6): m=int(SR*d); t=np.arange(m)/SR; return np.tanh(2*np.sin(2*np.pi*np.cumsum(32+48*np.exp(-t/.12))/SR)*np.exp(-t/.8))
def tick(): m=int(SR*.03); return hp(rng.standard_normal(m))*np.exp(-np.arange(m)/SR/.004)*.5
def dhol(k): 
    if k: m=int(SR*.16); return hp(rng.standard_normal(m),.75)*env(m,.03)*.5+np.sin(2*np.pi*330*np.arange(m)/SR)*env(m,.04)*.35
    return tom(74)*1.1
def fw(): # a far firework: whistle and crackle
    m=int(SR*1.9); x=np.zeros(m); a=int(SR*.5); t=np.arange(a)/SR; x[:a]=np.sin(2*np.pi*np.cumsum(700+900*t)/SR)*np.hanning(a)*.05; c=rng.standard_normal(m-a)*np.exp(-np.arange(m-a)/SR/.35)*(rng.random(m-a)>.86); x[a:]=c*.3; return x
@new
def hello_2027(): # afro house, bright: the big one
    s=Song(122,24); p=[5,3,0,4]; pads(s,'pad',p,A-12,0,0,24,v=.55)
    for b in range(24):
        if b>=4: [s.k(b,q) for q in range(4)]; [s.d(hat(.045),b,q+.5,.9,.2) for q in range(4)]; s.d(clap(),b,1,.8); s.d(clap(),b,3,.8)
        for t,f,g,pn in((.75,210,.5,-.4),(1.5,175,.45,.4),(2.25,235,.5,-.3),(2.75,175,.4,.3),(3.5,210,.55,0)): s.d(tom(f),b,t,g,pn)
        [s.d(shaker(),b,q*.25,.8 if q%2 else 1.1,-.2) for q in range(16)]
        if b>=8: [s.n('b',b,t,chord(A-36,p[b%4],0)[0]+x,.4,.9) for t,x in((.5,0),(1.5,0),(1.75,12),(2.5,0),(3.25,7),(3.75,0))]
        if b>=2: [s.n('m',b,t,chord(A,p[b%4],0)[i%3]+(12 if i>3 else 0),.3,.7) for i,t in enumerate((0,.75,1.5,2,2.75,3.5))]
    s.d(riser(4*s.b*2),6,0); s.d(crash(),8,0); s.d(crash(),16,0); [s.d(fw(),b,2,.7,pn) for b,pn in((8,-.5),(12,.5),(16,-.3),(20,.4))]
    mel(s,'l',24,A-12,0,27,start=8,o=1,dens=.6); s.render(M(pad=('warm',.26,0),b=('sbass',.5,0),m=('mar',.36,.25),l=('flute',.26,-.1)),'hello_2027',side=.5,rev=.28)
@new
def goodbye_2026(): # slow piano for the year in pictures
    s=Song(76,14); p=[5,3,0,4]; arp(s,'p',p,G-12,0,0,14,step=.5,o=1,pat=(0,2,1,3,2,1),v=.55); [s.n('p',b,0,chord(G-24,p[b%4],0)[0],3.8,.75) for b in range(14)]; pads(s,'st',p,G-12,0,3,14,v=.6); mel(s,'v',14,G-12,0,12,start=5,o=1,dens=.5,step=1)
    for b in range(6,14): s.k(b,0,.55); s.k(b,2.5,.35); s.d(clap(),b,2,.35); [s.d(shaker(),b,q*.5,.6) for q in range(8)]
    s.d(boom(),6,0,.5); s.render(M(p=('piano',.62,0),st=('strs',.34,0),v=('viol',.22,.12)),'goodbye_2026',rev=.42,fade=3.4)
@new
def midnight_phonk(): # Brazilian phonk
    s=Song(130,22); m=[(0,0),(.75,0),(1.5,3),(2.25,0),(3,5),(3.5,3)]; rt=[E-36,E-36,G-36,D-36]
    for b in range(22):
        for t,k in m: s.d(cow(hz(E+k+(2 if b%4==2 else 0))),b,t,1.05,.15 if k else -.15)
        if b>=4:
            for t in(0,.75,1.5,2.5,3.25): s.k(b,t,.95 if t in(0,1.5) else .75); s.d(b808(hz(rt[b//2%4]),.4),b,t,.85)
            for t in(.75,1.5,2.75,3.5): s.d(clap(),b,t,.8)
            [s.d(hat(.012),b,q*.25,1) for q in range(16)]; s.d(snare(.09),b,3.75,.5)
    pads(s,'c',[0,0,2,6],E-12,1,0,22,v=.6); s.d(riser(4*s.b),3,0); [s.d(crash(),b,0) for b in(4,12)]; s.render(M(c=('choir',.24,0)),'midnight_phonk',side=.45)
@new
def three_two_one(): # clock ticks, 3 beats before the drop, then the party (drop at bar 4)
    s=Song(128,22); p=[0,5,2,6]
    for b in range(4): [s.d(tick(),b,q,1.6,-.3 if q%2 else .3) for q in range(4)]; s.d(boom(1.6),b,0,.5)
    [s.d(tick(),3,q*.5,1.4) for q in range(8)]; s.d(riser(8*s.b),2,0,1.1); [s.n('ch',0,q*4,x,3.9,.6) for q in range(4) for x in chord(A-12,p[q],1)]
    s.d(boom(),4,0,.9); s.d(crash(),4,0); s.d(crash(),12,0); [s.d(fw(),b,1,.8,pn) for b,pn in((4,-.5),(6,.5),(8,-.2),(12,.4),(16,-.4))]; four(s,4,22)
    for b in range(4,22): [s.n('l',b,t,x,.35,.8) for t in(0,.75,1.5,2.5,3.25) for x in chord(A-12,p[b%4],1)+[chord(A,p[b%4],1)[0]]]; [s.n('b',b,q+.5,chord(A-36,p[b%4],1)[0],.42,.9) for q in range(4)]
    mel(s,'m',22,A-12,1,41,start=8,o=1,dens=.6); s.render(M(ch=('choir',.36,0),l=('saw',.3,0),b=('sbass',.46,0),m=('sq',.14,.2)),'three_two_one',side=.6,rev=.24)
@new
def rooftop_night(): # amapiano
    s=Song(113,20); p=[0,3,4,3]; [ [s.n('k',b,t,x,.9,.6) for x in chord(F-12,p[b%4],1,True)] for b in range(20) for t in(.5,2.25) ]
    for b in range(20):
        [s.d(shaker(),b,q*.25,1.3 if q%4==2 else .8,.15) for q in range(16)]
        if b>=4: [s.k(b,q,.62) for q in range(4)]; s.d(clap(),b,1,.35); s.d(clap(),b,3,.35); [s.d(logdrum(chord(F-36,p[b%4],1)[0]+x,d),b,t,1.05) for t,x,d in((0,0,.6),(1.25,0,.3),(1.75,12,.3),(2.5,0,.5),(3.25,7,.3),(3.75,12,.25))]
    mel(s,'l',20,F,1,23,start=6,dens=.4); s.render(M(k=('epiano',.42,-.1),l=('vibes',.24,.25)),'rooftop_night',side=.3,rev=.3)
@new
def notun_bochor(): # Bangla: dhol, flute, mandolin-like strings
    s=Song(118,20); p=[0,3,4,0]
    for b in range(20):
        for t,k,g in((0,0,1.1),(.5,1,.8),(.75,1,.6),(1,0,.9),(1.5,1,.9),(2,0,1.1),(2.5,1,.8),(2.75,1,.6),(3,0,.8),(3.25,1,.7),(3.5,1,1),(3.75,1,.6)): s.d(dhol(k),b,t,g,.2 if k else -.1)
        if b>=4: s.k(b,0,.8); s.k(b,2,.8); s.d(clap(),b,1,.5); s.d(clap(),b,3,.5); [s.d(hat(.02),b,q*.5,.8) for q in range(8)]
    strum(s,'g',p,D-12,0,0,20,pat=(0,.5,1,1.5,2,2.5,3,3.5),v=.5); bassl(s,'b',p,D-12,0,4,20); mel(s,'f',20,D-12,0,19,start=2,o=1,dens=.8); mel(s,'s',20,D-12,0,19,start=10,o=1,dens=.8,vel=.6); [s.d(crash(),b,0,.7) for b in(4,12)]
    s.render(M(g=('steel',.3,-.25),b=('bass',.42,0),f=('flute',.42,.05),s=('sitar',.24,.25)),'notun_bochor',rev=.24)
@new
def new_me(): # speed garage, for before / after and quick cuts
    s=Song(132,24); p=[0,6,5,6]
    for b in range(24):
        if b>=2: s.k(b,0); s.k(b,1.75,.7); s.k(b,2.5,.9); s.d(clap(),b,1,.9); s.d(clap(),b,3,.9); [s.d(hat(.02 if q%2 else .045),b,q*.5+(.08 if q%2 else 0),.95,.15) for q in range(8)]
        if b>=4: [s.n('b',b,t,chord(G-36,p[b%4],1)[0]+x,d,.95) for t,x,d in((0,0,.7),(.83,12,.25),(1.5,0,.4),(2.08,7,.35),(2.75,0,.6),(3.5,10,.3))]
        [s.n('o',b,t,x,.28,.7) for t in(.5,1.33,2.5,3.33) for x in chord(G-12,p[b%4],1,True)]
    s.d(riser(4*s.b),3,0); [s.d(crash(),b,0) for b in(4,12)]; mel(s,'l',24,G-12,1,37,start=8,o=1,dens=.5); s.render(M(b=('sbass',.55,0),o=('organ',.32,-.15),l=('epiano',.26,.25)),'new_me',side=.5)
@new
def the_end_credits(): # film end: soft choir, brass, big drums
    s=Song(84,16); p=[5,3,0,4]; pads(s,'ch',p,C,0,0,16,v=.6); arp(s,'h',p,C,0,0,16,step=.5,o=0,v=.5); [s.n('c',b,0,chord(C-24,p[b%4],0)[0],3.9,.8) for b in range(16)]
    for b in range(6,16): [s.d(tom(f),b,t,g) for t,f,g in((0,58,1.2),(1.5,66,.7),(2,58,1),(3,72,.8),(3.5,80,.8))]; [s.n('st',b,q*.5,chord(C,p[b%4],0)[q%3],.42,.65) for q in range(8)]
    pads(s,'br',p,C-12,0,6,16,v=.7); s.d(riser(4*s.b),5,0); s.d(boom(),6,0,.8); s.d(crash(),6,0); s.d(crash(),10,0); mel(s,'v',16,C,0,15,start=2,dens=.4,step=1); s.render(M(ch=('choir',.36,0),h=('harp',.34,.2),c=('strs',.4,0),st=('strs',.3,-.2),br=('brass',.34,.1),v=('viol',.24,.1)),'the_end_credits',rev=.4,fade=3)
for n in (sys.argv[1:] or S): rng=np.random.default_rng(zlib.crc32(n.encode())); S[n]()
