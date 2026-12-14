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

## New ad (PAUSED) — Dec 14 2026 22:00 (owner: "যেটা ভালো মনে হয় তুমি করো")
IYABD ad account 2131903534108985: duplicated "ROSE Shops Tour - Website Traffic - Dec 12" → campaign
"ROSE /shops page - Feed only - Dec 14", ad set "BD 20-50 - Business owners" ($2/day), ad "ROSE Shops Tour Video".
Changes: placements = Feeds + Search results only (removed Stories/Reels/Status, In-stream, Apps and sites = the cheap
accidental taps); URL = https://www.myrosebd.com/shops?utm_source=facebook&utm_campaign=shops_feed_dec14.
Published with the AD OFF → no spending until the owner turns it on (Ads Manager › Ads › toggle).
Page post on MY ROSE BD 21:53 (13-shop picture, link in first comment; page is out of monthly link quota → link not clickable).
