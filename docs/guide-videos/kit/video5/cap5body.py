    import os
    def pub(r):
        f='/home/claude/tiya-ai/public'+r.request.url.split('myrosebd.com')[1].split('?')[0]
        print('PUB',f,os.path.exists(f));r.fulfill(path=f,headers=H) if os.path.exists(f) else r.abort()
    c.route(re.compile(r'https://(www\.)?myrosebd\.com/'),pub)
    def clip(n,h,q={}):
        g.evaluate("document.activeElement&&document.activeElement.blur()");g.wait_for_timeout(300);g.evaluate("scrollTo(0,0)");b_=boxes(g,q);g.screenshot(path=f's/{n}.png',clip={'x':0,'y':0,'width':390,'height':h});R[n]={'w':390,'h':h,'b':b_};import struct;hh=struct.unpack('>II',open(f's/{n}.png','rb').read()[16:24])[1];print(n,h,{k:v for k,v in b_.items()},'' if hh==h*3 else 'BADSIZE')
    def menu(top,sub,name=None,H=2600):
        g.set_viewport_size({'width':390,'height':844});g.click('button[aria-label="Menu"]');g.wait_for_timeout(500)
        if name: shot(g,name,{'o':top})
        if not g.locator(sub).count() or not g.locator(sub).first.is_visible(): g.locator(top).first.click();g.wait_for_timeout(500)
        if name: shot(g,name+'o',{'all':'button:has-text("All orders")','del':'button:has-text("Delivery & Courier")','inv':'button:has-text("Invoice & Sticker")','o':top})
        g.locator(sub).first.click();g.wait_for_timeout(900);g.set_viewport_size({'width':390,'height':H});g.wait_for_timeout(600)
    ORD='button:has-text("Orders"):has-text("shield")'
    menu(ORD,'button:has-text("Delivery & Courier")','menu')
    g.screenshot(path='s/navo.png',clip={'x':0,'y':2550,'width':390,'height':50});R['navo']={'w':390,'h':50,'b':{}}
    A=lambda t:f'input[aria-label="{t}"]'
    q={'i1':A('Inside Dhaka up to 1 kg'),'i2':'input[aria-label^="Inside each"]','o1':A('Outside Dhaka up to 1 kg'),'o2':'input[aria-label^="Outside each"]','pl':'table >> nth=1','tb':'table >> nth=0','ret':'[data-testid=shop-return]',**{f'r{d}':f'[data-testid=shop-return] button:text-is("{t}")' for d,t in ((0,'No return'),(3,'3 days'),(7,'7 days'))},'rs':'button:text-is("SAVE RETURN RULE")','rm':'text=Saved. Every product page','tabs':'[data-testid=courier-tabs]','save':'button:text-is("SAVE")',**{c:f'[data-testid=courier-tabs] > div >> nth=0 >> button:has-text("{c}")' for c in ('Steadfast','Pathao','RedX')},'k1':'[data-testid=courier-field-api_key]','k2':'[data-testid=courier-field-secret_key]','ks':'button:text-is("SAVE STEADFAST")','where':'div:has(> b:text-matches("^Where to get these"))','only':'p:has-text("You type the keys yourself")','con':'span:has-text("CONNECTED") >> nth=0','cm':'text=saved and connected'}
    print(g.evaluate("[...document.querySelectorAll('input')].map(e=>e.getAttribute('aria-label')||e.placeholder).join(' | ')"))
    for k in ('i1','i2','o1','o2'): g.fill(q[k],'')
    HH=2500
    clip('dc0',HH,q)
    for i,(k,v) in enumerate((('i1','60'),('i2','15'),('o1','120'),('o2','20'))): g.fill(q[k],v);clip(f'dc{i+1}',HH,q)
    g.click(q['r3']);clip('dr3',HH,q);g.click(q['r7']);clip('dr7',HH,q);g.click(q['r0']);clip('dr0',HH,q);g.click(q['r7']);g.click(q['rs']);g.wait_for_timeout(500);clip('drs',HH,q)
    for c_ in ('Pathao','RedX','Steadfast'):
        g.click(q[c_]);g.wait_for_timeout(300);clip('ck_'+c_,HH,q)
    g.fill(q['k1'],'SAMPLE-API-KEY-0000');clip('ck1',HH,q);g.fill(q['k2'],'SAMPLE-SECRET-0000');clip('ck2',HH,q)
    g.click(q['ks']);g.wait_for_timeout(700);clip('ck3',HH,q)
    menu(ORD,'button:has-text("All orders")',None,2000)
    C='[data-testid=orders-board] > div.p-3 >> nth=%d'
    qo={**{f'o{i}':C%i for i in range(4)},**{f'x{i}':(C%i)+' >> button[aria-label=Select]' for i in range(4)},'bar':'div:has(> [data-testid=orders-select-all])','cr':'[data-testid=send-selected]','pr':'[data-testid=orders-print-drop]','sheet':'[data-testid=courier-sheet]',**{'p_'+c:f'[data-testid=courier-pick-{c}]' for c in ('steadfast','pathao','redx','paperfly','ecourier')},'send':'[data-testid=courier-send]','pp':'[data-testid=orders-print-panel]','pi':'[data-testid=print-pick-inv]','ps':'[data-testid=print-pick-stk]','pn':'[data-testid=orders-print-now]','note':'p.text-emerald-300 >> nth=-1','sync':'[data-testid=orders-courier-sync]',**{f't{i}':(C%i)+' >> button.mt-1 > span >> nth=-1' for i in range(3)},**{f'n{i}':(C%i)+' >> button.mt-1' for i in range(3)},**{f's{i}':(C%i)+' >> span.px-2.py-0\\.5' for i in range(3)}}
    g.wait_for_timeout(1000);clip('od0',1900,qo)
    for i in range(3): g.locator(qo[f'x{i}']).click();clip(f'od{i+1}',1900,qo)
    g.click(qo['cr']);g.wait_for_timeout(500);clip('oc0',1900,qo);g.click(qo['p_paperfly'])if False else None
    g.click(qo['p_pathao']) if False else None
    g.click(qo['p_steadfast']);g.wait_for_timeout(300);clip('oc1',1900,qo)
    g.click(qo['send']);g.wait_for_timeout(1500);clip('oc2',1900,qo)
    for i in range(3): g.locator(qo[f'x{i}']).click()
    g.wait_for_timeout(300);clip('op1',1900,qo);g.click(qo['pr']);g.wait_for_timeout(500)
    print('print', g.locator('[data-testid=orders-print-panel]').inner_text().replace('\n',' / '))
    clip('op2',1900,qo)
    on=lambda k:'✓' in g.locator(qo[k]).inner_text()
    for k in ('pi','ps'):
        if on(k): g.click(qo[k])
    clip('op3',1900,qo)
    g.click(qo['pi']);g.wait_for_timeout(200);clip('op4',1900,qo);g.click(qo['ps']);g.wait_for_timeout(200);clip('op5',1900,qo)
    with g.expect_popup() as pp: g.click(qo['pn'])
    p2=pp.value;p2.wait_for_timeout(2500);p2.set_viewport_size({'width':794,'height':1200});p2.wait_for_timeout(500);
    for u in set(p2.evaluate("[...document.images].map(i=>i.src)")):
        f=('s/'+u.split('/')[-1]) if 'shop.example' in u else '/home/claude/tiya-ai/public'+u.split('myrosebd.com')[1]
        p2.evaluate("([u,d])=>{for(const i of document.images)if(i.src===u){i.style.visibility='visible';i.style.display='';i.src=d}}",[u,'data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()])
    p2.wait_for_timeout(600);print('imgs|',p2.evaluate("[...document.images].map(i=>i.naturalWidth).join('  ')"))
    for i in range(p2.locator('.pg').count()):
        e=p2.locator('.pg').nth(i);bb=e.bounding_box();e.screenshot(path=f's/pg{i}.png');print('pg',i,bb)
    p2.screenshot(path='s_full.png',full_page=True);p2.close()
    g.click(qo['sync']);g.wait_for_timeout(700);clip('osy',1900,qo)
    menu(ORD,'button:has-text("Invoice & Sticker")',None,2000)
    Z=lambda t:f'button:text-is("{t}")'
    qp={'ti':'[data-testid=print-tab-invoice]','tk':'[data-testid=print-tab-sticker]','a4':Z('A4'),'a5':Z('A5'),'a6':Z('A6'),'p80':Z('POS 80 mm'),'p58':Z('POS 58 mm'),'prev':'.ivpv','sv':'div:has(> div > .lbl), .bg-slate-200','save':Z('SAVE'),'own':'p:has-text("Your logo, name, WhatsApp")','s1':'button:text-is("100×70 ★")'}
    print(g.evaluate("[...document.querySelectorAll('button')].map(e=>e.innerText).filter(t=>/POS|A4|A5|×/.test(t)).join(' | ')"))
    clip('pr_a4',1900,qp)
    for k in ('a5','p80'): g.click(qp[k]);g.wait_for_timeout(300);clip('pr_'+k,1900,qp)
    g.click(qp['a4']);g.click(qp['tk']);g.wait_for_timeout(400);clip('pr_stk',1900,qp)
    json.dump(R,open('r1.json','w'));b.close()
