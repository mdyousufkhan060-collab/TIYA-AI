# 2026-12-14 · Shop's own Q&A page for AI search (idea 5)

**Asked:** owner "ok" (idea 5: দোকানের নিজের প্রশ্ন-উত্তর) + "১০০% অটোমেটিক".
**Found already:** customer-chat answers already use SHOP BRAIN (FAQ from real data, shop-brain function, Dec 9) and every
product page has PRODUCT QUESTIONS (pfaq.js, Dec 13). Missing: a page AI search can read about each shop.
**Done:** `/llms.txt` on every shop address (e.g. iyabd.com/llms.txt): shop, what it sells, location, contact, delivery
charges, cash on delivery, online payment (bKash/Nagad/Rocket…), return rule, a short Q&A, all products with price, old
price, stock and link. Built at request time from the shop's real public data (no AI, nothing invented, always current).
**Files:** api/_shop_llms.js (new; served by api/sitemap.js ?feed=llms), middleware.js (shop /llms.txt → that; it was 404),
vercel.json (/llms.txt rewrites), myrosebd's own file moved public/llms.txt → public/seo/llms-main.txt (www host → it; tested 200).
**Tested live:** iyabd.com/llms.txt 200 (14 products, payments "bKash, Nagad, Rocket"), shadsodai.com 200, www.myrosebd.com/llms.txt still the MY ROSE BD text.
**Security:** read-only, only what the shop page already shows publicly (public key + RLS).
**Undo:** middleware line back to 404; remove the ?feed=llms line in sitemap.js.
