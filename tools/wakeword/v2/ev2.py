import sys,os,glob; sys.argv=['x']; HOLD=[2,5,8,11,14,17,20]
exec(open('feat.py').read()); import onnxruntime as o,pickle
win=lambda s:np.lib.stride_tricks.sliding_window_view(s,16,axis=0).transpose(0,2,1).astype(np.float32)
if not os.path.exists('evc.pkl'):
    ts=list(np.load('songs_te.npy',allow_pickle=True)); hrs=sum(map(len,ts))/57.6e6; F=[stream(s*random.uniform(.2,1.2)) for s in ts]; C={}
    for snr in (20,10,5,0,-3):
        C[snr]=[]
        for c in HOLD:
            for k in range(8):
                s=random.choice(ts); a=random.randrange(0,len(s)-64000); b=s[a:a+64000].copy(); v=HIS[c]; lv=np.sort([rms(v[i:i+800]) for i in range(0,len(v)-800,800)]); lv=lv[int(len(lv)*.7)]
                b*=lv/max(rms(b),1)/10**(snr/20); b[32000:32000+len(v)]+=v; b*=random.uniform(.2,1.2); b*=min(1,32000/np.abs(b).max()); C[snr].append(stream(b))
    tl=[load(p) for p in sorted(glob.glob('/home/claude/voice/*.ogg'))]; tl=[v for v in tl if len(v)>LEN]; T=[stream(v) for v in tl]
    pickle.dump((hrs,F,C,sum(map(len,tl))/57.6e6,T),open('evc.pkl','wb'))
hrs,F,C,th,T=pickle.load(open('evc.pkl','rb')); print('songs h',round(hrs,2),'talk h',round(th,2))
R_={}
def sc(m,e):
    r=R_.setdefault(m,o.InferenceSession(m)); n=r.get_inputs()[0].name; a=win(e)
    try: return np.concatenate([r.run(None,{n:a[i:i+1024]})[0].ravel() for i in range(0,len(a),1024)])
    except Exception: return np.concatenate([r.run(None,{n:a[i:i+1]})[0].ravel() for i in range(len(a))])
def wk(s,t):
    n=i=0
    while i<len(s):
        if s[i]>=t: n+=1;i+=25
        else: i+=1
    return n
sm=lambda s:np.r_[s[:1],np.minimum(s[1:],s[:-1])]
for name,ms,f in [('old',['/home/claude/tiya-ai/public/models/rose.onnx'],lambda s:s),('h1',['h1.onnx'],lambda s:s),('h2',['h2.onnx'],lambda s:s),('h1+h2',['h1.onnx','h2.onnx'],lambda s:s),('h1+h2 two frames',['h1.onnx','h2.onnx'],sm),('h2 two frames',['h2.onnx'],sm)]:
    g=lambda e:f(np.mean([sc(m,e) for m in ms],0)); A=[g(e) for e in F]; B=[g(e) for e in T]; H={k:np.array([g(e).max() for e in v]) for k,v in C.items()}
    print('==',name)
    for t in (.5,.6,.7,.8,.9): print('  at',t,'false/h songs',round(sum(wk(s,t) for s in A)/hrs,1),'talk',round(sum(wk(s,t) for s in B)/max(th,1e-9),1),'heard',{k:round(100*float((h>=t).mean())) for k,h in H.items()},flush=True)
