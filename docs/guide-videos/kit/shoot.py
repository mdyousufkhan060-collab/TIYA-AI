import json,base64,sys,os,subprocess,glob
from playwright.sync_api import sync_playwright
def u(p,m): return f'data:{m};base64,'+base64.b64encode(open(p,'rb').read()).decode()
def page(pw):
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1080,'height':1920});g.on('pageerror',lambda e:print('ERR',e))
    g.set_content('<canvas id=c width=1080 height=1920></canvas>');g.add_script_tag(content=open('film.js').read())
    im={os.path.basename(p)[:-4]:u(p,'image/png') for p in glob.glob('s/*.png')}
    print(g.evaluate('([r,i,f])=>begin(r,i,f)',[json.load(open('r1.json')),im,{'H7':u('HindSiliguri-Bold.ttf','font/ttf'),'H6':u('HindSiliguri-SemiBold.ttf','font/ttf'),'P8':u('Poppins-ExtraBold.ttf','font/ttf'),'P6':u('Poppins-SemiBold.ttf','font/ttf')}]));return b,g
with sync_playwright() as pw:
    b,g=page(pw)
    if sys.argv[1]=='sheet':
        ts=[float(x) for x in sys.argv[3:]]
        for i,t in enumerate(ts): open(f'/tmp/f{i:02d}.jpg','wb').write(base64.b64decode(g.evaluate('t=>shot(t,.9)',t).split(',')[1]))
        subprocess.run(['montage']+[f'/tmp/f{i:02d}.jpg' for i in range(len(ts))]+['-resize','360x','-tile','6x','-geometry','+4+4',sys.argv[2]])
    else:
        a,z,o=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
        ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',o+'.part.mp4'],stdin=subprocess.PIPE)
        for i in range(a,z): ff.stdin.write(base64.b64decode(g.evaluate('t=>shot(t,.92)',i/30).split(',')[1]))
        ff.stdin.close();ff.wait();os.rename(o+'.part.mp4',o)
