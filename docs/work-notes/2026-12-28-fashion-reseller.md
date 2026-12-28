# MY ROSE FASHION: resellers send orders, team of seven, whole shop access (owner, Dec 28 2026 23:17 to 23:29)

## What changed
- ☰ › Fashion Network is its own bar under Dashboard. Add Shop finds a shop by name, Gmail, website, phone or RS code (FashionAddShop.tsx, `fashion_find`: only the main Gmail and ROSE admins may search).
- A card has Dashboard and Open admin. Open admin = the partner's whole admin ("full": all but staff and plan), for the owners of MY ROSE FASHION, only for shops added by the main Gmail or a ROSE admin (`fashion_shops.access`, `_fashion_open_ids`, `store_role`, `my_staff_stores`, `_my_staff_store_ids`). Paused shop or removed owner = access ends.
- Reseller flow: the partner's bar "Sell Our Products" › Send lists his new orders with our products (FashionSend.tsx). SEND (or Confirmed in Orders) makes the order in OUR orders, already confirmed. Before that we have nothing. (`fashion_to_send`, `fashion_send`, trigger zz_fashion_order_send)
- Only our courier: the partner cannot pack, ship or book our goods (`_fashion_order_guard`, `fashion_parcel` in store-courier). courier-arin books our confirmed orders by itself every 5 minutes as soon as a courier is connected in MY ROSE FASHION (courier_mode 'always'; no ROSE premium needed for this shop).
- Every week / last 7 days of a shop: FashionWeeks.tsx (`fashion_weeks`), also on the partner's own page. CLEAR never wipes it.
- Orders list shows the partner's name on such an order.
- Team bar (FashionTeam.tsx): 4 owners, manager, moderator, support.

## Waits
- supabase/migrations/20261228_fashion_team.sql is NOT applied: Supabase asked a question that could not be shown and it cancelled itself (three times). The page shows four owner places until then; the three staff places come when it is applied.

## Test
Rolled-back run as a real partner: nothing before SEND, own courier refused, SEND makes our order, shipped/delivered comes back to the partner, weeks count, strangers refused, password login gets no access. All 23 bars opened at 1440 and 390 px without an error.

## Undo
Drop trigger zz_fashion_order_send and take the first line out of `_fashion_order_new`; set `fashion_shops.access` to false.
