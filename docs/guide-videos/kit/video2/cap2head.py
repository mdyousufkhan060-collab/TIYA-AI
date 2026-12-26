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
