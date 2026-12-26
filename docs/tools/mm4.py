import json,os
os.environ.setdefault('SRC','x')
import os,re,sys,subprocess,numpy as np,librosa
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'/home/claude/mus'); from pick4 import P,MON; from mm3 import beats
D='/home/claude/soundsafari/cc0-1.0-music/freemusicarchive.org/'; O='/home/claude/mus/out4/'; os.makedirs(O,exist_ok=True)
key=lambda n:re.sub(r'[^a-z0-9]+','_',n.lower()).strip('_')
def one(j):
    try:
        src=j['src']; cat=j['kind']; f=O+j['key']+'.mp3'; mu=j['mu']
        sr=22050; y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar','22050','-t','240','-f','f32le','-'],capture_output=True).stdout,np.float32); T=len(y)/sr; r=librosa.feature.rms(y=y,frame_length=4096,hop_length=1024)[0]; q=sr/1024
        s0=float(np.argmax(r>r.max()*.04))/q; e0=T-float(np.argmax(r[::-1]>r.max()*.02))/q; bpm,bts=beats(y,sr); t=s0; whole=e0-s0<=66
        if not whole:
            m=lambda a,z:float(r[int(a*q):max(int(a*q)+1,int(z*q))].mean())
            if not mu and cat in('Action','Dance','Funk','Hip hop','Strong'):
                bt=[b for b in bts[::4] if b+60<=e0] or [s0]; t=float(max([s0]+list(bt),key=lambda b:m(b,b+20)+.6*m(b+20,b+60)+(.5*max(0,m(b,b+3)-m(max(0,b-3),b+.01)))))
            elif not mu:
                avg=m(s0,e0)
                while t+61<e0 and m(t,t+3)<avg*.18: t+=.5
        ln=(e0-t if whole else 60); fo=.6 if whole and not mu else 3; fo=min(fo,ln/4); fi=.02 if t==s0 else .06
        pr=lambda af,*o:subprocess.run(['ffmpeg','-hide_banner','-y','-ss',f'{max(0,t-.02):.3f}','-t',f'{ln:.3f}','-i',src,'-map_metadata','-1','-map','0:a','-af',af,*o],capture_output=True,text=True).stderr
        I=float(re.search(r'"input_i" : "([-\d.]+)"',pr('loudnorm=print_format=json','-f','null','-'))[1]); g=min((-15 if mu else -14)-I,16)
        pr(f'volume={g:.2f}dB,alimiter=limit=0.87:level=0,afade=t=in:d={fi},afade=t=out:st={ln-fo:.3f}:d={fo}','-ar','44100','-ac','2','-b:a','96k',f)
        return dict({k:v for k,v in j.items() if k!='src'},bpm=round(bpm,1),start=round(t,1),sec=round(ln,1),gain=round(g,1))
    except Exception as e: print('FAIL',j['key'],repr(e)[:100],file=sys.stderr); return None
def jobs():
    IDX=json.load(open('/home/claude/mus/idx.json')); G={r['p']:r for r in json.load(open('/home/claude/mus/good.json'))}; J=[]
    def add(p,n,t,k,f): r=G[p]; J.append(dict(src=D+p,name=n,key=key(n),tier=t,kind=k,flavour=f,mu=False,artist=p.split(' - ')[0],file=p,lic=r['lic'],alb=r['alb']))
    for (t,k,f),s in P.items():
        for x in s.split(';'): i,n=x.split('='); add(IDX[int(i)],n,t,k,f)
    for (t,k,f),L in MON.items():
        for a,n in L: add('Monplaisir - '+a+'.mp3',n,t,k,f)
    C={'c':0}
    for o in json.load(open('/home/claude/mutopia/job.json')): J.append(dict(src='/home/claude/mutopia/wav/'+o['key']+'.flac',name=o['name'],key=key(o['name']),tier=o['tier'],kind=o['kind'],flavour=o['flavour'],mu=True,artist=o['c'],file=o['title']+((' '+o['opus']) if o['opus'] else ''),id=o['id'],lic='CC0-1.0',ly=o['src']))
    return J
if __name__=='__main__':
    J=jobs(); M=open('/home/claude/tiya-ai/public/edit/js/tvmusic.js').read(); old=set(re.findall(r"^\s+'?([a-z0-9_]+)'?: \{ n:",M,re.M)); oldn={n.lower() for n in re.findall(r"\bn: ['\"](.*?)['\"],",M)}
    ks={}; 
    for j in J:
        if j['key'] in ks or j['key'] in old or j['name'].lower() in oldn: print('NAME',j['key'],j['artist']); j['key']+='_2'; j['name']+=' 2'
        ks[j['key']]=1; assert j['kind']
    print(len(J),len(old),'missing',[j['key'] for j in J if not os.path.exists(j['src'])][:9],flush=True)
    if len(sys.argv)>1: sys.exit()
    with ProcessPoolExecutor(2) as ex: R=[r for r in ex.map(one,J,chunksize=2) if r]
    json.dump(R,open('/home/claude/mus/new4.json','w'),ensure_ascii=False,indent=1); print('DONE',len(R),flush=True)
