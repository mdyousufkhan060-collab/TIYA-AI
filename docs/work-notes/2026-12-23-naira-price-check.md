# NAIRA · CHECK BEFORE CHANGE (Dec 23 2026)

What: in shop admin › 02 PRODUCTS › edit a product, typing a NEW regular price shows NAIRA's panel under PRICE AND STOCK:
purchase price, profit per piece old → new, pieces sold in the last 30 days, pieces/month needed for the same profit,
NAIRA's advice, and one button "অফার বানাও" that puts the old price into "Old price" (product then shows in OFFERS).
Nothing is saved until the owner presses SAVE as before.

Files
- NEW src/components/workspace/NairaPriceCheck.tsx (the whole feature)
- src/components/workspace/StorePanel.tsx: 1 import line + 1 line under the price inputs. Nothing else changed.

Data / security
- Reads store_orders (items, status, last 30 days) with the logged-in user's own session → existing RLS decides
  (only the shop owner/staff can read their orders). No new table, function or key. No AI call (no cost).
- Shows only when an existing product's price differs from the saved price.

Test: open any product, change the price → panel shows; put it back → panel hides.
Undo: remove the 2 lines in StorePanel.tsx (import + <NairaPriceCheck .../>) and delete the new file.
