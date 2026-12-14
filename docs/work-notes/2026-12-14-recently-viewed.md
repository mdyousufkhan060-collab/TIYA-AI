# 2026-12-14 · Recently viewed products (idea 7)

**Asked:** owner OK on mockup recently_viewed_products_mockup ("সরু, ছোট, ডানে-বামে সরানো যায়, ব্যানারের নিচে").
**Where:** every shop (demo + live): home page right under the main banner, and the bottom of a product page.
**What:** slim row of small cards (photo, name, price), newest first, max 12, swipe on phone, ‹ › on PC when more than 6.
Kept only on the customer's own phone (localStorage `rose_rv_<shop>`), no server, no cost. Open product, removed and
out-of-stock products are left out. Nothing shows before the first product view.
**Files:** public/demos/recent.js (new), store-app.js (3 one-line calls: see() in product(), row() in home() and product page end), store.html script tag + store-app.js?v=rv141958.
**Tested:** demo FashionHub: 3 products opened → home row with 3 cards under the banner; product page row without the open product.
**Security:** nothing leaves the phone.
**Undo:** remove the 3 lines + script tag.
