# MY ROSE FASHION, first version (Dec 28 2026, owner 16:48 + 16:53)
He asked: our own shop, dashboard stays as it is, thousands of products, retail + wholesale, name can change later, first page like the big sites.

## What it is
- A normal shop row (`stores.slug = my-rose-fashion`, template fashionhub, max 100,000 products) so orders, stock, courier, accounts, IMPORT and the shop admin work as they are.
- Owner row = his SECOND admin account, his first account is staff `full`. Do not move it to the first account: that account owns the MY ROSE BD Facebook business, and fb-webhook takes "the owner's shop" for MIRA, so MIRA on our page would start selling clothes.
- Shop front (own look): `public/fashion/` index.html, shop.css, theme.js, places.js, data.js (reads, cart, prices), shop.js (pages), order.js (checkout through store-shield + place_store_order_v5, my orders). Addresses /fashion and /shop/my-rose-fashion (vercel.json). noindex while the products are samples.
- Wholesale: product `specs._wp` (price) and `specs._wm` (from how many). `WholesaleBox.tsx` in the product form, only for this shop. DB trigger `a_wholesale_price` on store_orders works the price out again; every other shop's orders are untouched. Tested: 6 pieces 3,120, 5 pieces 3,495.
- Thousands of products: `src/lib/allProducts.ts` reads 1,000 at a time in the shop admin, 100 rows drawn, SHOW MORE. The shop front asks 24 at a time. Index `store_products_newest`.
- 36 sample products (specs._sample = 1, photos from the free photo site already used in the demos, no people). A line on the home page says so and disappears with them.
- No invented sold numbers, stars or vouchers.

## Undo
Remove the three vercel.json lines and public/fashion; `published = false` on the shop.

## 17:06, first screen like the big sites (his two screenshots: header and the "sample" line crossed out)
- Phone home: no header, the search bar lies on the banner; ☰, light/dark and the name stay on the other pages. PC keeps its header.
- Five banners with products on podiums and confetti, category icons and the three rooms: all pictures drawn by our own code (docs/work-notes/fashion-art/cloth.py = clothes, scene.py = banners) → public/fashion/art/*.webp. No outside picture, no AI cost. Canva credits were finished.
- The discount number in the banner is the biggest real one among the offers.

## 17:17, product page like his video (AliExpress recording)
- `public/fashion/product.js`: picture over the whole width (swipe, count), search and share lie on it and get a background on scrolling; offer box, retail / wholesale, size, promises, real reviews (store_reviews, approved only), same kind in a row, details, size chart, endless "আরো পছন্দের পণ্য", bar at the bottom: WhatsApp chat, cart, two buttons. Back-to-top arrow; category tabs stay under the search on the home page.
- Size chart = `specs._sc`, box "Size chart in inches" in WholesaleBox.tsx (one line a size: M 38 27). Shown only when written.
- Reviews are written from "আমার অর্ডার" after delivery (add_store_review_order), shown after the shop's OK. No made-up stars, sold numbers or delivery days.

## 17:35-17:36, round corners, account page, cart (his four pictures)
- The whole shop has round corners now (end of shop.css). This shop only: ROSE, myrosebd.com and the shop admin stay square.
- No footer. `account.js` = #/me: logo and name on top, where the orders are, looked at / liked / my address, offers, WhatsApp, call, and "আমাদের ঠিকানা ও যোগাযোগ". All details come from the shop admin: COMPANY INFO (name, logo, address, phones, mails, showrooms, licence) and POLICIES (about, delivery, return, privacy, terms). Empty boxes are not shown.
- Pages: #/orders (with filters), #/love, #/seen, #/addr, #/info. Liked, looked at and own address stay on the customer's phone.
- `cart.js` = choose what to order, total and button at the bottom, bin with a question, more products below. BUY NOW orders only that product.
- On a phone the cards stand like bricks (shop.js bricks()). basket.webp drawn by our own code.
