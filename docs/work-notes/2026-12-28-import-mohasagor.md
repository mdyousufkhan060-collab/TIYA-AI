# 2026-12-28 · IMPORT: shops made by Mohasagor IT (e.g. bdbold.com)

Owner: "ওনাদের লিংকটা বসালে ওনার ওয়েবসাইটের প্রোডাক্টগুলো সব আসবে কিনা — শুধু ঠিক করে রাখো, এখন তুলবো না।"

## Problem (seen in a real test)
- bdbold.com shows products only after its script runs: every product page is the same empty shell (no JSON-LD, no og price), so IMPORT found 110 links and read 0 products.
- With "www." in the link nothing was found at all: the sitemap links have no "www.", and the finder compared origins exactly.

## Change
- New file `supabase/functions/_shared/finderMohasagor.ts`: spots such a shop (`/public/js/frontend.js` + `/public/storage/`) and reads the same public data its own page reads: `/_public/api/product/<slug>` (name, price, sale price, sizes, code, details, category) and `/_public/api/product/images/<slug>` (photos under `/public/storage/`). Stock is never taken (their numbers go below zero): the shop owner sets it.
- `productFinder.ts` (LOCKED part, owner asked for this exact part): 1 import line; "www." and no "www." count as the same shop; one product link tries the new reader when the page holds no data; the sitemap loop uses the new reader on such shops.
- `product-import` redeployed (v5, verify_jwt false as before). Nothing else changed; no database change.

## Test (live, nothing saved to any shop; server test key path)
- https://www.bdbold.com/ → 60 products, then from=60 → 46 more (106 of 110 links; 4 had no name/price). All with photos, BDT, sizes M/L/XL/XXL, sale price + old price.
- https://bdbold.com/product/premium-baggy-1123 → that one product (৳390, old ৳890).
- Shopify check (allbirds.com/collections/mens) → 120 products as before.

## Safety
Same guards as before: signed-in shop owner/staff with product rights, 15 searches/hour, 1,500 photos/day, public addresses only. Reads only public pages a visitor's browser reads. Owner rule: import another shop's products only with that shop's yes.

## Undo
Revert this commit and redeploy product-import.
