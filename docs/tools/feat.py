import json,subprocess,numpy as np,glob,os,re,sys,importlib.util
from concurrent.futures import ProcessPoolExecutor
D='/home/claude/soundsafari/cc0-1.0-music/freemusicarchive.org/'
A=['John Bartmann','Kosta T','Loyalty Freak Music','Soft and Furious','TRG Banks','Kimiko Ishizaka','Alpha Hydrae','Daniel Veesey','Lloyd Rodgers','Monplaisir']
M=os.path.join(os.path.dirname(importlib.util.find_spec('silero_vad').origin),'data','silero_vad.onnx')
MA=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]);MI=np.array([6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17])
def f(p):
    global S
    try:
        t=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,bit_rate:format_tags','-of','json',p],capture_output=True).stdout.decode('utf8','ignore') or '{}').get('format',{})
        g=' '.join(str(v) for v in t.get('tags',{}).values()); u=re.findall(r'creativecommons\.org/[\w/.\-]+',g); T={k.lower():str(v) for k,v in t.get('tags',{}).items()}
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','32000','-t','180','-f','f32le','-'],capture_output=True).stdout,np.float32)
        if len(x)<32000*15: return dict(p=os.path.basename(p),bad='short')
        sr=32000; n=2048;h=512; F=np.lib.stride_tricks.sliding_window_view(x,n)[::h]*np.hanning(n).astype(np.float32); s=np.abs(np.fft.rfft(F,axis=1)).astype(np.float32); P=s**2; fr=np.fft.rfftfreq(n,1/sr)
        rm=np.sqrt((F**2).mean(1)); fl=np.maximum(0,np.diff(np.log1p(s*10),axis=0)).mean(1); q=sr/h
        pk=(fl[1:-1]>fl[:-2])&(fl[1:-1]>fl[2:])&(fl[1:-1]>fl.mean()+.6*fl.std()); ons=pk.sum()/(len(x)/sr)
        m=P.mean(0); cen=float((fr*m).sum()/m.sum()); low=float(m[fr<120].sum()/m.sum()); hi=float(m[fr>5000].sum()/m.sum()); db=10*np.log10(m+1e-12); bw=float(fr[np.where(db>db.max()-80)[0].max()])
        ch=np.zeros(12); k=(fr>80)&(fr<2000); pc=np.round(12*np.log2(fr[k]/440)+69).astype(int)%12
        np.add.at(ch,pc,s[:,k].mean(0)); c=lambda a:max((np.corrcoef(np.roll(a,i),ch)[0,1],i) for i in range(12)); a,b=c(MA),c(MI)
        o=fl-fl.mean(); L=len(o);X=np.fft.rfft(o,2*L);ac=np.fft.irfft(X*np.conj(X))[:L]; lag=np.arange(int(q*60/170),int(q*60/65)); w=ac[lag]*np.exp(-.5*(np.log2(60*q/lag/115)/.8)**2); bi=int(np.argmax(w)); bpm=60*q/lag[bi]; pul=float(ac[lag[bi]]/ac[0])
        if 'S' not in globals():
            import onnxruntime as ort; oo=ort.SessionOptions(); oo.intra_op_num_threads=1; S=ort.InferenceSession(M,oo,providers=['CPUExecutionProvider'])
        y=x[:sr*150:2]; st=np.zeros((2,1,128),np.float32); cc=np.zeros((1,64),np.float32); R=[]
        for i in range(0,len(y)-512,512):
            z=np.concatenate([cc,y[i:i+512][None]],1); r,st=S.run(None,{'input':z,'state':st,'sr':np.array(16000)}); cc=z[:,-64:]; R.append(float(r[0,0]))
        R=np.array(R); rs=np.array([rm[int(i*q):int((i+1)*q)].mean() for i in range(int(len(rm)/q))])
        return dict(p=os.path.basename(p),dur=round(float(t.get('duration',0)),1),br=int(t.get('bit_rate',0))//1000,lic=u[0] if u else '',alb=T.get('album','')[:50],gen=T.get('genre','')[:20],rms=round(float(20*np.log10(rm.mean()+1e-9)),1),dyn=round(float(rs.std()/rs.mean()),2),sil=round(float((rs<rs.max()*.01).mean()),2),clip=round(float((np.abs(x)>.999).mean()*100),3),ons=round(float(ons),2),cen=int(cen),low=round(low,2),hi=round(hi,4),bw=int(bw),minor=bool(b[0]>a[0]),mode=round(float(b[0]-a[0]),2),bpm=round(float(bpm)),pul=round(pul,2),v5=round(float((R>.5).mean()),3),v2=round(float((R>.25).mean()),3))
    except Exception as e: return dict(p=os.path.basename(p),bad=repr(e)[:60])
if __name__=='__main__':
    try: old={r['p']:r for r in json.load(open('/home/claude/mus/feat.json'))}
    except Exception: old={}
    P=[p for a in A for p in sorted(glob.glob(D+a+' - *.mp3')) if os.path.basename(p) not in old]
    print(len(P),flush=True)
    with ProcessPoolExecutor(2) as ex:
        for i,r in enumerate(ex.map(f,P,chunksize=2)):
            old[r['p']]=r
            if i%40==39: json.dump(list(old.values()),open('/home/claude/mus/feat.json','w'),ensure_ascii=False); print(i,flush=True)
    json.dump(list(old.values()),open('/home/claude/mus/feat.json','w'),ensure_ascii=False); print('DONE',flush=True)
