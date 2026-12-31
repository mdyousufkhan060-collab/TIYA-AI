# Dec 31 2026 15:20 · FIRST PRODUCTS card (owner OK)
What: a shop that has only the design's sample products shows its owner, on top of the shop admin: CHOOSE PHOTOS (up to 20 at once) → name + price each → PUT IN MY SHOP; and SEND ON WHATSAPP (01719188777, our team puts them in by hand). Goes away with the first own product.
Files: src/components/workspace/FirstProducts.tsx (+ test), one line in StorePanel.tsx, FirstShopCard.tsx step 2 goes to the card. No table or function changed; the old rules decide who may write (owner of that shop only).
Samples are hidden (active = false), never deleted: PRODUCTS › switch them on again. Stock starts at 10, as in the normal product form.
Undo: take the FirstProducts line out of StorePanel.tsx.
