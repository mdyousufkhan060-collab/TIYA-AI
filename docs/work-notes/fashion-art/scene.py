import base64,random,io,sys
from PIL import Image
from playwright.sync_api import sync_playwright
A='/home/claude/tiya-ai/public/fashion/art/'
b=lambda n:'data:image/png;base64,'+base64.b64encode(open(f'o/{n}.png','rb').read()).decode()
W,H=1240,900
def pod(x,y,w,h,c1,c2,c3):
    r=w*.115;i=f'g{x}{y}';x0,x1=x-w/2,x+w/2
    return f'''<defs><linearGradient id="{i}"><stop offset="0" stop-color="{c2}"/><stop offset=".22" stop-color="{c1}"/><stop offset=".55" stop-color="{c2}"/><stop offset="1" stop-color="{c3}"/></linearGradient><radialGradient id="{i}t" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".55" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></radialGradient></defs>
<ellipse cx="{x}" cy="{y+h+r*.35}" rx="{w*.56}" ry="{r*1.1}" fill="#000" opacity=".16" filter="url(#bl)"/>
<path d="M{x0} {y} V{y+h} A{w/2} {r} 0 0 0 {x1} {y+h} V{y}Z" fill="url(#{i})"/><path d="M{x0} {y+h*.0+14} A{w/2} {r} 0 0 0 {x1} {y+14}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="5"/>
<ellipse cx="{x}" cy="{y}" rx="{w/2}" ry="{r}" fill="url(#{i}t)" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>'''
def it(n,x,y,h,rot=0):  # stands with its foot at (x,y)
    im=Image.open(f'o/{n}.png');w=h*im.width/im.height
    return f'<ellipse cx="{x}" cy="{y}" rx="{w*.42}" ry="{w*.055+4}" fill="#000" opacity=".3" filter="url(#bs)"/><image href="{b(n)}" x="{x-w/2:.0f}" y="{y-h+4:.0f}" width="{w:.0f}" height="{h}" transform="rotate({rot} {x} {y})"/>'
def balloon(x,y,s,c,d): return f'<g transform="translate({x},{y}) scale({s})"><defs><radialGradient id="b{x}" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".22" stop-color="{c}"/><stop offset="1" stop-color="{d}"/></radialGradient></defs><path d="M0 62 Q-10 130 8 190" stroke="{d}" stroke-width="3" fill="none"/><ellipse rx="50" ry="60" fill="url(#b{x})"/><path d="M-7 58 L7 58 L0 70Z" fill="{d}"/></g>'
def scene(name,c,items,pods,extra=''):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs><filter id="bl" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="16"/></filter><filter id="bs" x="-30%" y="-120%" width="160%" height="340%"><feGaussianBlur stdDeviation="7"/></filter></defs>{extra}{"".join(items[k] if isinstance(items[k],str) else "" for k in range(len(items)))}</svg>'
    return name,svg
P1=('#19b48d','#0b7d61','#064c3b');P2=('#ff6a5c','#c9281f','#7d120d');P3=('#4a8cff','#1b55c8','#0d2f7a');P4=('#ffb84d','#f07f13','#a44c05')
S=[
 scene('b1',0,[pod(620,470,470,250,*P1),it('panjabi',620,478,400),pod(290,610,430,180,*P1),it('hoodie',285,618,400),pod(945,590,440,200,*P1),it('polo2',930,600,370),it('jeans',1120,606,330),it('shoe',470,800,150),it('gift2',760,815,150),it('bag2',1090,836,170)],0,balloon(130,150,1.1,'#ffcf3f','#d98a00')+balloon(1140,140,1,'#ff6a5c','#b81f17')),
 scene('b2',0,[pod(620,480,460,240,*P4),it('hoodie2',620,488,390),pod(290,620,430,170,*P4),it('tee',285,628,350),pod(945,600,440,190,*P4),it('bag',890,612,290),it('pack',1078,616,320),it('gift',470,830,190),it('shoe2',770,826,160)],0,balloon(150,190,1.1,'#ff5fa0','#b81758')+balloon(1120,130,1,'#4a8cff','#1b45a8')),
 scene('b3',0,[pod(620,470,470,250,*P2),it('dress',620,478,410),pod(290,610,430,180,*P2),it('saree',290,622,290),pod(945,590,440,200,*P2),it('dress2',895,602,365),it('abaya',1080,606,325),it('bag',480,822,190),it('gift',780,826,180)],0,balloon(150,180,1.05,'#ffcf3f','#d98a00')+balloon(1150,130,.95,'#b05cff','#5a1fb0')),
 scene('b4',0,[pod(620,500,480,230,*P3),it('pack',620,510,400),pod(290,620,430,170,*P3),it('shoe',290,634,235),pod(945,600,440,190,*P3),it('bag2',900,614,290),it('belt',1100,618,225),it('shoe2',470,820,180),it('gift2',790,826,180)],0,balloon(150,210,1.1,'#ff6a5c','#b81f17')+balloon(1130,170,1,'#ffcf3f','#d98a00')),
 scene('b5',0,[pod(620,490,460,240,*P4),it('frock',620,498,380),pod(290,620,430,170,*P4),it('kid',290,630,330),pod(945,600,440,190,*P4),it('pack',940,612,350),it('shoe',480,820,160),it('gift',790,826,180)],0,balloon(150,190,1.1,'#4a8cff','#1b45a8')+balloon(1120,160,1,'#ff5fa0','#b81758'))]
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=br.new_page(viewport={'width':W,'height':H})
    for n,s in S:
        pg.set_content(f'<body style="margin:0;background:transparent">{s}</body>');pg.wait_for_timeout(300)
        im=Image.open(io.BytesIO(pg.screenshot(omit_background=True)));im.resize((960,697),Image.LANCZOS).save(A+n+'.webp',quality=86,method=6)
    # confetti, one light file for all slides
    random.seed(4);cs=['#ff4d4d','#ffb400','#1fb58f','#2f7bff','#ff5fa0','#8a4dff'];q=''
    for i in range(64):
        x,y=random.random()*1200,random.random()**1.5*420;k=random.random();r=random.randint(0,360);c=random.choice(cs)
        q+=f'<g transform="translate({x:.0f},{y:.0f}) rotate({r})">'+(f'<path d="M0 0q7-12 14 0t14 0t14 0" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round"/>' if k<.28 else f'<path d="M0 0l14 4-4 9-14-4z" fill="{c}"/>' if k<.75 else f'<ellipse rx="6" ry="4" fill="{c}"/>')+'</g>'
    open(A+'confetti.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMin slice">{q}</svg>')
    br.close()
for n in 'tee polo shirt panjabi jeans hoodie dress dress2 saree abaya frock shoe bag belt'.split():
    im=Image.open(f'o/{n}.png');im.thumbnail((216,216),Image.LANCZOS);o=Image.new('RGBA',(240,240),(0,0,0,0));o.paste(im,((240-im.width)//2,(240-im.height)//2),im);o.save(A+f'c-{n}.webp',quality=88,method=6)
o=Image.new('RGB',(1300,1450),(207,239,227))
for i in range(5):
    m=Image.open(A+f'b{i+1}.webp').convert('RGBA');m.thumbnail((640,470));o.paste(m,((i%2)*650,(i//2)*480),m)
o.save('sc.jpg',quality=88)
