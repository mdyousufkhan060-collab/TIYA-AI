# Human-made look for all 16 demo shops (Dec 17 2026 12:45, owner "Ok" after seeing FoodBazaar)

## What changed
- `public/demos/humanlook.js`: 15 new entries in H (fashionhub, sotadari, shopshotoi, homenest, medicare, printpack,
  glowbeauty, gadgetzone, noorislamic, boighor, cakehouse, tour, dapperclub, bytebuild, powertech), each with its
  own who-line, facts, "today's special" (product index), Bangla category names, 6 most-ordered items with short
  Bangla descriptions, 2 reviews, owner note. New per-shop words (default = FoodBazaar's): `allLabel`
  ("পুরো মেনু ›"), `rvTitle` ("যারা খেয়েছেন"), `moreTitle` ("আরও খাবার"), `btn` ("+ নিন"), `go` ("এখনই অর্ডার →").
  Tour uses "বুক করুন". MediCare shows only non-prescription items in the list.
- `public/demos/store.html`: humanlook.js?v=2.
- Only DEMO shops (store-app.js calls it when `!S.live`); a customer's shop never gets these sample texts.

## Test
Node render test with every shop's stores.js products: 6 items each, no undefined/NaN.
Live: myrosebd.com/demos/view.html?s=<key> for each key.

## Undo
Delete the 15 entries (FoodBazaar stays) and set v=1 back; the 5 optional fields can stay (defaults).
