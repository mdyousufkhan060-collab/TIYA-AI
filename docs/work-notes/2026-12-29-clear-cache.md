# CLEAR CACHE in every shop's admin (owner 21:04, OK 21:06)
- Where: shop admin, first page, top, under UNPUBLISH / OPEN STORE. src/components/workspace/ClearCache.tsx, wired in StorePanel.tsx (owner and FULL ACCESS only).
- How: api/_clear_cache.js (reached through api/admin-manifest.js: a 13th server file is refused by our free Vercel plan) asks the database (store_clear_cache: that shop's owner / full access / main admin, once in 20 s), then throws away the saved pages with the tag "shop-<id>" (set in api/shop.js). Then the old files on this device. Nothing of the shop is deleted; the login stays.
- SILKZO's front page is a plain file that is always fresh; the button clears its saved product pages and the device.
- Tested: stranger refused, owner yes, twice = wait, other shop refused; dialog white and black. Not seen: a press on the real site (needs a signed-in owner).
- Undo: git revert; drop function store_clear_cache, table store_cache_clears.
