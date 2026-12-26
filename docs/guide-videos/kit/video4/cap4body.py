    def clip(n,h,q={}):
        g.evaluate("document.activeElement&&document.activeElement.blur()");g.wait_for_timeout(300);g.evaluate("scrollTo(0,0)");b_=boxes(g,q);g.screenshot(path=f's/{n}.png',clip={'x':0,'y':0,'width':390,'height':h});R[n]={'w':390,'h':h,'b':b_};import struct;hh=struct.unpack('>II',open(f's/{n}.png','rb').read()[16:24])[1];print(n,h,b_,'' if hh==h*3 else 'BADSIZE')
    def menu(top,sub,name=None):
        g.set_viewport_size({'width':390,'height':844});g.click('button[aria-label="Menu"]');g.wait_for_timeout(500)
        if name: shot(g,name,{'o':top})
        if not g.locator(sub).count() or not g.locator(sub).first.is_visible(): g.locator(top).first.click();g.wait_for_timeout(500)
        if name: shot(g,name+'o',{'all':'button:has-text("All orders")','inc':'button:has-text("Incomplete orders")','sh':'button:has-text("Order Shield")','o':top})
        g.locator(sub).first.click();g.wait_for_timeout(900);g.set_viewport_size({'width':390,'height':1700});g.wait_for_timeout(600)
    ORD='button:has-text("Orders"):has-text("shield")'
    g.set_viewport_size({'width':390,'height':1400});g.wait_for_timeout(800);W=lambda k:f'[data-testid=work-{k}]'
    clip('home',1300,{'tw':'[data-testid=todays-work]','new':W('new'),'send':W('send'),'book':W('send')+' button','conf':W('new')+' button','nn':W('new')+' > b','sn':W('send')+' > b'})
    g.screenshot(path='s/navh.png',clip={'x':0,'y':1350,'width':390,'height':50});R['navh']={'w':390,'h':50,'b':{}}
    menu(ORD,'button:has-text("All orders")','menu')
    g.screenshot(path='s/navo.png',clip={'x':0,'y':1650,'width':390,'height':50});R['navo']={'w':390,'h':50,'b':{}}
    C='[data-testid=orders-board] > div.p-3 >> nth=%d'
    q={'cards':'[data-testid=orders-date-cards]',**{f'd{i}':f'[data-testid=orders-date-cards] button >> nth={i}' for i in range(4)},**{f'o{i}':C%i for i in range(3)},**{f'rk{i}':(C%i)+' >> [data-testid=order-risk] > span >> nth=0' for i in range(2)},'nm':(C%0)+' >> button.mt-1 > b','ph':(C%0)+' >> a[href^=tel]','ad':(C%0)+' >> button.mt-1 > span >> nth=0','im':(C%0)+' >> button.relative','tt':(C%0)+' >> span.ml-auto >> nth=0','pay':(C%0)+' >> span:text-is("● COD")','ph1':(C%1)+' >> a[href^=tel]','rw':'[data-testid=orders-date-cards]','ed':(C%0)+' >> [data-testid=order-edit]','no':(C%0)+' >> button.font-extrabold >> nth=0'}
    g.wait_for_timeout(1000);clip('ord',1600,q)
    for i,n in ((1,'ordy'),(3,'ord7'),(0,'ord')): g.locator('[data-testid=orders-date-cards] button').nth(i).click();g.wait_for_timeout(400);clip(n,1600,q)
    g.locator(C%0).locator('button.relative').click();g.wait_for_timeout(400)
    SB=lambda s:(C%0)+f' >> button:text-is("{s}")'
    qs={**q,**{s:SB(s.upper()) for s in ('new','confirmed','packed','shipped','delivered','cancelled','returned')}}
    clip('op0',1600,qs)
    for s in ('confirmed','packed','shipped','delivered'): g.locator(SB(s.upper())).click();g.wait_for_timeout(700);clip('op_'+s,1600,qs)
    g.locator(SB('NEW')).click();g.wait_for_timeout(600)
    g.locator(q['ed']).click();g.wait_for_timeout(900);print(g.evaluate("[...document.querySelectorAll('input,textarea,select')].map(e=>[e.tagName,e.placeholder,e.value].join('|')).join(' // ')"));qe={'ad':'textarea >> nth=0','save':'button:has-text("SAVE")'};clip('edit',1650,qe);g.fill(qe['ad'],'House 12, Road 3, Block C, 2nd floor');clip('edit1',1650,qe)
    menu(ORD,'button:has-text("Order Shield")')
    L='[data-testid=shield-lookup] '
    RW='[data-testid=shield-risky] > div.border-b >> nth=%d'
    qh={'on':'span:text-is("● SHIELD ON")','title':'p:has-text("Order Shield") >> nth=-1','oc0':'.odc >> nth=0','risky':'[data-testid=shield-risky]','ip':L+'input','chk':L+'button:has-text("CHECK")',**{f'r{i}':RW%i for i in range(3)},**{f's{i}':(RW%i)+' >> :scope > span >> nth=0' for i in range(3)},**{f'w{i}':(RW%i)+' >> :scope > span >> nth=3' for i in range(3)},**{f'a{i}':(RW%i)+' >> span.px-1' for i in range(3)},**{f'p{i}':(RW%i)+' >> button:has-text("PHONE")' for i in range(3)},**{f're{i}':(RW%i)+' >> button:has-text("REAL")' for i in range(3)},**{f'b{i}':(RW%i)+' >> b >> nth=0' for i in range(3)},'msg':'text=/^Blocked phone/','mk':'text=✓ MARKED REAL'}
    clip('sh0',1600,qh);g.locator(RW%0).locator('button:has-text("PHONE")').click();g.wait_for_timeout(700);clip('sh1',1600,qh)
    g.locator(RW%2).locator('button:has-text("REAL")').click();g.wait_for_timeout(700);clip('sh2',1600,qh)
    g.fill(qh['ip'],'01700000101');clip('sh3',1600,qh);g.click(qh['chk']);g.wait_for_timeout(1200);clip('sh4',1600,{**qh,'ring':L+'.is-round >> nth=0','grid':L+'.grid.grid-cols-2','safe':'text=/^✓ SAFE/'})
    menu(ORD,'button:has-text("Incomplete orders")')
    I='[data-testid=incomplete-list] >> [role=button] >> nth=%d'
    clip('in0',1300,{**{f'c{i}':I%i for i in range(3)},'call':(I%0)+' >> a','nm':(I%0)+' >> div.min-w-0','hint':'[data-testid=incomplete-list]:visible > p >> nth=0'})
    g.locator(I%0).locator('div.min-w-0').click();g.wait_for_timeout(500);clip('in1',1300,{'call':'[data-testid=incomplete-call]:visible','cr':'[data-testid=incomplete-create]:visible','it':'TXT:^WANTED TO ORDER#0','det':'[data-testid=incomplete-detail]:visible'})
    g.locator('[data-testid=incomplete-create]:visible').click();g.wait_for_timeout(1300);clip('in2',1500,{'cr':'button:text-is("CREATE ORDER")','ph':'input[placeholder^="Phone"]','nm':'input[placeholder="Full name"]','ad':'textarea','chk':'[data-testid=add-order-check]'})
    g.locator('button:text-is("CREATE ORDER")').click();g.wait_for_timeout(1500);clip('in3',1600,q)
    json.dump(R,open('r1.json','w'));b.close()
