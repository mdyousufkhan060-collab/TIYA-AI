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

## Update — first banner is the link picture (Dec 14 2026, owner: "প্রথম যে ব্যানারটা আপলোড দিবো ওই ব্যানারটাই যাবে")
- supabase/functions/og-plates v4: if the shop has a banner, its FIRST banner (banners[0].img) becomes the 1200×630 PNG.
  The whole banner is shown (fitted), the empty space above/below is the same banner dimmed. No banner → old name plate.
- Key = hash(banner,"b2"): a new first banner makes a new picture on the next hourly run (cron og-plates-hourly).
- If PNG > 550 KB it is drawn at 800×420 so WhatsApp still shows it.
- src/lib/shopNamePlate.ts ensureNamePlate() now does nothing (server makes it). api/shop.js: width/height meta removed.
- Test: open https://iyabd.com/ source → og:image = .../og-plate-<key>.png; paste the link in WhatsApp.
- Undo: deploy og-plates v2 (name plate only) and set seo.og_plate via one forced run.
- v5: WhatsApp skips pictures over ~300 KB (shows the old one) → banner drawn smaller (800/640/520 wide) until ≤ 280 KB. IYABD now 236 KB.
