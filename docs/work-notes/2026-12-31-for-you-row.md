# Dec 31 2026 21:27 · "For You" row under the categories (every shop)
Owner's wish 21:24, demo picture shown, OK 21:27.
- public/demos/foryou.js (new, packed in shop-a.js). store-app.js: row after catTiles on the home, `see` next to the old one on the product page. "Recently viewed" is gone from the home only (stays on the product page and in the cart).
- Order: most opened by this customer, then the same categories, then biggest discount. New customer: discounted ones. No discount and nothing opened = no row. Max 12, out of stock left out.
- Safe: counts only on the customer's own phone, per shop; nothing sent or stored with us.
- Tested: new customer, after 6 opens (order right), dark, categories page, computer. No page errors.
- Undo: take 'demos/foryou' out of scripts/shop-pack.mjs and put the recent.js line back in store-app.js home(). Store update: none.
