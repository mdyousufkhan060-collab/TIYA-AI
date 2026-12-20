# Dec 20 2026 — Demo shops: more categories and products (owner 13:39)

Owner: FashionHub should also have three piece, saree, women's items…; every demo should show the full range of its kind.

- 14:00 update: the additions now sit at the END of public/demos/stores.js (moreitems.js removed), so every place that loads stores.js shows them: /mall, shop pages, the site home phone rail, ROSE admin design picker.
  stores.js (LOCKED) is untouched; the new file appends categories + products.
- FashionHub +7 categories / +22 products: Three Piece, Saree, Kurti & Tops, Borka & Abaya, Panjabi, Kids Wear, Shoes.
- Sotadari: Fish & Meat, Eggs & Dairy · ShopShotoi: Fashion, Kitchen, Baby Care · HomeNest: Beds, Lighting ·
  MediCare: Baby Care.
- Bangla category names: window.ROSE_CAT_BN, read by humanlook.js (one-line fallback edit, v=3).
- Photos: Unsplash free photo ids taken from unsplash.com pages (no Unsplash+).
- Customers' own shops: unchanged — owners add any category/product in Website Admin › CATEGORIES / PRODUCTS.

Next round (not done yet): GadgetZone, NoorIslamic, BoiGhor, CakeHouse, DapperClub, FoodBazaar, GlowBeauty, ByteBuild,
Tour, PrintPack.
Undo: delete the block after the "Dec 20 2026 13:39" comment at the end of stores.js.

## 14:10 update (owner 13:49 / 13:50)
- Mixed: in stores.js `mix()` puts old and new products turn by turn (new ones one per category in turn), so the shop
  home's first 8 cards show T-shirts AND three piece, saree, kurti, abaya… `__oldIdx` tells humanlook.js where each old
  product moved; `__hlMore` adds 6 new items (three piece, katan saree, kurti, abaya, panjabi, sunglasses) to the big
  "সবচেয়ে বেশি বিক্রি" rows. humanlook.js reads both (v=4).
- FashionHub + Accessories (চশমা ও মানিব্যাগ): sunglasses ×2, wallet, card holder (photos from DapperClub).
- Several photos per product already exist for every shop owner: Website Admin › PRODUCTS › a product › ADD PHOTOS
  (up to 8, ★ = main photo) — nothing new needed.

## 14:20 update (owner 13:56: "মানুষের ছবি কেন… খুব সুন্দরভাবে বুঝা যায় এমন")
- Every new photo with a person was swapped for a clothes-only photo (mannequin, hanger, rack, folded fabric):
  three piece ×4 on mannequins, sarees as folded/stacked fabric, kurti on mannequin/hangers, abaya/borka as gown on
  mannequin, panjabi on hanger, kids clothes in closet/basket, onesies. Names changed to match the photos. ShopShotoi
  Fashion uses the same photos. A check confirmed none of the person-photo ids are left.
