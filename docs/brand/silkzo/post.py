from PIL import Image,ImageDraw,ImageFilter
import numpy as np, subprocess, json, base64
src=open('cov.py').read().split("z=.86" if "z=.86;" in open('cov.py').read() else "z=.885")[0]; exec(src)
W,H=1080,1350; o=np.zeros((H,W,3),'uint8')
def put(im,x,y):
    global o; t=Image.new('RGB',(W,H)); t.paste(im,(x,y)); o=np.maximum(o,np.asarray(t))
z=.92
r=goods('Silkzo-Banner-1.png',((400,845),(528,790),(941,868)),815,z,170)
l=goods('Silkzo-Banner-2.png',((408,936),(450,866),(466,925),(545,862),(941,855)),735,.62,175)
r=r.crop((round(780*z),0,r.width,r.height)); put(r,W-r.width,H-r.height+20)
Image.fromarray(o).save('pbg.png')
