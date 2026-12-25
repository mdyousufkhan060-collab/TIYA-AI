# Writes public/edit/js/tvsecs.js: for every template [whole length, seconds of picture 1, 2, …]. Run after a template or its music changed (local server on 4190).
import json; from playwright.sync_api import sync_playwright
JS="""async()=>{const S=await import('/edit/js/store.js'),B=await import('/edit/js/tvbuild.js'),{TPL}=await import('/edit/js/tvdata.js');const c=document.createElement('canvas');c.width=90;c.height=160;const m=await S.probeMedia(new File([await new Promise(r=>c.toBlob(r))],'a.png',{type:'image/png'}),'a');
const O={},E=[];for(const t of TPL){try{const P=await B.build(t,Array(t.p).fill(m.id));O[t.id]=[+S.totalDur(P).toFixed(1),...B.secsOf(P,t.p).map(x=>+x.d.toFixed(1))]}catch(e){E.push(t.id+' '+e.message)}for(const k of [...S.media.keys()])if(S.media.get(k).kind==='audio')S.media.delete(k)}return [O,E]}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=b.new_page(); g.goto('http://127.0.0.1:4190/edit/index.html'); g.wait_for_timeout(1500); g.set_default_timeout(0); O,E=g.evaluate(JS); b.close()
open('/home/claude/tiya-ai/public/edit/js/tvsecs.js','w').write('// made by docs/tools/tv-secs.py: whole length, then the seconds of every picture\nexport const SECS = '+json.dumps(O,separators=(',',':'))+';\n')
print(len(O),E[:5]); print('long/short',{k:v[0] for k,v in O.items() if v[0]>26 or v[0]<6}); print('zero',[k for k,v in O.items() if min(v[1:])<=0])
