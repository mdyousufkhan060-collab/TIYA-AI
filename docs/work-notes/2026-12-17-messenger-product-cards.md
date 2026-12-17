# Messenger product cards + free answers (Dec 17 2026)

Owner asked (Dec 16): a Messenger product list like the WhatsApp one, ready for when Meta gives permission.

## What changed
- NEW `supabase/functions/_shared/msgrProducts.ts`
  - `wantsList(text)`: the customer asks to SEE products ("শাড়ি দেখান", "কি কি আছে", "collection dekhan", "show me hoodies").
  - `productCards(db, ownerId, text)`: up to 10 swipe cards (Messenger generic template) from the page owner's shop
    (`stores` → `store_products`, active, with a picture). Card = picture, name, price in Bangla digits (old price,
    "এখন স্টকে নেই"), buttons "অর্ডার করুন" (product page `#p/<id>`) and "দোকান দেখুন". No match → shows the shop's
    first products with "ঠিক ওই নামে পাইনি". Real prices only.
  - `sendCards`: one intro text line, then the cards.
  - `shopFacts`: the same FreeShop facts the website chat uses (delivery, payment, return, products).
- `fb-webhook/index.ts` (onMessage, after the MY ROSE BD designs step, before MIRA/AI):
  1. product cards when `wantsList`, 2. `freeAnswer` (from `_shared/freeAnswers.ts`) for common questions,
  fresh = no reply to this person in 30 min. Both free, logged in `business_messages` as `auto_replied`.
  Skipped for MY ROSE BD's own page (it sells websites → designs picker).

## Status
In the repo, NOT deployed. fb-webhook goes live together with the designs picker when Meta gives `pages_messaging`.
Deploy = MCP deploy_edge_function fb-webhook with ALL its _shared files (verify_jwt false as before), then
get_edge_function and compare every file.

## Test (after deploy)
Message a shop's Page: "কি কি আছে" → cards; "ডেলিভারি চার্জ কত" → free answer; a hard question → MIRA.

## Undo
Remove the two blocks marked "Dec 17 2026" in onMessage and the two import lines; delete msgrProducts.ts.
