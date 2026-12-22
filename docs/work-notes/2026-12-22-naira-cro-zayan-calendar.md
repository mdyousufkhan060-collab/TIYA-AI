# NAIRA "কেন কেনে না" + ZAYAN weekly post calendar — Dec 22 2026 (owner: "যেগুলো লাগবে এগুলো এড কর")

Both are SQL functions run by cron, send an app notification to each published shop's owner, use only that shop's real
numbers (no AI, no customer names/phones), and can't be called by users (execute revoked from anon/authenticated).

- `naira_shop_cro()` — cron `naira-shop-cro` Sat 09:37 Dhaka. Funnel for the week from store_visits (visitors → product →
  cart → checkout) + orders; tips only when numbers are big enough (≥20 visitors to send at all; "many" only at ≥10 product
  viewers / ≥4 checkouts); incomplete checkouts (store_checkout_drafts without an order); up to 3 products seen by ≥10 people
  with no sale.
- `zayan_shop_calendar()` — cron `zayan-shop-calendar` Sat 08:47 Dhaka. Sat/Mon/Wed/Fri post plan: best seller of 30 days
  (or most viewed if no sales), a good review (if any), a second product, an offer day.
Tested inside a rolled-back block: CRO 2 shops, calendar 3 shops.
Undo: `select cron.unschedule('naira-shop-cro'); select cron.unschedule('zayan-shop-calendar');`
Left (needs mockup + owner OK): item 3, email/SMS campaign to past customers (MIRA writes, owner's yes before sending).
