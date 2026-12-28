# MY ROSE FASHION: hidden, fast, categories, reviews, network (Dec 28 2026, owner 18:10)
**Hidden:** `store_hidden` has the shop's id; `_public_store_ids()` leaves it out, so table rules give nothing to strangers. The page reads with the signed-in person's pass (data.js hd()). Open for all: FASHION NETWORK switch, or delete the row.
**Fast:** public/fashion/*.js are packed by scripts/fashion-pack.mjs into all.js / all.css in every build; edit the single files, never all.*. `fashion_start(slug)` = first screen. localStorage mrf_home2 = last answer. shop.js hold()/kept = pages kept for BACK.
**Reviews:** review.js → add_store_review (buyer by phone number, photos made small on the phone).
**Network (waits for the database):** fashion_shops, fashion_orders, fashion_payouts; a taken product = row in the shop's store_products with specs._src; triggers: _fashion_product_guard, _fashion_sync, _fashion_order_new, _fashion_order_guard, _fashion_order_move. Money: delivered + cash on delivery → his profit; customer paid the shop → he owes our price and the delivery; returned or cancelled → 0.
**Test:** /home/claude/fashtest/v.cjs, net/b.cjs. **Undo:** drop the five triggers, then the tables; the page: git revert.

## 18:45 part (owner): CLEAR, years, retail, owners
- UI ready: `FashionNetwork.tsx` (tabs Shops | Retail | Owners; in one shop: Ordered, We Sent, To Send, On the Way, Delivered, Returned; CLEAR in the purple box), `FashionYear.tsx` (12 months + the year's totals), `FashionRetail.tsx`, `FashionOwners.tsx`; the shop's own page got the tab Year. `Bars` in dash/MixHome.tsx has two optional words (`two`, `at`); the shop dashboard itself is unchanged.
- WAITS: `supabase/migrations/20261228_fashion_network.sql` is NOT in the database yet: the permission question could not be shown (18:23 no answer, 19:0x cancelled by itself). Send it only when he has written and is looking at the screen. Then test (rolled back), `_walls_check()`, `_new_shop_check()`, merge to main, push.
