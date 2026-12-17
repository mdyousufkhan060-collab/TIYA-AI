# Shops faster: pictures shrink by themselves (Dec 17 2026, owner: "ইমেজ যত বড় অটোমেটিকভাবে ছোট হয়… দোকান স্লো না হয়")

Measured shadsodai.com (Chrome, laptop): 1.1 MB in 46 files; PSI mobile score 58 (LCP 4.7 s), iyabd 90.
Found: first banner downloaded TWICE (server quick page w=1600 = 384 KB + app w=900 = 170 KB); payment/social logo
PNGs 10–48 KB each (badly compressed); linked (not uploaded) photos were never resized.

## What changed (every shop, demo + customer)
- `api/shop.js`: quick-page first banner asks w=900 (same address as the app's bimg → one download); linked photos go
  through `fitImg` (new `api/_imgfit.js`, not a serverless function — underscore file).
- NEW `public/demos/imgfit.js` (loaded before store-app.js): `window.__fit(url, w)` — own uploads (supabase.co) and
  the shop's own domain unchanged (already shrunk on upload since Dec 7/12); Unsplash → w ≤ asked, q=70, auto=format;
  Pexels → auto=compress, w; any other site → wsrv.nl (free resizer, WebP, w, no enlarging); if wsrv fails the
  original loads by itself (capture 'error' listener).
- `public/demos/store-app.js`: fullImg / bimg use `__fit` for http(s) links. store-app.js?v=cat169.
- `public/brand/*.png`, `public/brand/social/*.png`: palette PNGs (same look, compared side by side) 547 KB → 116 KB.
- `public/demos/stores.js` ROSE_LOGO: loading="lazy" decoding="async".
- Uploads already: 1200 px WebP ≤160 KB + 480 px small copy (StorePanel.tsx, shopThumbs.ts) — unchanged.

## Test
Chrome on shadsodai.com: performance resource list (no 1600 banner, logos small). Weekly speed-check (PSI_API_KEY set
by owner Dec 17) shows the score in shop_speed.

## Undo
Revert this commit (git revert); logos: git checkout HEAD~ -- public/brand.
