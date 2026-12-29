from PIL import Image,ImageDraw,ImageFilter
import numpy as np
R=Image.LANCZOS; W,H=2560,1440
exec(open('cov.py').read().split("z=.885")[0].replace("W,H=2032,774","W,H=2560,1440"))
# goods sized so the clothes stand inside the 423 px strip, but fill the TV picture too
z=.80; w,h=round(1672*z),round(941*z)
r=goods('Silkzo-Banner-1.png',((400,845),(528,790),(941,868)),815,z,170)
l=goods('Silkzo-Banner-2.png',((408,936),(450,866),(466,925),(545,862),(941,855)),735,z,175).transpose(Image.FLIP_LEFT_RIGHT)
o=np.zeros((H,W,3),'uint8')
def put(im,x,y):
    global o; t=Image.new('RGB',(W,H)); t.paste(im,(x,y)); o=np.maximum(o,np.asarray(t))
put(r,W-w-190,(H-h)//2-20); put(l,190,(H-h)//2-20)
a=o.astype(float); y0=(H-h)//2-20; y1=y0+h
def smear(col,n):
    out_=np.zeros((H,n,3)); c=Image.fromarray(col[:,None,:].astype('uint8')).resize((8,H))
    for i in range(n):
        b=np.asarray(c.filter(ImageFilter.GaussianBlur(4+i*.22)))[:,4,:].astype(float); out_[:,i]=b*(1-i/n)**1.6
    return out_
a[:,:190]=smear(a[:,192],190)[:,::-1]; a[:,W-190:]=smear(a[:,W-193],190)
yy=np.arange(H); g=np.clip((yy-y0)/150.,0,1)*np.clip((y1-yy)/110.,0,1); g=g*g*(3-2*g)
a*=g[:,None,None]
out=Image.fromarray(a.clip(0,255).astype('uint8'))
f=Image.open('/home/claude/tiya-ai/public/fashion/art/silkzo-footer.png').convert('RGBA')
k=640/f.width; f=f.resize((640,round(f.height*k)),R)
hh=f.height
print(f.size)
if hh>400: k=400/hh; f=f.resize((round(f.width*k),400),R)
out.paste(f,((W-f.width)//2,(H-f.height)//2),f)
out.save('Silkzo-YouTube-Banner.png',optimize=True)
t=out.copy(); d=ImageDraw.Draw(t); d.rectangle((507,508,2053,931),outline=(255,60,60),width=4); d.rectangle((0,508,2559,931),outline=(60,160,255),width=3)
t.resize((1280,720)).save('yt.png')
