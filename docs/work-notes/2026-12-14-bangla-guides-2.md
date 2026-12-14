# 2026-12-14 · Bangla guides, part 2 (SEO step 2)

**Asked:** "আগে তুমি বাংলা কি কি লিখতে হবে এটা কমপ্লিট কর" — finish the Bangla guide pages before mobile speed.

**What changed**
- `tools/seo_guides_bn.py`: 5 new guides added to `G` (block marked 🔒 Dec 14 17:20). Blog index description updated.
- Generated: `public/seo/blog-<slug>.html` ×5 and `public/seo/blog.html` (now 10 guides).
- `public/sitemap.xml`: 5 new /blog URLs. `public/llms.txt`: blog line lists the new topics.
- IndexNow pinged (200) for /blog and the 5 new URLs.

**New pages (myrosebd.com/blog/…)**
- facebook-page-theke-bikri-barano — ফেসবুক পেজ থেকে বিক্রি বাড়ানো
- ponner-chobi-tolar-niyom — মোবাইলে পণ্যের ছবি তোলা
- ponner-dam-thik-korar-niyom — পণ্যের দাম ঠিক করা (example sum marked as example)
- delivery-charge-thik-korar-niyom — ডেলিভারি চার্জ ঠিক করা (no courier rates written)
- purono-customer-dhore-rakhar-upay — পুরনো কাস্টমার ধরে রাখা

**Rules kept:** no ROSE/plan prices, no invented stats, no courier rates; guides link to each other; schema Article + FAQPage + BreadcrumbList from the generator.

**Test:** open https://www.myrosebd.com/blog — 10 cards; open each new page (200, Bangla title).
**Security:** static HTML only, no data, no forms, nothing anyone can change.
**Undo:** remove the 🔒 Dec 14 17:20 block from the script, delete the 5 html files, rerun the script, remove the 5 sitemap lines.
**Left:** none for guides. Next job: mobile speed.
