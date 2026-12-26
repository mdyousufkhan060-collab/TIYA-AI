# Dec 26 2026. Mutopia Project scores (only the ones marked CC0) played by our own program: LilyPond makes the MIDI, FluidR3 (MIT) gives the sound.
import json,mido,numpy as np,tinysoundfont as ts,subprocess,sys,os,zlib
from scipy.signal import fftconvolve
from concurrent.futures import ProcessPoolExecutor
SR=44100; SF='/tmp/fsf/SF3/FluidR3.sf3'; OUT='/home/claude/mutopia/wav/'; os.makedirs(OUT,exist_ok=True)
def ir():
    g=np.random.default_rng(3); n=int(SR*2.2); t=np.arange(n)/SR; x=g.standard_normal((n,2))*np.exp(-t/.42)[:,None]
    k=np.exp(-np.arange(200)/14); k/=k.sum(); x=np.stack([fftconvolve(x[:,c],k)[:n] for c in(0,1)],1); x[:int(.012*SR)]=0
    return x/np.sqrt((x**2).sum(0))
IR=ir()
def one(o):
    try:
        f=OUT+o['key']+'.flac'
        if os.path.exists(f) and os.path.getsize(f)>50000: return o['key'],'have'
        m=mido.MidiFile(o['p']); rng=np.random.default_rng(zlib.crc32(o['key'].encode())); E=[];t=0
        for e in m:
            t+=e.time
            if e.type in('note_on','note_off','program_change','control_change'): E.append((t,e))
        first=min(a for a,e in E if e.type=='note_on' and e.velocity); last=max(a for a,e in E if e.type=='note_on' and e.velocity)
        L=min(last-first+3,66); S=ts.Synth(samplerate=SR,gain=-6); s=S.sfload(SF); P={}
        for c in range(16): S.program_select(c,s,128 if c==9 else 0,0)
        Q=[]; vs=[e.velocity for a,e in E if e.type=='note_on' and e.velocity]; flat=np.std(vs)<4; top={}
        for a,e in E:
            if e.type=='note_on' and e.velocity: top[round(a,3)]=max(top.get(round(a,3),0),e.note)
        piano=set()
        for a,e in E:
            a-=first
            if a>L: break
            if e.type=='program_change':
                p=e.program
                if p==6: p=0   # harpsichord parts sound better for videos on a piano
                P[e.channel]=p; Q.append((max(a,0)-.001,'p',e.channel,p,0))
            elif e.type=='control_change' and e.control in(7,10): Q.append((max(a,0)-.0005,'c',e.channel,e.control,e.value))
            elif e.type=='note_on' and e.velocity:
                v=min(e.velocity,112); mel=e.note>=top.get(round(a+first,3),0)
                v=v*(1. if mel else .8)*(1+.05*np.sin(a*.7))+rng.normal(0,3)
                Q.append((max(0,a+rng.normal(0,.005)),'n',e.channel,e.note,float(np.clip(v,18,118))))
            elif e.type in('note_off','note_on'): Q.append((max(0,a)+(.10 if P.get(e.channel,0)<8 else .03),'f',e.channel,e.note,0))
        Q.sort(key=lambda q:(q[0],q[1]=='n')); buf=[];pos=0
        def gen(n):
            if n>0: buf.append(np.frombuffer(S.generate(n),np.float32).reshape(-1,2).copy())
        for a,k,c,x,v in Q:
            n=int(a*SR)-pos
            if n>0: gen(n); pos+=n
            if k=='n': S.noteon(c,x,int(v))
            elif k=='f': S.noteoff(c,x)
            elif k=='p': S.program_change(c,x)
            else: S.control_change(c,x,int(v))
        gen(int(L*SR)-pos+SR); y=np.concatenate(buf); wet=np.stack([fftconvolve(y[:,c],IR[:,c])[:len(y)] for c in(0,1)],1); y=y+wet*.16
        y*=.7/np.abs(y).max(); r=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','44100','-ac','2','-i','-','-c:a','flac','-sample_fmt','s16',f],input=y.astype(np.float32).tobytes()); return o['key'],round(L,1)
    except Exception as ex: return o['key'],'ERR '+repr(ex)
if __name__=='__main__':
    J=json.load(open(sys.argv[1]))
    with ProcessPoolExecutor(2) as ex:
        for r in ex.map(one,J): print(*r,flush=True)
