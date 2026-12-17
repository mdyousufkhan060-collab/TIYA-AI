# Product card Save + COD + soft button; lighter DEMO strip (Dec 17 2026, owner OK on mockups)

- `public/demos/store-app.js` card2(): after the price → `<span class="sv2">Save ৳X</span>` (only when old > price) and
  `<div class="cod2">💵 Cash on delivery</div>` (hidden when the shop's pay_numbers.off_cod === '1'). Button text unchanged.
- `public/demos/store.html` CSS: `.look2 .btn2` soft (10% tint of the shop colour, colour text, 1.5px border, no
  uppercase); `.sv2`, `.cod2`; `.demo` strip light grey, 10.5px, thin outline "See admin" (demo shops only).
  Dark mode keeps its own .btn2 rule. store-app.js?v=cat168.
- Every shop (demo + customer) for the card; the strip exists only on demo shops.
- Test: /demos/store.html?s=sotadari#/all on a phone; a live shop (iyabd.com) card shows Save + COD.
- Undo: remove the two lines in card2 and restore the old `.look2 .btn2` / `.demo` CSS (git show HEAD~ for the old text).
