# Makes the moving samples of the editor's Templates page: public/edit/tv/<id>.mp4 + .jpg (local server on 4190, sample pictures in PH).
# python3 docs/tools/tv-preview.py [ids…]   (no ids = the ones that are missing)   OUT=/dir for a test
import sys,os,re,base64,subprocess,time,json
from playwright.sync_api import sync_playwright
PH=os.environ.get('PH','/tmp/r2/ph_'); OUT=os.environ.get('OUT','/home/claude/tiya-ai/public/edit/tv'); part=os.environ.get('PART')
JS="""async ([t,phs])=>{const S=await import('/edit/js/store.js'),B=await import('/edit/js/tvbuild.js'),E=await import('/edit/js/export.js');const ids=[];
for(const p of phs){const r=await fetch('/__ph/'+p);const m=await S.probeMedia(new File([await r.blob()],p),p);ids.push(m.id)}
const {TPL}=await import('/edit/js/tvdata.js');const T=TPL.find(x=>x.id===t);const P=await B.build(T,ids);if(T.k==='cut'||T.k==='scene')for(const o of P.overlays)delete o.vis;P.endBanner=false;S.setProject(P);
const F=await import('/edit/js/fonts.js');await F.linkFonts();for(const x of P.texts){try{await document.fonts.load(`${x.weight} 60px "${x.font}"`,x.text)}catch(e){}}
const r=await E.exportVideo(P,{short:360,fps:24,endBanner:false,bitrate:1.6});const b=r.blob||r;const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));for(const id of ids)S.media.delete(id);return [btoa(s),S.totalDur(P)]}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':1000,'height':800},bypass_csp=True); g=c.new_page()
    g.on('console',lambda m:print('  C',m.text[:160]) if m.type in('error','warning') and '404' not in m.text and 'ERR_' not in m.text and 'GL Driver' not in m.text and 'WebGL' not in m.text else None); g.on('pageerror',lambda e:print('  ERR',str(e)[:200]))
    def ph(r): n=r.request.url.split('/')[-1]; r.fulfill(path=PH+n,content_type='image/png' if n.endswith('png') else 'image/jpeg')
    c.route(re.compile('/__ph/'),ph); g.goto('http://127.0.0.1:4190/edit/index.html'); g.wait_for_timeout(1500)
    L=g.evaluate("async()=>(await import('/edit/js/tvdata.js')).TPL.map(t=>[t.id,t.n,t.k,t.p,t.ph])"); want=sys.argv[1:]
    J=[t for t in L if (t[0] in want if want else not os.path.exists(f'{OUT}/{t[0]}.mp4'))]
    if part: a,n=map(int,part.split('/')); J=J[a::n]
    for i,(id,n,k,cnt,phs) in enumerate(J):
        t0=time.time(); f=[x+('.png' if os.path.exists(PH+x+'.png') else '.jpg') for x in phs]; f=[f[q%len(f)] for q in range(max(cnt,len(f)))]
        try: s,d=g.evaluate(JS,[id,f])
        except Exception as e: print(id,n,k,'FAILED',str(e)[:300],flush=True); g.goto('http://127.0.0.1:4190/edit/index.html'); g.wait_for_timeout(1500); continue
        raw=f'/tmp/tv/{id}_{os.getpid()}.mp4'; open(raw,'wb').write(base64.b64decode(s)); T=min(d,13)
        fade=f',fade=t=out:st={T-.4}:d=0.4' if d>13 else ''
        subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-t',str(T),'-vf','scale=300:-2:flags=lanczos'+fade,'-c:v','libx264','-preset','medium','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart','-c:a','aac','-b:a','56k','-ac','2','-af',f'afade=t=out:st={max(0,T-.8)}:d=0.8',f'{OUT}/{id}.mp4'],check=True)
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(round(T*.32,2)),'-i',f'{OUT}/{id}.mp4','-frames:v','1','-q:v','5',f'{OUT}/{id}.jpg'],check=True); os.remove(raw)
        print(id,n,k,round(d,1),'s',os.path.getsize(f'{OUT}/{id}.mp4')//1024,'KB','took',round(time.time()-t0,1),flush=True)
    b.close()
