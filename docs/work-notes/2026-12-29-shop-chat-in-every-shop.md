# Dec 29 2026 · The chat (voice + writing) in every shop
Owner 17:16, 17:19, 17:23, 17:26, 17:32, 17:35.
- Files: public/shopchat/ chat.js, chat.css, place.js (district / upazila as said), money.js (price in words), host-fashion.js (SILKZO), host-store.js + door-store.js (all store.html shops), public/fashion/chatdoor.js, demos/store-app.js (only the hook and one script line). Server: shop-talk, _shared/shopTalkBrain.ts, banglaMoney.ts.
- Key: only the shop's own owners' keys (original owner first, then a FULL ACCESS co-owner with his own Gmail and key). No key = the shop's own greeting, ready answers, 🎤 writes down what is said, order form by hand. Never another person's key.
- 17:53: MIRA's picture with a microphone on the button (all shops, SILKZO, demos), on the product page's bar and in the box's header, so people see they can order by voice.
- Demo shops: the box only says it is a demo; nothing goes to the server.
- Order: form opens first; name, mobile, house/road/village, upazila/thana, district; read back with price, delivery, total; sent only after the buyer's yes. The cart that was there before comes back afterwards.
- Prices: every tool answer carries price_say / total_say in full Bangla words; softer interruption (START_SENSITIVITY_LOW) so an echo does not cut her.
- Admin: UNPUBLISH asks first (StorePanel). SILKZO had been unpublished 17:33:49 by that button; published again.
- Test: a shop on its site, round button at the bottom right. Undo: git revert of this commit.
