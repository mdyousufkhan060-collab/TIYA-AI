# Product page of every shop in MY ROSE FASHION's order (owner, Dec 28 2026 22:44)
What: demo shops and customers' shops, phone and computer: pictures in a column beside the big one, colours by picture, sizes, "know before you buy",
reviews (mark left, words right), same kind (6 in a row on a computer), details + drawing left / size table right, Chat · Cart · Add · Buy at the foot.
Kept: every shop's own colour, logo and top bar, square corners, its texts, return rule, questions, verified badge, videos.
Files: public/demos/pdp2.js (new; it only moves what store-app.js drew), 4 small lines in store-app.js (optX, full(), run, route), store.html (2 script tags),
ColourBox now in every shop's product form when a product has 2+ pictures (StorePanel). Size table from public/fashion/sizes.js (usual measures, says so).
Order text "XL · নীল"; the price of the size is still found (optX here, _opt_extra in the database).
Undo: take the pdp2.js script tag out of store.html; the old page stands again.
Test: /home/claude/fashtest/shop.cjs (demo shops at 390 and 1440).
