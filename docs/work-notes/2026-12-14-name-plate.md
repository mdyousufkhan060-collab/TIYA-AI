# 2026-12-14 · Shop link NAME PLATE

**Asked:** owner: when a shop link is shared, a name plate of the company should show (people fear tapping bare links). OK on mockup shop_link_name_plate_mockup.
**What:** 1200×630 JPEG: shop colour, logo tile, name, ✓ Verified shop (only if verified), tagline, top categories ·
Cash on delivery, address. Used as og:image for the shop HOME link (product links keep the product photo).
**Files:** src/lib/shopNamePlate.ts (new: draws on canvas, uploads store-media/<shop>/og-plate-<key>.jpg, saves
stores.seo.og_plate + og_plate_key; remade only when name/tagline/logo/colour/verified/categories/address change);
StorePanel.tsx one useEffect + import (runs when the shop admin opens; not in the demo); api/shop.js og:image line.
**Tested:** IYABD plate drawn from live data in Chrome (logo loads, no CORS block) — picture sent to owner.
**Left:** a shop's plate is made the first time its owner (or a staff with products right) opens the shop admin; until then the old picture (logo/banner) is used.
**Security:** written only by people who may upload to that shop's folder (store_folder_owner); public picture by design.
**Undo:** remove the og_plate line in api/shop.js (old picture comes back).
