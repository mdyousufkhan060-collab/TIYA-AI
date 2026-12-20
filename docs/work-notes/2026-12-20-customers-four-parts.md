# Admin › 2.1 Customers: Business · Personal · Student · Shops (Dec 20 2026)

Owner OK 16:04 (customers_tabs_mockup_v2, "ওদের ভিতরেই রাখবে" = Shops part stays inside this page).
- `src/components/admin/CustomerTabs.tsx` (new): 4 count tiles on top; Shops = every Gmail with a shop, any user type.
  Personal / Student lists split into "✓ USING ROSE" (last_seen_at set) and "○ SIGNED UP · NOT OPENED YET".
  Chosen part kept in sessionStorage (back from a shop admin returns to it). No mode → Personal.
- `AdminCustomers.tsx`: tiles above search; list filtered by part (+ the old stage filter); each row square; a row with a
  shop gets a red ADMIN › that opens that shop's admin (same onOpenStore as before). Customer pages unchanged.
- Data: admin_customers() is admin-only and returns max 120 Gmails (27 now) — raise the limit when users grow.
Undo: revert the commit.

## 16:05 follow-up (owner)
- No "ADMIN" word on customer rows: the shop panel is the OWNER's; the main admin opens it with one button (no owner
  password — StorePanel forceStoreId as before).
- At the very bottom of a row, green: ✓ what this Gmail took (ROSE PREMIUM / ROSE TRIAL · WEBSITE PLAN / TRIAL · SHOP: name)
  and one green OPEN SHOP PANEL › button. Everything above in the row is unchanged.

## 16:17 (owner): no limit
- admin_customers(): `limit 120` removed (migration 20261220_admin_customers_no_limit.sql). Still admin-only (is_admin check),
  anon cannot run it. Every Gmail is listed.

## 16:30 (owner): no shop admin from this list
- The green button is now VIEW SHOP ↗: opens the shop's public website (shopHost) in a new tab, only to see how it is arranged.
- Entering a customer's shop admin stays ONLY through the main admin's Support ID bar (the owner's code). Nothing in the
  customer list calls onOpenStore any more.
