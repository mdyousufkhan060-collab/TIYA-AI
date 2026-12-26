    KD=['panjabi','kurti','shoe','watch','saree','bag'];CT={'panjabi':'Panjabi','kurti':'Kurti & Tops','shoe':'Shoes','watch':'Accessories','saree':'Saree','bag':'Bags'}
    NM={'panjabi':['Cotton Panjabi','Linen Panjabi','Eid Panjabi','Slim Panjabi','Semi Long Panjabi'],'kurti':['Block Print Kurti','Cotton Kurti','Rayon Kurti','Party Kurti','Long Kurti'],'shoe':['Leather Loafer','Canvas Shoe','Walking Shoe','Sports Shoe','Casual Sneaker'],'watch':['Chain Watch','Leather Watch','Digital Watch','Couple Watch','Sports Watch'],'saree':['Silk Saree','Cotton Saree','Tangail Saree','Georgette Saree','Party Saree'],'bag':['Hand Bag','Office Bag','Shoulder Bag','Travel Bag','School Bag']}
    PC={'panjabi':1200,'kurti':950,'shoe':1800,'watch':1100,'saree':2600,'bag':1400};SZ={'panjabi':['S','M','L','XL','XXL'],'kurti':['S','M','L','XL'],'shoe':['40','41','42','43']}
    def P(n,k,pr_,old,v,st=None): return dict(name=n,price=pr_,old=old,stock=st,sku='',short='',desc='Sample product',cat=CT[k],images=[f'https://shop.example/{k}_{v}.png'],label='Size',options=SZ.get(k,[]),optPrices={},specs={},url='')
    A=[P('Cotton Panjabi','panjabi',1200,1500,0),P('Block Print Kurti','kurti',950,1200,1),P('Jamdani Saree','saree',3850,4500,0),P('Leather Loafer','shoe',1800,2200,2),P('Chain Watch','watch',1100,1400,1),P('Ladies Leather Bag','bag',1690,2100,0)]
    CO=['','Blue ','Black ','White ','Green ','Red ']
    for i in range(400):
        k=KD[i%6];n=CO[(i//30)%6]+NM[k][(i//6)%5]
        if len(A)<100 and n not in [a['name'] for a in A]: A.append(P(n,k,PC[k]+50*(i%7),PC[k]+50*(i%7)+300,(i//6)%5))
    print(len(A),len({a['name'] for a in A}))
    g.evaluate("""A=>{const d=window.__roseDemoDb;window.__A=A;window.__mode='all';window.__gate=0;window.__n=0;window.__wait=true;const w=ms=>new Promise(r=>setTimeout(r,ms));
      d.functions.invoke=async(n,o)=>{const b=o.body;if(b.action==='find'){while(window.__wait)await w(40);if(window.__mode==='empty')return{data:{ok:false,code:'empty'},error:null};return{data:{ok:true,currency:'BDT',products:window.__mode==='one'?A.slice(0,1):A,more:false,next:0},error:null}}
       const k=window.__n++;while(k>=window.__gate)await w(20);return{data:await(await fetch(b.url)).blob(),error:null}}}""",A)
    def clip(n,h,q={}):
        g.evaluate("document.activeElement&&document.activeElement.blur()");g.wait_for_timeout(300);g.evaluate("scrollTo(0,0)");b_=boxes(g,q);g.screenshot(path=f's/{n}.png',clip={'x':0,'y':0,'width':390,'height':h});R[n]={'w':390,'h':h,'b':b_};import struct;hh=struct.unpack('>II',open(f's/{n}.png','rb').read()[16:24])[1];print(n,h,b_,'' if hh==h*3 else 'BADSIZE')
    T=lambda s:f'[data-testid=import-{s}]'
    g.set_viewport_size({'width':390,'height':844});g.click('button[aria-label="Menu"]');g.wait_for_timeout(500);PRD='button:has-text("Products"):has-text("upload")';shot(g,'menu',{'prod':PRD})
    g.locator(PRD).first.click();g.wait_for_timeout(500);shot(g,'menup',{'add':'button:has-text("Add / upload products")'})
    g.locator('button:has-text("Add / upload products")').first.click();g.wait_for_timeout(1000);g.set_viewport_size({'width':390,'height':1400});Q={'add':'[data-testid=product-add]','imp':'[data-testid=product-import]'};clip('list0',1200,Q)
    g.click(Q['imp']);g.wait_for_timeout(600);q={'url':T('url'),'find':T('find'),'mine':T('mine'),'row':'label:has([data-testid=import-mine])','file':'label:has([data-testid=import-file])','ftxt':'text=Daraz Seller Center','msg':T('msg'),'busy':'text=পণ্য খোঁজা হচ্ছে'}
    clip('i0',1000,q);g.fill(T('url'),'https://yourshop.com/cotton-panjabi');clip('i1b',1000,q);g.fill(T('url'),'https://yourshop.com');clip('i1',1000,q)
    g.check(T('mine'));clip('i2',1000,q);g.click(T('find'));g.wait_for_timeout(300);clip('i3',1000,q)
    def go(): g.evaluate("window.__wait=false");g.wait_for_timeout(900);g.evaluate("window.__wait=true")
    def sel(extra={}): 
        return {'c0':'.odc >> nth=0','c1':'.odc >> nth=1','c2':'.odc >> nth=2','add':T('add'),'kind':'select[aria-label="Percent or taka"]','stock':T('stock'),'all':'label:has([data-testid=import-all])','go':T('go'),**{f'r{i}':T('row')+f' >> nth={i}' for i in range(8)},**{f'p{i}':T('row')+f' >> nth={i} >> span.text-right' for i in range(3)},'im':T('row')+' >> nth=0 >> img','nm':T('row')+' >> nth=0 >> span.min-w-0'}
    go();clip('s0',1300,sel())
    g.fill(T('add'),'10');clip('s1',1300,sel());g.select_option('select[aria-label="Percent or taka"]','৳');clip('s1b',1300,sel());g.fill(T('add'),'100');clip('s2',1300,sel())
    g.fill(T('stock'),'20');clip('s3',1300,sel())
    g.locator(T('row')+' input').nth(3).uncheck();clip('s4',1300,sel());g.locator(T('row')+' input').nth(4).uncheck();clip('s4b',1300,sel());g.locator(T('row')+' input').nth(4).check();g.locator(T('row')+' input').nth(3).check()
    g.uncheck(T('all'));clip('s5',1300,sel());g.check(T('all'));clip('s6',1300,sel())
    d={'count':T('count'),'on':T('on'),'view':T('view'),'stop':T('stop'),'txt':'p:has-text("শেষ না হওয়া")','off':'p:has-text("এখন বন্ধ")','ok':'p:has-text("এখন চালু")'}
    g.click(T('go'));g.wait_for_timeout(700)
    for j,n in enumerate([0,9,22,37,52,66,79,90]):
        g.evaluate('n=>{window.__gate=n}',n)
        for _ in range(400):
            if int(g.inner_text(T('count')).split('/')[0])>=n: break
            g.wait_for_timeout(100)
        g.wait_for_timeout(500);clip(f'b{j}',1000,d)
    g.evaluate('window.__gate=9999');g.wait_for_selector(T('on'),timeout=60000);g.wait_for_timeout(500);clip('dn0',1000,d);
    # the list as it is after the import (looked at in a second tab of the same data: opened later, after the ON picture)
    g.click(T('on'));g.wait_for_timeout(900);clip('dn1',1000,d)
    # part 2: the same products in the Products list (OFF, then ON), the empty message, a file, the shop
    SW='[data-testid=products-table] [role=switch] >> nth=0'
    LQ={f't{i}':f'[data-testid=products-table] .grid.items-center.px-3 >> nth={i}' for i in range(4,9)}|{f'sw{i}':f'[data-testid=products-table] [role=switch] >> nth={i}' for i in range(4,9)}|{'c0':'.odc >> nth=0'}
    def reload_():
        g.locator(SW).click();g.wait_for_timeout(700)
        if g.locator(SW).count(): g.locator(SW).click();g.wait_for_timeout(700)
    g.click(T('view'));g.wait_for_timeout(700);clip('lon',1300,LQ)
    g.evaluate("""async()=>{const d=window.__roseDemoDb;const {data}=await d.from('store_products').select('*');await d.from('store_products').update({active:false}).in('id',data.map(p=>p.id).filter(i=>!/^q[0-9]$/.test(i)))}""");reload_();clip('loff',1300,LQ)
    g.evaluate("async()=>{await window.__roseDemoDb.from('store_products').delete().eq('store_id','demo-store')}");reload_()
    g.click(Q['imp']);g.wait_for_timeout(500);g.fill(T('url'),'https://yourshop.com');g.check(T('mine'));g.evaluate("window.__mode='empty';window.__wait=false");g.click(T('find'));g.wait_for_timeout(700);clip('em',1000,q)
    FL=[('Cotton Panjabi',1450,20),('Linen Panjabi',1650,15),('Block Print Kurti',1050,30),('Leather Loafer',1900,12),('Chain Watch',1200,18)]
    open('/tmp/list.csv','w').write('Name,Price,Stock\n'+'\n'.join(f'{a},{b_},{c_}' for a,b_,c_ in FL));g.locator(T('file')).set_input_files('/tmp/list.csv');g.wait_for_timeout(900);clip('fl',1300,sel())
    # the customer's shop, filled
    r,cs,ps=shopdata(name='Poshakmela',name_bn='পোশাকমেলা',slug='poshakmela',logo_url='https://shop.example/logomain.png',logo_footer_url='https://shop.example/logofoot.png',email=G1,whatsapp=WA,phone=WA)
    ps=[dict(id=f'p{i}',category_id=f'c{["panjabi","saree","bag","shoe","watch","kurti"].index(next(k for k in PC if k in a["images"][0]))}',name=a['name'],price=a['price']+100,old_price=a['old']+100,stock=20,emoji='👕',images=a['images'],options=a['options'],options_label='Size' if a['options'] else '',active=True,sort=i,specs={},on_offer=i<12) for i,a in enumerate(A)]
    r['banners']=r['banners'][::-1];SL='poshakmela';h=c.new_page();html=open('/home/claude/tiya-ai/public/demos/store.html').read()
    def f(route):
        import time
        emb=json.dumps({'t':int(time.time()*1000),'slug':SL,'domain':'','r':r,'cats':cs,'prods':ps});route.fulfill(body=html.replace('<div class="wrap" id="view"></div>','<div class="wrap" id="view"></div><script>window.__SHOP_DATA='+emb+';</script>'),content_type='text/html')
    h.route('**/shop/'+SL+'**',f);h.goto(U+'/shop/'+SL);h.wait_for_timeout(4000);h.set_viewport_size({'width':390,'height':2400});h.wait_for_timeout(1500);shot(h,'live',{'n':'text=Cotton Panjabi >> nth=0'})
    json.dump(R,open('r1.json','w'));b.close()
