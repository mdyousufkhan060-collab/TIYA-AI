# Dec 29 2026 00:14 to 00:30: returns, RESELLER bar, SAVE colours, blue tick

**Owner's rules for returns (00:14):** the customer looks at the parcel while the delivery man waits; a problem = return, the shop pays the courier; size or colour not liked = the customer pays. The same in every shop.

## Returns
- Database: `supabase/migrations/20261229_store_returns.sql`. Table `store_returns` (nobody reads it directly). `my_returns`, `return_ask` (customer: signed in with Google or a mail link, his own delivered order, inside the days, a photo for wrong / damaged / not as shown, once per order, 5 a day), `store_returns_list`, `store_return_set` (shop: roles that may read / change orders). Days: the product's `return_days`, else the shop's, else 7. Fee: the order's delivery charge.
- "Product received" sets the order to returned, the stock comes back by the old trigger. A partner shop's parcel of our products goes to MY ROSE FASHION's list; the partner only sees it.
- Customer page: `public/demos/returns.js`, used by `store-app.js` (track page, account › Returns) and `fashion/order.js`. Guests do not see Returns.
- Admin: Orders › Returns (`StoreReturns.tsx`, `store-returns.css`).
- `store-courier`: the note to the courier begins with "Let the customer check the product before receiving."
- Undo: take the script line out of `store.html` and `fashion/index.html`, and the bar `returns` out of `StorePanel.tsx`.

## RESELLER
- `useReseller` (ResellerStart.tsx): linked = we added the shop; on = our products in it, or it sold some. A shop with only its own website sees nothing of it. A reseller can still connect a courier for its own goods; our goods go only through SEND.

## SAVE
- `src/utils/saveFeel.ts` watches the requests after a press on a button that begins with Save / Apply / সেভ. Nothing sent = no colour stays. Tested: ok, refused (403), nothing sent, `{error}` in a 200 answer.

## Tick
- `stores.verified` can be changed only by the main admin (trigger `store_guard_admin_fields`). Real shops blue (#1877f2), the demo example and MYROSEBD.COM stay rose red (locked Dec 13).

## Test
`/home/claude/fashtest`: ret.cjs, ret2.cjs, net/r2.cjs; database in a rolled-back transaction (stranger, guest, twice, no photo, before delivery: all refused).
