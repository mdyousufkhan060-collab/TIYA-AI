from PIL import Image, ImageDraw, ImageFilter
import numpy as np
O='/home/claude/tiya-ai/public/fashion/art/'; R=Image.LANCZOS
f=Image.open('foot.png').convert('RGBA')
A=np.asarray(f).astype(float); al=A[...,3]; al=np.where(al<14,0,al); A[...,3]=al; f=Image.fromarray(A.astype('uint8'),'RGBA')
rgb=A[...,:3]; sat=(rgb.max(2)-rgb.min(2))/np.maximum(rgb.max(2),1); g=np.clip((sat-.25)/.2,0,1)[...,None]
D=rgb*np.array([.93,.86,.8])*g+17*(1-g); dark=Image.fromarray(np.dstack([D,al]).astype('uint8'),'RGBA')
def lock(src,h):
    m=src.crop((300,105,1275,590)); w=src.crop((80,622,1450,862)); t=src.crop((80,892,1460,950)); s=h/485
    m=m.resize((round(975*s),h),R); ww=round(h*3.05); w=w.resize((ww,round(ww*240/1370)),R); t=t.resize((ww,round(ww*58/1380)),R)
    gap=round(h*.1); c=Image.new('RGBA',(m.width+ww-round(h*.02),h),(0,0,0,0)); c.alpha_composite(m); x=c.width-ww; y=round((h-w.height-gap-t.height)*.62); c.alpha_composite(w,(x,y)); c.alpha_composite(t,(x,y+w.height+gap)); return c
# three logos
s=Image.open('s.png').convert('RGB'); s.crop((30,-37+10,1224,1157+10)).resize((512,512),R).save(O+'silkzo-main.png',optimize=True); s.crop((30,-27,1224,1167)).resize((192,192),R).save(O+'silkzo-192.png',optimize=True)
ft=f.crop((74,100,1462,952)); ft.resize((900,round(900*852/1388)),R).save(O+'silkzo-footer.png',optimize=True)
p=lock(dark,240); p.save(O+'silkzo-print.png',optimize=True)
# banner 1: the name was written "Sikzo"
b1=Image.open('b1.png').convert('RGB'); d=ImageDraw.Draw(b1); d.polygon([(30,250),(128,186),(165,160),(856,160),(856,300),(834,385),(834,396),(30,396)],fill=(0,0,0)); l=lock(f,176); print(l.size); l=l.resize((790,round(790*l.height/l.width)),R); b1.paste(l,(48,396-l.height-4),l)
b2=Image.open('b2.png').convert('RGB'); b3=Image.open('b3.png').convert('RGB')
# cover: was "Slikzo"
c=Image.open('cover.png').convert('RGB'); a=np.asarray(c).astype(float).copy(); yy,xx=np.mgrid[0:774,0:2032]
m=Image.new('L',c.size,0); dm=ImageDraw.Draw(m); dm.polygon([(845,120),(1365,95),(1260,395),(1512,410),(1512,578),(1455,645),(570,645),(470,578),(540,395),(650,365)],fill=255)
import cv2
lm=np.zeros((774,2032),'uint8'); lm[606:632,338:570]=255; lm[608:638,1465:1686]=255
a=cv2.inpaint(np.asarray(c).copy(),lm,9,cv2.INPAINT_TELEA).astype(float)
a[404:774,1382:2032]=np.asarray(c).astype(float)[0:370,0:650][::-1,::-1]
m=m.filter(ImageFilter.GaussianBlur(3)); k=np.asarray(m)/255.
a*=(1-k[...,None]); c=Image.fromarray(a.astype('uint8')); q=ft.resize((round(560*1388/852),560),R); c.paste(q,((2032-q.width)//2,102),q); c.save('Silkzo-Facebook-Cover.png'); 
# banners for the site: phone = the picture itself; computer = its corner ribbons, its words and its goods set apart on a wide strip
def mask(fn,blur):
    m=Image.new('L',(1672,941),0); fn(ImageDraw.Draw(m)); return m.filter(ImageFilter.GaussianBlur(blur))
def wide(b,cuts,yg,tx,ts):
    W,H=2880,692; out=Image.new('RGB',(W,H),(0,0,0)); z=.8; oy=-22; blk=Image.new('RGB',b.size,(0,0,0))
    def put(m,sc,x,y):
        q=Image.composite(b,blk,m).resize((round(1672*sc),round(941*sc)),R); o=Image.new('RGB',(W,H),(0,0,0)); o.paste(q,(x,y)); a=np.maximum(np.asarray(out),np.asarray(o)); return Image.fromarray(a)
    out=put(mask(lambda d:(d.polygon([(0,0),(470,0),(0,253)],fill=255),d.polygon([(0,690),(0,941),(462,941)],fill=255)),4),z,0,oy)
    line=[]; y0=0
    for y1,x in cuts: line+=[(x,y0),(x,y1)]; y0=y1
    def goods(d):
        d.polygon(line+[(1672,941),(1672,0)],fill=255)
    g=np.asarray(mask(goods,3)).astype(float); yy,xx=np.mgrid[0:941,0:1672]; cx=cuts[-1][1]
    gl=np.clip((xx-(cx-420))/420.,0,1)*np.clip((yy-yg)/45.,0,1)*255; g=np.maximum(g,gl)
    out=put(Image.fromarray(g.astype('uint8')),z,W-round(1672*z),oy)
    def words(d):
        d.polygon([(0,262)]+[(470,0)]+[(x-4,min(y,yg)) for x,y in line if True]+[(round((yg-684)/.57),yg),(0,684)],fill=255)
    wm=np.asarray(mask(words,3)).astype(float)*np.clip((np.asarray(b).max(2)-85.)/65,0,1); wm[(yy>yg-55)&(xx>765)]=0; wm[xx<56]=0
    return put(Image.fromarray(wm.astype('uint8')),ts,tx,round(414-(236+yg)/2*ts))
for i,(b,cuts,yg) in enumerate(((b1,((400,845),(528,790),(941,868)),815),(b2,((408,936),(545,858),(941,855)),735),(b3,((941,847),),775)),1):
    b.save(f'Silkzo-Banner-{i}.png'); b.crop((0,0,1672,902)).resize((1179,636),R).save(O+f'silkzo-b{i}.webp',quality=84,method=6); wide(b,cuts,yg,1010,.9).save(O+f'silkzo-b{i}w.webp',quality=82,method=6)
