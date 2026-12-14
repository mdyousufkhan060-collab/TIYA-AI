# /shops — all demo shops page for Facebook ads — Dec 14 2026 21:50

Owner OK (mockup all_shops_ad_landing_mockup): "সবগুলো দোকান যেন দেখা যায়… আকর্ষণীয়".
- `public/shops/index.html` (static, fast in the Facebook app): header ☰ + logo + MY ROSE BD; Bangla hero; the 13 demo
  shops from /demos/stores.js as phone screens that slide by themselves (touch = stop 8 s) + 2-column cards; 4 points;
  fixed bottom bar WHATSAPP (wa.me/8801719188777 with a Bangla text) · GET FREE STORE (/start, keeps ?fbclid/utm).
- Logs site_visit_log events view / shop_open / wa / start (path /shops) and Meta Pixel PageView + ViewContent/Contact/Lead.
  Note: site_visit_log keeps ONE row per visitor per event per 30 min (any path) — so a 2nd page view within 30 min is not
  counted; use the event names to see the funnel.
- `vercel.json`: /shops and /shops/ → /shops/index.html. /demos unchanged.
Test: live page on phone width (screenshot shops-page-live.jpg), 13 phones/cards, view logged.
Undo: delete public/shops and the two rewrites.
