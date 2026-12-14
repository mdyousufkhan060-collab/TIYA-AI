# 2026-12-14 · Mobile speed + accessibility (home page)

**Asked:** "মোবাইল একটা করে ফেলো" — make the site fast on mobile.

**Before → after (PageSpeed, mobile, myrosebd.com):** Performance 69 → **99**, Accessibility 82 → **96**, LCP 7.1 s → **1.1 s**, TBT 290 → 40 ms. Desktop LCP 0.4 s.

**Cause:** the slowest thing was the 2 demo-shop phones in the hero (FoodBazaar banner/name). They waited for `/demos/stores.js` to be fetched, then run, then a second React render; their Unsplash photos were also bigger than shown.

**What changed (no layout/colour change)**
- `src/main.tsx`: on "/" stores.js now starts as an async `<script data-rose-stores>` (was a preload link) so the data is ready for the first render. Public site pages allow pinch-zoom (viewport set at runtime); /app keeps no-zoom from index.html.
- `src/components/site/ShopPhoneRail.tsx`: reads ROSE_STORES at once if ready; loadStores waits for the main.tsx script (no second copy); preview photos smaller (banner 420→360, product 240→200) and q=55 (only in these preview phones; real shops unchanged); hero (aria-hidden) phone links tabIndex -1.
- `index.html`: preconnect images.unsplash.com.
- `VerifiedTick.tsx`: role="img" (aria-label allowed). `HomeV2.tsx` hero + `Landing.tsx` page section: role="main".

**Not changed (would change the look — needs mockup + owner OK):** colour contrast of the pink GET STARTED button and the demo phone text.

**Test:** myrosebd.com loads, 2 hero phones + 13 phones in the row show; only one stores.js script tag; /app viewport still has user-scalable=no; PageSpeed mobile.
**Security:** front-end only, no data/permissions touched.
**Undo:** revert commit 17248cf.

**Follow-up (owner OK on mockup):** header GET STARTED / OPEN ROSE button bg-pink-500 → bg-pink-600 (hover pink-500); white-text contrast 3.5 → 6.0. Undo: change it back in Landing.tsx.
