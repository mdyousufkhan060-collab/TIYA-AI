exec(open('feat.py').read().replace("import numpy as np,random,glob,json,sys","import numpy as np,random,glob,json,sys;sys.argv=['x']")); import onnxruntime as o
r=o.InferenceSession('rose_v2.onnx'); hit=0
for v in HIS:
    x=np.concatenate([R.standard_normal(40000)*8,v,R.standard_normal(12000)*8]).astype(np.float32); raw=np.zeros(0,np.float32); mb=[np.ones(32,np.float32)]*76; fe=[]; best=0
    for i in range(0,len(x)-1280,1280):
        raw=np.r_[raw,x[i:i+1280]][-32000:]; m=S['m'].run(None,{S['m'].get_inputs()[0].name:raw[-1760:][None].astype(np.float32)})[0].reshape(-1,32)/10+2; mb=(mb+list(m))[-970:]
        fe=(fe+[S['e'].run(None,{S['e'].get_inputs()[0].name:np.stack(mb[-76:])[None,...,None].astype(np.float32)})[0].ravel()])[-16:]
        if len(fe)==16: best=max(best,r.run(None,{'x':np.stack(fe)[None].astype(np.float32)})[0].ravel()[0])
    hit+=best>=.7
print('phone steps, quiet room:',hit,'of',len(HIS))
