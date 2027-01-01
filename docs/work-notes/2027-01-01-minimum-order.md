# MINIMUM ORDER + empty categories (owner Jan 1 20:37)
Where: shop admin › 2.1 Add / upload products › EDIT › 5 Inventory › Minimum order · Counted in · sizes · "can mix".
Files: src/components/workspace/MinOrder.tsx (form), public/demos/minorder.js (line on the product, note in the cart, no checkout below it), api/_shop_lite.js keeps the rule for big shops, trigger a_min_order on store_orders (_min_order_guard; orders typed by the shop itself are free).
Saved in store_products.specs: _min, _minUnit, _minFor, _minMix. No new column. Mixing is counted over products with the same number and unit.
Also: a real shop shows only categories that have a shown product (store-app.js after the product list). Demo shops as before.
Tested: 5 carts on a made-up shop, form in the demo admin. Undo: revert the commit, drop trigger a_min_order.
Seen, not touched: admin_add_store_order ignores the price of a size (50 g box = the 100 g price) when the shop types an order itself.
