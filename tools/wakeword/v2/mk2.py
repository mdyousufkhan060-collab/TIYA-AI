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
np.save('songs_te.npy',np.array(ts,dtype=object),allow_pickle=True)
import gc
del ts; gc.collect()
def fit(fn,n):
    out=[]
    for i in range(0,n,32): out.append(feats([fn(j) for j in range(i,min(n,i+32))]).astype(np.float16))
    return np.concatenate(out)
PP=P[260:]; NN=N[300:]
np.save('d_his.npy',fit(lambda i:mix(HIS[i%len(HIS)],songs,talk2),len(HIS)*200)); print('his',time.time()-t,flush=True)
np.save('d_pos.npy',fit(lambda i:mix(PP[i//4],songs,talk),len(PP)*4)); print('pos',time.time()-t,flush=True)
np.save('d_neg.npy',fit(lambda i:mix(NN[i//4],songs,talk),len(NN)*4)); print('neg',time.time()-t,flush=True)
st=[stream(s*random.uniform(.1,1.4)) for s in songs]; print('songs',time.time()-t,flush=True)
tk=[stream(v) for v in talk2]+[stream(np.concatenate([v for v in talk]))]
tk+=[stream(np.clip(v[:16000*90]+cut(random.choice(songs),len(v[:16000*90]))*random.uniform(.1,.8),-32000,32000)) for v in talk2]
np.savez('d2.npz',st=np.array(st,dtype=object),tk=np.array(tk,dtype=object)); print('done',time.time()-t,sum(map(len,st)),sum(map(len,tk)))
