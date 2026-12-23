# MIRA sells in the shop chat (Dec 23 2026, job 2)

What
- Shop website chat: after MIRA answers, real products named in the customer's words or MIRA's answer show as up to
  3 cards (picture, name, price + old price, size chips, ADD TO CART, ORDER NOW). ORDER NOW = add to cart + open the
  shop's own checkout (normal form, Order Shield, real prices). Out-of-stock products never show; a card shows once per visit.
- Cart reminder: customer back after 12 h+ with items still in the cart → chat opens once with MIRA's welcome-back line
  and those items as cards. Only on that phone (localStorage), at most once in 20 h. No SMS / message is sent.

Files
- NEW public/demos/mira-sell.js (the whole feature)
- public/demos/store-app.js: 1 line sets window.__miraHook + loads mira-sell.js (next to chatvoice.js);
  1 call `window.__miraSell.after(reply, text)` after a MIRA reply. Nothing else changed.
- public/demos/store.html: cache tag store-app.js?v=mira179.

Security: no server, table or key; reads only the shop's public product list already on the page. No cost.
Test: open a shop (or demo) chat, ask about a product by name → cards under the answer; ORDER NOW → checkout.
Undo: remove the two lines in store-app.js and the file.
