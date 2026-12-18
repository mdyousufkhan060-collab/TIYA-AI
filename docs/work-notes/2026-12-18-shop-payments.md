# Shop admin › PAYMENTS (Dec 18 2026, owner OK)

- `src/components/workspace/ShopMoney.tsx` (new). `StorePanel.tsx` PaymentsTab now renders it; PaySetup (payment numbers) opens from its PAYMENT NUMBERS bar.
- Data: `store_orders` of this shop, last 400 days (owner/staff RLS as in OrdersBoard). Money: bKash/Nagad/Rocket/Bank = paid_amount of `paid`/`partial` at paid_at; COD = delivered orders (total − advance) at updated_at; COD advance counted when paid. Cancelled ignored.
- CHECK THESE = orders with a TrxID and payment_status none/checking. ✓ PAID writes payment_status paid + paid_amount total (+ confirmed if new); ADVANCE writes partial + amount. Same columns `_store_match_payment` writes.
- Light/dark: reads `.adm-light` on `.rose-adm` (MutationObserver) and uses inline colours (the admin's light overrides use !important on Tailwind colour classes).
- PC: container ≥ 900px → 2 columns. Excel = CSV with BOM.
- Test: harness /home/claude/ctest with 60 mocked orders: light, dark, 1300px; card filter, statement.
- Undo: revert; PaymentsTab back to `<PaySetup …/>`.
