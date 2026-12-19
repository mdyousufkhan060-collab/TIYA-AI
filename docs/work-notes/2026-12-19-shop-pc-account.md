# Shop websites: PC look for ACCOUNT and the header links (Dec 19 2026)
The owner approved pc_account_mockup.

## On PC (1000 px and wider)
- **Account page:** two columns.
  - Left: the offer or profile card, then the menu list (History, Wishlist, Coupons, Addresses, Help, About, Share store, Policies).
  - Right: My orders, Sign in, Help center, Top questions.
  - New arrivals run full width at the bottom.
  - This is done with CSS floats on `.atop` and `.ag4`; everything else in the page gets a 358 px left margin.
- **Account inner pages** (settings, orders and the rest) are up to 900 px wide.
- **Phone bottom bar** (`#nav`) is hidden.
- **Header links:** `nav#pcnav` (Home · Categories · Offers · Account) sits after the shop name. `renderNav()` builds and highlights it.
- **Phones (under 1000 px):** unchanged.

## Files
- `public/demos/store.html`: CSS at the end of the first style block. Cache version bumped to inbox175.
- `public/demos/store-app.js`: the `#pcnav` block at the end of `renderNav()`.

## Test
Open any shop on PC, then go to Account. Check the two columns, that the bottom bar is gone, and that the links show in the header. On a phone, check the page still looks the same as before.

## Undo
Revert the commit.

## Update, 16:14 the same day (owner)
The 5-button bottom bar (Home · Categories · Offers · Cart · Account) must show on PC too, as before. Two changes:
- The `#nav` hide rule was removed.
- The header links (`#pcnav`) are hidden with `display: none`, so there are no duplicate buttons. They are still built in `renderNav()` but stay hidden.

The two-column Account page stays. Cache version bumped to inbox176.
