# 🔒 Dec 17 2026 (owner: local SEO "pages for each area"): one honest page per city + a hub, same look as the other SEO pages.
# Run: python3 tools/seo/mkarea.py  → public/seo/area-<slug>.html + area.html (routes /online-dokan and /online-dokan/<slug>)
import json, re, os
ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'seo')
base = open(os.path.join(ROOT, 'ecommerce-website-bangladesh.html'), encoding='utf-8').read()
style = re.search(r'<style>.*?</style>', base, re.S).group(0)
header = re.search(r'<header>.*?</header>', base, re.S).group(0)
nav = re.search(r'<nav id="nav">.*?</nav>', base, re.S).group(0).replace(' aria-current="page"', '')
foot = re.search(r'<footer>.*?</footer>', base, re.S).group(0).replace(' aria-current="page"', '')
SITE = 'https://www.myrosebd.com'
C = [
 ('dhaka','Dhaka','ঢাকা','দেশের সবচেয়ে বড় অনলাইন বাজার। পোশাক, খাবার, গ্যাজেট, কসমেটিকস — সব ধরনের দোকান এখানে চলে।','ঢাকার ভেতরে বেশিরভাগ কুরিয়ার পরের দিনের মধ্যে পৌঁছে দেয়, তাই ঢাকার ভেতরে আর বাইরে আলাদা ডেলিভারি চার্জ রাখুন।',['পোশাক ও হুডি','হোম মেড খাবার','গ্যাজেট ও এক্সেসরিজ','কসমেটিকস']),
 ('chattogram','Chattogram','চট্টগ্রাম','বন্দর নগরী আর খাতুনগঞ্জ-রিয়াজউদ্দিন বাজারের মতো বড় পাইকারি বাজারের শহর।','শুঁটকি, মেজবানির মশলা বা পাইকারি পণ্যের দোকানে ওজন অনুযায়ী ডেলিভারি চার্জ বসিয়ে নিন — MY ROSE BD-তে প্রতি কেজি চার্জ আলাদা করে ঠিক করা যায়।',['শুঁটকি ও মশলা','পাইকারি পণ্য','পোশাক','ইলেকট্রনিক্স']),
 ('sylhet','Sylhet','সিলেট','চা, মণিপুরি তাঁত আর সাতকরার জেলা। অনেক প্রবাসী পরিবার দেশে উপহার পাঠাতে অনলাইনে কেনেন।','প্রবাসী ক্রেতাদের জন্য bKash/Nagad-এ আগে টাকা নেওয়ার ব্যবস্থা রাখুন, আর পণ্যের ছবি পরিষ্কার দিন — দূর থেকে কেনা মানুষ ছবি দেখেই ঠিক করেন।',['চা পাতা','মণিপুরি শাড়ি ও তাঁত','উপহার সামগ্রী','সাতকরা ও আচার']),
 ('rajshahi','Rajshahi','রাজশাহী','আম আর রাজশাহী সিল্কের জন্য সারা দেশে পরিচিত।','আমের মৌসুমে অর্ডার হঠাৎ অনেক বাড়ে — "স্টক" ঠিক রাখুন আর আগাম অর্ডার (প্রি-অর্ডার) নিন, যাতে যা আছে তার চেয়ে বেশি বিক্রি না হয়।',['আম (মৌসুমি)','রাজশাহী সিল্ক','মিষ্টি','হস্তশিল্প']),
 ('khulna','Khulna','খুলনা','চিংড়ি আর সুন্দরবনের মধুর এলাকা।','মধু বা শুকনো খাবারের মতো পণ্যে কাস্টমার আসল-নকল নিয়ে ভাবেন — পণ্যের পাতায় কোথা থেকে আসে, কীভাবে রাখা হয় তা লিখে দিন, আর রিভিউ চালু রাখুন।',['সুন্দরবনের মধু','শুকনো চিংড়ি','পোশাক','ঘরের জিনিস']),
 ('barishal','Barishal','বরিশাল','নদী আর খালের দেশ — পেয়ারা, আমড়া আর নানা কৃষিপণ্যের এলাকা।','বরিশাল থেকে দেশের অন্য জায়গায় পাঠাতে কুরিয়ারে সময় একটু বেশি লাগতে পারে — দোকানে "কত দিনে পৌঁছাবে" স্পষ্ট লিখে দিন, তাতে ফেরত কম আসে।',['কৃষিপণ্য','পোশাক','হোম মেড খাবার','হস্তশিল্প']),
 ('rangpur','Rangpur','রংপুর','শতরঞ্জি আর হাঁড়িভাঙ্গা আমের জন্য পরিচিত।','হাতের কাজের পণ্যে প্রতিটার আলাদা ছবি আর মাপ দিন — শতরঞ্জির মতো পণ্যে কাস্টমার মাপ দেখেই কেনেন।',['শতরঞ্জি','হাঁড়িভাঙ্গা আম','পোশাক','হস্তশিল্প']),
 ('mymensingh','Mymensingh','ময়মনসিংহ','মুক্তাগাছার মণ্ডা আর ব্রহ্মপুত্রের পাড়ের শহর।','মিষ্টি বা খাবারের দোকানে "ক্যাশ অন ডেলিভারি" দিলে ভুয়া অর্ডার আসতে পারে — MY ROSE BD-র ভুয়া অর্ডার চেক দিয়ে কুরিয়ারে পাঠানোর আগে দেখে নিন।',['মিষ্টি','হোম মেড খাবার','পোশাক','বই']),
 ('narayanganj','Narayanganj','নারায়ণগঞ্জ','হোসিয়ারি-নিট পোশাক আর জামদানির জায়গা।','একই পণ্যের অনেক সাইজ-রং থাকলে প্রতিটার স্টক আলাদা রাখুন — তাহলে নেই এমন সাইজে অর্ডার আসবে না।',['জামদানি শাড়ি','নিট ও হোসিয়ারি পোশাক','বাচ্চাদের পোশাক','পাইকারি']),
 ('gazipur','Gazipur','গাজীপুর','দেশের বড় পোশাক কারখানার এলাকা, ঢাকার একদম কাছে।','ঢাকার কাছে বলে অনেক কুরিয়ার এখানে ঢাকার কাছাকাছি চার্জ নেয় — আপনার কুরিয়ারের সাথে মিলিয়ে চার্জ বসান।',['রেডিমেড পোশাক','পাইকারি','ঘরের জিনিস','খাবার']),
 ('bogura','Bogura','বগুড়া','বগুড়ার দইয়ের নাম সারা দেশে।','দইয়ের মতো তাড়াতাড়ি নষ্ট হওয়া পণ্যে শুধু কাছের এলাকায় ডেলিভারি রাখুন, দূরে পাঠালে আগে টাকা নিন।',['দই ও মিষ্টি','কৃষিপণ্য','পোশাক','হস্তশিল্প']),
 ('cumilla','Cumilla','কুমিল্লা','খাদি কাপড় আর রসমালাইয়ের শহর।','খাদির মতো পরিচিত নামের পণ্যে নিজের দোকানের নাম আর গল্প "About" পাতায় লিখুন — মানুষ জানতে চায় কে বানায়।',['খাদি পোশাক','রসমালাই ও মিষ্টি','পোশাক','হস্তশিল্প']),
]
BN = '০১২৩৪৫৬৭৮৯'
# proper Bangla case endings (ঢাকায় / ঢাকার)
LOC = {'ঢাকা':'ঢাকায়','চট্টগ্রাম':'চট্টগ্রামে','সিলেট':'সিলেটে','রাজশাহী':'রাজশাহীতে','খুলনা':'খুলনায়','বরিশাল':'বরিশালে','রংপুর':'রংপুরে','ময়মনসিংহ':'ময়মনসিংহে','নারায়ণগঞ্জ':'নারায়ণগঞ্জে','গাজীপুর':'গাজীপুরে','বগুড়া':'বগুড়ায়','কুমিল্লা':'কুমিল্লায়'}
GEN = {'ঢাকা':'ঢাকার','চট্টগ্রাম':'চট্টগ্রামের','সিলেট':'সিলেটের','রাজশাহী':'রাজশাহীর','খুলনা':'খুলনার','বরিশাল':'বরিশালের','রংপুর':'রংপুরের','ময়মনসিংহ':'ময়মনসিংহের','নারায়ণগঞ্জ':'নারায়ণগঞ্জের','গাজীপুর':'গাজীপুরের','বগুড়া':'বগুড়ার','কুমিল্লা':'কুমিল্লার'}
def page(slug, en, bn, about, tip, items, others):
    url = f'{SITE}/online-dokan/{slug}'
    L, G = LOC[bn], GEN[bn]
    title = f'{L} অনলাইন দোকান ({en}) — নিজের ওয়েবসাইট মিনিটে | MY ROSE BD'
    desc = f'{G} ব্যবসার জন্য নিজের অনলাইন দোকান: ক্যাশ অন ডেলিভারি, bKash/Nagad, কুরিয়ার, ভুয়া অর্ডার চেক। মাসে ১,৫০০ টাকা থেকে, প্রথম ১৫ দিন ফ্রি।'
    ld = [{"@context":"https://schema.org","@type":"Service","name":f"Online shop website in {en}","serviceType":"Ecommerce website","provider":{"@type":"Organization","name":"MY ROSE BD","url":SITE+"/"},"areaServed":{"@type":"City","name":en,"containedInPlace":{"@type":"Country","name":"Bangladesh"}},"offers":{"@type":"Offer","price":"1500","priceCurrency":"BDT","description":"Monthly plan, first 15 days free"}},
          {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":SITE+"/"},{"@type":"ListItem","position":2,"name":"Online Dokan","item":SITE+"/online-dokan"},{"@type":"ListItem","position":3,"name":en,"item":url}]}]
    li = ''.join(f'<div><b>{x}</b><span>নিজের দোকানে ছবি, দাম আর স্টক দিয়ে বিক্রি করুন</span></div>' for x in items)
    oth = ' · '.join(f'<a href="/online-dokan/{s}">{b}</a>' for s, b in others)
    return f'''<!DOCTYPE html>
<html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
<meta name="robots" content="index, follow, max-image-preview:large"><link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="MY ROSE BD"><meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/og-image.jpg">
<meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/brand/rose-favicon-32.png"><meta name="theme-color" content="#0B0E14">
{style}{''.join('<script type="application/ld+json">'+json.dumps(x,ensure_ascii=False)+'</script>' for x in ld)}</head><body>
{header}
{nav}
<section class="hero"><div class="wrap"><p class="url">myrosebd.com/online-dokan/{slug}</p><h1>{L} নিজের অনলাইন দোকান — কয়েক মিনিটে</h1><p class="lead">{about} {G} যেকোনো ব্যবসা — ফেসবুক পেজ থেকে বিক্রি করেন বা দোকান আছে — MY ROSE BD দিয়ে নিজের নামে ওয়েবসাইট খুলে সারা দেশে বিক্রি করতে পারেন।</p>
<div class="cta"><a class="p" href="{SITE}/start">১৫ দিন ফ্রি শুরু করুন</a><a class="s" href="{SITE}/demos/">ডিজাইন দেখুন</a></div></div></section>
<main><div class="wrap">
<h2>{L} যেসব দোকান ভালো চলে</h2><div class="f">{li}</div>
<h2>{G} বিক্রেতাদের জন্য একটা কাজের পরামর্শ</h2><p>{tip}</p>
<h2>দোকানে যা যা পাবেন</h2>
<table><tr><th>সুবিধা</th><th>কী কাজে লাগে</th></tr>
<tr><td>১৬টা তৈরি ডিজাইন</td><td>খাবার, কাপড়, গ্রোসারি, বই, গ্যাজেট — পছন্দেরটা বেছে নিজের নাম বসান</td></tr>
<tr><td>ক্যাশ অন ডেলিভারি, bKash, Nagad</td><td>{G} কাস্টমার যেভাবে টাকা দিতে চান</td></tr>
<tr><td>কুরিয়ার আর ডেলিভারি চার্জ</td><td>ঢাকার ভেতরে-বাইরে, ওজন অনুযায়ী চার্জ আপনি ঠিক করেন</td></tr>
<tr><td>ভুয়া অর্ডার চেক</td><td>কুরিয়ারে পাঠানোর আগে কাস্টমারের আগের ডেলিভারি রেকর্ড দেখা</td></tr>
<tr><td>ROSE AI সহকারী</td><td>নতুন অর্ডার এলে জানায়, বাংলায় কথা বলে কাজ করে দেয়</td></tr></table>
<h2>খরচ</h2><p>মাসে ১,৫০০ টাকা থেকে, প্রথম ১৫ দিন একদম ফ্রি। নিজের ডোমেইন (যেমন yourshop.com) অথবা yourshop.myrosebd.com — দুটোই চলে। বিস্তারিত: <a href="/pricing">দামের তালিকা</a>।</p>
<h2>প্রশ্ন</h2>
<details><summary>{L} থেকে কি সারা দেশে বিক্রি করা যাবে?</summary><p>হ্যাঁ। দোকান অনলাইনে, তাই যেকোনো জেলার কাস্টমার অর্ডার দিতে পারেন; আপনি কুরিয়ারে পাঠান।</p></details>
<details><summary>ওয়েবসাইট বানাতে কি কোডিং জানতে হবে?</summary><p>না। ডিজাইন বেছে নাম, ছবি আর দাম দিলেই দোকান চালু। দরকার হলে আমরা সাজিয়ে দিই।</p></details>
<details><summary>যোগাযোগ কীভাবে করব?</summary><p>WhatsApp বা ফোন: 01719188777 · ইমেইল: info@myrosebd.com</p></details>
<h2>অন্য জেলা</h2><p>{oth}</p>
</div></main>
{foot}
</body></html>'''
for slug, en, bn, about, tip, items in C:
    others = [(s, b) for s, _, b, *_ in C if s != slug]
    open(os.path.join(ROOT, f'area-{slug}.html'), 'w', encoding='utf-8').write(page(slug, en, bn, about, tip, items, others))
# hub
url = SITE + '/online-dokan'
cards = ''.join(f'<div><b><a href="/online-dokan/{s}">{b}</a></b><span>{a}</span></div>' for s, _, b, a, *_ in C)
ld = {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":SITE+"/"},{"@type":"ListItem","position":2,"name":"Online Dokan","item":url}]}
t = 'জেলা অনুযায়ী অনলাইন দোকান — সারা বাংলাদেশে নিজের ওয়েবসাইট | MY ROSE BD'
d = 'ঢাকা, চট্টগ্রাম, সিলেট, রাজশাহী, খুলনা সহ যেকোনো জেলা থেকে নিজের অনলাইন দোকান খুলুন। মাসে ১,৫০০ টাকা থেকে, প্রথম ১৫ দিন ফ্রি।'
open(os.path.join(ROOT, 'area.html'), 'w', encoding='utf-8').write(f'''<!DOCTYPE html>
<html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t}</title><meta name="description" content="{d}">
<meta name="robots" content="index, follow"><link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="MY ROSE BD"><meta property="og:title" content="{t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/og-image.jpg">
<link rel="icon" href="/brand/rose-favicon-32.png"><meta name="theme-color" content="#0B0E14">
{style}<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script></head><body>
{header}
{nav}
<section class="hero"><div class="wrap"><p class="url">myrosebd.com/online-dokan</p><h1>আপনার জেলা থেকেই নিজের অনলাইন দোকান</h1><p class="lead">দেশের যেকোনো জায়গা থেকে MY ROSE BD দিয়ে নিজের ওয়েবসাইট খুলে সারা দেশে বিক্রি করুন। নিচে আপনার জেলা বেছে সেখানকার ব্যবসার জন্য পরামর্শ দেখুন।</p>
<div class="cta"><a class="p" href="{SITE}/start">১৫ দিন ফ্রি শুরু করুন</a><a class="s" href="{SITE}/demos/">ডিজাইন দেখুন</a></div></div></section>
<main><div class="wrap"><h2>জেলা বেছে নিন</h2><div class="f">{cards}</div></div></main>
{foot}
</body></html>''')
print('ok', len(C))
