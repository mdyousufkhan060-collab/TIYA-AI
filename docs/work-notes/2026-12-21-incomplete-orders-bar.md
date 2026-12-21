# 3.2 INCOMPLETE ORDERS (Dec 21 2026, owner)

What: customers who typed name / mobile / e-mail at checkout but left without Confirm get their own bar
03 Orders › 3.2 Incomplete orders (right under 3.1 All orders). Same in demo shops, customers' admin and ROSE.

Files
- src/components/workspace/IncompleteOrders.tsx (new): list (All/Today/7/30 days, 📞 CALL), tap a name → details
  (name, mobile + CALL NOW + WhatsApp, login Gmail, e-mail, address, district, what they wanted, total),
  MARK CONTACTED (→ CONTACTED ✓ + time), ＋ CREATE ORDER (AddOrderForm filled in; saved order is in All orders and the
  draft is removed). Phone/browser back: form → details → list (backStack.ts).
- AddOrderForm.tsx: optional `prefill` prop (fills customer + products found by name).
- StorePanel.tsx: tab 'incomplete', bar after ORDERS, g_orders keys, SUB_NAME, count tag (useIncompleteCount).
- OrdersBoard.tsx: old ⏳ INCOMPLETE chip removed (no double button).
- DemoAdminPage.tsx: 4 sample drafts + draft_mark_contacted in memory.
- public/demos/store-app.js: also sends p_email and the customer's sign-in (server reads the login Gmail); falls back to the old call.
- ROSE knowledge: websiteGuides.ts, roseFiles/storeBuilder.ts, shopTool.ts text.
- DB: supabase/migrations/20261221_incomplete_orders_v2.sql — columns email, gmail, contacted_at; save_checkout_draft(+p_email,
  gmail from auth.jwt()); draft_mark_contacted(p_id, p_on) (owner or orders_write staff only). Drafts still removed by the
  existing store_draft_done trigger when that phone orders.

Security: read = existing RLS (owner / orders_read staff / admin). Mark contacted = security definer with owner/orders_write
check, changes only contacted_at. Gmail never trusted from the browser.

Test: demo admin /demo-admin/foodbazaar → ☰ → 03 Orders → 3.2 Incomplete orders.
Undo: revert the commit; drop function draft_mark_contacted; columns can stay.
