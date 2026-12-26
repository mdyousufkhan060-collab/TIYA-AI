import json,re,os
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:4301';PR=['panjabi','saree','bag','shoe','watch','kurti'];R={}
def boxes(g,q):
    out={}
    for k,s in q.items():
        try: b=g.locator(s).first.bounding_box(timeout=1500)
        except Exception: b=None
        out[k]=[round(b[x],1) for x in('x','y','width','height')] if b else None
    return out
FIT='''()=>{const M=[[/panjabi|shirt|polo|tee|hoodie|top|jeans|gown|borka/i,'panjabi'],[/bag|holder|purse/i,'bag'],[/shoe|sneaker|loafer/i,'shoe'],[/watch|sunglass/i,'watch'],[/three piece|kurti|thread/i,'kurti'],[/saree|jamdani|silk/i,'saree']];for(const i of document.querySelectorAll('img')){if(!/unsplash|shop.example/.test(i.src))continue;let e=i;for(let k=0;k<4&&e;k++){e=e.parentElement;const t=(e&&e.innerText)||'';const m=M.find(x=>x[0].test(t));if(m){const u='https://shop.example/'+m[1]+'.png';if(i.src!==u){i.removeAttribute('srcset');i.src=u}break}}}}'''
def tidy(g):
    x=g.locator('button:text-is("✕")').first
    try:
        if x.is_visible(): x.click(timeout=800)
    except Exception: pass
def shot(g,n,q={}):
    g.evaluate(FIT); g.wait_for_timeout(500); b=boxes(g,q); vp=g.viewport_size; g.screenshot(path=f's/{n}.png'); R[n]={'w':vp['width'],'h':vp['height'],'b':b}; print(n,vp['height'],b)
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3)
    c.add_init_script("localStorage.setItem('rose_panel_light','1');localStorage.setItem('rose_admin_theme','light');")
    g=c.new_page(); n=[0]
    def img(r): 
        i=sum(map(ord,r.request.url))%6; r.fulfill(path=f's/{PR[i]}.png',content_type='image/png')
    g.route('https://images.unsplash.com/**',img); g.route('https://shop.example/**',lambda r:r.fulfill(path='s/'+r.request.url.split('/')[-1],content_type='image/png'))
    g.route('**/api/admin-manifest**',lambda r:r.fulfill(json={'name':'Poshakmela','short_name':'Poshakmela','icons':[]}))
    g.goto(U+'/demo-admin?s=fashionhub'); g.wait_for_selector('[data-testid=todays-work]',timeout=60000); g.wait_for_timeout(1500)
    # the yellow "demo" strip and DEMO word are not in a real shop's admin
    g.evaluate("""()=>{for(const e of document.querySelectorAll('div'))if(/^DEMO ADMIN/.test(e.innerText||'')&&getComputedStyle(e).position==='fixed')e.style.display='none';const f=()=>{const i=document.querySelector('[data-testid=store-install-admin]');if(i)i.querySelectorAll('*').forEach(x=>{if(x.children.length===0&&x.textContent==='DEMO')x.textContent='PHONE'});for(const e of document.querySelectorAll('div'))if(e.children.length<6&&/^DEMO ADMIN/.test(e.innerText||''))e.style.display='none'};f();setInterval(f,100)}""")
    print([x for x in g.evaluate("[...document.querySelectorAll('button[aria-label]')].map(e=>e.getAttribute('aria-label')).slice(0,12)")])
    g.set_viewport_size({'width':390,'height':1300}); shot(g,'home',{'install':'[data-testid=store-install-admin]','menu':'button[aria-label="Menu"]'})
    g.set_viewport_size({'width':390,'height':844}); g.click('button[aria-label="Menu"]'); g.wait_for_timeout(500)
    shot(g,'menu',{'shop':'button:has-text("demo@myrosebd.com")','orders':'button:has-text("Orders"):has-text("shield")','products':'button:has-text("Products"):has-text("upload")'})
    g.locator('button:has-text("Orders"):has-text("shield")').first.click(); g.wait_for_timeout(400); shot(g,'menuo',{'courier':'button:has-text("Delivery & Courier")','orders':'button:has-text("Orders"):has-text("shield")'})
    g.locator('button:has-text("Orders"):has-text("shield")').first.click(); g.wait_for_timeout(300); g.locator('button:has-text("Products"):has-text("upload")').first.click(); g.wait_for_timeout(400); shot(g,'menup',{'add':'button:has-text("Add / upload products")'})

    N='input[placeholder="Rahim Fashion"]'
    g.locator('button:has-text("demo@myrosebd.com")').first.click(); g.wait_for_timeout(900); g.set_viewport_size({'width':390,'height':1400}); g.fill(N,''); q={'name':N,'logo':'label:has-text("UPLOAD") >> nth=0','save':'button:text-is("SAVE") >> nth=0'}
    shot(g,'det0',q); g.fill(N,'Poshakmela'); g.evaluate("document.activeElement.blur()"); shot(g,'det1',q)
    f=g.locator('input[type=file]').first; f.set_input_files('s/shoplogo.png'); g.wait_for_timeout(2500); shot(g,'det2',q)
    g.locator('button:text-is("SAVE")').first.click(); g.wait_for_timeout(900); shot(g,'det3',q)
    g.set_viewport_size({'width':390,'height':844}); g.click('button[aria-label="Menu"]'); g.wait_for_timeout(400)
    if not g.is_visible('button:has-text("Delivery & Courier")'): g.locator('button:has-text("Orders"):has-text("shield")').first.click(); g.wait_for_timeout(300)
    g.locator('button:has-text("Delivery & Courier")').first.click(); g.wait_for_timeout(1000); tidy(g); g.set_viewport_size({'width':390,'height':1700})
    g.on('dialog',lambda d:d.accept()); q={'st':'button:has-text("Steadfast") >> nth=0','pa':'button:has-text("Pathao") >> nth=0','rx':'button:has-text("RedX") >> nth=0','k1':'[data-testid=courier-field-api_key]','k2':'[data-testid=courier-field-secret_key]','save':'button:has-text("SAVE STEADFAST")'}
    g.click('button:text-is("DISCONNECT")'); g.wait_for_timeout(900); shot(g,'cour0',q)
    g.fill('[data-testid=courier-field-api_key]','sf7k2q9x4mrose8w1n0yo'); g.fill('[data-testid=courier-field-secret_key]','sfsecret3vb81strh'); g.evaluate("document.querySelectorAll('[data-testid^=courier-field]').forEach(e=>e.type='password');document.activeElement.blur()"); shot(g,'cour1',q)
    g.click('button:has-text("SAVE STEADFAST")'); g.wait_for_timeout(1200); shot(g,'cour2',{**q,'con':'span:has-text("CONNECTED")'})
    g.set_viewport_size({'width':390,'height':844}); g.locator('button:has-text("Orders")').last.click(); g.wait_for_timeout(1200); tidy(g); g.set_viewport_size({'width':390,'height':1300})
    ck=g.locator('button:near(:text("#1047"), 80)'); 
    o=g.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(e=>/^#1047/.test(e.innerText||''));const r=b.getBoundingClientRect();return [r.x,r.y]})()"); g.mouse.click(o[0]-57,o[1]+9); g.wait_for_timeout(500)
    q={'cr':'[data-testid=send-selected]'}; shot(g,'ord0',q); g.click('[data-testid=send-selected]'); g.wait_for_timeout(500); shot(g,'ord1',{**q,'send':'button:has-text("SEND 1")'})
    print(g.evaluate("[...document.querySelectorAll('button')].map(e=>[(e.innerText||'').slice(0,40),Math.round(e.getBoundingClientRect().x),Math.round(e.getBoundingClientRect().y),Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().height)]).filter(x=>/stead|pathao|redx|book|send/i.test(x[0]))"))
    fx=[('Cotton Panjabi','panjabi',1450,1800,'Panjabi',['M','L','XL']),('Jamdani Saree','saree',3850,4500,'Saree',[]),('Ladies Leather Bag','bag',1690,2100,'Bag',[]),('Running Shoe','shoe',2250,None,'Shoe',['40','41','42']),('Classic Wrist Watch','watch',1290,1600,'Watch',[]),('Embroidered Kurti','kurti',1180,1500,'Kurti',['36','38','40'])]
    L=[{'name':a,'price':c_,'old':o,'stock':None,'sku':'','short':'','desc':'','cat':k,'images':['https://shop.example/'+f_+'.png']*3,'label':'Size' if z else '','options':z,'optPrices':{},'specs':{},'url':a} for a,f_,c_,o,k,z in fx]
    g.evaluate("""L=>{const d=window.__roseDemoDb,o=d.functions.invoke;d.functions.invoke=async(n,x)=>{if(n!=='product-import')return o(n,x);if(x.body.action==='find'){await new Promise(r=>setTimeout(r,900));return{data:{ok:true,kind:'WooCommerce',currency:'BDT',products:L,more:false},error:null}}const b=await fetch(x.body.url).then(r=>r.blob());await new Promise(r=>setTimeout(r,350));return{data:b,error:null}}}""",L)
    g.set_viewport_size({'width':390,'height':844}); g.locator('button:has-text("Products")').last.click(); g.wait_for_timeout(1200); tidy(g); g.set_viewport_size({'width':390,'height':1300}); I={'imp':'[data-testid=product-import]'}; shot(g,'prod0',I)
    g.click('[data-testid=product-import]'); q={'url':'[data-testid=import-url]','find':'[data-testid=import-find]','mine':'label:has([data-testid=import-mine])','box':'[data-testid=import-mine]','file':'label:has([data-testid=import-file])'}; shot(g,'imp0',q)
    g.fill('[data-testid=import-url]','https://yourshop.com'); g.evaluate("document.activeElement.blur()"); shot(g,'imp1',q); g.check('[data-testid=import-mine]'); g.evaluate("document.activeElement.blur()"); shot(g,'imp2',q)
    g.click('[data-testid=import-find]'); g.wait_for_timeout(250); shot(g,'imp3',q); g.wait_for_selector('[data-testid=import-row]'); g.wait_for_timeout(500); q={'go':'[data-testid=import-go]','r0':'[data-testid=import-row] >> nth=0','r5':'[data-testid=import-row] >> nth=5'}; shot(g,'sel',q)
    g.click('[data-testid=import-go]'); g.wait_for_selector('[data-testid=import-on]',timeout=60000); shot(g,'done',{'on':'[data-testid=import-on]','cnt':'[data-testid=import-count]'})
    g.evaluate("async names=>{await window.__roseDemoDb.from('store_products').update({sort:-5}).in('name',names)}",[x[0] for x in fx]); g.click('[data-testid=import-on]'); g.wait_for_timeout(700); g.click('[data-testid=import-view]'); g.wait_for_timeout(1500); g.set_viewport_size({'width':390,'height':1300}); 
    g.locator('p:text-is("Products")').first.click(); shot(g,'prod1',{'tab':'[data-testid=products-table]'}); print(g.evaluate("document.querySelector('[data-testid=products-table]').scrollHeight"))
    h=c.new_page(); h.route('**/api/admin-manifest**',lambda r:r.fulfill(json={'name':'Poshakmela','short_name':'Poshakmela','icons':[{'src':'/icons/shop-admin-192.png','sizes':'192x192','type':'image/png'}]}))
    h.goto(U+'/shop-admin.html?s=fashionhub'); h.wait_for_timeout(1200); h.evaluate("document.getElementById('install').disabled=false"); shot(h,'inst0',{'btn':'#install'})
    h.evaluate("(()=>{const b=document.getElementById('install');window.dispatchEvent(new Event('appinstalled'))})()"); shot(h,'inst1',{'btn':'#install'})
    json.dump(R,open('r1.json','w')); b.close()
