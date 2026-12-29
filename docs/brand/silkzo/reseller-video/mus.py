import numpy as np, scipy.io.wavfile as w
from scipy.signal import butter, sosfilt
sr=44100; D=39.4; N=int(sr*D); L=np.zeros(N); R=np.zeros(N)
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
            elif mode=='play': (q%2==0) and bass(root,u,b*.4,.12); (q%2) and clap(u,.08)
            else: (q==0) and bass(root,u,b*2,.10)
        s+=4*b;k+=1

G=[(48,[55,60,64]),(43,[55,59,62]),(45,[57,60,64]),(41,[53,57,60])]
play(0,4.55,[(45,[57,60,64]),(41,[53,57,60])],112,'play'); boom(2.55,.35)
play(4.6,39.0-.9,G,112,'up'); pad([60,64,67,72],37.9,1.5,.09)
for x in [4.6,10.6,16.8,22.6,29.2,34.2]: whoosh(x-.3,.22); boom(x,.3)
for x in [.53,.71,.89,1.15,1.29,1.45]: pop(x,.26)
pop(1.8,.4); whoosh(2.5,.25); pop(2.8,.3); pop(3.1,.2)
for i in range(5): whoosh(4.6+i*1.1-.12,.13); pop(4.6+i*1.1+.15,.28)
for i in range(13): pop(11.2+i*.075,.07)
for i in range(6): whoosh(12.6+i*.42,.07); pop(13.18+i*.42,.24); ding(13.18+i*.42,72+[0,2,4,7,9,12][i],.07)
pop(15.05,.3)
for x in [17.4,17.9,18.6,19.8]: pop(x,.28)
for q,n_ in [(20.6,84),(20.7,88),(20.8,91),(21.0,96)]: ding(q,n_,.15)
for x in [23.3,25.05,26.8]: pop(x,.26)
for x in [23.75,25.5,27.25]: ding(x,86,.11); ding(x+.09,90,.1)
boom(25.6,.35); whoosh(24.9,.15); whoosh(26.7,.2)
pop(29.6,.25); pop(30.95,.35); pop(31.6,.3); ding(31.65,88,.12); pop(32.35,.25)
for x in [34.35,34.55,35.0,35.75,36.15]: pop(x,.24)
for i,n_ in enumerate([72,76,79,84,88]): ding(36.2+i*.09,n_,.1)
from scipy.signal import fftconvolve
n=int(.9*sr); ir=np.random.randn(n)*np.exp(-np.arange(n)/sr*7); ir/=np.sqrt((ir**2).sum())
L=L+.10*fftconvolve(L,ir)[:N]; R=R+.10*fftconvolve(R,ir[::-1]*1)[:N]
o=np.stack([L,R],1); o[-int(1*sr):]*=np.linspace(1,0,int(1*sr))[:,None]; o=np.tanh(o/np.abs(o).max()*1.6)*.85
w.write('music.wav',sr,(o*32767).astype(np.int16))
