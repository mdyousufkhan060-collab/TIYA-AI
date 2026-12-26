# The end of shop pages stayed under the bottom bar (Dec 26 2026 17:59)
- Found: since Dec 3 shopfoot.js keeps only 14 px under the page, because the footer has its own room. But every page except home hides the footer, so the last 50 px (Write a review, the last row's Add to cart, Checkout) could never be scrolled above the bar. All shops, phone and PC.
- Fix: store-app.js puts body.nofoot on every page without the footer; shopfoot.js gives those pages 112 px (phone) / 136 px (PC).
- Other products under a product (same category first, then other categories) were already there and work from the 2nd product on. RH Fashion has ONE product with 3 photos in the database, so nothing can stand under it.
- Test: a real shop page with 1, 2, 3 and 14 products, 11 pages, 412 and 1366 px: nothing hidden. Undo: revert the commit.
