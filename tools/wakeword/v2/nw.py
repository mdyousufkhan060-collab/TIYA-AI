exec(open('feat.py').read().replace("import numpy as np,random,glob,json,sys","import numpy as np,random,glob,json,sys;sys.argv=['x']")); import onnxruntime as o
P=np.load('P.npy',allow_pickle=True); N=np.load('N.npy',allow_pickle=True)
for nm,m in (('old','/home/claude/tiya-ai/public/models/rose.onnx'),('new','rose_v2.onnx')):
    r=o.InferenceSession(m); q=r.get_inputs()[0].name
    for lab,A in (('look-alike words never seen',N[:300]),('other voices saying rose, never seen',P[:260])):
        F=feats([mix(a,[],[],kind='none') for a in A]); s=np.array([r.run(None,{q:F[i:i+1]})[0].ravel()[0] for i in range(len(F))]); print(nm,lab,'over .7:',round(100*float((s>=.7).mean()),1),'%')
