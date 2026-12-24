# Selling craft for the team + NAIRA product check — Dec 24 2026 (owner: "যেটা আমাদের জন্য ভালো হবে তুমি সেটা করো")

Source: owner's screenshots. The eCommerce-Skills repo (MIT) was read, nothing copied or installed: most of its files are short
templates for Amazon / Shopify. Rules were written again in our own words for Bangladeshi shops.
- `src/lib/agentBrains/shopCraft.ts` (new): one short part each for MIRA, ARIN, ZAYAN, NAIRA; `agentTalk.ts` adds it after her brain.
- `src/lib/miraDescribe.ts`: full description starts with what the buyer gets, then the feature; no praise words.
- SQL `naira_product_check()` + cron `naira-product-check` (Tuesday 09:17 Dhaka): app notification to each published shop's owner —
  products with under 2 photos, no real description, clothes without sizes, products returned 3+ times and 30%+ in 60 days.
Security: only the shop's own data, no customer names; execute revoked from anon/authenticated.
Tested in a rolled-back block (4 shops, return case with test orders). Undo: `select cron.unschedule('naira-product-check');`
