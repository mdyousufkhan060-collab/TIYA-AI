# video 1 pages (app + shop details + sticker). Run beside kit/prod.py, prod1.py. Output s/*.png + r1.json
import json,re,base64,sys,subprocess
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:4301';PR=['panjabi','saree','bag','shoe','watch','kurti'];R={}
LOGIN='apnar.login@gmail.com';G1='poshakmela.shop@gmail.com';G2='poshakmela.help@gmail.com';WA='01700000000';PH2='01800000000';OWN='01900000000';SLUG='dokan-48213'
def boxes(g,q):
    o={}
    for k,s in q.items():
        try: b=g.locator(s).first.bounding_box(timeout=1200)
        except Exception as e: b=None
        o[k]=[round(b[x],1) for x in('x','y','width','height')] if b else None
    return o
def shot(g,n,q={}):
    g.wait_for_timeout(350);b=boxes(g,q);vp=g.viewport_size;g.screenshot(path=f's/{n}.png');R[n]={'w':vp['width'],'h':vp['height'],'b':b};print(n,vp['height'],b)
node='''global.window={};require('vm').runInThisContext(require('fs').readFileSync('/home/claude/tiya-ai/public/demos/stores.js','utf8'));const s=window.ROSE_STORES.fashionhub;console.log(JSON.stringify({t:s.tagline,c:s.categories.slice(0,8),color:s.color,accent:s.accent,trust:s.trust}))'''
DS=json.loads(subprocess.check_output(['node','-e',node]))
FX=[('Cotton Panjabi','panjabi',1450,1800),('Jamdani Saree','saree',3850,4500),('Ladies Leather Bag','bag',1690,2100),('Running Shoe','shoe',2250,2600),('Classic Wrist Watch','watch',1290,1600),('Embroidered Kurti','kurti',1180,1500)]
def shopdata(**k):
    r=dict(id='st1',slug=SLUG,template='fashionhub',name='My Shop',name_bn='আমার দোকান',tagline=DS['t'],logo='👕',logo_url='',color=DS['color'],accent=DS['accent'],city='Dhaka',phone='',email=LOGIN,address='',whatsapp='',banners=[{'title':'New Collection','badge':'Up to 30% OFF','icon':'👗','img':'https://shop.example/d_poshakmela.png','bg':'linear-gradient(120deg,#fce7f3,#f9a8d4)'},{'title':'Panjabi & Saree','badge':'New','icon':'👕','img':'https://shop.example/panjabi.png','bg':'linear-gradient(120deg,#dbeafe,#93c5fd)'}],trust=DS['trust'],delivery_inside=60,delivery_outside=120,pay_numbers={'bkash':WA},published=True);r.update(k)
    c=[dict(id=f'c{i}',name=x[0],icon=x[1],sort=i) for i,x in enumerate([['Panjabi','🕌'],['Saree','🥻'],['Bags','👜'],['Shoes','👠'],['Watches','⌚'],['Kurti','👚']])]
    p=[dict(id=f'p{i}',category_id=f'c{i}',name=a,price=c_,old_price=o,stock=20,emoji='👕',images=[f'https://shop.example/{f}.png'],options=[],active=True,sort=i,specs={},on_offer=True) for i,(a,f,c_,o) in enumerate(FX)]
    return r,c,p
def jwt():
    e=lambda d:base64.urlsafe_b64encode(json.dumps(d).encode()).decode().rstrip('=')
    return e({'alg':'x'})+'.'+e({'sub':'u1','email':LOGIN,'exp':4102444800,'user_metadata':{'full_name':'Shop Owner'}})+'.x'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,service_workers='block')
    c.add_init_script("localStorage.setItem('rose_panel_light','1');localStorage.setItem('rose_admin_theme','light');")
    H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
    def sb(r):
        u=r.request.url
        if 'my_store_account' in u: return r.fulfill(json={'ok':True,'owner':True,'orders':[]},headers=H)
        if '/auth/v1/settings' in u: return r.fulfill(json={'external':{'google':True}},headers=H)
        if '/auth/v1/user' in u: return r.fulfill(json={'id':'u1','email':LOGIN,'created_at':'2026-12-26T06:00:00Z'},headers=H)
        return r.fulfill(json=[],headers=H)
    c.route(re.compile(r'supabase\.co'),sb)
    c.route(re.compile(r'accounts\.google|googletagmanager|connect\.facebook|gstatic|googleapis'),lambda r:r.abort())
    c.route('https://images.unsplash.com/**',lambda r:r.fulfill(path=f"s/{PR[sum(map(ord,r.request.url))%6]}.png",content_type='image/png',headers=H))
    c.route('https://shop.example/**',lambda r:r.fulfill(path='s/'+r.request.url.split('?')[0].split('/')[-1],content_type='image/png',headers=H))
    import urllib.parse as up
    def ws(r):
        u=up.unquote(r.request.url);m=re.search(r'shop\.example/([\w-]+\.png)',u);n=m[1] if m else PR[sum(map(ord,u))%6]+'.png'
        r.fulfill(path='s/'+n,content_type='image/png',headers=H)
    c.route('https://wsrv.nl/**',ws)
    man=lambda n:lambda r:r.fulfill(json={'name':n,'short_name':n,'icons':[]})
    c.route('**/api/admin-manifest**',man('Poshakmela'))
    P=sys.argv[1:] or ['start','shop','admin','sticker','inst','live']
    if 'start' in P:
        g=c.new_page();g.goto(U+'/start');g.wait_for_selector('button:has-text("Poshakmela")');g.wait_for_timeout(1500)
        g.evaluate("""()=>{for(const b of document.querySelectorAll('button')){const n=(b.innerText||'').split('\\n')[0].trim().toLowerCase();const i=b.querySelector('img');if(i&&['khabarwala','poshakmela','bazarjhuri','shobponno','furniturebari','oshudhghor','printghor','beautymela'].includes(n)){i.removeAttribute('srcset');i.src='https://shop.example/d_'+n+'.png'}}}""");g.wait_for_timeout(700)
        g.set_viewport_size({'width':390,'height':1100});shot(g,'start0',{'pick':'button:has-text("Poshakmela")'})
        g.click('button:has-text("Poshakmela")');g.wait_for_timeout(900);g.evaluate("for(const i of document.querySelectorAll('[data-testid=easy-login] img'))if(!/google/.test(i.src))i.src='https://shop.example/d_poshakmela.png'")
        g.set_viewport_size({'width':390,'height':1100});g.evaluate("scrollTo(0,0)");shot(g,'start1',{'go':'[data-testid=start-google]','card':'[data-testid=easy-login]'})
    def openshop(n,data,acc=False,h=844):
        g=c.new_page();r,cs,ps=data
        html=open('/home/claude/tiya-ai/public/demos/store.html').read()
        def f(route):
            import time
            emb=json.dumps({'t':int(time.time()*1000),'slug':SLUG,'domain':'','r':r,'cats':cs,'prods':ps})
            route.fulfill(body=html.replace('<div class="wrap" id="view"></div>','<div class="wrap" id="view"></div><script>window.__SHOP_DATA='+emb+';</script>'),content_type='text/html')
        g.route('**/shop/'+SLUG+'**',f);g.add_init_script(f"localStorage.setItem('rose_tip_home_{SLUG}','1');localStorage.setItem('rose_tip_acc_{SLUG}','1')")
        g.goto(U+'/shop/'+SLUG+'?new=1'+('#access_token='+jwt()+'&expires_in=3600&token_type=bearer' if acc else ''));g.wait_for_timeout(4500);return g
    if 'shop' in P:
        g=openshop('a',shopdata(),True);shot(g,'shop0',{'acc':'#nav a[href="#/account"]'})
        g.click('#nav a[href="#/account"]');g.wait_for_timeout(1800);shot(g,'shopacc',{'admin':'#odr .go','app':'#odr a','door':'#odr'})
    if 'admin' in P or 'sticker' in P:
        g=c.new_page();g.on('pageerror',lambda e:print('PE',e))
        def mod(r):
            t=r.fetch().text()
            for a,z in [("store_orders: orders","store_orders: []"),("id: \"demo-store\"","id: \"demo-store\"")]: t=t.replace(a,z)
            t=re.sub(r'slug: key, name: d\.name',f"slug: '{SLUG}', name: 'My Shop'",t);t=re.sub(r'slug: key,(\s*)name: d\.name',lambda m:f"slug: '{SLUG}',{m[1]}name: 'My Shop'",t)
            t=t.replace("phone: '01700000000'","phone: ''").replace('phone: "01700000000"','phone: ""').replace('whatsapp: "01700000000"','whatsapp: ""').replace("whatsapp: '01700000000'","whatsapp: ''").replace('demo@myrosebd.com',LOGIN).replace('address: "Dhaka, Bangladesh"','address: ""').replace("address: 'Dhaka, Bangladesh'","address: ''").replace('city: "Dhaka"','city: ""').replace("city: 'Dhaka'","city: ''")
            t=t.replace('365 * 864e5','15 * 864e5').replace('fashionhub',SLUG) if False else t.replace('365 * 864e5','15 * 864e5')
            t=t.replace('90 * 864e5).toISOString()\n','60e3).toISOString()\n')
            r.fulfill(body=t,content_type='application/javascript')
        g.route(re.compile(r'site/DemoAdminPage\.tsx'),mod)
        g.route(re.compile(r'(FirstShopCard|StorePanel|demoDb)\.tsx?'),lambda r:r.fulfill(body=re.sub(r'forceStoreId !== "demo-store"(\s*&&\s*)(?=(?:/\*.*?\*/\s*)?_jsxDEV\(FirstShopCard|(?:/\*.*?\*/\s*)?_jsx\(FirstShopCard|(?:/\*.*?\*/\s*)?\S*\(FirstShopCard)',r'true\1',r.fetch().text()).replace('demo@myrosebd.com',LOGIN),content_type='application/javascript'))
        g.goto(U+'/demo-admin?s=fashionhub');g.wait_for_selector('[data-testid=first-shop-card]',timeout=60000);g.wait_for_timeout(1500)
        g.evaluate("""()=>{const f=()=>{const i=document.querySelector('[data-testid=store-install-admin]');for(const x of document.querySelectorAll('span,p,b,small'))if(!x.children.length&&x.textContent.trim()==='3 SHOPS')x.textContent='\u00a0';if(i)i.querySelectorAll('*').forEach(x=>{if(x.children.length===0&&x.textContent==='DEMO')x.textContent='PHONE'});for(const e of document.querySelectorAll('div'))if(e.offsetHeight>0&&e.offsetHeight<140&&/^DEMO ADMIN/.test(e.innerText||''))e.style.display='none';for(const x of document.querySelectorAll('span,p,a'))if(!x.children.length&&/127\\.0\\.0\\.1:4301/.test(x.textContent))x.textContent=x.textContent.replace('127.0.0.1:4301','myrosebd.com')};f();setInterval(f,100)}""")
        g.set_viewport_size({'width':390,'height':1300});F='[data-testid=first-shop-card] ';q={'name':F+'input >> nth=0','wa':F+'input >> nth=1','save':F+'button:text-is("SAVE")','install':'[data-testid=store-install-admin]','menu':'button[aria-label="Menu"]','open':'button:has-text("OPEN STORE"), a:has-text("OPEN STORE")','title':'p:text-is("Poshakmela"), h1:text-is("Poshakmela"), b:text-is("Poshakmela"), span:text-is("Poshakmela"), div:text-is("Poshakmela")'}
        shot(g,'home0',q);g.fill(F+'input >> nth=0','Poshakmela');g.fill(F+'input >> nth=1',WA);g.evaluate("document.activeElement.blur()");shot(g,'home1',q)
        g.click(F+'button:text-is("SAVE")');g.wait_for_timeout(1500);shot(g,'home2',q);HQ=q
        g.set_viewport_size({'width':390,'height':844});g.click('button[aria-label="Menu"]');g.wait_for_timeout(600);shot(g,'menu',{'shop':f'button:has-text("•••@gmail.com")','orders':'button:has-text("Orders"):has-text("shield")'})
        print(g.evaluate("[...document.querySelectorAll('button')].map(e=>(e.innerText||'').replace(/\\n/g,'/').slice(0,60)).slice(0,30)"))
        g.locator('button:has-text("Orders"):has-text("shield")').first.click();g.wait_for_timeout(500);shot(g,'menuo',{'inv':'button:has-text("Invoice & Sticker")','orders':'button:has-text("Orders"):has-text("shield")'})
        g.locator('button:has-text("Orders"):has-text("shield")').first.click();g.wait_for_timeout(300)
        g.locator(f'button:has-text("•••@gmail.com")').first.click();g.wait_for_timeout(1000);g.set_viewport_size({'width':390,'height':1750})
        L=lambda t:f'label:has-text("{t}") input'
        Q={'up1':'label:has-text("UPLOAD") >> nth=0','nm':L('NAME (ENGLISH)'),'bn':L('NAME (BANGLA)'),'g1':L('GMAIL 1'),'g2':L('GMAIL 2'),'x':'[aria-label="Remove Gmail 1"]','wa':L('WHATSAPP'),'ph2':L('OTHER PHONE'),'addr':L('ADDRESS'),'city':L('CITY / DISTRICT'),'save':'button:text-is("SAVE") >> nth=0','rose':'[data-testid=rose-contact-box]','rwa':'[data-testid=rose-contact-box] input >> nth=0','rml':'[data-testid=rose-contact-box] input >> nth=1','rsave':'[data-testid=rose-contact-box] button:text-is("SAVE")','login':'div:has(> p:text-is("LOGIN GMAIL"))','l1':'div.border-dashed >> nth=0','l2':'div.border-dashed >> nth=1','l3':'div.border-dashed >> nth=2'}
        S=lambda n:(g.evaluate("document.activeElement&&document.activeElement.blur()"),shot(g,n,Q))
        S('d0')
        for i,n in enumerate(['logomain','logofoot','logoprint']): g.locator('div.border-dashed input[type=file]').nth(i).set_input_files(f's/{n}.png');g.wait_for_timeout(1500);S(f'd{i+1}')
        g.fill(Q['nm'],'Poshakmela');g.fill(Q['bn'],'পোশাকমেলা');S('d4');g.click(Q['x']);S('d5');g.fill(Q['g1'],G1);S('d6');g.fill(Q['g2'],G2);S('d7')
        g.fill(Q['wa'],WA);g.fill(Q['ph2'],PH2);S('d8');g.fill(Q['addr'],'House 12, Road 5, Mirpur 10');g.fill(Q['city'],'Dhaka');S('d9');g.locator(Q['save']).click();g.wait_for_timeout(900);S('d10')
        g.fill(Q['rwa'],OWN);S('d11');g.fill(Q['rml'],'apnar.mail@gmail.com');S('d12');g.click(Q['rsave']);g.wait_for_timeout(700);S('d13')
        g.set_viewport_size({'width':390,'height':844});g.click('button[aria-label="Menu"]');g.wait_for_timeout(500)
        shot(g,'menub',{'orders':'button:has-text("Orders"):has-text("shield")'})
        g.locator('button:has-text("Orders"):has-text("shield")').first.click();g.wait_for_timeout(500);shot(g,'menubo',{'inv':'button:has-text("Invoice & Sticker")'})
        g.locator('button:has-text("Invoice & Sticker")').first.click();g.wait_for_timeout(1200);g.set_viewport_size({'width':390,'height':1300})
        q={'tab':'[data-testid=print-tab-sticker]','z1':'button:has-text("100×70")','z2':'button:has-text("75×50")','logo':'button:has-text("Logo")','cod':'button:has-text("COD amount")','items':'button:has-text("Product name")','bar':'button:has-text("Barcode")','save':'button:text-is("SAVE")','prev':'div.bg-slate-200','z7':'button:text-is("Custom")'}
        shot(g,'st0',q);g.click('[data-testid=print-tab-sticker]');shot(g,'st1',q)
        print(g.evaluate("[...document.querySelectorAll('button')].map(e=>(e.innerText||'').slice(0,40))"))
        g.locator('button:has-text("Product name")').click();shot(g,'st2',q);g.locator('button:has-text("Product name")').click();g.locator('button:text-is("SAVE")').click();g.wait_for_timeout(700)
        g.set_viewport_size({'width':390,'height':844});g.locator('button:has-text("Home")').last.click();g.wait_for_timeout(1200);g.set_viewport_size({'width':390,'height':1300});shot(g,'home3',HQ)
    if 'inst' in P:
        h=c.new_page();h.goto(U+'/shop-admin.html?s='+SLUG);h.wait_for_timeout(1200);h.evaluate("document.getElementById('install').disabled=false;document.getElementById('help').style.display='none'");shot(h,'inst0',{'btn':'#install'})
        h.evaluate("window.dispatchEvent(new Event('appinstalled'))");shot(h,'inst1',{'btn':'#install'})
    if 'live' in P:
        g=openshop('b',shopdata(name='Poshakmela',name_bn='পোশাকমেলা',logo_url='https://shop.example/logomain.png',logo_footer_url='https://shop.example/logofoot.png',logo_print_url='https://shop.example/logoprint.png',email=G1,email2=G2,whatsapp=WA,phone=WA,phone2=PH2,address='House 12, Road 5, Mirpur 10'))
        shot(g,'live0',{'head':'#logoIc','name':'header >> text=Poshakmela'});g.evaluate("scrollTo(0,document.body.scrollHeight)");g.wait_for_timeout(1200);shot(g,'live1',{'foot':'footer','flogo':'footer img','wa':'footer >> text=01700000000','ph':'footer >> text=01800000000','m1':f'footer >> text={G1}','m2':f'footer >> text={G2}'})
    try: old=json.load(open('r1.json'))
    except Exception: old={}
    old.update(R);json.dump(old,open('r1.json','w'));b.close()
