    g.evaluate("""async()=>{const d=window.__roseDemoDb;for(const [i,p] of [[0,0],[1,1],[2,3],[3,5],[4,0],[5,2],[6,4],[7,1]])await d.from('store_reviews').update({product_id:'p'+p,photos:i==0?['https://shop.example/panjabi.png']:i==4?['https://shop.example/panjabi.png']:[]}).eq('id','rv-'+i);
     let L=[];const r=d.rpc;d.rpc=async(n,a)=>{if(n==='store_staff_list')return{data:JSON.parse(JSON.stringify(L)),error:null};if(n==='add_store_staff'){L.push({email:a.p_email,role:a.p_role,suspended:false,money_access:false,added_at:new Date().toISOString(),joined:true,staff_name:a.p_name,phone:a.p_phone});return{data:null,error:null}}if(n==='set_store_staff'){const s=L.find(x=>x.email===a.p_email);if(a.p_suspended!=null)s.suspended=a.p_suspended;if(a.p_role)s.role=a.p_role;return{data:null,error:null}}return r(n,a)}}""")
    def clip(n,h,q={}):
        g.evaluate("document.activeElement&&document.activeElement.blur()");g.wait_for_timeout(350);g.evaluate("scrollTo(0,0)");b_=boxes(g,q);g.screenshot(path=f's/{n}.png',clip={'x':0,'y':0,'width':390,'height':h});R[n]={'w':390,'h':h,'b':b_};import struct;hh=struct.unpack('>II',open(f's/{n}.png','rb').read()[16:24])[1];print(n,h,{k:v for k,v in b_.items() if v},'NONE:',[k for k,v in b_.items() if not v],'' if hh==h*3 else 'BADSIZE')
    A=lambda v:f'[data-testid=admin-go-{v}]:visible';G_=lambda v:f'[data-testid=admin-part-{v}]:visible'
    GR={'gm':G_('g_messages'),'gp':G_('g_products'),'gw':G_('g_website'),'gr':G_('g_rose'),'go':G_('g_orders'),'px':A('pixels'),'st':A('staff'),'su':A('support')}
    def menu(part,v,name=None,H_=3600):
        g.set_viewport_size({'width':390,'height':844});g.evaluate('scrollTo(0,0)');g.wait_for_timeout(300);g.click('button[aria-label="Menu"]');g.wait_for_timeout(500)
        if name: shot(g,name,GR)
        if part and (not g.locator(A(v)).count()): g.locator(G_(part)).first.click();g.wait_for_timeout(500)
        if name: shot(g,name+'o',{**GR,**{k:A(k) for k in ('chat','offers','reviews','design','domain','seo','landing','askrose')}})
        g.locator(A(v)).first.click();g.wait_for_timeout(1100);g.set_viewport_size({'width':390,'height':H_});g.wait_for_timeout(1000)
    def home():
        g.set_viewport_size({'width':390,'height':844});g.evaluate('scrollTo(0,0)');g.wait_for_timeout(200);g.locator('button:has-text("Home")').last.click();g.wait_for_timeout(900)
    W=lambda t:f'[data-testid=work-{t}]'
    g.set_viewport_size({'width':390,'height':2400});g.wait_for_timeout(1500);clip('h0',2300,{'tw':'[data-testid=todays-work]','w1':W('new'),'w2':W('check'),'w3':W('msg'),'left':'[data-testid=todays-work] small'})
    # 4.1 live chat
    menu('g_messages','chat','mM',1200);g.screenshot(path='s/navo.png',clip={'x':0,'y':1150,'width':390,'height':50});R['navo']={'w':390,'h':50,'b':{}}
    cq={'c1':'button:has-text("42A")','c0':'button:has-text("01R")','sw':'[role=switch],button[aria-label*="ROSE"]','inp':'input[placeholder*="eply"],input[placeholder*="rite"],input[placeholder*="ype"]','send':'button:has-text("SEND")','ros':'text=ROSE answers customers by herself'}
    clip('ct0',1100,cq);g.locator(cq['c1']).first.click();g.wait_for_timeout(700);clip('ct1',1100,cq)
    print('CHATHTML',g.evaluate("[...document.querySelectorAll('input,button,textarea')].slice(-14).map(e=>e.tagName+':'+(e.placeholder||e.innerText||e.ariaLabel)).join('|')"))
    try:
        g.locator('input,textarea').last.fill('জি, আজই অর্ডার দিতে পারেন।');clip('ct2',1100,cq);g.keyboard.press('Enter');g.locator('input,textarea').last.press('Enter');g.wait_for_timeout(300)
        if g.locator(cq['send']).count(): g.locator(cq['send']).last.click()
        g.wait_for_timeout(900);clip('ct3',1100,cq)
    except Exception as e: print('CT',str(e)[:200])
    home()
    # products group
    menu('g_products','offers','mP');clip('of0',1200,{'tO':'button:text-is("OFFERS")','tC':'button:text-is("COUPONS")','pr':'input >> nth=0','row':'div:has(> div > input) >> nth=0'})
    g.locator('button:text-is("COUPONS")').click();g.wait_for_timeout(700);q={'code':'input[placeholder^="Code"]','val':'input[placeholder^="Percent"]','kind':'select >> nth=0','add':'button:has-text("ADD COUPON")','tC':'button:text-is("COUPONS")','new':'div:has(> div > p:has-text("EID10")) >> nth=-1'}
    clip('cp0',1100,q);g.fill(q['code'],'EID10');clip('cp1',1100,q);g.fill(q['val'],'10');clip('cp2',1100,q);g.click(q['add']);g.wait_for_timeout(900);g.evaluate("async()=>{await window.__roseDemoDb.from('store_coupons').update({active:true,used:0}).eq('code','EID10');await window.__roseDemoDb.from('store_coupons').delete().eq('code','ROSE-4821')}");g.click('button:text-is("OFFERS")');g.wait_for_timeout(400);g.click('button:text-is("COUPONS")');g.wait_for_timeout(700);clip('cp3',1100,q)
    menu('g_products','reviews','mR');q={'nus':'div:has(> div > button:has-text("SHOW ON STORE")) >> nth=0','show':'button:has-text("SHOW ON STORE") >> nth=0','wait':'text=WAITING >> nth=0','hide':'button:text-is("HIDE") >> nth=1'}
    clip('rv0',1700,q);g.locator('button:has-text("SHOW ON STORE")').first.click();g.wait_for_timeout(900);clip('rv1',1700,q)
    home()
    menu('g_website','design','mW');clip('ds0',1200,{'store':'text=Main colour','col':'input[type=color] >> nth=0','ban':'text="BANNERS" >> nth=0','addb':'text=ADD BANNERS','save':'button:text-is("SAVE") >> nth=0'})
    menu('g_website','domain');clip('dm0',900,{'dom':'input[placeholder="yourshop.com"] >> nth=0','con':'button:text-is("CONNECT")'});g.locator('input[placeholder="yourshop.com"]').first.fill('poshakmela.com');clip('dm1',900,{'dom':'input[placeholder="yourshop.com"] >> nth=0','con':'button:text-is("CONNECT")'})
    menu('g_website','seo');clip('se0',1500,{'t':'input >> nth=0','rdy':'text=GOOGLE READY','pv':'text=poshakmela.myrosebd.com'})
    menu('g_website','landing');g.wait_for_timeout(5000);clip('ld0',1000,{'cr':'button:text-is("CREATE")','l4':'text=Fashion · Bright','l1':'text=Grocery · Organic'})
    menu(None,'pixels','mX',2600);q={'fb':'[data-testid=tracking-fb]','tt':'[data-testid=tracking-tiktok] >> nth=0','ti':'input[data-testid=tracking-tiktok]','sv':'[data-testid=tracking-save]','meta':'[data-testid=tracking-meta]','rs':'text=REAL SALES','ok':'text=Saved ✓'}
    clip('px0',2400,q);g.fill(q['fb'],'100000000000000');clip('px1',2400,q);g.fill(q['ti'],'C0000000000000000000');clip('px2',2400,q);g.click(q['sv']);g.wait_for_timeout(900);clip('px3',2400,q)
    home()
    g.evaluate("(t)=>{const f0=window.fetch;window.fetch=async(u,o)=>String(u.url||u).includes('gemini/chat')?new Response(t,{headers:{'Content-Type':'application/json'}}):f0(u,o)}",json.dumps({'ok':True,'text':json.dumps({'reply':'বাটন লাল আর গোল করে সাজালাম। আগে PREVIEW দেখুন, পছন্দ হলে APPLY চাপুন।','design':{'btn':'#dc2626','btn_text':'#ffffff','radius':'round'}})}))
    menu('g_rose','askrose','mA',900);q={'idea':'button:has-text("বাটন লাল আর গোল করো")','inp':'input[placeholder^="Tell ROSE"]','send':'button:text-is("SEND")','pv':'a:text-is("PREVIEW")','ap':'button:text-is("APPLY")','ans':'div:has(> div > a:text-is("PREVIEW"))','done':'text=হয়ে গেছে','undo':'button:text-is("UNDO")'}
    clip('ar0',850,q);g.fill(q['inp'],'বাটন লাল আর গোল করো');clip('ar1',850,q);g.click(q['send']);g.wait_for_timeout(1200);clip('ar2',850,q);g.click(q['ap']);g.wait_for_timeout(900);clip('ar3',850,q)
    menu(None,'staff','mS',2400);q={'nm':'[data-testid=staff-add-name]','em':'[data-testid=staff-add-email]','role':'select:has-text("Manager") >> nth=-1','give':'button:text-is("GIVE ACCESS")','row':'[data-testid=staff-toggle]','sus':'button:has-text("SUSPEND")','res':'button:has-text("RESUME")','bars':'text=CAN OPEN','own':'[data-testid=staff-owner-row]'}
    clip('sf0',1300,q);g.fill(q['nm'],'Karim');g.fill(q['em'],'karim.staff@gmail.com');clip('sf1',1300,q);g.locator('select').last.select_option('moderator') if g.locator('select').count()==1 else g.locator(q['role']).select_option('moderator');clip('sf2',1300,q);g.click(q['give']);g.wait_for_timeout(900);clip('sf3',1300,q);g.locator(q['row']).first.click();g.wait_for_timeout(500);clip('sf4',1500,q);g.locator(q['sus']).first.click();g.wait_for_timeout(900);clip('sf5',1500,q)
    menu(None,'support','mU',2000);clip('sp0',1500,{'call':'a[href^="tel:"]','wa':'a[href*="wa.me"]','mail':'a[href^="mailto:"] >> nth=0'})
    g.evaluate("""async()=>{await window.__roseDemoDb.from('store_orders').update({status:'confirmed'}).eq('id','o0')}""")
    menu('g_orders','delivery','mD',3400);clip('dl0',3000,{'ar':'[data-testid=courier-arin-mode]','ask':'[data-testid=courier-arin-mode] button >> nth=0','alw':'[data-testid=courier-arin-mode] button >> nth=1'})
    # the shop as the customer sees it: chat, and the look before / after
    r,cs,ps=shopdata(name='Poshakmela',name_bn='পোশাকমেলা',slug='poshakmela',logo_url='https://shop.example/logomain.png',email=G1,whatsapp=WA,phone=WA)
    SL='poshakmela';h=c.new_page();html=open('/home/claude/tiya-ai/public/demos/store.html').read()
    ANS={'দাম কত?':'জি, Cotton Panjabi-এর দাম ১,৪৫০ টাকা।','স্টক আছে?':'জি, স্টকে আছে। সাইজ M, L, XL পাবেন।','ডেলিভারি চার্জ কত?':'ঢাকার ভেতরে ৬০ টাকা, বাইরে ১২০ টাকা।'}
    def rc(r_):
        d=json.loads(r_.request.post_data or '{}')
        if d.get('action')=='send':
            import time
            time.sleep(1.0);return r_.fulfill(json={'ai':True,'reply':{'id':d['text'],'body':ANS.get(d['text'],'জি'),'created_at':'2026-12-26T02:00:00Z'}},headers=H)
        return r_.fulfill(json={'ai':True,'messages':[]},headers=H)
    def f(route):
        import time
        emb=json.dumps({'t':int(time.time()*1000),'slug':SL,'domain':'','r':r,'cats':cs,'prods':ps});route.fulfill(body=html.replace('<div class="wrap" id="view"></div>','<div class="wrap" id="view"></div><script>window.__SHOP_DATA='+emb+';</script>'),content_type='text/html')
    h.route('**/shop/'+SL+'**',f);h.route('**/functions/v1/rose-chat',rc);h.add_init_script("try{localStorage.setItem('rose_lang','bn')}catch(e){}")
    h.goto(U+'/shop/'+SL);h.wait_for_timeout(3500);shot(h,'sc0',{'btn':'#chatBtn'});h.click('#chatBtn');h.wait_for_timeout(900);cq={'chat':'#chat','inp':'#chatI','snd':'#chatF button >> nth=-1','sub':'#chatSub'};shot(h,'sc1',cq)
    for i,t in enumerate(ANS):
        h.fill('#chatI',t);shot(h,f'sc{i+2}a',cq);h.press('#chatI','Enter');h.wait_for_timeout(350);h.screenshot(path=f's/sc{i+2}b.png');R[f'sc{i+2}b']={'w':390,'h':844,'b':{}};h.wait_for_timeout(1900);shot(h,f'sc{i+2}c',cq)
    b64=lambda d:base64.b64encode(json.dumps(d).encode()).decode()
    h.goto(U+'/shop/'+SL);h.wait_for_timeout(3000);h.evaluate('scrollTo(0,430)');shot(h,'st0');r['design']={'btn':'#dc2626','btn_text':'#ffffff','radius':'round'};h.goto(U+'/shop/'+SL);h.wait_for_timeout(3000);h.evaluate('scrollTo(0,430)');shot(h,'st1')
    R5=json.load(open('../g5/r1.json'))
    import shutil
    for k in ('od0','od3','oc0','oc1','oc2'): R[k]=R5[k];shutil.copy(f'../g5/s/{k}.png',f's/{k}.png')
    json.dump(R,open('r1.json','w'));b.close()
