# our own 3D-look clothes, worked out by code: a shape is blown up like a pillow, gets folds, light and shadow
import numpy as np, cairosvg, io, cv2
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
S=4;N=200*S
rng=np.random.default_rng(7)
def mask(d,rule='nonzero'):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="{N}" height="{N}"><path d="{d}" fill="#fff" fill-rule="{rule}"/></svg>'
    return np.asarray(Image.open(io.BytesIO(cairosvg.svg2png(s.encode(),output_width=N,output_height=N))))[:,:,3].astype(np.float32)/255
def B(a,s): return cv2.GaussianBlur(a,(0,0),s)
def noise(sx,sy,seed):
    r=np.random.default_rng(seed).normal(size=(N//4,N//4)).astype(np.float32)
    r=cv2.GaussianBlur(r,(0,0),sigmaX=max(sx,.3),sigmaY=max(sy,.3)); r/=r.std()+1e-6
    return cv2.resize(r,(N,N),interpolation=cv2.INTER_CUBIC)
Y,X=np.mgrid[0:N,0:N].astype(np.float32)/S
def rgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in(0,2,4)],np.float32)/255
L=np.array([-.45,-.62,.72]);L/=np.linalg.norm(L); HV=L+np.array([0,0,1]);HV/=np.linalg.norm(HV)
def mir(d):
    import re
    # mirror x -> 200-x for absolute M L Q C Z paths
    out=[];
    for c,a in re.findall(r'([MLQCZ])([^MLQCZ]*)',d):
        n=[float(x) for x in re.findall(r'-?[\d.]+',a)]; n=[200-v if i%2==0 else v for i,v in enumerate(n)]
        out.append(c+' '.join(f'{v:g}' for v in n))
    return ''.join(out)
class P:
    def __init__(s): s.c=np.zeros((N,N,3),np.float32); s.a=np.zeros((N,N),np.float32); s.seed=1
    def add(s,d,col,r=10,h=9,fold=.8,ax=(5,22),mat='cloth',pat=None,sh=.42,sd=5,rule='nonzero',grain=1):
        s.seed+=1; m=mask(d,rule); 
        dist=edt(m>.5)/S; t=np.clip(dist/r,0,1); H=h*np.sqrt(np.clip(1-(1-t)**2,0,1))
        if fold:
            f=noise(ax[0],ax[1],s.seed*13)*.55+noise(ax[0]*2.2,ax[1]*.7,s.seed*17)*.6
            H=H+fold*f*np.clip(dist/6,0,1)
        H=B(H.astype(np.float32),2.2); gx=cv2.Sobel(H,cv2.CV_32F,1,0,ksize=3)/8*S; gy=cv2.Sobel(H,cv2.CV_32F,0,1,ksize=3)/8*S
        nz=1/np.sqrt(gx*gx+gy*gy+1); nx=-gx*nz; ny=-gy*nz
        df=np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1); sp=np.clip(nx*HV[0]+ny*HV[1]+nz*HV[2],0,1)
        base=np.broadcast_to(rgb(col),(N,N,3)).copy()
        if pat is not None: base=pat(base,X,Y,dist)
        lit=.36+.80*df
        # cool light from below right, so the dark side is never black
        bk=np.clip(nx*.6+ny*.35+nz*.2,0,1)
        out=base*lit[...,None]+base*bk[...,None]*np.array([.16,.20,.30])
        if mat=='cloth':
            out+= (1-nz)[...,None]**2*.16*np.sqrt(base+.05)
            if grain: g=noise(.35,.35,s.seed*31); out*=(1+.018*grain*g)[...,None]
        elif mat=='leather': out+=(sp**26)[...,None]*.42+(sp**5)[...,None]*.07
        elif mat=='metal': out+=(sp**12)[...,None]*.75
        elif mat=='rubber': out+=(sp**14)[...,None]*.16
        # shadow of this piece on what lies under it
        if sh: 
            M=np.float32([[1,0,sd*.55*S/2],[0,1,sd*S/2]]); q=B(cv2.warpAffine(m,M,(N,N)),sd*S/2)*sh*s.a
            s.c*=(1-q)[...,None]
        k=m[...,None]; s.c=s.c*(1-k)+np.clip(out,0,1)*k; s.a=np.maximum(s.a,m); return s
    def both(s,d,*a,**k): s.add(d,*a,**k); return s.add(mir(d),*a,**k)
    def save(s,f):
        c=np.clip(s.c,0,1)**.92; im=np.dstack([c,s.a]); im=(im*255).astype(np.uint8); im=Image.fromarray(im); b=im.getbbox(); im.crop(b).save('o/'+f+'.png'); return im
rib=lambda f=1.6,k=.12:(lambda b,x,y,d:b*(1-k*(.5+.5*np.sin(x*6.283/f)))[...,None])
def stripes(c,w=9,g=4):
    q=rgb(c); return lambda b,x,y,d: np.where((((y+x*.02)%w)<g)[...,None],q,b)
def hoodie(c,dk,f):
    p=P(); p.add('M68 42 Q64 8 100 5 Q136 8 132 42 L122 60 L78 60Z',c,r=14,h=12)
    p.add('M78 40 Q77 17 100 16 Q123 17 122 40 Q114 58 100 60 Q86 58 78 40Z',dk,r=20,h=-9,sh=0)
    sl='M66 42 Q46 45 38 64 L18 136 Q16 146 25 149 L42 153 Q49 153 51 145 L68 98Z'
    p.both(sl,c,r=15,h=13,fold=1.5,ax=(9,7)); p.both('M17 139 Q32 149 50 147 L47 163 Q30 165 14 156Z',c,r=6,h=6,fold=0,pat=rib())
    p.add('M66 41 Q82 50 100 62 Q118 50 134 41 Q149 45 151 62 L149 160 Q100 169 51 160 L49 62 Q51 45 66 41Z',c,r=22,h=17,fold=1.5,ax=(8,20))
    p.add('M51 157 Q100 166 149 157 L146 174 Q100 183 54 174Z',c,r=6,h=6,fold=0,pat=rib(2),sd=3)
    p.add('M76 114 L124 114 L141 150 Q100 158 59 150Z',c,r=5,h=4,fold=.7,sd=4)
    p.both('M71 38 Q64 20 82 9 Q76 32 89 46 Q97 55 101 64 L93 68 Q75 58 71 38Z',c,r=7,h=8,fold=.4)
    for x in(88,110): p.add(f'M{x} 62 Q{x-2} 80 {x} 97 L{x+3.4} 97 Q{x+1.6} 80 {x+3.2} 62Z','#f3f1ea',r=1.7,h=3,fold=0,sd=3); p.add(f'M{x-.6} 96 L{x+4} 96 L{x+4} 103 L{x-.6} 103Z','#d9c07a',r=2,h=3,fold=0,mat='metal',sd=2)
    p.save(f)
def shirt(c,dk,f,polo=1,pat=None,col2=None):
    p=P(); col2=col2 or c; p.add('M72 32 Q100 14 128 32 Q116 52 100 52 Q84 52 72 32Z',dk,r=20,h=-8,sh=0,fold=0)
    p.both('M68 31 Q46 35 36 50 L13 86 Q11 91 16 94 L43 107 Q48 108 50 103 L66 76Z',c,r=14,h=12,fold=1.1,ax=(8,8),pat=pat)
    p.both('M15.500 83 L49 99 L46 108 L11 91Z',col2,r=3,h=3.500,fold=0,pat=rib(1.5),sd=2)
    p.add('M69 30 Q82 54 100 55 Q118 54 131 30 Q147 34 151 47 L149 174 Q100 183 51 174 L49 47 Q53 34 69 30Z',c,r=24,h=17,fold=1.5,ax=(8,24),pat=pat)
    if polo:
        p.add('M94 52 L106 52 L106 92 L94 92Z',c,r=2,h=2,fold=0,sd=2)
        for y in(64,75,86): p.add(f'M98 {y} Q98 {y-2} 100 {y-2} Q102 {y-2} 102 {y} Q102 {y+2} 100 {y+2} Q98 {y+2} 98 {y}Z','#ffffff',r=2,h=2,fold=0,mat='leather',sd=1.5)
        p.both('M75 24 Q67 29 67 37 L85 62 Q94 60 100 52 Q83 46 75 24Z',col2,r=5,h=6,fold=0,pat=rib(1.4,.07),sd=4)
    else: p.add('M69 30 Q82 57 100 57 Q118 57 131 30 L125 27 Q115 49 100 49 Q85 49 75 27Z',c,r=3,h=4,fold=0,pat=rib(1.5),sd=2)
    p.save(f)
def goldwork(cx,w,c='#c8963c',c2='#8d2b2b'):
    g=rgb(c); g2=rgb(c2)
    def f(b,x,y,d):
        u=(x-cx); e=np.sin(y*1.05)*np.cos(u*1.25)+.55*np.sin((y+u)*.9)*np.sin((y-u)*.9)
        b=np.where((e>.28)[...,None],g,b); return np.where((e<-.75)[...,None],g2,b)
    return f
def panjabi(c,f,gc='#b98532'):
    p=P(); gw=goldwork(100,8,gc,gc); p.add('M80 26 Q100 14 120 26 Q112 40 100 40 Q88 40 80 26Z','#8a8272',r=20,h=-6,sh=0,fold=0)
    p.both('M73 27 Q54 31 48 46 L24 128 Q22 134 28 136 L44 141 Q50 142 52 136 L68 86Z',c,r=13,h=11,fold=1.4,ax=(8,9)); p.both('M25.500 122 L54 131 L50 142 L21 134Z',c,r=4,h=4,fold=0,pat=gw,sd=2)
    p.add('M74 26 Q86 42 100 44 Q114 42 126 26 Q143 30 146 44 L152 194 Q100 200 48 194 L54 44 Q57 30 74 26Z',c,r=22,h=16,fold=1.7,ax=(7,34))
    p.add('M91 40 L109 40 L109 104 L100 112 L91 104Z',c,r=2.5,h=2.5,fold=0,pat=gw,sd=2)
    for y in(52,66,80,94): p.add(f'M97.600 {y} Q97.600 {y-2.4} 100 {y-2.4} Q102.400 {y-2.4} 102.400 {y} Q102.400 {y+2.4} 100 {y+2.4} Q97.600 {y+2.4} 97.600 {y}Z','#f7e3a8',r=2.4,h=2.6,fold=0,mat='metal',sd=1.5)
    p.add('M74 25 Q86 46 100 47 Q114 46 126 25 L121 21 Q112 38 100 38 Q88 38 79 21Z',c,r=4,h=5,fold=0,pat=gw,sd=2); p.save(f)
def dress(c,c2,f,gc='#f0c04a'):
    p=P(); gw=goldwork(100,20,gc,c2)
    p.add('M134 28 Q158 40 164 90 L178 184 Q164 192 150 186 Q150 100 128 44Z',c2,r=9,h=9,fold=2.4,ax=(3.4,30),pat=lambda b,x,y,d:np.where((y>170)[...,None],rgb(gc),b))
    p.add('M72 26 Q100 18 128 26 L122 62 L78 62Z','#6b1830',r=20,h=-6,sh=0,fold=0)
    p.both('M72 27 Q56 31 50 44 L34 98 Q33 103 38 105 L52 110 Q57 110 59 106 L70 76Z',c,r=11,h=10,fold=1.1,ax=(7,8)); p.both('M36 90 L61 98 L57 110 L32 102Z',c,r=3,h=3.5,fold=0,pat=gw,sd=2)
    def bd(b,x,y,d): b=np.where((y>172)[...,None],gw(b,x,y,d),b); dot=((np.sin(x*.52)*np.sin(y*.52))>.93)&(y>92); return np.where(dot[...,None],rgb(gc),b)
    p.add('M73 25 Q82 52 100 58 Q118 52 127 25 Q143 29 146 46 L138 96 Q150 140 160 188 Q100 200 40 188 Q50 140 62 96 L54 46 Q57 29 73 25Z',c,r=22,h=16,fold=2.3,ax=(5,34),pat=bd)
    p.add('M73 25 Q82 52 100 58 Q118 52 127 25 L136 30 Q132 78 100 98 Q68 78 64 30Z',c,r=4,h=3.4,fold=0,pat=gw,sd=2); p.save(f)
def stack(cols,f,pats=None):
    p=P(); n=len(cols); hh=150/n if n<6 else 24; y=186
    for i,c in enumerate(cols):
        j=(i*37%9)-4; a,b=22+j,178+j; t=y-hh
        p.add(f'M{a+6} {y} Q{a-6} {y} {a-4} {y-hh/2} Q{a-6} {t} {a+8} {t} L{b-4} {t+1} Q{b+3} {t+1} {b+2} {y-hh/2} Q{b+3} {y} {b-4} {y}Z',c,r=hh*.42,h=hh*.36,fold=.9,ax=(26,3),pat=(pats[i] if pats else None),sd=5)
        dk='#%02x%02x%02x'%tuple(int(v*110) for v in rgb(c)); p.add(f'M{a+3} {y-hh*.5} Q100 {y-hh*.44} {b-1} {y-hh*.5} L{b-1} {y-hh*.46} Q100 {y-hh*.4} {a+3} {y-hh*.45}Z',dk,r=2,h=0,fold=0,sh=0)
        y-=hh*.9
    p.save(f)
def jeans(f,c='#33567f'):
    p=P(); wash=lambda b,x,y,d:b*(1+.42*np.exp(-((x-74)/13)**2-((y-92)/46)**2)+.42*np.exp(-((x-126)/13)**2-((y-92)/46)**2))[...,None]
    leg='M60 22 L101 22 L101 78 L94 190 Q76 194 58 189 L50 60Z'
    p.add(mir(leg),c,r=17,h=14,fold=1.6,ax=(9,12),pat=wash); p.add(leg,c,r=17,h=14,fold=1.6,ax=(9,12),pat=wash)
    p.add('M59 14 L141 14 L143 28 L57 28Z',c,r=4,h=4.5,fold=.2,sd=2); 
    for x in(68,96,126): p.add(f'M{x} 12 L{x+5} 12 L{x+5} 31 L{x} 31Z',c,r=2,h=2.5,fold=0,sd=2)
    p.both('M58 31 Q74 34 78 52 L74 53 Q70 38 58 35Z','#d9a04e',r=1.4,h=1,fold=0,sh=.1,sd=1); p.add('M97 19 Q97 16 100 16 Q103 16 103 19 Q103 22 100 22 Q97 22 97 19Z','#e8b75c',r=3,h=3,fold=0,mat='metal',sd=2)
    p.both('M57 184 L95 187 L94 193 L57 190Z','#d9a04e',r=1,h=.6,fold=0,sh=0); p.save(f)
def sneaker(f,c,c2,sole='#ffffff'):
    p=P(); p.add('M62 76 L72 58 Q80 52 88 60 L110 84Z',c2,r=8,h=8,fold=.4)
    p.add('M20 144 Q13 112 20 88 Q26 78 40 86 Q54 92 64 76 L78 60 Q90 62 100 78 Q124 106 160 114 Q188 121 187 146Z',c,r=22,h=17,fold=.6,ax=(12,10))
    p.add('M20 140 Q15 112 20 90 Q26 80 38 86 Q46 110 46 144Z',c2,r=9,h=5,fold=.2,sd=2); p.add('M136 107 Q164 112 178 121 Q188 130 187 146 L142 146 Q146 124 136 107Z',c2,r=12,h=7,fold=.2,sd=3)
    p.add('M58 146 L86 90 L97 96 L74 146Z M84 146 L108 104 L118 110 L100 146Z',c2,r=4,h=3,fold=0,sd=2)
    p.add('M12 138 Q100 147 189 138 Q194 152 184 160 Q100 166 20 160 Q8 154 12 138Z',sole,r=8,h=8,fold=0,mat='rubber',sd=2); p.add('M14 153 Q100 161 190 152 Q189 159 183 161 Q100 167 21 161 Q14 159 14 153Z',c2,r=3,h=2.5,fold=0,mat='rubber',sd=1)
    for i in range(5): x,y=80+i*9.6,66+i*8.4; p.add(f'M{x-9} {y+5} Q{x} {y-5} {x+9} {y-2} L{x+10} {y+3} Q{x+1} {y+1} {x-6} {y+9}Z','#ffffff',r=2.4,h=3.4,fold=0,sd=2)
    p.save(f)
def bag(f,c,gold='#e2b04a'):
    p=P(); p.add('M58 90 Q56 18 100 18 Q144 18 142 90 L133 90 Q135 28 100 28 Q65 28 67 90Z',c,r=5,h=6,fold=0,mat='leather')
    p.add('M42 80 Q100 70 158 80 Q166 82 168 92 L178 166 Q178 176 168 178 Q100 188 32 178 Q22 176 22 166 L32 92 Q34 82 42 80Z',c,r=26,h=20,fold=.5,ax=(14,14),mat='leather')
    p.add('M38 82 Q100 70 162 82 Q170 100 164 122 Q132 142 100 142 Q68 142 36 122 Q30 100 38 82Z',c,r=14,h=9,fold=.3,mat='leather',sd=6)
    p.add('M89 128 L111 128 L111 154 Q100 158 89 154Z',gold,r=4,h=5,fold=0,mat='metal',sd=3); p.both('M55 84 L70 84 L70 97 L55 97Z',gold,r=3,h=4,fold=0,mat='metal',sd=2); p.save(f)
def pack(f,c,c2,gold='#f3c64c'):
    p=P(); p.add('M82 22 Q82 8 100 8 Q118 8 118 22 L111 22 Q111 15 100 15 Q89 15 89 22Z',c2,r=3.5,h=5,fold=0)
    p.both('M42 92 Q24 98 24 118 L26 168 Q34 178 46 176Z',c2,r=10,h=9,fold=.6)
    p.add('M42 70 Q42 18 100 18 Q158 18 158 70 L162 172 Q160 188 144 189 Q100 193 56 189 Q40 188 38 172Z',c,r=26,h=20,fold=1,ax=(12,14))
    p.add('M50 64 Q54 32 100 31 Q146 32 150 64 L146 65 Q142 36 100 35 Q58 36 54 65Z',gold,r=1.8,h=2.4,fold=0,mat='metal',sd=2)
    p.add('M54 108 Q100 98 146 108 L149 172 Q148 180 138 181 Q100 185 62 181 Q52 180 51 172Z',c2,r=13,h=11,fold=.7,sd=6); p.add('M54 122 Q100 112 146 122 L146 126 Q100 116 54 126Z',gold,r=1.8,h=2.4,fold=0,mat='metal',sd=2); p.add('M96 119 L104 119 L103 138 L97 138Z','#ffffff',r=2.5,h=3,fold=0,sd=3); p.save(f)
def gift(f,c,r):
    p=P(); p.add('M34 84 L166 84 L160 186 L40 186Z',c,r=5,h=5,fold=.2,mat='rubber'); p.add('M26 62 L174 62 L174 90 L26 90Z',c,r=5,h=6,fold=0,mat='rubber',sd=5); p.add('M88 62 L112 62 L112 187 L88 187Z',r,r=4,h=4,fold=.3,mat='leather',sd=3)
    p.both('M100 60 Q76 18 52 28 Q34 42 60 58 Q80 66 100 60Z',r,r=9,h=10,fold=.5,mat='leather'); p.add('M90 52 Q100 46 110 52 L112 66 Q100 72 88 66Z',r,r=6,h=7,fold=0,mat='leather',sd=3); p.save(f)
def formal(c,f,pat=None):
    p=P(); p.add('M74 28 Q100 14 126 28 Q114 46 100 46 Q86 46 74 28Z','#8fa0b8',r=20,h=-6,sh=0,fold=0)
    p.both('M71 28 Q52 32 46 48 L22 132 Q20 139 27 142 L42 146 Q49 147 51 140 L67 90Z',c,r=12,h=11,fold=1.3,ax=(8,9),pat=pat); p.both('M22 130 L53 139 L49 152 L17 143Z',c,r=4,h=4.5,fold=.2,sd=3)
    p.add('M72 27 Q84 48 100 50 Q116 48 128 27 Q144 31 148 46 L148 170 Q126 184 100 176 Q74 184 52 170 L52 46 Q56 31 72 27Z',c,r=22,h=16,fold=1.5,ax=(8,24),pat=pat)
    p.add('M95 48 L105 48 L105 178 L95 178Z',c,r=2,h=2,fold=0,sd=2); p.add('M116 78 L138 78 L138 98 L127 105 L116 98Z',c,r=2.5,h=2.5,fold=0,sd=2,pat=pat)
    for y in(60,80,100,120,140,160): p.add(f'M98 {y} Q98 {y-2} 100 {y-2} Q102 {y-2} 102 {y} Q102 {y+2} 100 {y+2} Q98 {y+2} 98 {y}Z','#ffffff',r=2,h=2,fold=0,mat='leather',sd=1.5)
    p.both('M78 19 Q70 24 70 33 L86 58 Q96 54 100 46 Q86 40 78 19Z',c,r=4,h=5.5,fold=0,sd=4); p.save(f)
def abaya(c,f,g='#e6c26a'):
    p=P(); gw=goldwork(100,9,g,g); p.add('M80 24 Q100 14 120 24 L116 44 L84 44Z','#06231d',r=20,h=-6,sh=0,fold=0)
    p.both('M74 25 Q58 29 52 42 L18 128 L48 146 L70 92Z',c,r=13,h=11,fold=1.8,ax=(6,12)); p.both('M22 116 L54 135 L48 147 L16 128Z',g,r=3,h=3,fold=0,pat=gw,sd=2)
    p.add('M75 24 Q86 38 100 40 Q114 38 125 24 Q140 28 144 42 L166 194 Q100 202 34 194 L56 42 Q60 28 75 24Z',c,r=22,h=16,fold=2.8,ax=(4.5,40)); p.add('M94 38 L106 38 L108 198 L92 198Z',c,r=2,h=2,fold=0,pat=gw,sd=3); p.save(f)
def frock(c,c2,f):
    p=P(); p.add('M78 40 Q100 30 122 40 L118 62 L82 62Z','#a8326a',r=20,h=-6,sh=0,fold=0); p.both('M74 41 Q48 38 38 58 Q36 72 50 78 L68 76Z',c,r=14,h=14,fold=1.6,ax=(4,8))
    dots=lambda b,x,y,d:np.where((((np.sin(x*.42)*np.sin(y*.42))>.8))[...,None],rgb('#ffffff'),b)
    p.add('M60 104 Q100 112 140 104 Q162 146 178 180 Q100 204 22 180 Q38 146 60 104Z',c,r=20,h=18,fold=3.6,ax=(3.6,30),pat=dots); p.add('M24 174 Q100 198 176 174 L180 184 Q100 208 20 184Z',c2,r=5,h=6,fold=1,ax=(3,4),sd=3)
    p.add('M74 40 Q84 58 100 60 Q116 58 126 40 Q138 42 139 58 L141 108 Q100 116 59 108 L61 58 Q62 42 74 40Z',c,r=18,h=13,fold=.8); p.add('M58 100 Q100 109 142 100 L143 113 Q100 122 57 113Z',c2,r=5,h=5,fold=.2,sd=3)
    p.both('M100 106 Q84 88 70 95 Q64 108 78 114 Q90 114 100 108Z',c2,r=6,h=7,fold=.3,sd=4); p.add('M95 102 Q100 99 105 102 L106 113 Q100 116 94 113Z',c2,r=4,h=5,fold=0,sd=3); p.save(f)
def belt(f):
    p=P(); c='#6b3a1e'
    p.add('M20 74 Q20 26 84 26 Q148 26 148 74 Q148 122 84 122 Q20 122 20 74Z M44 74 Q44 100 84 100 Q124 100 124 74 Q124 48 84 48 Q44 48 44 74Z',c,r=9,h=10,fold=.3,mat='leather',rule='evenodd')
    p.add('M108 84 L176 96 Q184 104 176 114 L104 104Z',c,r=6,h=6,fold=.2,mat='leather',sd=5); p.add('M92 78 L128 84 L125 112 L89 106Z M99 86 L97 99 L118 103 L120 90Z','#e8bd55',r=4,h=6,fold=0,mat='metal',rule='evenodd',sd=4)
    p.add('M58 116 L172 128 Q180 130 179 138 L172 184 Q170 192 162 191 L52 178 Q45 176 46 168 L50 122 Q51 115 58 116Z','#8d4a24',r=9,h=9,fold=.5,ax=(14,12),mat='leather',sd=7); p.add('M54 142 L176 155 L175 158 L53 145Z','#4d2611',r=1.5,h=0,fold=0,sh=0); p.add('M140 146 L160 148 L158 164 L138 162Z','#e8bd55',r=3,h=4,fold=0,mat='metal',sd=3); p.save(f)
if __name__=='__main__':
    check=lambda b,x,y,d:np.where((((x%16)<1.6)|((y%16)<1.6))[...,None],rgb('#ffffff'),b)
    formal('#7fb2ee','shirt',check); abaya('#0f5a48','abaya'); frock('#ff7fb0','#ffffff','frock'); belt('belt'); shirt('#ff8a2a','#a34f0b','kid',0,stripes('#ffffff',22,7))
    hoodie('#2f6fe0','#173a80','hoodie'); hoodie('#e8483f','#8a1f1a','hoodie2'); shirt('#0f8a6c','#08503f','polo',1,None,'#ffffff'); shirt('#f7f6f1','#a9a79c','polo2',1,stripes('#22386e'),'#22386e'); shirt('#ffc42e','#a87608','tee',0); panjabi('#fbf6ea','panjabi'); dress('#e0336b','#ffb02e','dress'); dress('#7a3fc0','#f58ab6','dress2')
    jeans('jeans'); sneaker('shoe','#f4f4f2','#e8483f'); sneaker('shoe2','#2f6fe0','#ffc42e'); bag('bag','#c22f38'); bag('bag2','#a8643a'); pack('pack','#7b2fd0','#ff8a2a'); gift('gift','#ffcf3f','#e0336b'); gift('gift2','#2f6fe0','#ffffff')
    z=goldwork(100,90,'#ffd45c','#8d1f2f'); stack(['#0f7a5c','#d8335f','#ffb02e','#5a35b5'],'saree',[z if i%2==0 else (lambda b,x,y,d:np.where((x>140)[...,None],z(b,x,y,d),b)) for i in range(4)])
