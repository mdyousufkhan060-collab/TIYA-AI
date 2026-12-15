# Dec 15 2026 — AI-answer SEO (owner picked 1, 2, 3)

1. public/llms.txt — plain facts for ChatGPT / Gemini / Perplexity: what MY ROSE BD is, ROSE modes, token packs, ROSE Business 5,000 Tk/yr, shop plan prices (from store_plan_totals), Lifetime 44,999, apps, main pages, contact. When any price changes, change this file too.
2. Home FAQ: two new visible answers (shop website price, fake orders / Order Shield) in Landing.tsx FAQ; FAQPage schema made from that same list by homeFaqLd.ts (added only while the home page is open). The SEO pages under public/seo already had FAQPage.
3. Shops: already done Dec 14 — every shop's own /llms.txt with delivery, COD, return rule, products and Q&A (api/_shop_llms.js via api/sitemap ?feed=llms); product pages have Product schema with delivery + return. Nothing new needed.

Test: https://www.myrosebd.com/llms.txt · Rich Results test on https://www.myrosebd.com/ (FAQPage).
Undo: delete public/llms.txt; remove useFaqLd line + the 2 FAQ rows in Landing.tsx.
