# colour variants of our own six drawings (the other website's 100 products) + brand marks
from PIL import Image
import cairosvg,re
for k in ['panjabi','saree','bag','shoe','watch','kurti']:
    im=Image.open(f's/{k}.png').convert('RGB');h,s,v=im.convert('HSV').split()
    for i,d in enumerate([0,45,95,150,205]):
        Image.merge('HSV',(h.point(lambda p:(p+d)%256),s,v)).convert('RGB').save(f's/{k}_{i}.png')
for n,c in (('shopify','#7AB55C'),('woocommerce','#873EFF')):
    s=open(f'/tmp/si/package/icons/{n}.svg').read().replace('<svg ',f'<svg fill="{c}" ');cairosvg.svg2png(bytestring=s.encode(),write_to=f's/{n}.png',output_width=400)
