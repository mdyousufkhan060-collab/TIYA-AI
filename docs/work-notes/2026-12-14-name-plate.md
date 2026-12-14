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

**Fix 20:30 (owner screenshot: WhatsApp still showed only the logo):** the plate is now made on the SERVER for every
published shop — supabase/functions/og-plates (cron og-plates-hourly 41 * * * *, cron key only). This canvas build gives
an empty JPEG, so it saves PNG (~110–140 KB) and never an empty file (a first try saved 0-byte JPEGs for 2 minutes; the
seo fields were cleared at once and remade). api/shop.js og:image:type follows the file type. Same key as the browser
version, so the two never fight. Live: iyabd.com and shadsodai.com home links now carry the plate.
