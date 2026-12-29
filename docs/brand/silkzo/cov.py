from PIL import Image,ImageDraw,ImageFilter
import numpy as np
R=Image.LANCZOS; W,H=2032,774
def goods(fn,cuts,yg,z,top):
    b=Image.open(fn).convert('RGB'); m=Image.new('L',b.size,0); line=[]; y0=0
    for y1,x in cuts: line+=[(x,y0),(x,y1)]; y0=y1
    ImageDraw.Draw(m).polygon(line+[(1672,941),(1672,0)],fill=255); g=np.asarray(m.filter(ImageFilter.GaussianBlur(3))).astype(float); yy,xx=np.mgrid[0:941,0:1672]; cx=cuts[-1][1]
    g=np.maximum(g,np.clip((xx-(cx-420))/420.,0,1)*np.clip((yy-yg)/45.,0,1)*255)
    q=np.clip((xx-cuts[0][1])/330.,0,1)**1.3; v=np.clip((yy-top)/60.,0,1); g=g*(q*(1-v)+v)
    a=np.asarray(b)*(g/255.)[...,None]; return Image.fromarray(a.astype('uint8')).resize((round(1672*z),round(941*z)),R)
z=.885; w=round(1672*z)
r=goods('Silkzo-Banner-1.png',((400,845),(528,790),(941,868)),815,z,170); l=goods('Silkzo-Banner-2.png',((408,936),(450,866),(466,925),(545,862),(941,855)),735,z,175).transpose(Image.FLIP_LEFT_RIGHT)
o=np.zeros((H,W,3),'uint8')
def put(im,x,y):
    global o; t=Image.new('RGB',(W,H)); t.paste(im,(x,y)); o=np.maximum(o,np.asarray(t))
put(r,W-w,-52); put(l,0,-56)
out=Image.fromarray(o); f=Image.open('Silkzo-Logo-Clear.png').convert('RGBA'); f=Image.open('/home/claude/tiya-ai/public/fashion/art/silkzo-footer.png').convert('RGBA'); k=536/f.width; f=f.resize((536,round(f.height*k)),R); out.paste(f,((W-536)//2-6,72),f)
out.save('Silkzo-Facebook-Cover-Clothes.png')
t=out.copy(); d=ImageDraw.Draw(t); d.ellipse((1016-330,500,1016+330,1160),fill=(40,40,42)); t.resize((1720,655)).save('cv2.png')
p=out.crop((328,0,1704,774)).resize((688,387)); s=Image.new('RGB',(1720,680),(240,240,240)); s.paste(out.resize((1016,387)),(0,0)); s.paste(p,(1026,0)); s.save('cv.png')
