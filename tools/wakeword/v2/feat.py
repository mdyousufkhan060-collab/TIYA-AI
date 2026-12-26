import numpy as np,random,glob,json,sys
src=open('m.py').read().split("random.seed(1)")[0]; exec(src)
from scipy.signal import fftconvolve,resample_poly,lfilter
R=np.random.default_rng(int(sys.argv[2]) if len(sys.argv)>2 else 0); random.seed(int(sys.argv[2]) if len(sys.argv)>2 else 0)
rms=lambda v:float(np.sqrt(np.mean(v**2)+1e-6)); LEN=32000
x=np.load('his.npy'); h=320; e=20*np.log10(np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)])+1); on=e>43; HIS=[]; i=0
while i<len(on):
    if on[i]:
        j=i;q=0
        while j<len(on) and q<11: q=0 if on[j] else q+1; j+=1
        a,b=i,j-q
        if b-a>=9: HIS.append(x[max(0,a*h-600):b*h+900])
        i=j
    else: i+=1
def eq(v):
    f=np.fft.rfft(v); n=len(f); k=np.linspace(0,1,n); pts=R.uniform(-7,7,5); g=10**(np.interp(k,np.linspace(0,1,5),pts)/20); return np.fft.irfft(f*g,len(v)).astype(np.float32)
def room(v):
    t=R.uniform(.08,.5); n=int(16000*t); r=R.standard_normal(n)*np.exp(-6*np.arange(n)/n)*R.uniform(.02,.16); r[0]=1; return fftconvolve(v,r)[:len(v)+int(n*.3)].astype(np.float32)
def pink(n):
    f=np.fft.rfft(R.standard_normal(n)); f/=np.maximum(np.arange(len(f)),1)**R.uniform(.2,.7); return np.fft.irfft(f,n).astype(np.float32)
def cut(p,n):
    a=R.integers(0,max(1,len(p)-n)); y=p[a:a+n]; return np.pad(y,(0,n-len(y))) if len(y)<n else y
def mix(c,songs,talk,snr=None,kind=None,end=None):
    up=int(R.integers(92,109)); c=resample_poly(c,100,up).astype(np.float32)
    c=eq(c)
    if R.random()<.55: c=room(c)
    c=c[-LEN:]; e=int(R.integers(0,4200)) if end is None else end; y=np.zeros(LEN,np.float32); a=LEN-e-len(c)
    if a<0: c=c[-a:]; a=0
    y[a:a+len(c)]=c; lv=np.sort([rms(c[i:i+800]) for i in range(0,max(1,len(c)-800),800)]); lv=lv[int(len(lv)*.7)]
    k=kind or R.choice(['song','talk','noise','none'],p=[.6,.1,.18,.12]); s=R.uniform(-4,20) if snr is None else snr
    if k!='none':
        b=cut(random.choice(songs if k=='song' else talk),LEN) if k!='noise' else pink(LEN)
        if k=='song' and R.random()<.5: b=eq(b)
        y=y+b*(lv/max(rms(b),1)/10**(s/20))
    y=y+R.standard_normal(LEN)*R.uniform(1,25)
    y*=R.uniform(.08,1.6); p=np.abs(y).max(); return (y*(32000/p) if p>32000 else y).astype(np.float32)
def feats(Y):
    out=[]
    for i in range(0,len(Y),32):
        B=np.stack(Y[i:i+32]); m=S['m'].run(None,{S['m'].get_inputs()[0].name:B})[0].reshape(len(B),-1,32)/10+2
        w=np.concatenate([m[:,j:j+76] for j in range(0,121,8)],0)[...,None].astype(np.float32)
        em=S['e'].run(None,{S['e'].get_inputs()[0].name:w})[0].reshape(16,len(B),96).transpose(1,0,2); out.append(em)
    return np.concatenate(out).astype(np.float32)
def stream(v):
    v=np.clip(v,-32767,32767).astype(np.float32); m=S['m'].run(None,{S['m'].get_inputs()[0].name:v[None]})[0].reshape(-1,32)/10+2
    w=np.stack([m[i:i+76] for i in range(0,len(m)-76,8)])[...,None].astype(np.float32)
    return np.vstack([S['e'].run(None,{S['e'].get_inputs()[0].name:w[i:i+128]})[0].reshape(-1,96) for i in range(0,len(w),128)]).astype(np.float32)
allm=sorted(glob.glob('/home/claude/tiya-ai/public/edit/music/*.mp3')); rr=random.Random(7); rr.shuffle(allm); TRM,TEM=allm[:-110],allm[-110:]
