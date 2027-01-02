# MY ROSE FASHION (new project)
Updated Dec 28 2026.

## Checked
- [x] Plan of 29 points read (Dec 28 16:38)

## Left
- [ ] His answers: whose stock, who delivers, who gets the COD money, first products
- [ ] Mockup: shop front, taking products, main dashboard; nothing built before his OK
- [ ] No outside product or photo without its owner's yes

## Plan told to him (Dec 28 2026), nothing built
- All our shops live in ONE database (10 shops, 175 products, 1 order today): a taken product is a LINK to the one master product, not a copy. So no API token, webhook or sync engine is needed between our own shops; one stock number for all. API only later, for websites that are not ours.
- Already there: store_orders, store_customers, store_courier_keys, store_shield, store_staff, store_expenses, store_visits, store_plans, coupons, IMPORT, main admin Customers / Shops / Orders.
- New: 1) own shop front, own design (order of things like the big marketplaces, no copied look) 2) TAKE PRODUCTS in the shop admin (all / category / picked, own selling price above our price) 3) one stock with reserve at order, back at cancel 4) ledger: our price, seller's profit, courier, return 5) FASHION NETWORK dashboard in the main admin.
- Steps: A front + products + TAKE PRODUCTS · B orders + stock + courier · C seller's profit and pay-out · D the rest of the 29 points, after real sales.
- Suggested rules: stock ours or the supplier's by contract; we pack and send; COD comes to us; seller's profit after delivery, weekly; return cost rule written before start; test with 20-30 products and 2-3 shops.

## His words Dec 28 16:41 and 16:43
- Only for shop owners who WANT our products; a button in their shop admin. Others: nothing changes.
- The shop sells under the OWNER'S name and domain, never under ours. Product names are ours.
- A shop code connects the shop to us (support_code "RS-…" already exists and opens any shop in the main admin: use it, no second code). All connected shops in one dashboard: today's sales, orders, etc.
- MY PROFIT: he writes one amount (200) → it is added to EVERY product by itself (300 → 500, 500 → 700); when our price changes his price follows. He runs the ads and everything else himself.
- Mockups sent 16:5x: Fashion-1-Customer, Fashion-2-Shop-Owner, Fashion-3-Our-Dashboard (script /home/claude/fashmock/m.py; garments drawn by code). Waits for his OK.
- [ ] Still open: whose stock, who packs and sends, who gets the COD money, who pays a return

## Built Dec 28 2026 (first version, note 2026-12-28-my-rose-fashion-first-version.md)
- [x] Shop front /fashion: moving banners, category row, offers, wholesale room, sizes, endless list, product, cart, checkout, my orders; phone, PC, light, dark (looked at locally with stand-in pictures)
- [x] Retail + wholesale price, checked by the database
- [x] Up to 100,000 products; admin list reads page by page
- [ ] Look at the live page with the real photos on a phone and a PC
- [ ] One real test order by him, then see it in the dashboard
- [ ] Real products in, the 36 samples out (his word), then take noindex out and tell Google
- [ ] Picture storage: count the cost before thousands of photos go up
- [x] Dec 30 done, over 1,000 products: ADD ORDER, landing pages, coupons and the dashboard's product counts still read only the first 1,000
- [x] SELL OUR PRODUCTS button + MY PROFIT, network dashboard (all shops in one place)
- [ ] Final name, logo, own domain
- [x] First screen like the big sites (Dec 28 17:06): search on the banner, five podium banners, own category icons, no header on the phone home
- [x] Category pictures in the database point to /fashion/art/c-*.webp once that page is live
- [x] Product page like the big shops (Dec 28 17:17): product.js, size chart box, reviews after delivery
- [ ] Several pictures and colours for one product: today one option list (size or colour) and one row of pictures
- [x] Search box with round corners (Dec 28 17:35), then the whole shop round (17:36)
- [x] Account page with our own details from COMPANY INFO, new cart, no footer (Dec 28 17:36)
- [ ] Page links (Facebook, Instagram …) on the account page: show by themselves when `stores.social` is filled; the admin has no box for them yet
- [x] Settings page (gear on the account page), whole shop Bangla / English, login (Google, new account, password, link by mail) with our existing sign-in system (Dec 28 17:45, 17:47)
- [x] Real product photos in the category tiles, banners and account cards, no drawn clothes there (Dec 28 17:49); a new category picture = the category's logo in the shop admin
- [ ] He signs in once with Gmail on his phone and checks that he comes back to the account page
- [ ] Sample MRF-0002 (black T-shirt) is hidden: words of another faith are printed on it
- [ ] English name and details of real products: two boxes in the product form; without them the Bangla name shows

## Dec 28 2026 18:10 (note 2026-12-28-my-rose-fashion-network.md)
- [x] Seen only by us: table store_hidden; we open it with Google (admin Gmail or staff of the shop); everybody else sees "opening soon"
- [x] Fast: one file (scripts/fashion-pack.mjs), one question for the first screen (fashion_start), last screen kept on the phone, product page stands at once, BACK returns to the same place
- [x] Smaller text on every page
- [x] 26 main categories and 129 under them ("বাংলা | English"); the shop's menu follows shop admin › Products › Categories
- [x] Reviews with up to 2 photos, only by a buyer, shown after REVIEWS › approve
- [x] FASHION NETWORK (Shops, Retail, Owners, CLEAR, whole year) and SELL OUR PRODUCTS: live since Dec 28 19:4x, database part in and tested
- [x] Main Gmail (owner number 1) written Dec 28 22:4x, see below
- [ ] Before the first real shop joins: store-courier must refuse a parcel that we send (order in fashion_orders, not mixed); the sticker must show the shop's name, not ours; the shop's product counter in the admin must not count our products
- [ ] His answers: who pays the courier when a parcel comes back; which day the profit is paid


## Dec 28 2026 19:35, 19:38
- [x] The five foot buttons (Home, Categories, Offers, Cart, Account) stand on laptops too; from 1500 px the whole shop grows with the screen (`body{zoom}` at the end of shop.css)
- [x] MAIN Gmail: he gave the address in the chat; it is written in FASHION NETWORK › Owners by an admin login (it never logged in to ROSE yet, it must come in once with Continue with Google)
- [ ] Look at both pages on his own laptop after he signs in there (his Chrome was not signed in)
- [x] 19:42: open for everybody (row in store_hidden taken out by his word); all 35 products still say they are samples; Google still kept out (noindex) until real products are in. Close again: FASHION NETWORK, switch at the top
- [x] Chrome no longer translates the shop by itself (own বাংলা / English in Settings)

## Dec 28 2026 19:45 to 19:48
- [x] Laptop = the phone's shop, 100 %: search on the banner, no ☰, no name (the name stands in the account), no side lists, strip, two rows of categories, product page with Chat · Cart · Add · Buy at the foot. How: every `@media(max-width:760px)` in shop.css became `@media all`; the last block (min-width:761px) only gives more room. A change for phones is now a change for laptops too.
- [x] Reviews in the order of the other shops: mark, bars 5 to 1, write one (stars, words, 2 photos), the list, "সব মতামত দেখুন"; the shop approves them in the admin › Products › REVIEWS
- [x] Size chart by itself (public/fashion/sizes.js): S M L, 30 32 (waist), 39 40 (foot), 52 54 (borka), 2-3Y (kids); a chart written by hand wins; the page says "usual measures"
- [x] Categories page: products of the category under the pictures, no empty room; "same kind" takes from the main category when there are few
- [x] Short link of the admin: myrosebd.com/fashion-admin

## Dec 28 2026 19:56
- [x] Colours as pictures on the product page (public/fashion/colours.js), pictures in a column beside the big one on laptops; the order says "L · নীল"; the cart shows the picture of that colour. In the admin: product form › Colours: name under its picture (ColourBox.tsx, specs._col)
- [x] Size chart: shoulder, chest, length, sleeve, red and yellow head. Written by hand: 4 numbers = shoulder chest length sleeve
- [x] DB `_opt_extra` finds the extra price of the size also in "size · colour" (migration opt_extra_colour)
- [ ] One stock number for all colours of a product (no stock per colour yet)
- [x] Partner shop front shows the colours too (pdp2.js)

## Dec 28 2026 20:58
- [x] Payment as in our other shops (public/fashion/pay.js): cash, bKash, Nagad, Rocket, bank; number with copy, Send Money / Payment / Cash Out by its type, TrxID, screenshot (private, pay-proofs), "checking" after the order. A way shows only when its number is in the admin
- [ ] His numbers for this shop: admin › ACCOUNTS › PAYMENT NUMBERS (empty now, so only cash shows). Never take the family number by itself
- [ ] Card (SSLCommerz) not in this shop front: needs a merchant account first

## Dec 28 2026 21:05
- [x] ADMIN APP: the same shop admin app as every shop (public/shop-admin.html + api/admin-manifest.js, both unchanged). Short link: myrosebd.com/fashion-app → INSTALL. Name under the icon = MY ROSE FASHION, opens this shop's admin only after the owner's / staff's own Gmail
- [ ] He installs it on his phone and says it opens

## Dec 28 2026 22:32
- [x] The admin app showed "MY STORE, choose a design": he was logged in with his MAIN Gmail, which was not yet an owner of this shop. It is now (fashion_owners main + store_staff full), tested as that Gmail: opens this shop, FASHION NETWORK, can save payment numbers
- [x] PAYMENT NUMBERS also for the main Gmail (useFashionMain.ts); the other owners do not see it
- [x] The first admin account's staff row is 'manager' now (it is a ROSE admin, so it keeps every right). Undo: set it back to 'full'
- [x] (applied Dec 28 23:2x) MUST before a second owner is added: index store_staff_one_full lets one 'full' per shop. Migration fashion_many_owners (same index with `and store_id <> MY ROSE FASHION`) was cancelled by itself (the question could not be shown); ask again when he writes. Until then ADD OWNER gives an error
- [x] A Gmail that is not of the shop sees one clear card (WrongGmail.tsx)

## Dec 28 2026 22:42, 22:44
- [x] Admin home for the owners of this shop: the same top as every shop (greeting, name, address, 6 banners, INSTALL ADMIN APP, OPEN ROSE); address = myrosebd.com/fashion (StorePanel `ownLook`)
- [x] Order form as in our other shops (public/fashion/coform.js + upz.json): full name, mobile, full address are a must and never short; division, district, upazila, Gmail free; delivery, payment, summary with pictures
- [x] Laptop: the shirt drawing and its words stand on the left under the details, the size table on the right
- [ ] Coupon box (the server's coupon does not know the wholesale price yet)
- [x] 22:44: the product page of ALL shops (demos and customers) in this order: public/demos/pdp2.js, note 2026-12-28-shop-product-page.md

## Dec 28 2026 22:55 to 23:05
- [x] Admin app opens the shop admin on computers too, for every shop (note 2026-12-28-admin-app-opens-rose.md)
- [x] Laptop: no empty room above "মাপ নেবেন যেভাবে", big size table; phone: drawing and words above the table
- [x] Payment like the other shops' picture: six tiles with logos, summary on the right on laptops; a way without a number says "শীঘ্রই আসছে" and cannot be chosen
- [ ] The address in the admin's ☰ (my-rose-fashion.myrosebd.com) opens the ordinary shop front, not /fashion

## Dec 28 2026 23:04
- [x] Product page: short description under the name, long one with "আরো পড়ুন", and "ডেলিভারি, ফেরত ও শর্ত" (public/fashion/terms.js); the same in every shop (pdp2.js part 6). Only what the shop has set is promised (charges, return days, ways to pay, warranty)
- [ ] His answer: return days of MY ROSE FASHION (admin has none, so the page says only: wrong or damaged → tell us)

## Dec 28 2026 23:07
- [x] FASHION NETWORK › Shops: a card for every shop (logo, name, Gmail, phone, address, website, today, to send, sales, to pay) and "Open dashboard"; its own dashboard has the same block with owner's name and last login (FashionShopCards.tsx, fashion-cards.css, database function fashion_people, only our owners). Numbers renew every 30 s
- [x] fashion_people tested as the main Gmail with a rolled-back shop; anon refused; walls and shop checks ok

## Dec 28 2026 23:17 to 23:29 (note 2026-12-28-fashion-reseller.md)
- [x] Add a shop by name, Gmail, website or code; own bar under Dashboard
- [x] Open the whole admin of a partner shop from its card
- [x] Reseller flow: partner confirms and presses SEND, then the order is ours; only our courier
- [x] Every week and every day of a shop, never wiped
- [x] Team bar: four owners, number 1 cannot be removed
- [ ] Staff places (manager, moderator, support): apply supabase/migrations/20261228_fashion_team.sql
- [ ] Connect our courier (Orders › Delivery & Courier), then sent orders are booked by themselves

## Dec 28 2026 23:40 to 23:54
- [x] "Your size" bar off the home and category pages; no empty room over All products
- [x] Size table low and wide, big drawing on top; numbers follow the language
- [x] Everybody starts in English; Bangla by the visitor's own choice (button beside the search); product names in English word by word (public/fashion/names.js)
- [x] Offers of 10% and more change one after another in the middle of the bottom bar (offertab.js)
- [x] Shop admin in Bangla or English, button beside the moon, every shop (adminLang.ts, lang/adminBn.ts, lang/adminEn.ts); MY ROSE FASHION starts in English, other shops as before until somebody chooses
- [x] Reviews as cards in every shop (review text left, photos right, "with photos"); product.js, pdp2.js v4
- [x] Our own shop shows no trial days and no Upgrade
- [ ] Shop name was changed to "FASHION" in the admin on Dec 28 23:35: ask if he wants that
- [ ] Forms and pop-ups of the admin that open only with data may still have an English line in Bangla: add it to lang/adminBn.ts
- [ ] RETURNS for every shop (23:54): design sent (Return-System-Design.jpg). Only after Google login, own delivered order, inside the shop's return days; the courier fetches it. Checked Dec 29: Steadfast's API return request is only for a parcel not yet delivered (it refuses a delivered one); Pathao has Reverse Delivery in its merchant panel; RedX nothing found. So a return AFTER delivery needs one press by us in the courier's panel; ROSE can prepare everything. Waits for his OK and: who pays the return courier, automatic for all shops or only ours

## Dec 28 23:58 to Dec 29 00:04
- [x] SHOP DETAILS: SAVE lost the first tap because the SHOWROOM box folded on touch and moved the button (every shop had this); now it folds after the tap. Ticks in saved boxes, "✓ SAVED" on the button, the name on top changes at once, nothing stands over the Gmail (SavedTick.tsx)
- [x] My details opens the shop that is open (before: always the owner's first shop, wrong for owners of several shops)
- [ ] Staff places of Team: he may run supabase/migrations/20261228_fashion_team.sql himself in Supabase (question cannot be shown, four times)
- [ ] Trade licence box holds "Dhaka": he should put the number or clear it
- [ ] Bar name Fashion Network: maybe "Reseller Shops", ask
- [x] Add Shop: the button always stands beside the box (00:08); the shop's Gmail is covered until the eye is tapped
- [ ] Vercel (free, 100 uploads a day) refused the uploads after 00:07 on Dec 29 ("Deployment rate limited"). Everything is on GitHub main; push again (empty commit) until the state is success, then look at SHOP DETAILS and Add Shop live

## Dec 29 2026 00:14 to 00:30 (note 2026-12-29-returns-reseller-save.md)
- [x] RETURNS in every shop: customer side public/demos/returns.js, admin Orders › Returns (StoreReturns.tsx), migration 20261229_store_returns.sql
- [x] RESELLER bar only when our products are in the shop (ResellerStart.tsx); "Add All Products" card on Products of a connected shop, "Give All Products" on its page in Fashion Network
- [x] Every SAVE button of the whole app: orange, then green ✓ SAVED or red NOT SAVED from the real answer (src/utils/saveFeel.ts)
- [x] Blue tick for MY ROSE FASHION and IYABD (stores.verified = true, no paper on file, so the text says "Verified by MY ROSE BD")
- [x] My orders: the row of buttons (New, Packed, Shipped …) was hidden since the offer picture took the same css name; fixed
- [ ] After delivery the courier must be told in its own panel (Pathao: Deliveries › More › Reverse Delivery); no shop has written its return days yet, 7 are used
- [x] Everything of Dec 29 is live since 00:41 (Vercel takes uploads again): SAVE, Add Shop, returns, RESELLER, tick (checked on myrosebd.com/fashion, /demos and iyabd.com)
- [x] Whole lock check 00:40: a visitor and a stranger with a login can read only public pages' tables; `_walls_check` {} and `_new_shop_check` ok; key tables closed twice (20261229_key_tables_second_lock.sql)

## Dec 29 2026, 12:12
- [x] silkzo.com points to our site, own front on the root address, Google login comes back to the shop (see 2026-12-29-silkzo-and-team-mail.md)
- [x] manager / moderator / support places are in the database
- [x] team mail switched ON, Dec 29 12:41 (his yes to the text)
- [x] Gmail silkzo.official, name settled as Silkzo, his own logos and three banners are in
- [ ] real products in, then take noindex off

## Dec 29 2026, 13:05 checked
- [x] Add Shop by Gmail (main owner) and by RS code (every owner): all 10 shops found and connected in a rolled-back test; wrong code refused; real products go into the shop at once and later ones by themselves; the 36 sample products never go out
- [ ] no shop is connected yet; real products first

## Facebook, YouTube, TikTok (Dec 29 2026, 13:05)
- [x] Facebook Page "Silkzo" (Clothing brand, Business) opened inside his own account: facebook.com/profile.php?id=61598335705356, page id 1609747632214797; website, Gmail and bio are in
- [x] profile picture and first cover are on the Page (13:23); new cover with clothes given (Downloads > Silkzo > Silkzo-Facebook-Cover-Clothes), he puts it on
- [x] phone 01671060679 on the Page (his word 13:32: his own number for now, will be changed later); hours Always open, bio: retail 24 hours, wholesale 9 AM to 8 PM (13:33)
- [x] first post is out on the Page (15:03): his text, picture Silkzo-Post-1, AI label on
- [x] short address facebook.com/silkzo.official; About: address = the trade licence one, 31/2 Dakshin Janatabag, Rais Nagar, Kadamtali, Dhaka 1236 (his word 13:36; the shop on silkzo.com has the same address since 13:40, his word: one address everywhere), Delivery, Bangla + English; the link is in the shop's SOCIAL (Account page)
- [ ] Page button stays "Send message" while the shop has only sample products; then change to Buy now > silkzo.com
- [x] YouTube channel open: youtube.com/@silkzo.official (UCdu7NUEcWFlbta1YxD_f_6Q), logo, description, 2 links, contact mail published 13:49
- [x] YouTube banner and video watermark (Silkzo-Video-Logo, entire video) published 14:47
- [x] TikTok ID: tiktok.com/@silkzobd (Jan 1 2027), link in the shop; ad account 7725719976547745793 (USD). Pixel DCRKE33C77UD6RBK1AR0 in the shop. token in, TikTok gets visits (13:58). [ ] link the ID to the ad account
- [x] hang tag print file docs/brand/silkzo (50 x 95 mm, CMYK, no ®, empty size/price box); barcode later
- [x] Reseller video made (39 s, 9:16, music + text, no voice): Downloads > Silkzo > Silkzo-Reseller-Video.mp4; source docs/brand/silkzo/reseller-video (cut.py cuts the clothes from the banners, scene times = T[] in scenes.js)
- [x] his word 14:43/14:46: schedule both. YouTube Short scheduled for Dec 29 20:00 (GMT+6): youtube.com/shorts/n4J6EgsFno4 (AI use = Yes, not made for kids)
- [x] Facebook reel scheduled in Business Suite for Dec 29 8:00 PM (15:00), same caption
- [x] Dec 29 20:55: the Short is public since 20:00 (seen in the browser). [ ] The Facebook reel not seen (the built-in browser is signed out of Facebook)
- [ ] look at 20:10 that both are out
- [x] Chat box with MIRA, writing and voice (Dec 29 17:20)
- [ ] SILKZO's own Gemini key (now the main owner's free key is used)
- [x] Dec 30 11:02: MIRA's spare words taken out · [ ] his test
- [x] Dec 30: MIRA button opens with one press (slip, glide, slow net) · [ ] his test on his phone

## Jan 2 2027 20:21
- [x] Demo of the whole reseller way shown to him
- [x] Join by himself with the silkzo.com link in IMPORT (his yes 20:28; note 2027-01-02-silkzo-join-by-link.md)
- [ ] Return rule: his words are in that note; his answer on the small additions, then write it in the shop's terms
