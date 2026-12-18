# Deep order check (Dec 18 2026, 23:20) — every test ran inside a rolled-back block, nothing real saved or sent

Checked OK: order + total + delivery, stock down, cancel puts stock back, owner alert + email, status new→confirmed→shipped→
delivered, no order without the ORDER SHIELD pass, wrong coupon refused, unknown product refused, draft shop (IYABD) refuses
orders, Unique fashion (trial) takes orders, tracking needs the right phone, a stranger can't change a shop's orders, owner can,
admin_trials_ending: anon refused, customer "Admin only".

Fixed:
1. Out of stock / more than stock could be ordered. RPC _order_stock_ok (no grants) called first in place_store_order_v5:
   "স্টকে নেই: …" / "…: মাত্র Nটি আছে…". store-app.js (?v=inbox172): + button and cart + stop at the stock, addCart caps it.
2. shopTool.ts (ROSE / ARIN voice): set_order_status, confirm-all, set_price, set_stock now say "done" only when a row really
   changed (.select('id')); an exact product name wins over similar names.
Undo: revert commit; restore place_store_order_v5 without the perform line.
