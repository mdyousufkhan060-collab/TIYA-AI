# 2026-12-14 · Notify me when back in stock (idea 3, ARIN's lane)

**Asked:** owner OK on mockup restock_notify_mockup ("ওকে ঠিক আছে ভালো").

**Where**
- Shop website product page: only when the product is out of stock, a box under the quantity / stock line:
  "🔔 আবার স্টকে এলে আপনাকে জানাব" + phone + Notify me. (public/demos/restock.js, one call in store-app.js, script tag in store.html; store-app.js?v=rs141914)
- Shop admin › Products list: under a product that is back in stock with people waiting: "🔔 N WAITING · SEND SMS" → ARIN's exact text → YES, SEND / NO. No SMS account → numbers with WhatsApp links + DONE. (src/components/workspace/RestockRow.tsx, wired in StorePanel ProductsTab as a Fragment row — demo, customers' admin and ROSE alike.)
- NAIRA morning email: line "🔔 স্টক এসেছে, কাস্টমার অপেক্ষায়" + today's-work line (naira-morning v2, _naira_morning 'restock').

**Server:** migration restock_notify (table store_restock_wait + rpcs restock_wait_add / restock_waiting / restock_phones / restock_done); store-customer-sms v7 allows waiting phones. Notes in supabase/migrations/20261214_restock_notify.sql.

**Security:** table RLS on, no direct anon/auth access; anon can only add (BD mobile, active out-of-stock product of that shop, limits 300/shop/day, 5/phone/day, 500/product); reading phones / marking done = owner, staff or admin only; SMS only after the owner's YES to the exact text, through the shop's own SMS account.
**Tested:** rolled-back SQL test (bad phone refused, duplicate kept once, in-stock refused, anon sees nothing, morning count 1); live iyabd.com loads restock.js; box + phone check seen in Chrome (test overlay only).
**Undo:** remove the store-app.js line + script tag, the RestockRow line in StorePanel; redeploy store-customer-sms / naira-morning from earlier commits.
