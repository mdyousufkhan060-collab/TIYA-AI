# video 1 pages (app + shop details + sticker). Run beside kit/prod.py, prod1.py. Output s/*.png + r1.json
import json,re,base64,sys,subprocess
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:4301';PR=['panjabi','saree','bag','shoe','watch','kurti'];R={}
LOGIN='apnar.login@gmail.com';G1='poshakmela.shop@gmail.com';G2='poshakmela.help@gmail.com';WA='01700000000';PH2='01800000000';OWN='01900000000';SLUG='dokan-48213'
TXT='''(a)=>{const re=new RegExp(a[0]);let b=null,n=a[1];const L=[];for(const e of document.querySelectorAll('body *')){const t=(e.innerText||'').trim();if(!re.test(t))continue;if([...e.children].some(c=>re.test((c.innerText||'').trim())))continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;L.push(r)}const r=L[n];return r?{x:r.x,y:r.y,width:r.width,height:r.height}:null}'''
def boxes(g,q):
    o={}
    for k,s in q.items():
        if s.startswith('TXT:'):
            a,n=s[4:].rsplit('#',1);b=g.evaluate(TXT,[a,int(n)]);o[k]=[round(b[x],1) for x in('x','y','width','height')] if b else None;continue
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
    if True:
        pass
    g=c.new_page();g.on('pageerror',lambda e:print('PE',e))
    def mod(r):
        t=r.fetch().text()
        for a,z in [("store_orders: orders","store_orders: []"),("id: \"demo-store\"","id: \"demo-store\"")]: t=t.replace(a,z)
        t=re.sub(r'slug: key, name: d\.name',f"slug: 'poshakmela', name: 'Poshakmela'",t);t=re.sub(r'slug: key,(\s*)name: d\.name',lambda m:f"slug: 'poshakmela',{m[1]}name: 'Poshakmela'",t)
        t=t.replace('logo_url: ""','logo_url: "https://shop.example/logomain.png"').replace('demo@myrosebd.com',LOGIN).replace('address: "Dhaka, Bangladesh"','address: ""').replace("address: 'Dhaka, Bangladesh'","address: ''").replace('city: "Dhaka"','city: ""').replace("city: 'Dhaka'","city: ''")
        t=t.replace('365 * 864e5','15 * 864e5').replace('fashionhub',SLUG) if False else t.replace('365 * 864e5','15 * 864e5')
        t=t.replace('90 * 864e5).toISOString()\n','3 * 864e5).toISOString()\n')
        r.fulfill(body=t,content_type='application/javascript')
    g.route(re.compile(r'site/DemoAdminPage\.tsx'),mod)
    g.route(re.compile(r'(FirstShopCard|StorePanel|demoDb)\.tsx?'),lambda r:r.fulfill(body=re.sub(r'forceStoreId !== "demo-store"(\s*&&\s*)(?=(?:/\*.*?\*/\s*)?_jsxDEV\(FirstShopCard|(?:/\*.*?\*/\s*)?_jsx\(FirstShopCard|(?:/\*.*?\*/\s*)?\S*\(FirstShopCard)',r'true\1',r.fetch().text()).replace('demo@myrosebd.com',LOGIN),content_type='application/javascript'))
    g.goto(U+'/demo-admin?s=fashionhub');g.wait_for_selector('[data-testid=todays-work]',timeout=60000);g.wait_for_timeout(1500)
    g.evaluate("""()=>{const f=()=>{const i=document.querySelector('[data-testid=store-install-admin]');for(const x of document.querySelectorAll('span,p,b,small'))if(!x.children.length&&x.textContent.trim()==='3 SHOPS')x.textContent='\u00a0';if(i)i.querySelectorAll('*').forEach(x=>{if(x.children.length===0&&x.textContent==='DEMO')x.textContent='PHONE'});for(const e of document.querySelectorAll('div'))if(e.offsetHeight>0&&e.offsetHeight<140&&/^DEMO ADMIN/.test(e.innerText||''))e.style.display='none';for(const x of document.querySelectorAll('span,p,a'))if(!x.children.length&&/127\\.0\\.0\\.1:4301/.test(x.textContent))x.textContent=x.textContent.replace('127.0.0.1:4301','myrosebd.com')};f();setInterval(f,100)}""")

    L=[('Jamdani Saree','saree',3850,4500,25,'Saree'),('Ladies Leather Bag','bag',1690,2100,3,'Bags'),('Running Shoe','shoe',2250,2600,0,'Shoes'),('Classic Wrist Watch','watch',1290,1600,18,'Accessories'),('Embroidered Kurti','kurti',1180,1500,4,'Kurti & Tops')]
    g.evaluate("""async L=>{const d=window.__roseDemoDb;const {data:cs}=await d.from('store_categories').select('*');await d.from('store_products').delete();await d.from('store_products').insert(L.map((x,i)=>({id:'q'+i,store_id:'demo-store',name:x[0],category_id:(cs.find(c=>c.name===x[5])||{}).id||null,emoji:'👕',price:x[2],old_price:x[3],stock:x[4],options:[],options_label:'',sort:i+1,images:['https://shop.example/'+x[1]+'.png'],description:'',short_description:'',specs:{},active:true,sku:'POS-10'+(i+1),seo:{},weight_kg:.5,cost_price:Math.round(x[2]*.6),created_at:new Date().toISOString()})));return cs.map(c=>c.name)}""",L)
    def clip(n,y,h,q={}):
        g.wait_for_timeout(300);y=round(y);b_=boxes(g,q);g.screenshot(path=f's/{n}.png',clip={'x':0,'y':y,'width':390,'height':h})
        for v in b_.values():
            if v: v[1]=round(v[1]-y,1)
        R[n]={'w':390,'h':h,'b':b_};import struct;hh=struct.unpack('>II',open(f's/{n}.png','rb').read()[16:24])[1];print(n,h,b_,'' if hh==round(h*3) else 'BADSIZE %d'%hh)
    blur=lambda:g.evaluate("document.activeElement&&document.activeElement.blur()")
    def sec(k): return g.evaluate("k=>{const e=[...document.querySelectorAll('.pf-s')].find(e=>e.querySelector('h3 s')&&e.querySelector('h3 s').innerText===k);return e.getBoundingClientRect().y}",str(k))
    S=lambda k:f'.pf-s:has(h3 > s:text-is("{k}"))'
    g.set_viewport_size({'width':390,'height':844});g.click('button[aria-label="Menu"]');g.wait_for_timeout(500);PRD='button:has-text("Products"):has-text("upload")';shot(g,'menu',{'prod':PRD})
    g.locator(PRD).first.click();g.wait_for_timeout(500);shot(g,'menup',{'add':'button:has-text("Add / upload products")'})
    g.locator('button:has-text("Add / upload products")').first.click();g.wait_for_timeout(1000);g.set_viewport_size({'width':390,'height':1200});shot(g,'list0',{'add':'[data-testid=product-add]'})
    g.click('[data-testid=product-add]');g.wait_for_timeout(900);g.set_viewport_size({'width':390,'height':6000});g.wait_for_timeout(500)
    T=lambda t:f'.pf-ty button:has-text("{t}")'
    q={'ty':'.pf-ty','c':T('Clothing'),'s':T('Shoes'),'b':T('Bags')}
    g.evaluate("scrollTo(0,0)")
    for k,t in (('c','Clothing'),('s','Shoes'),('b','Bags')):
        g.click(T(t));clip('ty_'+k,0,960,q);y=sec(7);clip('k_'+k,y-2,330,{})
    g.click(T('Clothing'))
    q={'big':'[data-keep-page] .aspect-\\[4\\/3\\]','cam':'[aria-label=Camera]','gal':'[aria-label=Gallery]','t1':'[data-keep-page] .overflow-x-auto button >> nth=0','yt':'input[placeholder*="youtube.com/watch"]','ytadd':'button:has-text("ADD"):right-of(input[placeholder*="youtube.com/watch"]) >> nth=0'}
    y=sec(1);clip('p0',y-120,960,q)
    for i,f in enumerate(['panjabi','panjabi2','panjabi3']):
        g.locator('[data-keep-page] input[type=file]').nth(1).set_input_files(f's/{f}.png');g.wait_for_timeout(1500)
        if i==0: clip('p1',sec(1)-120,960,q)
    clip('p3',sec(1)-120,960,q);g.fill(q['yt'],'https://youtu.be/panjabi-video');blur();clip('p4',sec(1)-120,960,q)
    q={'name':'input[placeholder^="Enter product name"]','sku':'input[placeholder^="Made by itself"]'}
    clip('n0',sec(2)-240,960,q);g.fill(q['name'],'Cotton Panjabi');blur();clip('n1',sec(2)-240,960,q)
    q={'cat':S(3)+' select'};clip('c0',sec(3)-240,960,q);g.locator(q['cat']).select_option(label=[o for o in g.evaluate("s=>[...document.querySelectorAll('.pf-s select')].flatMap(e=>[...e.options].map(o=>o.label))") if 'Panjabi' in o][0]);clip('c1',sec(3)-240,960,q)
    q={'cost':'[data-testid=pf-cost]','old':'[data-testid=pf-old]','price':'[data-testid=pf-price]','ok':'.pf-ok','three':'.pf-3'}
    clip('r0',sec(4)-240,960,q)
    for i,(k,v) in enumerate((('cost','900'),('old','1800'),('price','1450'))): g.fill(q[k],v);blur();clip(f'r{i+1}',sec(4)-240,960,q)
    q={'st':'[data-testid=pf-stock]','av':'.pf-ro'};clip('s0',sec(5)-240,960,q);g.fill(q['st'],'20');blur();clip('s1',sec(5)-240,960,q)
    q={'opt':S(6)+' select >> nth=0','qp':S(6)+' select >> nth=1','chips':S(6)+' .pf-chips >> nth=0'};clip('o0',sec(6)-240,960,q);g.locator(q['qp']).select_option(label='Shirt / T-shirt');clip('o1',sec(6)-240,960,q)
    I=lambda t:f'#x, .pf-f:has(> span:text-is("{t}")) input'
    q={'fab':I('Fabric'),'fit':I('Fit'),'made':I('Made in'),'care':I('Care'),'work':I('Work / Design'),'set':I('What is in the set')};clip('d0',sec(7)-240,960,q);g.fill(q['fab'],'100% cotton');g.fill(q['made'],'Bangladesh');g.fill(q['fit'],'Regular fit');blur();clip('d1',sec(7)-240,960,q)
    q={'w':'input[placeholder^="e.g. 0.5"]','w500':'button:text-is("500 g")','ret':'button:has-text("Shop rule")','r7':S(8)+' button:text-is("7 days")','r14':S(8)+' button:text-is("14 days")'};clip('w0',sec(8)-240,960,q);g.click(q['w500']);clip('w1',sec(8)-240,960,q)
    q={'sh':'textarea[placeholder^="Shown next"]','fu':'textarea[placeholder^="Everything"]'};clip('e0',sec(9)-240,960,q)
    g.fill(q['sh'],'নরম সুতি কাপড়ের পাঞ্জাবি, গরমে আরাম।');blur();clip('e1',sec(9)-240,960,q);g.fill(q['fu'],'১০০% সুতি কাপড়। সেলাই মজবুত, রং ওঠে না।\nসাইজ S থেকে XXL।\nহাতে পেয়ে দেখে টাকা দিন।');blur();clip('e2',sec(9)-240,960,q)
    q={'seo':'.pf-seo','title':S(10)+' input >> nth=0','desc':S(10)+' textarea','prev':'.pf-g'};clip('g0',sec(10)-240,1300,q);g.click(q['seo']);g.wait_for_timeout(2500);clip('g1',sec(10)-240,1300,q)
    q={'sw':S(11)+' .pf-sw','save':'.pf-b .s'};
    clip('u1',sec(11)-500,860,q);g.click(q['sw']);clip('u0',sec(11)-500,860,q);g.click(q['sw'])
    g.click(q['save']);g.wait_for_timeout(1800);g.set_viewport_size({'width':390,'height':1700});g.evaluate("scrollTo(0,0)")
    q={'t1':'[data-testid=products-table] .grid >> nth=0','ed':'[data-testid=product-edit] >> nth=0','del':'[aria-label="Delete product"] >> nth=0','stats':'.odc >> nth=2','low':'TXT:^Low stock#1','low2':'TXT:^Low stock#2','out':'TXT:^Out of stock#0','out2':'TXT:^Out of stock#1','new':'TXT:^Cotton Panjabi#0','stat3':'.odc >> nth=2'}
    shot(g,'list1',q);print(g.evaluate("document.body.innerText").replace('\n',' / ')[:900])
    x=g.locator('button:has-text("NOT NOW")')
    if x.count(): x.first.click();g.wait_for_timeout(600);shot(g,'list2',q)
    # the shop with the new product first
    r,cs,ps=shopdata(name='Poshakmela',name_bn='পোশাকমেলা',slug='poshakmela',logo_url='https://shop.example/logomain.png',logo_footer_url='https://shop.example/logofoot.png',email=G1,whatsapp=WA,phone=WA)
    ps[0].update(price=1450,old_price=1800,stock=20,options=['S','M','L','XL','XXL'],options_label='Size',images=['https://shop.example/panjabi.png','https://shop.example/panjabi2.png','https://shop.example/panjabi3.png'],short_description='নরম সুতি কাপড়ের পাঞ্জাবি, গরমে আরাম।',description='১০০% সুতি কাপড়। সেলাই মজবুত, রং ওঠে না।\nসাইজ S থেকে XXL।\nহাতে পেয়ে দেখে টাকা দিন।',specs={'fabric':'100% cotton','made':'Bangladesh','fit':'Regular fit'},weight_kg=.5)
    r['banners']=r['banners'][::-1];SL='poshakmela'
    h=c.new_page();html=open('/home/claude/tiya-ai/public/demos/store.html').read()
    def f(route):
        import time
        emb=json.dumps({'t':int(time.time()*1000),'slug':SL,'domain':'','r':r,'cats':cs,'prods':ps});route.fulfill(body=html.replace('<div class="wrap" id="view"></div>','<div class="wrap" id="view"></div><script>window.__SHOP_DATA='+emb+';</script>'),content_type='text/html')
    h.route('**/shop/'+SL+'**',f);h.goto(U+'/shop/'+SL);h.wait_for_timeout(4000);shot(h,'live0',{'card':'text=Cotton Panjabi >> nth=0'})
    h.set_viewport_size({'width':390,'height':1500});h.wait_for_timeout(500);shot(h,'live2',{'n':'text=Cotton Panjabi >> nth=0'})
    h.locator('text=Cotton Panjabi').first.click();h.wait_for_timeout(1500);h.set_viewport_size({'width':390,'height':2600});h.wait_for_timeout(600);h.evaluate("scrollTo(0,0)");shot(h,'pd',{'n':'text=Cotton Panjabi >> nth=0','sh':'text=নরম সুতি >> nth=0','fu':'text=হাতে পেয়ে >> nth=0','old':'TXT:^৳ ?1,800#0','sale':'TXT:^৳ ?1,450#0','del':'TXT:^Delivery: Inside#0'})
    json.dump(R,open('r1.json','w'));b.close()
