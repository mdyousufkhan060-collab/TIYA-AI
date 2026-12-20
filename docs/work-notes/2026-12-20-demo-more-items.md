# Dec 20 2026 — Demo shops: more categories and products (owner 13:39)

Owner: FashionHub should also have three piece, saree, women's items…; every demo should show the full range of its kind.

- New `public/demos/moreitems.js` (loaded right after stores.js on mall/, shops/, demos/index, demos/store, demos/view).
  stores.js (LOCKED) is untouched; the new file appends categories + products.
- FashionHub +7 categories / +22 products: Three Piece, Saree, Kurti & Tops, Borka & Abaya, Panjabi, Kids Wear, Shoes.
- Sotadari: Fish & Meat, Eggs & Dairy · ShopShotoi: Fashion, Kitchen, Baby Care · HomeNest: Beds, Lighting ·
  MediCare: Baby Care.
- Bangla category names: window.ROSE_CAT_BN, read by humanlook.js (one-line fallback edit, v=3).
- Photos: Unsplash free photo ids taken from unsplash.com pages (no Unsplash+).
- Customers' own shops: unchanged — owners add any category/product in Website Admin › CATEGORIES / PRODUCTS.

Next round (not done yet): GadgetZone, NoorIslamic, BoiGhor, CakeHouse, DapperClub, FoodBazaar, GlowBeauty, ByteBuild,
Tour, PrintPack.
Undo: remove the moreitems.js script tags.
