# Silkzo hang tag, print file: CMYK, all vector, 50 x 95 mm + 3 mm bleed. Drawn in the picture's own units: 557 x 1058.
import json,re
from reportlab.pdfgen import canvas
from reportlab.lib.colors import CMYKColor as C
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics; from reportlab.pdfbase.ttfonts import TTFont
from svgelements import Path,Move,Line,CubicBezier,QuadraticBezier,Arc,Close
for n in ('kau','nun6','nun8'): pdfmetrics.registerFont(TTFont(n,n+'.ttf'))
LG=json.load(open('logo.json')); W,H=557.,1058.; S=50*mm/W; BL=3*mm; PG=12*mm
K=C(.60,.50,.50,1); WH=C(0,0,0,0); G1=C(.02,.22,.80,0); G2=C(.10,.36,.95,.04); G3=C(.22,.50,1,.14); GF=C(.05,.30,.90,.02); GR=C(.55,.45,.45,.78)
class T:
    def __init__(s,c,mark=True):
        s.c=c; c.saveState(); c.translate(PG,PG+95*mm); c.scale(S,-S)
    def end(s): s.c.restoreState()
    def path(s,d,x=0,y=0,k=1):
        p=s.c.beginPath(); f=lambda q:(x+q.x*k,y+q.y*k)
        for g in Path(d) if isinstance(d,str) else d:
            if isinstance(g,Move): p.moveTo(*f(g.end))
            elif isinstance(g,Close): p.close()
            elif isinstance(g,Line): p.lineTo(*f(g.end))
            elif isinstance(g,CubicBezier): p.curveTo(*f(g.control1),*f(g.control2),*f(g.end))
            elif isinstance(g,QuadraticBezier):
                a,b,e=g.start,g.control,g.end; c1=a+(b-a)*(2/3); c2=e+(b-e)*(2/3); p.curveTo(*f(c1),*f(c2),*f(e))
            elif isinstance(g,Arc):
                for q in g.as_cubic_curves(): p.curveTo(*f(q.control1),*f(q.control2),*f(q.end))
        return p
    def fill(s,d,col,x=0,y=0,k=1): s.c.setFillColor(col); s.c.drawPath(s.path(d,x,y,k),stroke=0,fill=1,fillMode=0)
    def stroke(s,d,col,w,x=0,y=0,k=1): s.c.setStrokeColor(col); s.c.setLineWidth(w); s.c.setLineCap(1); s.c.setLineJoin(1); s.c.drawPath(s.path(d,x,y,k),stroke=1,fill=0)
    def grad(s,d,p0,p1,cols,pos=None,x=0,y=0,k=1):
        s.c.saveState(); s.c.clipPath(s.path(d,x,y,k),stroke=0,fill=0); s.c.linearGradient(*p0,*p1,cols,pos,extend=True); s.c.restoreState()
    def text(s,t,x,y,font,size,col,align='l',track=0,rot=0,skew=0):
        c=s.c; w=pdfmetrics.stringWidth(t,font,size)+track*(len(t)-1); c.saveState(); c.translate(x,y); c.rotate(rot); c.scale(1,-1)
        if skew: c.transform(1,0,skew,1,0,0)
        o=c.beginText({'l':0,'c':-w/2,'r':-w}[align],0); o.setFont(font,size); o.setFillColor(col); o.setCharSpace(track); o.textOut(t); c.drawText(o); c.restoreState(); return w
B=BL/S; OCT='M127 0L430 0L557 112L557 958L452 1058L104 1058L0 968L0 118Z'
def ground(t): t.fill(f'M{-B} {-B}L{W+B} {-B}L{W+B} {H+B}L{-B} {H+B}Z',K)
def logo(t,cx,top,w):
    k=w/1366; x=cx-767*k; y=top-105*k
    t.fill(LG['sw'],WH,x,y,k); t.grad(LG['sg'],(cx-460*k,top+480*k),(cx+420*k,top+60*k),[G2,G1,GF,G2,G1],[0,.3,.5,.75,1],x,y,k); t.fill(LG['word'],WH,x,y,k); t.fill(LG['tag'],WH,x,y,k)
    for a,b in ((86,213),(1323,1450)): t.fill(f'M{a} 916L{b} 916L{b} 926L{a} 926Z',GF,x,y,k)
def ig(t,name,x,y,size,col):
    d=re.search(r'<path d="([^"]+)"',open(f'node_modules/simple-icons/icons/{name}.svg').read()).group(1); t.fill(d,col,x,y,size/24)
def front(t):
    ground(t); logo(t,W/2,118,478)
    # dark stripes, then the gold bands of his design
    t.fill(f'M{-B} 540L262 700L{-B} 838Z',C(.6,.5,.5,.88))
    t.c.saveState(); t.c.clipPath(t.path(f'M{-B} 548L252 700L{-B} 830Z'),stroke=0,fill=0)
    for i in range(18): t.fill(f'M{-B} {552+i*17}L290 {600+i*17}L290 {607+i*17}L{-B} {559+i*17}Z',K)
    t.c.restoreState()
    t.grad(f'M{-B} {508}L{-B} 532L238 692L280 676Z',(0,520),(280,690),[G1,G2,G1],[0,.55,1])
    t.grad(f'M{W+B} 604L368 696L{W+B} 794Z',(380,690),(W+B,740),[G3,C(.30,.55,1,.35),G1],[0,.35,1])
    t.grad(f'M{W+B} 524L{W+B} 588L{-B} 842L{-B} 836Z',(0,830),(W,540),[G1,G2,G1,G2],[0,.35,.75,1])
    t.grad(f'M540 612L372 690L{-B} 852L{-B} 847L420 640Z',(0,840),(540,615),[C(.02,.12,.55,0),G1,C(.02,.10,.45,0)],[0,.5,1])
    t.grad(f'M318 {H+B}L{W+B} 950L{W+B} {H+B}Z',(330,H),(W,960),[G2,G1,G2],[0,.6,1])
    t.text('Wear the',98,900,'kau',72,WH,rot=-14); t.text('Difference',160,976,'kau',84,GF,rot=-14)
    t.fill('M236 1022C300 980 400 938 520 924C416 947 330 983 254 1026C240 1034 226 1030 236 1022Z',GF)
FE='M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5zM16 8L2 22M17.5 15H9'
GEM='M6 3h12l4 6-10 13L2 9zM11 3L8 9l4 13 4-13-3-6M2 9h20'
SH='M12 2.5C9.5 4.5 7 5.2 4.2 5.4V12c0 5 3.4 8 7.8 9.6 4.400-1.600 7.800-4.600 7.800-9.600V5.400C17 5.200 14.500 4.500 12 2.500zM8.500 12l2.500 2.500 4.500-5'
CO='M7.200 15.500a4 4 0 0 1-1.200-7.400a4.300 4.300 0 0 1 3-4.200a4.300 4.300 0 0 1 6 0a4.300 4.300 0 0 1 3 4.200a4 4 0 0 1-1.200 7.400c-1.600.4-2.800-.2-3.600-1.200c-.7.9-1.900.9-2.400 0c-.8 1-2 1.600-3.600 1.200zM12 15v7M12 19.500c-2.200 0-3.600-1-4.200-3M12 19.500c2.200 0 3.600-1 4.200-3'
def back(t):
    ground(t); logo(t,W/2,104,372)
    for i,(d,a,b) in enumerate(((CO,'Premium Cotton','Fabric'),(FE,'Ultra Comfort',''),(GEM,'Trendy Design',''),(SH,'Long Lasting',''))):
        cy=392+i*63; r=28; t.stroke(f'M{152-r} {cy}A{r} {r} 0 1 1 {152+r} {cy}A{r} {r} 0 1 1 {152-r} {cy}Z',GF,2.2); t.stroke(d,WH,1.5,152-19,cy-19,38/24)
        if b: t.text(a,214,cy-4,'nun6',27,WH); t.text(b,214,cy+24,'nun6',27,WH)
        else: t.text(a,214,cy+9,'nun6',27,WH)
    t.fill('M42 630L515 630L515 633L42 633Z',GF)
    t.c.setFillColor(WH); t.c.roundRect(98,648,361,212,11,stroke=0,fill=1)
    for i,n in enumerate(('Size','Style','Color','Price')):
        y=678+i*27; t.text(n,118,y,'nun8',23,K); t.text(':',194,y,'nun8',23,K)
        if n=='Price': t.text('Tk',212,y,'nun8',23,K)
        t.fill(f'M{240 if n=="Price" else 212} {y+3}L438 {y+3}L438 {y+4}L{240 if n=="Price" else 212} {y+4}Z',GR)
    x=88; w=t.text('Follow Us :',x,904,'nun6',25,WH); x+=w+26
    for n in ('facebook','instagram','youtube','tiktok'): ig(t,n,x,882,30,WH); x+=54
    t.stroke('M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20zM2 12h20M12 2c5.500 5.500 5.500 14.500 0 20c-5.500-5.500-5.500-14.500 0-20',WH,1.6,146,922,28/24); t.text('www.silkzo.com',184,946,'nun6',29,WH)
    t.grad(f'M{-B} 968C140 986 200 962 330 966C430 968 500 978 {W+B} 930L{W+B} {H+B}L{-B} {H+B}Z',(0,1000),(W,1000),[G2,G1,GF,G1,G2],[0,.25,.5,.75,1])
    t.text('Thank You',W/2,1014,'kau',42,K,'c'); w=t.text('For Being With Silkzo',W/2-12,1042,'nun8',22,K,'c')
    t.stroke('M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z',K,1.8,W/2+w/2-2,1023,22/24)
def marks(c,name):
    c.setStrokeColor(C(1,1,1,1)); c.setLineWidth(.25); w,h=50*mm,95*mm
    for x in (PG,PG+w):
        for y0,y1 in ((PG-10*mm,PG-4*mm),(PG+h+4*mm,PG+h+10*mm)): c.line(x,y0,x,y1)
    for y in (PG,PG+h):
        for x0,x1 in ((PG-10*mm,PG-4*mm),(PG+w+4*mm,PG+w+10*mm)): c.line(x0,y,x1,y)
    c.setFillColor(C(0,0,0,1)); c.setFont('nun6',5); c.drawCentredString(PG+w/2,3.2*mm,name)
def make(fn,cut):
    c=canvas.Canvas(fn,initialFontName='nun6',pagesize=(50*mm+2*PG,95*mm+2*PG)); c.setTitle('Silkzo hang tag 50 x 95 mm'); c.setAuthor('MY ROSE BD')
    for nm,f in (('FRONT',front),('BACK',back)):
        c.setTrimBox((PG,PG,PG+50*mm,PG+95*mm)); c.setBleedBox((PG-BL,PG-BL,PG+50*mm+BL,PG+95*mm+BL))
        c.saveState(); p=c.beginPath(); p.rect(PG-BL,PG-BL,50*mm+2*BL,95*mm+2*BL); c.clipPath(p,stroke=0,fill=0); t=T(c); f(t); t.end(); c.restoreState(); marks(c,f'Silkzo tag · {nm} · 50 x 95 mm + 3 mm bleed · CMYK'); c.showPage()
    t=None
    c.setTrimBox((PG,PG,PG+50*mm,PG+95*mm)); t=T(c); t.stroke(OCT,C(0,1,0,0),1.2); r=2.25*mm/S; t.stroke(f'M{W/2-r} 58A{r} {r} 0 1 1 {W/2+r} 58A{r} {r} 0 1 1 {W/2-r} 58Z',C(0,1,0,0),1.2); t.end(); marks(c,'CUT LINE · pink = cut and 4.5 mm hole, do not print'); c.showPage(); c.save()
make('Silkzo-Tag-Print.pdf',True)

from PIL import Image,ImageDraw,ImageFilter
import subprocess
subprocess.run('pdftoppm -r 400 -png Silkzo-Tag-Print.pdf pg',shell=True)
P=400/72; px=lambda v:round(v*P)
out=Image.new('RGB',(2100,1900),(226,227,232)); x=170
for i in (1,2):
    im=Image.open(f'pg-{i}.png').convert('RGB').crop((px(PG),px(PG),px(PG+50*mm),px(PG+95*mm))); k=im.width/W; m=Image.new('L',(im.width*2,im.height*2),0); d=ImageDraw.Draw(m)
    n=[float(v) for v in re.findall(r'[\d.]+',OCT)]; d.polygon([(n[j]*k*2,n[j+1]*k*2) for j in range(0,16,2)],fill=255); r=25*k*2; cx,cy=W/2*k*2,58*k*2; d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=0); m=m.resize(im.size,3)
    sh=Image.new('L',out.size,0); sh.paste(m,(x+14,190+22)); sh=sh.filter(ImageFilter.GaussianBlur(22)); out.paste((120,122,132),(0,0),sh.point(lambda v:v*.6)); out.paste(im,(x,190),m)
    e=ImageDraw.Draw(out); cx,cy=x+W/2*k,190+58*k; [e.ellipse((cx-r1,cy-r1,cx+r1,cy+r1),outline=c,width=6) for r1,c in ((36,(214,160,40)),(41,(246,206,96)),(46,(200,146,32)))]; x+=950
out.save('Silkzo-Tag-Preview.jpg',quality=92)
