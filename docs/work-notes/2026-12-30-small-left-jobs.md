# Dec 30 2026 14:4x: small jobs from the open list
- More than 1,000 products: `productsOf()` in src/lib/allProducts.ts reads page by page. Used by ADD ORDER, order edit, landing pages, coupons, reviews, orders' pictures, dashboards, ACCOUNTS and ROSE's shop numbers.
- IMPORT: products that came in and are still OFF are remembered (src/lib/importLeft.ts, this browser only). Opening IMPORT again shows DONE with TURN ALL ON; IMPORT MORE starts a new one. Tested with a stand-in database.
- Shop chat arrow at 390 / 360 / 320 px: looked at, it is inside the screen. Nothing to change.
Undo: take the commit back.
