import numpy as np,jax,jax.numpy as jnp,optax,sys,time,onnx
from onnx import helper as H,numpy_helper as NH,TensorProto as TP
rg=np.random.default_rng(1); HOLD=[int(x) for x in sys.argv[1].split(',')] if sys.argv[1]!='-' else []; OUT=sys.argv[2]; N=int(sys.argv[3])
ld=lambda f:np.load(f).astype(np.float32)
his=ld('d_his.npy'); hid=np.arange(len(his))%21; pos=ld('d_pos.npy'); neg=ld('d_neg.npy')
z=np.load('d2.npz',allow_pickle=True); win=lambda s,k:np.lib.stride_tricks.sliding_window_view(np.asarray(s,np.float32),16,axis=0)[::k].transpose(0,2,1)
bg=np.concatenate([win(s,3) for s in z['st'] if len(s)>16]); tb=np.concatenate([win(s,1) for s in z['tk'] if len(s)>16]); del z
his2=ld('e_his.npy'); hid2=np.arange(len(his2))%21; pos2=ld('e_pos.npy'); tst=ld('e_tst.npy')
hp=his[~np.isin(hid,HOLD)]; hp2=his2[~np.isin(hid2,HOLD)]; print('his',hp.shape,'pos',pos.shape,'neg',neg.shape,'songs',bg.shape,'talk',tb.shape,flush=True)
MU=pos.mean((0,1)); SD=pos.std((0,1))+1e-3
k=jax.random.split(jax.random.PRNGKey(1),4); he=lambda k,s,f:jax.random.normal(k,s)*np.sqrt(2/f)
P=dict(c1=he(k[0],(64,96,3),288),b1=jnp.zeros(64),c2=he(k[1],(48,64,3),192),b2=jnp.zeros(48),w1=he(k[2],(768,64),768),d1=jnp.zeros(64),w2=he(k[3],(64,1),64),d2=jnp.zeros(1)-1)
conv=lambda x,w:jax.lax.conv_general_dilated(x,w,(1,),[(1,1)],dimension_numbers=('NCH','OIH','NCH'))
def fwd(p,x,key=None):
    dr=(lambda a,r,i:a*jax.random.bernoulli(jax.random.fold_in(key,i),1-r,a.shape)/(1-r)) if key is not None else (lambda a,r,i:a)
    h=((x-MU)/SD).transpose(0,2,1); h=dr(jax.nn.relu(conv(h,p['c1'])+p['b1'][:,None]),.2,0); h=dr(jax.nn.relu(conv(h,p['c2'])+p['b2'][:,None]),.2,1)
    return (dr(jax.nn.relu(h.reshape(len(h),-1)@p['w1']+p['d1']),.3,2)@p['w2']+p['d2'])[:,0]
op=optax.chain(optax.clip_by_global_norm(1.),optax.adamw(optax.warmup_cosine_decay_schedule(0,1.5e-3,300,N,1e-5),weight_decay=2e-2)); S=op.init(P)
def loss(p,x,y,w,key): return (optax.sigmoid_binary_cross_entropy(fwd(p,x,key),y*.98+.01)*w).mean()
@jax.jit
def step(p,s,x,y,w,key): l,g=jax.value_and_grad(loss)(p,x,y,w,key); u,s=op.update(g,s,p); return optax.apply_updates(p,u),s,l
f=jax.jit(fwd); allf=lambda a:np.concatenate([np.asarray(f(P,a[i:i+4096])) for i in range(0,len(a),4096)])
hard=neg; t=time.time(); pick=lambda a,n:a[rg.integers(0,len(a),n)]; y=np.r_[np.ones(128),np.zeros(416)].astype(np.float32)
for i in range(N):
    x=np.concatenate([pick(hp,32),pick(hp2,24),pick(pos,48),pick(pos2,24),pick(neg,96),pick(bg,160),pick(tb,96),pick(hard,64)]); x=x+rg.standard_normal(x.shape,dtype=np.float32)*SD*.15*rg.random()
    w=np.where(y>0,1.,1+min(3.,i/N*4)).astype(np.float32); P,S,l=step(P,S,x.astype(np.float32),y,w,jax.random.fold_in(k[0],i))
    if i and i%1000==0:
        hs=[]; 
        for A in (bg,tb,neg): s=allf(A); o=np.argsort(-s)[:1500]; hs.append((A[o],s[o])); print(end=f'{(s>0).mean():.5f} ')
        a=np.concatenate([h[0] for h in hs]); s=np.concatenate([h[1] for h in hs]); hard=a[np.argsort(-s)[:3000]]; print(i,round(float(l),4),round(time.time()-t),flush=True)
C=lambda n,a:NH.from_array(np.asarray(a,np.float32),n)
ini=[C('mu',MU),C('sd',SD)]+[C(n,(np.asarray(v)[None,:,None] if n in('b1','b2') else v)) for n,v in P.items()]+[NH.from_array(np.array([0,768],np.int64),'sh')]
nd=[H.make_node('Sub',['x','mu'],['a']),H.make_node('Div',['a','sd'],['b']),H.make_node('Transpose',['b'],['c'],perm=[0,2,1])]
nd+=[H.make_node('Conv',['c','c1'],['e'],pads=[1,1]),H.make_node('Add',['e','b1'],['e1']),H.make_node('Relu',['e1'],['g']),H.make_node('Conv',['g','c2'],['h'],pads=[1,1]),H.make_node('Add',['h','b2'],['h1']),H.make_node('Relu',['h1'],['i']),H.make_node('Reshape',['i','sh'],['j']),H.make_node('MatMul',['j','w1'],['l']),H.make_node('Add',['l','d1'],['l1']),H.make_node('Relu',['l1'],['m']),H.make_node('MatMul',['m','w2'],['n']),H.make_node('Add',['n','d2'],['o']),H.make_node('Sigmoid',['o'],['y'])]
g=H.make_graph(nd,'rose',[H.make_tensor_value_info('x',TP.FLOAT,['b',16,96])],[H.make_tensor_value_info('y',TP.FLOAT,['b',1])],ini)
m=H.make_model(g,opset_imports=[H.make_opsetid('',13)]); m.ir_version=8; onnx.checker.check_model(m); onnx.save(m,OUT)
import onnxruntime as o; r=o.InferenceSession(OUT); fo=lambda a:np.concatenate([r.run(None,{'x':a[i:i+2048]})[0].ravel() for i in range(0,len(a),2048)])
print('same as jax',float(np.abs(fo(neg[:500])-np.asarray(jax.nn.sigmoid(f(P,neg[:500])))).max()))
if HOLD: s=fo(his[np.isin(hid,HOLD)]); print('HELD clips heard',{q:round(float((s>q).mean()),3) for q in (.3,.5,.7,.9)})

s=fo(tst); print('other voices, unseen, 10/5/0 dB heard at .7',[round(float((s[i::3]>.7).mean()),3) for i in range(3)])
