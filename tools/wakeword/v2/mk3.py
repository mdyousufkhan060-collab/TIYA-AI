exec(open('feat.py').read()); import time
t=time.time(); print('his calls',len(HIS),[round(len(h)/16000,2) for h in HIS])
songs=[load(p,15,40) for p in TRM]; songs=[s for s in songs if len(s)>LEN]; ts=[load(p,15,40) for p in TEM]; ts=[s for s in ts if len(s)>LEN]
g=json.load(open('/home/claude/guide/vo/align.json')); talk=[]
for k in '123':
    v=load(f'/home/claude/guide/vo/p{k}.wav')
    for (a,b),l in zip(g[k]['seg'],g[k]['lines']):
        if 'রোজ' not in l and b-a>2.1: talk.append(v[int(a*16000):int(b*16000)])
up=[p for p in sorted(glob.glob('/mnt/user-data/uploads/*')) if p.lower().endswith(('.mp3','.m4a','.wav')) and 'Interview' not in p]
talk2=[load(p,None,200) for p in up]; talk2=[v for v in talk2 if len(v)>LEN]
P=list(np.load('P.npy',allow_pickle=True)); N=list(np.load('N.npy',allow_pickle=True)); random.shuffle(P); random.shuffle(N)
0 and np.save('songs_te.npy',np.array(ts,dtype=object),allow_pickle=True)
import gc
ts2=ts[:60]; del ts; gc.collect()
def fit(fn,n):
    out=[]
    for i in range(0,n,32): out.append(feats([fn(j) for j in range(i,min(n,i+32))]).astype(np.float16))
    return np.concatenate(out)
PP=P[260:]; NN=N[300:]
lo=lambda c:mix(c,songs,talk2,snr=R.uniform(-10,7),kind='song' if R.random()<.85 else 'noise')
np.save('e_his.npy',fit(lambda i:lo(HIS[i%len(HIS)]),len(HIS)*150)); print('his',time.time()-t,flush=True)
np.save('e_pos.npy',fit(lambda i:lo(PP[i%len(PP)]),4200)); print('pos',time.time()-t,flush=True)
np.save('e_tst.npy',fit(lambda i:mix(P[i%260],ts2,talk,snr=[10,5,0][i%3],kind='song'),780)); print('done',time.time()-t,flush=True)
