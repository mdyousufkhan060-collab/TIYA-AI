# 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 13:05 — mockup seo_landing_page_mockup OK): builds MY ROSE BD's 7 SEO pages
# (plain HTML Google reads at once) into public/seo/<slug>.html. Served at www.myrosebd.com/<slug> (vercel.json rewrites,
# host myrosebd.com only, so shop domains never show them). Facts only from ROSE's files; prices from store_plan_totals.
# Run: python3 tools/seo_pages.py   (after a price change, update PRICES below and run again)
import json, html, os

SITE = "https://www.myrosebd.com"
TRIAL = SITE + "/start"
DEMO = SITE + "/mall"
PRICES = {"starter": [1500, 4200, 7800, 11250, 14400], "business": [3000, 8400, 15600, 22500, 28800], "lifetime": 44999}  # Dec 14 2026 (owner OK)
MONTHS = [1, 3, 6, 9, 12]
tk = lambda n: f"{n:,} Tk"

PAGES = [
  dict(slug="ecommerce-website-bangladesh", nav="Ecommerce Website",
    title="Ecommerce Website Bangladesh — Online Shop in Minutes | MY ROSE BD",
    desc="Make your own online shop in Bangladesh: 13 ready designs, cash on delivery, bKash/Nagad, courier, invoice and fraud check. 15-day free trial.",
    h1="Ecommerce Website Bangladesh — নিজের অনলাইন দোকান, কয়েক মিনিটে",
    lead="১৩টা তৈরি ডিজাইন থেকে বেছে নিন, পণ্য তুলুন, দোকান চালু। নিজের ডোমেইন বা yourshop.myrosebd.com — ক্যাশ অন ডেলিভারি, bKash/Nagad, কুরিয়ার আর ইনভয়েস সব এক জায়গায়।",
    feats=[("13 ready designs","খাবার, কাপড়, গ্রোসারি, বই, গ্যাজেট…"),("Own domain","অথবা yourshop.myrosebd.com"),("COD + bKash / Nagad","বাংলাদেশের পেমেন্ট"),("Live chat + ROSE AI","কাস্টমারের প্রশ্নের উত্তর")],
    img="mall", alt="MY ROSE MALL — demo online shops built with ROSE",
    faq=[("কত দিনে দোকান চালু হয়?","ডিজাইন বেছে পণ্য তুললেই দোকান চালু হয়ে যায়। নিজের ডোমেইন যুক্ত করতে চাইলে সেটাও অ্যাডমিন থেকেই করা যায়।"),
         ("ফ্রি ট্রায়াল আছে?","হ্যাঁ, ১৫ দিন ফ্রি — প্রতি Gmail-এ একবার, কোনো পেমেন্ট লাগে না। myrosebd.com/start থেকে শুরু করুন।"),
         ("কী কী পেমেন্ট নেওয়া যায়?","ক্যাশ অন ডেলিভারি, আর bKash / Nagad।"),
         ("Google-এ দোকান খুঁজে পাওয়া যাবে?","প্রতিটা দোকান আর প্রতিটা পণ্যের পেজ Google-এর জন্য তৈরি থাকে, আর নিজের ডোমেইনের দোকান MY ROSE BD নিজেই Google Search Console-এ যুক্ত করে দেয় — দোকানদারকে কোনো অ্যাকাউন্ট খুলতে হয় না। র‍্যাঙ্কিং নির্ভর করে পণ্য, ছবি, রিভিউ আর সময়ের ওপর।")]),
  dict(slug="order-management", nav="Order Management",
    title="Order Management Software for Online Shops in Bangladesh | MY ROSE BD",
    desc="All website orders in one list: today, 7 days, status, print, courier, incomplete orders and customers who will buy later. Try 15 days free.",
    h1="Order Management — সব অর্ডার এক জায়গায়",
    lead="আজ, গতকাল, ৭ দিন, ৩০ দিন — এক নজরে সব অর্ডার। অবস্থা বদলান, একসাথে প্রিন্ট করুন, এক চাপে কুরিয়ারে পাঠান। নতুন অর্ডার এলেই শব্দ আর নোটিফিকেশন।",
    feats=[("Date cards + status","NEW · CONFIRMED · PACKED · SHIPPED…"),("Incomplete orders","নম্বর দিয়ে অর্ডার না দেওয়া কাস্টমার"),("LATER list","“পরে নেব” বলা কাস্টমার"),("Print + courier","একসাথে অনেক অর্ডার")],
    img="orders", alt="MY ROSE BD order management screen with date cards and order list",
    faq=[("নতুন অর্ডার এলে কীভাবে জানব?","অর্ডার লিস্ট নিজে থেকে আপডেট হয়, শব্দ হয় আর কম্পিউটার/ফোনে নোটিফিকেশন আসে।"),
         ("অর্ডার Excel-এ নেওয়া যায়?","হ্যাঁ, CSV ডাউনলোড করে Excel-এ খোলা যায়।"),
         ("যারা চেকআউটে নম্বর দিয়েও অর্ডার দেয়নি?","INCOMPLETE তালিকায় তাদের নম্বর থাকে — কল বা WhatsApp করা যায়। সেই নম্বর থেকে অর্ডার এলে নিজে সরে যায়।")]),
  dict(slug="courier-management", nav="Courier Management",
    title="Courier Management for Steadfast, Pathao, RedX | MY ROSE BD",
    desc="Book Steadfast parcels from your shop admin, keep Pathao, RedX, Paperfly and eCourier keys in one place, and set delivery charge by weight.",
    h1="Courier Management — কুরিয়ার এক জায়গা থেকে",
    lead="Steadfast-এ পার্সেল বুকিং সরাসরি দোকানের অ্যাডমিন থেকে। Pathao, RedX, Paperfly, eCourier-এর তথ্যও এক জায়গায় রাখুন। ওজন অনুযায়ী ডেলিভারি চার্জ নিজে হিসাব হয়।",
    feats=[("Steadfast booking","অ্যাডমিন থেকেই"),("Weight-based charge","ঢাকার ভেতরে / বাইরে"),("Default courier","স্টিকার আর ইনভয়েসে লোগো"),("Bulk send","অনেক অর্ডার একসাথে")],
    img="courier", alt="Courier settings in MY ROSE BD shop admin: Steadfast, Pathao, RedX, Paperfly, eCourier",
    faq=[("কোন কুরিয়ারে সরাসরি বুকিং হয়?","এখন Steadfast-এ সরাসরি বুকিং হয়। অন্য কুরিয়ারে পাঠানো অর্ডার SHIPPED হিসেবে চিহ্নিত হয়, বুকিং সেই কুরিয়ারের নিজের প্যানেলে।"),
         ("কুরিয়ারের কী (API key) কে দেখতে পায়?","শুধু দোকানের মালিক। স্টাফ বা কাস্টমার কখনো দেখতে পায় না।"),
         ("ডেলিভারি চার্জ কীভাবে ঠিক হয়?","পুরো কার্টের ওজন দেখে — ঢাকার ভেতরে আর বাইরে আলাদা চার্জ, প্রতি বাড়তি কেজিতে আলাদা।")]),
  dict(slug="courier-fraud-check", nav="Courier Fraud Check",
    title="Courier Fraud Check — Stop Fake Orders in Bangladesh | MY ROSE BD",
    desc="Order Shield checks every order: risk score 0–100, courier record, duplicate and robot orders, SMS code or advance, auto block. 15-day free trial.",
    h1="Courier Fraud Check — ফেক অর্ডার আসার আগেই ধরুন",
    lead="প্রতিটা ওয়েবসাইট অর্ডার জমা হওয়ার আগেই সার্ভারে পরীক্ষা হয়: ঝুঁকি ০–১০০, কাস্টমারের কুরিয়ার রেকর্ড, একই ফোন/ডিভাইস থেকে বারবার অর্ডার, রোবট — কম ঝুঁকি হলে অর্ডার যায়, মাঝারি হলে SMS কোড বা অগ্রিম, বেশি হলে ব্লক।",
    feats=[("Risk score 0–100","প্রতিটা অর্ডারে"),("Courier record","Steadfast + সব ROSE দোকান"),("SMS code / advance","সন্দেহ হলে"),("Block list","ফোন · Gmail · IP · ডিভাইস")],
    img="shield", alt="Order Shield in MY ROSE BD: risky and blocked orders with risk score",
    faq=[("কোন কুরিয়ারের রেকর্ড দেখে?","এখন Steadfast আর ROSE-এর সব দোকানের রেকর্ড। Pathao, RedX ও অন্যরা যুক্ত হলে সেগুলোও দেখাবে।"),
         ("SMS কোডের খরচ কে দেয়?","প্রতিটা দোকান নিজের SMS অ্যাকাউন্ট ব্যবহার করে (প্রায় ০.৩০–০.৪০ টাকা প্রতি SMS, SMS কোম্পানিকে)। SMS অ্যাকাউন্ট না থাকলে bKash/Nagad-এ অগ্রিম চাওয়া হয়।"),
         ("নিজে কাউকে ব্লক করা যায়?","হ্যাঁ — ফোন, Gmail, IP বা ডিভাইস দিয়ে, কারণসহ। চাইলে অন্য ROSE দোকানকেও সতর্ক করা যায়।"),
         ("ফ্রি ট্রায়ালে পাওয়া যায়?","হ্যাঁ, ১৫ দিনের ফ্রি ট্রায়ালে Order Shield চালু থাকে।")]),
  dict(slug="invoice-generator", nav="Invoice Generator",
    title="Ecommerce Invoice & Parcel Sticker Generator | MY ROSE BD",
    desc="Print invoices in A4, A5, A6, POS 80 mm or 58 mm and parcel stickers 100×70 with your logo, product photos and barcode — many orders at once.",
    h1="Invoice Generator — ইনভয়েস আর স্টিকার, এক চাপে",
    lead="A4, A5, A6, POS 80 mm আর 58 mm — যে মাপ লাগে। দোকানের লোগো, নাম, WhatsApp, bKash নম্বর আর ঠিকানা নিজে বসে যায়। ইনভয়েস আর স্টিকার একসাথেও প্রিন্ট করা যায়।",
    feats=[("5 invoice sizes","A4 · A5 · A6 · POS"),("Sticker 100×70","পার্সেলের গায়ে"),("Logo + photos","পণ্যের ছবিসহ"),("Bulk print","আজকের সব অর্ডার")],
    img="invoice", alt="Invoice print settings and A4 invoice preview in MY ROSE BD",
    faq=[("একসাথে অনেক অর্ডারের ইনভয়েস হয়?","হ্যাঁ — আজ, গতকাল, নতুন বা তারিখ বেছে সব একসাথে প্রিন্ট।"),
         ("ইনভয়েসে নিজের শর্ত লেখা যায়?","হ্যাঁ, যেমন “৭ দিনের মধ্যে এক্সচেঞ্জ”।"),
         ("থার্মাল প্রিন্টারে চলে?","হ্যাঁ, POS 80 mm আর 58 mm মাপ আছে।")]),
  dict(slug="ecommerce-admin-panel", nav="Admin Panel",
    title="Ecommerce Admin Panel with Staff, Reports and AI | MY ROSE BD",
    desc="One admin for your shop: dashboard, products, orders, staff by Gmail with roles, reports, visitors, pixels and ROSE AI voice help — on phone and PC.",
    h1="Ecommerce Admin Panel — পুরো দোকান এক অ্যাডমিনে",
    lead="ড্যাশবোর্ড, পণ্য, অর্ডার, স্টাফ, রিপোর্ট আর ভিজিটর — ফোন আর কম্পিউটারে একই রকম। অ্যাডমিন অ্যাপ হিসেবে ফোনে বসানো যায়, আর ROSE-কে মুখে বললেই অনেক কাজ হয়ে যায়।",
    feats=[("Staff by Gmail","ম্যানেজার · মডারেটর · সাপোর্ট"),("Reports + expenses","লাভ-ক্ষতি"),("Visitors + pixels","Facebook Pixel, Google Analytics"),("ROSE AI","বাংলায় ভয়েস আর চ্যাট")],
    img="admin", alt="MY ROSE BD shop admin dashboard",
    faq=[("স্টাফ কী কী দেখতে পায়?","রোল অনুযায়ী — যেমন ম্যানেজার অর্ডার আর পণ্য, সাপোর্ট শুধু অর্ডার আর চ্যাট। কুরিয়ারের কী আর টাকার সেটিং শুধু মালিক।"),
         ("ফোনে চালানো যায়?","হ্যাঁ, অ্যাডমিন অ্যাপ হিসেবে ফোনে বসানো যায় — ROSE-এর লোগো আর দোকানের নামসহ।"),
         ("Facebook Pixel বসানো যায়?","হ্যাঁ, অ্যাডমিনের PIXELS-এ ID বসালেই হয়।")]),
  dict(slug="pricing", nav="Pricing",
    title="Ecommerce Website Price in Bangladesh — Plans | MY ROSE BD",
    desc="Website plans from 1,500 Tk a month; 12 months 14,400 Tk with a free .com domain for a year. Lifetime option. 15-day free trial, no payment.",
    h1="Ecommerce Website Price — প্ল্যান আর দাম",
    lead="১৫ দিন ফ্রি, কোনো পেমেন্ট ছাড়া। তারপর যে প্ল্যান সুবিধা — দাম সবসময় একই থাকে, হোস্টিংয়ের জন্য বাড়ে না।",
    feats=[("15-day free trial","প্রতি Gmail-এ একবার"),("12 months","নিজের .com ডোমেইন ১ বছর ফ্রি"),("Lifetime option","একবার পেমেন্ট"),("bKash / Nagad / Rocket","পেমেন্ট দিলেই চালু")],
    img=None, alt="",
    faq=[("নিজের ডোমেইনের খরচ কত?",".com ১,৮০০ টাকা, .com.bd ১,৫০০ টাকা, .bd ২,২০০ টাকা (বছরে)। ১২ মাসের প্ল্যানে ১ বছরের ডোমেইন ফ্রি।"),
         ("রিনিউ করলে দাম বাড়ে?","না, প্ল্যানের দাম একই থাকে।"),
         ("Business Premium-এ বাড়তি কী?","দোকানের রং, লেআউট, বাটন আর উৎসবের থিম বদলানো যায় (Ask ROSE), আর AUTO-PILOT: ROSE নিজে কাস্টমারকে উত্তর দেয়, ছাড়ের নিয়ম মেনে।"),
         ("কীভাবে কিনব?","myrosebd.com/start বা দোকানের অ্যাডমিন › PLAN & PAYMENT থেকে — bKash / Nagad / Rocket-এ Send Money করে TrxID দিলে নিজে চালু হয়।")]),
]

CSS = """*{box-sizing:border-box}body{margin:0;background:#0B0E14;color:#e2e8f0;font:16px/1.6 'Hind Siliguri',system-ui,-apple-system,'Segoe UI',sans-serif}
a{color:inherit}header{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:10px 16px;background:#0B0E14;border-bottom:1px solid rgba(255,255,255,.08)}
header img{width:30px;height:30px;border-radius:50%}header b{flex:1;font-size:16px;letter-spacing:.02em}.mb{background:none;border:0;color:#e2e8f0;font-size:22px;cursor:pointer;padding:0 4px}
#nav{display:none;background:#141a2b;border-bottom:1px solid rgba(255,255,255,.08)}#nav.on{display:block}#nav a{display:block;padding:10px 18px;text-decoration:none;border-top:1px solid rgba(255,255,255,.05)}
.hero{background:#141a2b;padding:34px 16px}.wrap{max-width:1040px;margin:0 auto}.url{color:#f9a8d4;font-size:13px;margin:0}
h1{font-size:clamp(24px,4vw,36px);line-height:1.25;margin:8px 0 10px;color:#fff}.lead{color:#cbd5e1;max-width:760px;margin:0 0 18px}
.cta{display:flex;gap:10px;flex-wrap:wrap}.cta a{flex:1;min-width:220px;text-align:center;padding:13px 16px;font-weight:700;text-decoration:none;border-radius:10px}
.p{background:#e11d48;color:#fff}.s{border:1px solid rgba(255,255,255,.3)}main{padding:22px 16px}.f{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:20px}
.f div{background:#11151E;border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:12px}.f b{display:block;color:#fff}.f span{color:#94a3b8;font-size:14px}
figure{margin:0 0 22px}figure img{width:100%;height:auto;border-radius:12px;border:1px solid rgba(255,255,255,.1);display:block}figcaption{color:#94a3b8;font-size:13px;margin-top:6px}
h2{font-size:20px;color:#5eead4;margin:18px 0 8px}details{border-bottom:1px solid rgba(255,255,255,.08);padding:10px 0}summary{cursor:pointer;font-weight:600}details p{color:#cbd5e1;margin:8px 0 0}
table{width:100%;border-collapse:collapse;margin-bottom:12px;font-size:15px}th,td{padding:10px;border-bottom:1px solid rgba(255,255,255,.08);text-align:left}th{color:#94a3b8;font-weight:600}
footer{background:#14112b;color:#c4b5fd;padding:18px 16px;font-size:14px}footer a{text-decoration:none;margin-right:14px;display:inline-block;margin-bottom:6px}"""

def nav_links(cur):
  return "".join(f'<a href="/{p["slug"]}"{" aria-current=\"page\"" if p["slug"]==cur else ""}>{html.escape(p["nav"])}</a>' for p in PAGES)

def price_table():
  rows = "".join(f'<tr><td>{m} month{"s" if m>1 else ""}</td><td data-p="starter:{m}">{tk(PRICES["starter"][i])}</td><td data-p="business:{m}">{tk(PRICES["business"][i])}</td></tr>' for i, m in enumerate(MONTHS))
  return f'<h2>Website plans</h2><table><thead><tr><th>Plan length</th><th>Personal · Student</th><th>Business Premium</th></tr></thead><tbody>{rows}</tbody></table><p>Lifetime website: <b>{tk(PRICES["lifetime"])}</b> once — your website for life + domain &amp; hosting 1 year + ROSE 1 year (32,000 + 7,999 + 5,000). From year 2: domain &amp; hosting 7,999 Tk a year; ROSE 5,000 Tk a year only if you want it. Monthly and yearly plans: just renew, hosting included. Small fixes free for life; a big change is charged separately, agreed with you first.</p>'

def page(p):
  url = f"{SITE}/{p['slug']}"
  faq_ld = {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in p["faq"]]}
  app_ld = {"@context":"https://schema.org","@type":"SoftwareApplication","name":"MY ROSE BD","applicationCategory":"BusinessApplication","operatingSystem":"Web, Android, Windows","url":SITE,
            "offers":{"@type":"Offer","price":PRICES["starter"][0],"priceCurrency":"BDT"},"publisher":{"@type":"Organization","name":"MY ROSE BD","url":SITE,"logo":SITE+"/brand/rose-mark.png","address":{"@type":"PostalAddress","addressCountry":"BD"}}}
  crumbs = {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"MY ROSE BD","item":SITE+"/"},{"@type":"ListItem","position":2,"name":p["nav"],"item":url}]}
  ld = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in (app_ld, faq_ld, crumbs))
  feats = "".join(f"<div><b>{html.escape(a)}</b><span>{html.escape(b)}</span></div>" for a,b in p["feats"])
  fig = f'<figure><img src="/seo/{p["img"]}.webp" alt="{html.escape(p["alt"])}" width="1100" loading="lazy"><figcaption>{html.escape(p["alt"])} (demo shop, sample data)</figcaption></figure>' if p["img"] else price_table()
  faq = "".join(f"<details><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>" for q,a in p["faq"])
  refresh = """<script>fetch('https://ukgwipazzjstjkdfaozg.supabase.co/rest/v1/store_plan_totals?select=plan,months,price',{headers:{apikey:'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES'}}).then(function(r){return r.ok?r.json():[]}).then(function(rows){(rows||[]).forEach(function(x){var c=document.querySelector('[data-p="'+x.plan+':'+x.months+'"]');if(c)c.textContent=Number(x.price).toLocaleString('en-US')+' Tk'})}).catch(function(){})</script>""" if not p["img"] else ""
  return f"""<!DOCTYPE html>
<html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(p['title'])}</title><meta name="description" content="{html.escape(p['desc'])}">
<meta name="robots" content="index, follow, max-image-preview:large"><link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="MY ROSE BD"><meta property="og:title" content="{html.escape(p['title'])}">
<meta property="og:description" content="{html.escape(p['desc'])}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/{'seo/'+p['img']+'.webp' if p['img'] else 'og-image.jpg'}">
<meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/brand/rose-favicon-32.png"><meta name="theme-color" content="#0B0E14">
<style>{CSS}</style>{ld}</head><body>
<header><button class="mb" aria-label="Menu" onclick="document.getElementById('nav').classList.toggle('on')">☰</button><img src="/brand/rose-mark.png" alt="MY ROSE BD"><b>MY ROSE BD</b><a href="{TRIAL}" style="font-size:13px;font-weight:700;text-decoration:none;color:#f9a8d4">FREE TRIAL</a></header>
<nav id="nav"><a href="/">Home</a>{nav_links(p['slug'])}<a href="{DEMO}">Demo stores</a></nav>
<section class="hero"><div class="wrap"><p class="url">myrosebd.com/{p['slug']}</p><h1>{html.escape(p['h1'])}</h1><p class="lead">{html.escape(p['lead'])}</p>
<div class="cta"><a class="p" href="{TRIAL}">START 15-DAY FREE TRIAL</a><a class="s" href="{DEMO}">EXPLORE DEMO STORES</a></div></div></section>
<main><div class="wrap"><div class="f">{feats}</div>{fig}<h2>FAQ · প্রশ্নোত্তর</h2>{faq}</div></main>
<footer><div class="wrap">{nav_links(p['slug'])}<a href="{DEMO}">Demo stores</a><br>© MY ROSE BD · Made in Bangladesh · MD YOUSUF KHAN · MD IMTIAZ KHAN</div></footer>{refresh}
</body></html>"""

out = os.path.join(os.path.dirname(__file__), "..", "public", "seo")
for p in PAGES:
  with open(os.path.join(out, p["slug"] + ".html"), "w", encoding="utf-8") as f:
    f.write(page(p))
  assert len(p["title"]) <= 70 and len(p["desc"]) <= 160, p["slug"]
print("ok", [p["slug"] for p in PAGES])
