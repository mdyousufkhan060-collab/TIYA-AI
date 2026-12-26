    g.evaluate("""async()=>{const d=window.__roseDemoDb;const y=n=>new Date(Date.now()+216e5-n*864e5).toISOString().slice(0,10);await d.from('store_expenses').insert([['packaging',650,2,''],['facebook_ads',1500,4,''],['packaging',900,12,''],['facebook_ads',2500,16,''],['rent',3000,24,'']].map((x,i)=>({id:'e'+i,store_id:'demo-store',kind:x[0],amount:x[1],spent_on:y(x[2]),supplier:'',note:x[3],created_at:new Date().toISOString()})))}""")
    def clip(n,h,q={}):
        g.evaluate("document.activeElement&&document.activeElement.blur()");g.wait_for_timeout(350);g.evaluate("scrollTo(0,0)");b_=boxes(g,q);g.screenshot(path=f's/{n}.png',clip={'x':0,'y':0,'width':390,'height':h});R[n]={'w':390,'h':h,'b':b_};import struct;hh=struct.unpack('>II',open(f's/{n}.png','rb').read()[16:24])[1];print(n,h,b_,'' if hh==h*3 else 'BADSIZE')
    def menu(top,sub,name=None,H_=4200):
        g.set_viewport_size({'width':390,'height':844});g.click('button[aria-label="Menu"]');g.wait_for_timeout(500)
        if name: shot(g,name,{'o':top})
        if not g.locator(sub).count() or not g.locator(sub).first.is_visible(): g.locator(top).first.click();g.wait_for_timeout(500)
        if name: shot(g,name+'o',{'acc':'button:has-text("3.7")','o':top})
        g.locator(sub).first.click();g.wait_for_timeout(900);g.set_viewport_size({'width':390,'height':H_});g.wait_for_timeout(900)
    ORD='button:has-text("Orders"):has-text("shield")'
    menu(ORD,'button:has-text("3.7")','menu')
    g.screenshot(path='s/navo.png',clip={'x':0,'y':4150,'width':390,'height':50});R['navo']={'w':390,'h':50,'b':{}}
    D=lambda t:f'[data-testid={t}]'
    CK=D('pay-check')+' > div >> nth=%d'
    q={'add':D('acc-add'),'xl':D('acc-excel'),**{k:D('acc-'+k) for k in ('today','7d','month','year')},'net':D('acc-net'),'tiles':'.grid-cols-3:has-text("WITH COURIER")',**{f't{i}':f'.grid-cols-3:has-text("WITH COURIER") > div >> nth={i}' for i in range(3)},'fix':D('acc-fix'),'miss':'div:has(> [data-testid=acc-fix])',**{'c_'+k:D('pay-card-'+k) for k in ('all','bkash','nagad','rocket','bank','cod')},'ck':D('pay-check'),**{f'k{i}':CK%i for i in range(2)},**{f'pd{i}':(CK%i)+' >> button:has-text("PAID")' for i in range(2)},**{f'in{i}':(CK%i)+' >> input' for i in range(2)},**{f'ad{i}':(CK%i)+' >> button:has-text("ADVANCE")' for i in range(2)},'set':D('pay-setup'),'costs':D('acc-costs'),'stock':D('acc-stock'),'prod':D('acc-products'),'ring':'text=HOW CUSTOMERS PAID','every':'text=EVERY PAYMENT','form':D('acc-form'),'kind':'select[aria-label="What for"]','amt':D('acc-amount'),'sv':D('acc-save'),'ok':'[role=status]','ins':D('shop-insights'),'hero':D('pay-total'),
      'mb':'button:has(p:text-is("bKash"))','mn':'button:has(p:text-is("Nagad"))','mr':'button:has(p:text-is("Rocket"))','mk':'button:has(p:text-is("Bank transfer"))','sw':'button[aria-label="bKash on or off"]','num':'input[placeholder="01XXXXXXXXX"]','psv':'button:text-is("SAVE")','st':'button:has(img[alt=bkash]) >> span.rounded-full >> nth=-1'}
    HH=4100
    clip('w0',HH,q)
    g.click(q['set']);g.wait_for_timeout(600);clip('p1',HH,q)
    g.click(q['mb']);g.wait_for_timeout(500);clip('p2',HH,q);g.fill(q['num'],'01700000000');clip('p3',HH,q);g.click(q['sw']);clip('p4',HH,q);g.click(q['psv']);g.wait_for_timeout(900);clip('p5',HH,q)
    if g.locator('text=ঠিক করুন').count()==0: g.click(q['set']);g.wait_for_timeout(400)
    for k in ('today','7d','year','month'): g.click(q[k]);g.wait_for_timeout(900);clip('r_'+k,HH,q)
    g.evaluate("(()=>{let e=document.querySelector('[data-testid=pay-card-cod]').parentElement;while(e&&e.scrollWidth<=e.clientWidth+2)e=e.parentElement;e.scrollLeft=9999})()");clip('r_monthS',HH,q);g.evaluate("(()=>{let e=document.querySelector('[data-testid=pay-card-cod]').parentElement;while(e&&e.scrollWidth<=e.clientWidth+2)e=e.parentElement;e.scrollLeft=0})()")
    g.click(q['pd0']);g.wait_for_timeout(900);clip('k1',HH,q)
    g.locator(q['in0']).fill('500');clip('k2',HH,q);g.click(q['ad0']);g.wait_for_timeout(900);clip('k3',HH,q)
    g.click(q['add']);g.wait_for_timeout(400);clip('e0',HH,q);g.fill(q['amt'],'2000');clip('e1',HH,q);g.click(q['sv']);g.wait_for_timeout(1200);clip('e2',HH,q)
    g.click(q['add']);g.wait_for_timeout(400);clip('e3',HH,q)
    g.click(q['add']);g.wait_for_timeout(400);clip('f0',HH,q)
    with g.expect_download() as dl: g.click(q['xl'])
    dl.value.save_as('acc.csv');print(open('acc.csv').read()[:1800])
    menu(ORD,'button:has-text("All orders")',None,1800)
    g.locator('[data-testid=order-edit]').nth(3).click();g.wait_for_timeout(700);clip('oe',1700,{'cc':'input[placeholder^="e.g. 60 inside"]'})
    # what the customer sees at checkout
    r,cs,ps=shopdata(name='Poshakmela',name_bn='পোশাকমেলা',slug='poshakmela',logo_url='https://shop.example/logomain.png',email=G1,whatsapp=WA,phone=WA,pay_numbers={'bkash':'01700000000','bkash_type':'personal','nagad':'01700000000','nagad_type':'personal'})
    SL='poshakmela';h=c.new_page();html=open('/home/claude/tiya-ai/public/demos/store.html').read()
    def f(route):
        import time
        emb=json.dumps({'t':int(time.time()*1000),'slug':SL,'domain':'','r':r,'cats':cs,'prods':ps});route.fulfill(body=html.replace('<div class="wrap" id="view"></div>','<div class="wrap" id="view"></div><script>window.__SHOP_DATA='+emb+';</script>'),content_type='text/html')
    h.route('**/shop/'+SL+'**',f);h.goto(U+'/shop/'+SL);h.wait_for_timeout(3500)
    try:
        h.locator('text=Add to cart').first.click();h.wait_for_timeout(1200);h.mouse.click(270,775);h.wait_for_timeout(1500);h.screenshot(path='y1.png');print('CART',h.evaluate("document.body.innerText")[:500].replace('\n',' / '))
        for t in ('Checkout','CHECKOUT','Proceed','Place order'):
            L=h.locator(f'button:has-text("{t}"),a:has-text("{t}")')
            if L.count(): print('go',t);L.last.click();break
        h.wait_for_timeout(1800);h.set_viewport_size({'width':390,'height':1700});h.wait_for_timeout(600);h.screenshot(path='y2.png');print('CO',h.evaluate("document.body.innerText")[:1500].replace('\n',' / '))
        h.locator('label:has-text("bKash"),[data-pay=bkash],div:has-text("bKash")').last.click();h.wait_for_timeout(900);bb=h.locator('text="Payment"').first.bounding_box();print('BB',bb);h.screenshot(path='s/co.png',clip={'x':0,'y':bb['y']-24,'width':390,'height':520});R['co']={'w':390,'h':520,'b':{}}
    except Exception as e: print('CHK',e);h.screenshot(path='y1.png')
    json.dump(R,open('r1.json','w'));b.close()
