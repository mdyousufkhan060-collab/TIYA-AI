# 🔒 Dec 14 2026 13:30 (owner MD YOUSUF KHAN: "বাংলা হোক যেটা হোক… হাই রেংকিং… মানুষ সার্চ দিলে খুব সহজেই পায়"):
# BANGLA GUIDE PAGES (blog) for www.myrosebd.com — real how-to articles in plain Bangla that answer what Bangladeshi shop
# owners search on Google ("অনলাইন দোকান খোলার নিয়ম", "ফেক অর্ডার কমানোর উপায়"…). Same look as the 7 SEO pages
# (CSS copied from public/seo/courier-fraud-check.html, which stays untouched). Own file; tools/seo_pages.py is not changed.
# Facts only from ROSE's own files; no prices here (the pricing page has them). Run: python3 tools/seo_guides_bn.py
# Output: public/seo/blog-<slug>.html (+ public/seo/blog.html list). Served at /blog/<slug> and /blog (vercel.json, host
# myrosebd.com only). Article + FAQPage + BreadcrumbList schema on every page.
import json, html, os, re

SITE = "https://www.myrosebd.com"
TRIAL = SITE + "/start"
DEMO = SITE + "/mall"
DATE = "2026-12-14"
ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "seo")
src = open(os.path.join(ROOT, "courier-fraud-check.html"), encoding="utf-8").read()
CSS = re.search(r"<style>(.*?)</style>", src, re.S).group(1)
CSS += "article p,article li{color:#cbd5e1}article ol,article ul{padding-left:22px}article h2{margin-top:26px}.meta{color:#94a3b8;font-size:13px;margin:0 0 6px}.rel a{display:block;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.08);text-decoration:none;color:#f9a8d4}.box{background:#11151E;border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:14px;margin:18px 0}"

NAV = [("/", "Home"), ("/blog", "Bangla Guides"), ("/ecommerce-website-bangladesh", "Ecommerce Website"), ("/order-management", "Order Management"),
       ("/courier-management", "Courier Management"), ("/courier-fraud-check", "Courier Fraud Check"), ("/invoice-generator", "Invoice Generator"),
       ("/ecommerce-admin-panel", "Admin Panel"), ("/pricing", "Pricing"), (DEMO, "Demo stores")]

G = [
  dict(slug="online-dokan-kholar-niyom",
    title="অনলাইন দোকান খোলার নিয়ম ২০২৬ — ধাপে ধাপে সহজ গাইড | MY ROSE BD",
    desc="বাংলাদেশে অনলাইন দোকান বা ই-কমার্স ব্যবসা শুরু করার নিয়ম: পণ্য বাছাই, ট্রেড লাইসেন্স, ওয়েবসাইট, পেমেন্ট, কুরিয়ার আর প্রথম অর্ডার — সহজ বাংলায়।",
    h1="অনলাইন দোকান খোলার নিয়ম — ধাপে ধাপে সহজ গাইড",
    lead="ফেসবুকে পোস্ট দিয়ে বিক্রি শুরু করা সহজ, কিন্তু দোকানটা বড় করতে হলে কয়েকটা কাজ গুছিয়ে করতে হয়। এই গাইডে শুরু থেকে প্রথম অর্ডার পর্যন্ত সব ধাপ সহজ ভাষায় দেওয়া হলো।",
    body=[("১. কী বিক্রি করবেন, ঠিক করুন", "<p>যে পণ্য আপনি নিজে ভালো চেনেন, যেটা বারবার কেনা হয় আর কুরিয়ারে পাঠাতে ঝামেলা কম — এমন পণ্য দিয়ে শুরু করা ভালো। শুরুতে অল্প কয়েকটা পণ্য নিন, ভালো ছবি তুলুন আর প্রতিটার দাম, সাইজ, রং পরিষ্কার লিখে রাখুন।</p>"),
          ("২. কাগজপত্র", "<p>সিটি কর্পোরেশন বা ইউনিয়ন পরিষদ থেকে ট্রেড লাইসেন্স করে রাখলে পেমেন্ট গেটওয়ে, মার্চেন্ট অ্যাকাউন্ট আর কুরিয়ার অ্যাকাউন্ট খুলতে সুবিধা হয়। ঢাকা দক্ষিণ ও উত্তর সিটি কর্পোরেশনে অনলাইনে (e-trade license) আবেদন করা যায়।</p>"),
          ("৩. নিজের ওয়েবসাইট", "<p>শুধু ফেসবুক পেজে বিক্রি করলে পেজ বন্ধ হলে সব হারানোর ভয় থাকে। নিজের ওয়েবসাইট থাকলে কাস্টমার নিজেই পণ্য দেখে অর্ডার দেয়, Google-এ আপনার দোকান খুঁজে পাওয়া যায়, আর অর্ডারের হিসাব এক জায়গায় থাকে। <a href=\"/blog/website-na-facebook-page\">ওয়েবসাইট না ফেসবুক পেজ — কোনটা ভালো?</a> লেখাটাও দেখুন।</p>"),
          ("৪. পেমেন্ট", "<p>বাংলাদেশে বেশিরভাগ অর্ডার ক্যাশ অন ডেলিভারিতে হয়। পাশাপাশি bKash / Nagad নম্বর রাখুন — ডেলিভারি চার্জ আগে নিলে ভুয়া অর্ডার কমে।</p>"),
          ("৫. কুরিয়ার", "<p>Steadfast, Pathao, RedX, Paperfly, eCourier — যেকোনো একটায় মার্চেন্ট অ্যাকাউন্ট খুলুন। ঢাকার ভেতরে আর বাইরে ডেলিভারি চার্জ আলাদা ঠিক করে ওয়েবসাইটে লিখে দিন, যাতে কাস্টমার আগেই জানে।</p>"),
          ("৬. প্রথম অর্ডার আসার পর", "<ol><li>কাস্টমারকে ফোন বা মেসেজ দিয়ে অর্ডার কনফার্ম করুন।</li><li>ইনভয়েস আর প্যাকেটের স্টিকার প্রিন্ট করুন।</li><li>কুরিয়ারে বুক করে ট্র্যাকিং নম্বর কাস্টমারকে দিন।</li><li>ডেলিভারি হলে রিভিউ চান — নতুন কাস্টমার রিভিউ দেখে ভরসা পায়।</li></ol>"),
          ("ROSE দিয়ে কীভাবে সহজ হয়", "<p>MY ROSE BD-তে তৈরি ডিজাইন বেছে কয়েক মিনিটে দোকান চালু হয়; অর্ডার লিস্ট, ইনভয়েস, কুরিয়ার বুকিং আর ভুয়া অর্ডার চেক (Order Shield) এক অ্যাডমিনেই। ১৫ দিন ফ্রি ট্রায়ালে সব দেখে নিতে পারেন।</p>")],
    faq=[("অনলাইন দোকান খুলতে ট্রেড লাইসেন্স কি লাগবেই?", "ছোট করে শুরু করতে না থাকলেও চলে, কিন্তু মার্চেন্ট অ্যাকাউন্ট, পেমেন্ট গেটওয়ে আর ব্যবসা বড় করতে ট্রেড লাইসেন্স রাখা ভালো।"),
         ("ফেসবুক পেজ থাকলে ওয়েবসাইট লাগে কেন?", "ওয়েবসাইটে কাস্টমার নিজে অর্ডার দেয়, Google-এ দোকান দেখা যায়, আর পেজে সমস্যা হলেও দোকান চালু থাকে।"),
         ("প্রথমে কতগুলো পণ্য নিয়ে শুরু করা উচিত?", "অল্প কয়েকটা ভালো ছবি আর পরিষ্কার দামসহ পণ্য দিয়ে শুরু করুন; বিক্রি বুঝে পণ্য বাড়ান।")]),
  dict(slug="fake-order-komanor-upay",
    title="ফেক অর্ডার কমানোর উপায় — অনলাইন দোকানের জন্য ৭টি কাজের টিপস | MY ROSE BD",
    desc="ক্যাশ অন ডেলিভারিতে ভুয়া অর্ডার আর রিটার্নে টাকা নষ্ট হচ্ছে? কুরিয়ার রেকর্ড চেক, ডেলিভারি চার্জ অগ্রিম, SMS কোড সহ ফেক অর্ডার কমানোর ৭টি উপায়।",
    h1="ফেক অর্ডার কমানোর উপায় — ৭টি কাজের টিপস",
    lead="ক্যাশ অন ডেলিভারিতে ভুয়া বা মজা করে দেওয়া অর্ডার এলে কুরিয়ার খরচ আর সময় দুটোই নষ্ট হয়। নিচের কাজগুলো করলে ফেক অর্ডার অনেক কমে।",
    body=[("১. কাস্টমারের কুরিয়ার রেকর্ড দেখুন", "<p>একই ফোন নম্বরে আগে কতবার পার্সেল নিয়েছে আর কতবার ফেরত দিয়েছে — এটা দেখলেই বেশিরভাগ ঝুঁকি বোঝা যায়। ফেরতের হার বেশি হলে আগে কথা বলে নিন।</p>"),
          ("২. ফোনে কনফার্ম করুন", "<p>বড় বা দামি অর্ডার পাঠানোর আগে একবার ফোন বা মেসেজে নাম, ঠিকানা আর পণ্য মিলিয়ে নিন।</p>"),
          ("৩. ডেলিভারি চার্জ অগ্রিম", "<p>সন্দেহ হলে bKash / Nagad-এ শুধু ডেলিভারি চার্জটা আগে নিন। যে সত্যিই কিনবে, সে সাধারণত রাজি হয়।</p>"),
          ("৪. SMS কোড", "<p>অর্ডারের সময় ফোনে একটা কোড পাঠিয়ে মিলিয়ে নিলে ভুল বা অন্যের নম্বর দিয়ে অর্ডার কমে।</p>"),
          ("৫. একই জায়গা থেকে বারবার অর্ডার", "<p>অল্প সময়ে একই ফোন বা ডিভাইস থেকে অনেক অর্ডার এলে সেগুলো আলাদা করে দেখুন।</p>"),
          ("৬. ব্লক লিস্ট", "<p>যারা বারবার পার্সেল ফেরত দেয়, তাদের নম্বর ব্লক লিস্টে রাখুন, কারণসহ।</p>"),
          ("৭. পরিষ্কার তথ্য", "<p>পণ্যের আসল ছবি, সঠিক সাইজ আর ডেলিভারি চার্জ আগে থেকে লেখা থাকলে ‘যা দেখেছি তা না’ বলে ফেরত কমে। আরও পড়ুন: <a href=\"/blog/return-komanor-upay\">পার্সেল রিটার্ন কমানোর উপায়</a>।</p>"),
          ("ROSE-এর Order Shield", "<p>MY ROSE BD-র দোকানে প্রতিটা অর্ডার জমা হওয়ার আগেই পরীক্ষা হয়: ঝুঁকি ০–১০০, কুরিয়ার রেকর্ড, বারবার অর্ডার আর রোবট — কম ঝুঁকি হলে অর্ডার যায়, মাঝারি হলে SMS কোড বা অগ্রিম, বেশি হলে ব্লক। বিস্তারিত: <a href=\"/courier-fraud-check\">Courier Fraud Check</a>।</p>")],
    faq=[("ফেক অর্ডার কীভাবে চেনা যায়?", "কুরিয়ার রেকর্ডে ফেরতের হার বেশি, অসম্পূর্ণ ঠিকানা, অল্প সময়ে একই নম্বর থেকে বারবার অর্ডার — এগুলো সাধারণ লক্ষণ।"),
         ("ডেলিভারি চার্জ অগ্রিম চাইলে কাস্টমার কি চলে যায়?", "কেউ কেউ যায়, তাই সবার কাছে না চেয়ে শুধু ঝুঁকির অর্ডারে চাওয়াই ভালো।"),
         ("Order Shield কি ফ্রি ট্রায়ালে পাওয়া যায়?", "হ্যাঁ, ১৫ দিনের ফ্রি ট্রায়ালে Order Shield চালু থাকে।")]),
  dict(slug="return-komanor-upay",
    title="কুরিয়ার পার্সেল রিটার্ন কমানোর উপায় — অনলাইন ব্যবসার গাইড | MY ROSE BD",
    desc="অনলাইন অর্ডারে পার্সেল রিটার্ন কেন হয় আর কীভাবে কমাবেন: সঠিক ছবি ও সাইজ, অর্ডার কনফার্ম, দ্রুত ডেলিভারি, কাস্টমারের সাথে যোগাযোগ।",
    h1="পার্সেল রিটার্ন কমানোর উপায়",
    lead="প্রতিটা ফেরত পার্সেলে দুই দিকের কুরিয়ার খরচ যায়, পণ্যও নষ্ট হতে পারে। রিটার্ন কেন হয় বুঝলে কমানো সহজ।",
    body=[("রিটার্ন কেন হয়", "<ul><li>ছবির সাথে পণ্য মেলেনি বা সাইজ ভুল</li><li>কাস্টমার অর্ডার দিয়ে ভুলে গেছে বা মন বদলেছে</li><li>ডেলিভারি দেরি হয়েছে</li><li>ফোনে পাওয়া যায়নি বা ঠিকানা ভুল</li><li>ভুয়া অর্ডার</li></ul>"),
          ("১. আসল ছবি আর সাইজ চার্ট", "<p>নিজের তোলা ছবি দিন, মাপ লিখে দিন। কাপড়ে সাইজ চার্ট থাকলে ভুল সাইজের ফেরত কমে।</p>"),
          ("২. পাঠানোর আগে কনফার্ম", "<p>অর্ডারের পর ২৪ ঘণ্টার মধ্যে ফোন বা মেসেজে কনফার্ম করুন — ঠিকানা আর ফোন নম্বর ঠিক আছে কিনা মিলিয়ে নিন।</p>"),
          ("৩. দ্রুত পাঠান, ট্র্যাকিং দিন", "<p>যত তাড়াতাড়ি পার্সেল পৌঁছায়, মন বদলানোর সুযোগ তত কম। ট্র্যাকিং নম্বর পাঠালে কাস্টমার অপেক্ষা করে।</p>"),
          ("৪. ঝুঁকির কাস্টমার আগে চিনুন", "<p>যাদের আগের রেকর্ডে ফেরত বেশি, তাদের কাছে ডেলিভারি চার্জ অগ্রিম নিন। বিস্তারিত: <a href=\"/blog/fake-order-komanor-upay\">ফেক অর্ডার কমানোর উপায়</a>।</p>"),
          ("৫. হিসাব রাখুন", "<p>কোন পণ্য, কোন এলাকা আর কোন কারণে বেশি ফেরত আসছে — লিখে রাখলে কোথায় ঠিক করতে হবে বোঝা যায়। MY ROSE BD-র <a href=\"/order-management\">অর্ডার ম্যানেজমেন্টে</a> প্রতিটা অর্ডারের অবস্থা এক জায়গায় দেখা যায়।</p>")],
    faq=[("রিটার্ন পার্সেলের খরচ কে দেয়?", "সাধারণত দোকানকেই কুরিয়ারের ফেরত চার্জ দিতে হয়; কুরিয়ারভেদে নিয়ম আলাদা, তাই নিজের কুরিয়ারের শর্ত দেখে নিন।"),
         ("অর্ডার কনফার্ম না করলে কী হয়?", "ভুল ঠিকানা বা মন বদলানো কাস্টমারের পার্সেল বেশি ফেরত আসে; কনফার্ম করলে এগুলো কমে।")]),
  dict(slug="website-na-facebook-page",
    title="ব্যবসার জন্য ওয়েবসাইট না ফেসবুক পেজ — কোনটা ভালো? | MY ROSE BD",
    desc="ফেসবুক পেজ আর নিজের ই-কমার্স ওয়েবসাইটের সুবিধা-অসুবিধা সহজ তুলনা: অর্ডার, Google-এ খোঁজা, বিজ্ঞাপন, পেজ বন্ধের ঝুঁকি। দুটো একসাথে কীভাবে চালাবেন।",
    h1="ওয়েবসাইট না ফেসবুক পেজ — ব্যবসার জন্য কোনটা ভালো?",
    lead="উত্তর হলো: দুটোই দরকার, কাজ আলাদা। ফেসবুক পেজ মানুষকে ডেকে আনে, ওয়েবসাইট অর্ডার নেয় আর ভরসা তৈরি করে।",
    body=[("সহজ তুলনা", "<table><tr><th></th><th>ফেসবুক পেজ</th><th>নিজের ওয়েবসাইট</th></tr><tr><td>অর্ডার নেওয়া</td><td>মেসেজে কথা বলে, হাতে লিখে</td><td>কাস্টমার নিজে অর্ডার দেয়, লিস্টে জমা হয়</td></tr><tr><td>Google-এ খোঁজা</td><td>খুব কম</td><td>পণ্যের পেজ Google-এ আসে</td></tr><tr><td>বন্ধ হওয়ার ঝুঁকি</td><td>পেজ রেস্ট্রিক্ট হলে বিক্রি থেমে যায়</td><td>দোকান আপনার নিজের</td></tr><tr><td>বিজ্ঞাপন</td><td>পোস্ট বুস্ট</td><td>Facebook Pixel দিয়ে কে কিনল তা মেপে বিজ্ঞাপন</td></tr><tr><td>হিসাব</td><td>আলাদা খাতায়</td><td>অর্ডার, কাস্টমার, রিপোর্ট এক জায়গায়</td></tr></table>"),
          ("কখন শুধু পেজই যথেষ্ট", "<p>একদম শুরুতে, যখন পণ্য অল্প আর দিনে কয়েকটা অর্ডার — তখন পেজ দিয়ে বাজার বোঝা যায়।</p>"),
          ("কখন ওয়েবসাইট লাগে", "<p>মেসেজের উত্তর দিতে দিতে সময় চলে যাচ্ছে, অর্ডারের হিসাব গোলমাল হচ্ছে, বা বিজ্ঞাপনের টাকা কোথায় কাজে লাগছে বোঝা যাচ্ছে না — তখন নিজের ওয়েবসাইট দরকার।</p>"),
          ("দুটো একসাথে কীভাবে", "<ol><li>পেজের পোস্ট আর বিজ্ঞাপনে ওয়েবসাইটের পণ্যের লিংক দিন।</li><li>ওয়েবসাইটে Facebook Pixel বসান।</li><li>পেজের মেসেজে প্রশ্নের উত্তর দিয়ে অর্ডারের জন্য লিংক পাঠান।</li></ol><p>MY ROSE BD-তে দোকান বানালে Pixel আর Google Analytics বসানোর জায়গা অ্যাডমিনেই থাকে। দেখুন: <a href=\"/ecommerce-website-bangladesh\">Ecommerce Website Bangladesh</a>।</p>")],
    faq=[("ফেসবুক পেজ থাকলে ওয়েবসাইট কেন লাগবে?", "কাস্টমার নিজে অর্ডার দিতে পারে, Google-এ দোকান খুঁজে পাওয়া যায়, আর পেজে সমস্যা হলেও বিক্রি চলে।"),
         ("ওয়েবসাইট বানাতে কি প্রোগ্রামিং জানতে হয়?", "না। MY ROSE BD-তে তৈরি ডিজাইন বেছে পণ্য তুললেই দোকান চালু হয়।")]),
  dict(slug="cash-on-delivery-order-confirm",
    title="ক্যাশ অন ডেলিভারি অর্ডার কনফার্ম করার নিয়ম — মেসেজের নমুনাসহ | MY ROSE BD",
    desc="ক্যাশ অন ডেলিভারি অর্ডার পাওয়ার পর কীভাবে কনফার্ম করবেন: কখন ফোন করবেন, কী মিলিয়ে নেবেন, ভদ্রভাবে মেসেজের নমুনা, আর কোন অর্ডারে অগ্রিম নেবেন।",
    h1="ক্যাশ অন ডেলিভারি অর্ডার কনফার্ম করার নিয়ম",
    lead="অর্ডার কনফার্ম করা মানে কাস্টমারকে ঝামেলা দেওয়া না — বরং ভরসা দেওয়া যে তার পার্সেল ঠিকঠাক আসছে। সঠিকভাবে করলে রিটার্ন অনেক কমে।",
    body=[("কখন কনফার্ম করবেন", "<p>অর্ডার আসার পর যত তাড়াতাড়ি সম্ভব — বিশেষ করে দামি পণ্য, নতুন কাস্টমার বা অসম্পূর্ণ ঠিকানা হলে।</p>"),
          ("কী কী মিলিয়ে নেবেন", "<ul><li>কাস্টমারের নাম আর ফোন নম্বর</li><li>পুরো ঠিকানা (এলাকা, থানা, জেলা)</li><li>পণ্য, সাইজ, রং আর সংখ্যা</li><li>মোট টাকা আর ডেলিভারি চার্জ</li></ul>"),
          ("মেসেজের নমুনা", "<div class=\"box\">আসসালামু আলাইকুম, [দোকানের নাম] থেকে বলছি। আপনার অর্ডার: [পণ্য, সাইজ] — মোট [টাকা] টাকা (ডেলিভারি চার্জসহ)। ঠিকানা: [ঠিকানা]। সব ঠিক থাকলে ‘হ্যাঁ’ লিখে জানাবেন, আমরা আজই পাঠিয়ে দেব। ধন্যবাদ।</div>"),
          ("কোন অর্ডারে অগ্রিম নেবেন", "<p>যাদের কুরিয়ার রেকর্ডে ফেরত বেশি, বা বারবার অর্ডার দিয়ে নেয়নি — তাদের কাছে শুধু ডেলিভারি চার্জ bKash / Nagad-এ আগে নিন। বিস্তারিত: <a href=\"/blog/fake-order-komanor-upay\">ফেক অর্ডার কমানোর উপায়</a>।</p>"),
          ("কনফার্মের পরে", "<p>ইনভয়েস আর স্টিকার প্রিন্ট করে কুরিয়ারে বুক করুন, ট্র্যাকিং নম্বর কাস্টমারকে পাঠান। MY ROSE BD-তে <a href=\"/invoice-generator\">ইনভয়েস আর স্টিকার</a> এক চাপে প্রিন্ট হয়।</p>")],
    faq=[("সব অর্ডারে কি ফোন করতে হবে?", "পুরনো ভালো কাস্টমার হলে মেসেজই যথেষ্ট; নতুন বা দামি অর্ডারে ফোন করা ভালো।"),
         ("কাস্টমার ফোন না ধরলে কী করবেন?", "মেসেজ দিয়ে রাখুন, আরেকবার চেষ্টা করুন; উত্তর না পেলে পাঠানো থামিয়ে রাখা নিরাপদ।")]),
]

E = html.escape
def head(title, desc, url, schemas, og="https://www.myrosebd.com/og-image.jpg"):
    s = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in schemas)
    return f'''<!DOCTYPE html>
<html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large"><link rel="canonical" href="{url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="MY ROSE BD"><meta property="og:locale" content="bn_BD"><meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{og}">
<meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/brand/rose-favicon-32.png"><meta name="theme-color" content="#0B0E14">
<style>{CSS}</style>{s}</head><body>
<header><button class="mb" aria-label="Menu" onclick="document.getElementById('nav').classList.toggle('on')">☰</button><img src="/brand/rose-mark.png" alt="MY ROSE BD"><b>MY ROSE BD</b><a href="{TRIAL}" style="font-size:13px;font-weight:700;text-decoration:none;color:#f9a8d4">FREE TRIAL</a></header>
<nav id="nav">{"".join(f'<a href="{h}">{n}</a>' for h, n in NAV)}</nav>
'''
FOOT = f'<footer><div class="wrap">{"".join(f"<a href=\"{h}\">{n}</a>" for h, n in NAV[1:])}<br>© MY ROSE BD · Made in Bangladesh · MD YOUSUF KHAN · MD IMTIAZ KHAN</div></footer>\n</body></html>'
ORG = {"@type": "Organization", "name": "MY ROSE BD", "url": SITE, "logo": SITE + "/brand/rose-mark.png"}
CTA = f'<div class="cta"><a class="p" href="{TRIAL}">START 15-DAY FREE TRIAL</a><a class="s" href="{DEMO}">EXPLORE DEMO STORES</a></div>'

for g in G:
    url = f"{SITE}/blog/{g['slug']}"
    sch = [{"@context": "https://schema.org", "@type": "Article", "headline": g["h1"], "description": g["desc"], "inLanguage": "bn-BD",
            "datePublished": DATE, "dateModified": DATE, "mainEntityOfPage": url, "image": SITE + "/og-image.jpg",
            "author": {"@type": "Organization", "name": "MY ROSE BD", "url": SITE}, "publisher": ORG},
           {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in g["faq"]]},
           {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
               {"@type": "ListItem", "position": 1, "name": "MY ROSE BD", "item": SITE + "/"},
               {"@type": "ListItem", "position": 2, "name": "বাংলা গাইড", "item": SITE + "/blog"},
               {"@type": "ListItem", "position": 3, "name": g["h1"], "item": url}]}]
    rel = "".join(f'<a href="/blog/{o["slug"]}">{E(o["h1"])}</a>' for o in G if o is not g)
    out = head(g["title"], g["desc"], url, sch) + f'''<section class="hero"><div class="wrap"><p class="url">myrosebd.com/blog/{g["slug"]}</p><h1>{E(g["h1"])}</h1><p class="lead">{E(g["lead"])}</p>{CTA}</div></section>
<main><div class="wrap"><p class="meta">MY ROSE BD · প্রকাশ: ১৪ ডিসেম্বর ২০২৬</p><article>{"".join(f"<h2>{E(h)}</h2>{b}" for h, b in g["body"])}</article>
<h2>প্রশ্নোত্তর</h2>{"".join(f"<details><summary>{E(q)}</summary><p>{E(a)}</p></details>" for q, a in g["faq"])}
<div class="box"><b>নিজের অনলাইন দোকান চালু করুন</b><p>MY ROSE BD-তে তৈরি ডিজাইন, অর্ডার, ইনভয়েস, কুরিয়ার আর ভুয়া অর্ডার চেক — সব এক জায়গায়। ১৫ দিন ফ্রি।</p>{CTA}</div>
<h2>আরও বাংলা গাইড</h2><div class="rel">{rel}</div></div></main>
''' + FOOT
    open(os.path.join(ROOT, f"blog-{g['slug']}.html"), "w", encoding="utf-8").write(out)

url = SITE + "/blog"
lst = [{"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f"{SITE}/blog/{g['slug']}", "name": g["h1"]} for i, g in enumerate(G)]}]
out = head("অনলাইন ব্যবসার বাংলা গাইড — দোকান, অর্ডার, কুরিয়ার | MY ROSE BD", "অনলাইন দোকান খোলা, ফেক অর্ডার ও রিটার্ন কমানো, অর্ডার কনফার্ম — বাংলাদেশের অনলাইন ব্যবসার জন্য সহজ বাংলা গাইড।", url, lst) + f'''<section class="hero"><div class="wrap"><p class="url">myrosebd.com/blog</p><h1>অনলাইন ব্যবসার বাংলা গাইড</h1><p class="lead">দোকান খোলা থেকে অর্ডার পাঠানো পর্যন্ত — সহজ বাংলায়।</p>{CTA}</div></section>
<main><div class="wrap"><div class="rel">{"".join(f'<a href="/blog/{g["slug"]}">{E(g["h1"])}</a><p style="margin:4px 0 10px;color:#94a3b8;font-size:14px">{E(g["desc"])}</p>' for g in G)}</div></div></main>
''' + FOOT
open(os.path.join(ROOT, "blog.html"), "w", encoding="utf-8").write(out)
print("ok", len(G), "guides")
