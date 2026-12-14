# 2026-12-14 · Google Shopping, fully automatic for every shop (idea 1)

**Asked:** "এক নম্বর থেকে করো … যারা দোকান নিবে তাদের যেন কোন জায়গায় এই ধরনের কাজ না করতে হয় … ১০০% অটোমেটিক".

**Already there (Dec 9–13, locked):** `/google-products.xml` on every shop address (api/_google_feed.js via api/sitemap.js);
product schema with price/stock/delivery/return/category/old price; `/googleXXXX.html` answers on shop domains (api/gverify.js);
Merchant Center "My Rose BD" 5932336163 — site claimed, advanced account (Shop builder) applied, Google reviewing.

**Changed today (api/_google_feed.js only):**
- `<g:shipping>` on every item from the shop's own delivery charge (outside-Dhaka charge for all of BD; none set → left out), so no shipping has to be typed in Merchant Center per shop.
- Emoji/symbols removed from feed titles and descriptions (Google refuses them). Shop pages keep them.

**Tested live:** iyabd.com 13 items / 13 shipping 120 BDT; shadsodai.com "BLACK RICE 🌾" → "BLACK RICE".
**Security:** read-only public feed of products already public on the shop; no new data, no write.
**Undo:** revert this commit (api/_google_feed.js).
**Left (waits on Google):** when the Shop builder / advanced account is approved → a robot adds each shop as a sub-account with its feed link by itself (no shop-owner work). Needs the owner's OK in Merchant Center at that time.
