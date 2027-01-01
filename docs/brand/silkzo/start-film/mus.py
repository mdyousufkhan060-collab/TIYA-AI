import numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, sosfilt
sr=44100; D=65.6; N=int(sr*D); L=np.zeros(N); R=np.zeros(N)
t=np.arange(N)/sr
def f(n): return 440*2**((n-69)/12)
def add(sig,start,pan=0.5,g=1):
    i=int(start*sr); j=min(N,i+len(sig)); s=sig[:j-i]*g
    L[i:j]+=s*(1-pan)*1.4; R[i:j]+=s*pan*1.4
def env(n,a,r):
    e=np.ones(n); ai=int(a*sr); ri=int(r*sr)
    if ai: e[:ai]=np.linspace(0,1,ai)
    if ri: e[-ri:]*=np.linspace(1,0,ri)
    return e
def pad(notes,start,dur,g=.05):
    n=int(dur*sr); tt=np.arange(n)/sr; s=np.zeros(n)
    for m in notes:
        for d in (-.12,0,.12): s+=np.sin(2*np.pi*f(m+d/1)*tt+np.random.rand()*6)
    s*=env(n,min(.6,dur/3),min(.8,dur/3)); add(s/len(notes)/3,start,.5,g)
def kick(st,g=.55):
    n=int(.35*sr); tt=np.arange(n)/sr; fr=50+110*np.exp(-tt*30)
    add(np.sin(2*np.pi*np.cumsum(fr)/sr)*np.exp(-tt*9),st,.5,g)
def hat(st,g=.06):
    n=int(.05*sr); s=np.random.randn(n)*np.exp(-np.arange(n)/sr*90)
    s=sosfilt(butter(2,7000,'hp',fs=sr,output='sos'),s); add(s,st,.65,g)
def clap(st,g=.12):
    n=int(.18*sr); s=np.random.randn(n)*np.exp(-np.arange(n)/sr*25)
    s=sosfilt(butter(2,[1200,5000],'bp',fs=sr,output='sos'),s); add(s,st,.45,g)
def bass(m,st,dur,g=.16):
    n=int(dur*sr); tt=np.arange(n)/sr; s=np.tanh(2*np.sin(2*np.pi*f(m)*tt))*env(n,.01,.08); add(s,st,.5,g)
def pluck(m,st,g=.07,pan=.5):
    n=int(.5*sr); tt=np.arange(n)/sr; s=(np.sin(2*np.pi*f(m)*tt)+.3*np.sin(4*np.pi*f(m)*tt))*np.exp(-tt*7); add(s,st,pan,g)
def boom(st,g=.7):
    n=int(2.2*sr); tt=np.arange(n)/sr; s=np.sin(2*np.pi*(38+60*np.exp(-tt*8))*tt)*np.exp(-tt*2.2)
    s+=np.random.randn(n)*np.exp(-tt*6)*.25; add(s,st,.5,g)
def riser(st,dur,g=.12):
    n=int(dur*sr); tt=np.arange(n)/sr; s=np.random.randn(n)
    s=sosfilt(butter(2,[800,6000],'bp',fs=sr,output='sos'),s)*(tt/dur)**2; add(s,st,.5,g)
def whoosh(st,g=.1):
    n=int(.6*sr); tt=np.arange(n)/sr; s=np.random.randn(n); s=sosfilt(butter(2,[500,3000],'bp',fs=sr,output='sos'),s)*np.sin(np.pi*tt/.6)**2; add(s,st,.5,g)
def pop(st,g=.18):
    n=int(.12*sr); tt=np.arange(n)/sr; add(np.sin(2*np.pi*(900-500*tt/.12)*tt)*np.exp(-tt*40),st,.5,g)


np.random.seed(4)
def marim(m_,st,g=.12,pan=.5):
    n=int(.45*sr); tt=np.arange(n)/sr; add((np.sin(2*np.pi*f(m_)*tt)+.35*np.sin(2*np.pi*f(m_)*3.98*tt)*np.exp(-tt*30))*np.exp(-tt*9),st,pan,g)
def shaker(st,g=.03): hat(st,g)
def ding(st,m,g=.13):
    n=int(1.1*sr); tt=np.arange(n)/sr; add((np.sin(2*np.pi*f(m)*tt)+.4*np.sin(2*np.pi*f(m+12)*tt))*np.exp(-tt*5),st,.5,g)

def play(a,e,prog,bpm,mode):
    b=60/bpm; s=a; k=0
    while s<e-.02:
        root,ch=prog[k%len(prog)]
        pad([x+12 for x in ch],s,min(4*b,e-s),.03)
        for q in range(8):
            u=s+q*b/2
            if u>=e-.02: break
            marim(ch[[0,1,2,1,0,2,1,2][q]]+12+(12 if q in(2,5) else 0),u,.10 if mode!='sad' else .07,.3+.4*(q%2))
            if mode!='sad': hat(u,.03 if q%2 else .05)
        for q in range(4):
            u=s+q*b
            if u>=e-.02: break
            if mode=='up': kick(u,.42); bass(root,u,b*.45,.12); (q%2 and clap(u,.10)); pluck(ch[q%3]+24,u+b/2,.05,.7)
            elif mode=='play': (q%2==0) and bass(root,u,b*.4,.12); (q%2) and clap(u,.05)
            else: (q==0) and bass(root,u,b*2,.10)
        s+=4*b;k+=1
G=[(48,[55,60,64]),(45,[57,60,64]),(41,[53,57,60]),(43,[55,59,62])]; M=[(45,[57,60,64]),(41,[53,57,60]),(50,[57,62,65]),(40,[52,56,59])]
play(0,5.45,G,112,'play'); play(5.5,15.2,M,86,'sad'); riser(14.0,1.3,.15); boom(15.45,.55); play(15.5,46.9,G,112,'up'); boom(47.1,.45); play(47.1,55.1,G,112,'play'); play(55.2,64.2,G,112,'up'); pad([60,64,67,72],64.2,1.4,.08); kick(64.2,.5)
whoosh(0,.16)
for x in [3.3,5.4,9.2,20.7,22.65,33.2,37.1,40.1,42.1,45.45,46.9,49.25,51.65,53.05,58.25,59.75,61.75]: whoosh(x-.15,.14)
for x in [15.2,27.1,55.05]: whoosh(x-.1,.2)
for i in range(4): pop(.35+i*.12,.1)
for i in range(7): pop(9.85+i*.22,.12)
for x in [4.2,8.0,8.2,13.75,17.6,19.4,21.0,22.95,27.5,31.45,32.45,33.5,35.4,35.75,36.1,37.4,38.15,38.95,43.0,44.9,45.9,47.75,49.4,51.75,53.2,55.4,56.4,57.25,58.8,62.25,64.1]: pop(x,.19)
for i in range(4): pop(21.95+i*.09,.15); pop(28.86+i*.36,.16)
for i in range(12): pop(23.65+i*.078,.05)
for i in range(5): pop(63.28+i*.09,.09)
for x in [50.38,52.2,54.25]: boom(x,.22)
boom(13.68,.35)
for x,m1 in [(20.9,88),(25.65,84),(31.75,84),(35.5,84),(35.85,88),(36.2,91),(41.4,88),(42.3,84),(47.3,84),(47.5,88),(47.7,91),(58.95,88),(64.25,84),(64.4,91)]: ding(x,m1,.11)
pop(34.6,.2); pop(41.2,.25)
from scipy.signal import fftconvolve
n=int(.9*sr); ir=np.random.randn(n)*np.exp(-np.arange(n)/sr*7); ir/=np.sqrt((ir**2).sum())
L=L+.10*fftconvolve(L,ir)[:N]; R=R+.10*fftconvolve(R,ir[::-1]*1)[:N]
o=np.stack([L,R],1); o[-int(.5*sr):]*=np.linspace(1,0,int(.5*sr))[:,None]; o=np.tanh(o/np.abs(o).max()*1.6)*.85
w.write('music.wav',sr,(o*32767).astype(np.int16))
