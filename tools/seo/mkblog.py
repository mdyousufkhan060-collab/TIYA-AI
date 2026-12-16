import json,os,sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','seo'))
src=open('blog-fake-order-komanor-upay.html').read()
head=src[:src.index('<title>')]; style=src[src.index('<style>'):src.index('</style>')+8]
header=src[src.index('<header>'):src.index('</header>')+9]; nav=src[src.index('<nav id="nav">'):src.index('</nav>')+6]; footer=src[src.index('<footer>'):src.index('</footer>')+9]
RELALL={'online-dokan-kholar-niyom':'অনলাইন দোকান খোলার নিয়ম — ধাপে ধাপে সহজ গাইড','trade-license-korar-niyom':'অনলাইন ব্যবসার ট্রেড লাইসেন্স করার নিয়ম','website-na-facebook-page':'ওয়েবসাইট না ফেসবুক পেজ — কোনটা ভালো?','fake-order-komanor-upay':'ফেক অর্ডার কমানোর উপায় — ৭টি কাজের টিপস','facebook-page-theke-bikri-barano':'ফেসবুক পেজ থেকে বিক্রি বাড়ানোর উপায়','ponner-dam-thik-korar-niyom':'পণ্যের দাম ঠিক করার নিয়ম'}
def build(d):
    slug=d['slug']; faq=d['faq']
    # SEO laws (owner, Dec 16 2026): title <= 60 chars, description 70-160 chars, one H1
    if len(d['title'])>60: raise SystemExit('title too long (%d > 60): %s'%(len(d['title']),d['title']))
    if not 70<=len(d['desc'])<=160: raise SystemExit('description must be 70-160 chars (now %d)'%len(d['desc']))
    art={"@context":"https://schema.org","@graph":[{"@type":"Article","headline":d['h1'],"description":d['desc'],"inLanguage":"bn-BD","datePublished":"2026-12-16","dateModified":"2026-12-16","mainEntityOfPage":"https://www.myrosebd.com/blog/"+slug,"image":"https://www.myrosebd.com/og-image.jpg","author":{"@type":"Person","name":"MD YOUSUF KHAN","url":"https://www.myrosebd.com/about"},"publisher":{"@type":"Organization","name":"MY ROSE BD","url":"https://www.myrosebd.com/","logo":{"@type":"ImageObject","url":"https://www.myrosebd.com/brand/rose-mark.png"}}},{"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faq]}]}
    rel=''.join('<a href="/blog/'+k+'">'+v+'</a>' for k,v in RELALL.items() if k in d['rel'])
    body=('<p class="meta">MY ROSE BD · প্রকাশ: ১৬ ডিসেম্বর ২০২৬ · লিখেছেন MD YOUSUF KHAN-এর টিম</p><article>'+d['body']+'</article><h2>প্রশ্নোত্তর</h2>'+''.join('<details><summary>'+q+'</summary><p>'+a+'</p></details>' for q,a in faq)+
      '<div class="box"><b>নিজের অনলাইন দোকান চালু করুন</b><p>MY ROSE BD-তে তৈরি ডিজাইন, অর্ডার, ইনভয়েস, কুরিয়ার আর ভুয়া অর্ডার চেক — সব এক জায়গায়। ১৫ দিন ফ্রি। <a href="https://www.myrosebd.com/start" style="color:#f9a8d4">এখনই শুরু করুন →</a></p></div><h2>আরও বাংলা গাইড</h2><div class="rel">'+rel+'</div>')
    out=(head+f'<title>{d["title"]}</title><meta name="description" content="{d["desc"]}">\n<meta name="robots" content="index, follow, max-image-preview:large"><link rel="canonical" href="https://www.myrosebd.com/blog/{slug}">\n'
      f'<meta property="og:type" content="article"><meta property="og:site_name" content="MY ROSE BD"><meta property="og:locale" content="bn_BD"><meta property="og:title" content="{d["h1"]}"><meta property="og:description" content="{d["desc"]}"><meta property="og:image" content="https://www.myrosebd.com/og-image.jpg">\n'
      '<meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/brand/rose-favicon-32.png"><meta name="theme-color" content="#0B0E14">\n'+style+'<style>article a,main p a{color:#f9a8d4}</style>\n<script type="application/ld+json">'+json.dumps(art,ensure_ascii=False)+'</script>\n</head><body>\n'+header+'\n'+nav+'\n'
      f'<section class="hero"><div class="wrap"><p class="url">myrosebd.com/blog/{slug}</p><h1>{d["h1"]}</h1><p class="lead">{d["lead"]}</p><div class="cta"><a class="p" href="https://www.myrosebd.com/start">১৫ দিন ফ্রি দোকান খুলুন</a><a class="s" href="/blog">আরও বাংলা গাইড</a></div></div></section>\n<main><div class="wrap">'+body+'</div></main>\n'+footer+'\n</body></html>')
    open('blog-'+slug+'.html','w').write(out)
    b=open('blog.html').read(); item='<a href="/blog/'+slug+'">'+d['h1']+'</a><p style="margin:4px 0 10px;color:#94a3b8;font-size:14px">'+d['card']+'</p>'
    if '/blog/'+slug+'"' not in b: b=b.replace('<main><div class="wrap"><div class="rel">','<main><div class="wrap"><div class="rel">'+item,1); open('blog.html','w').write(b)
    s=open('../sitemap.xml').read(); u='https://www.myrosebd.com/blog/'+slug
    if u+'<' not in s: s=s.replace('  <url><loc>https://www.myrosebd.com/blog/trade-license','  <url><loc>'+u+'</loc><lastmod>2026-12-16</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>\n  <url><loc>https://www.myrosebd.com/blog/trade-license',1); open('../sitemap.xml','w').write(s)
for d in json.load(open(sys.argv[1])): build(d); print('ok',d['slug'])
