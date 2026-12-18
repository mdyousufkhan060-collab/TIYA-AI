# PC admin: chat box hides + Customers list/page side by side (Dec 18 2026, owner OK)

- `src/App.tsx`: `pcAdminWide = desktopMode && isAdmin && desktopTab === 'admin' && showAdminScreen` → grid drops the 380px column and the DesktopRosePanel wrapper gets `hidden` (stays mounted: chat history and voice keep working). Leaving admin shows it again.
- `AdminCustomers.tsx`: ResizeObserver on the admin page body; ≥ 1050px → `customers-wide` layout (list 300–360px sticky + only the selected Gmail's page). CustomerCard `wide` → horizontal header, bars in 2 columns, PlanBar `defaultOpen`. New 05 PAYMENTS bar. Summary tiles via `CustomerPageTop` `summary` prop.
- `CustomerMoney.tsx` (new): `useCustomerMoney` (RPC `admin_customer_money`, only when the page is open), `CustomerSummary`, `PaymentsBody`, `MadeWithRose` (reads website_user_flags / stores.hide_rose, writes `admin_set_hide_rose`, admin-only; OFF also hides the shop from the myrosebd.com shops list — same switch as before).
- `CustomerPageTop.tsx`: `wide` + `summary` props.
- Migration 20261218100000_admin_customer_money.sql.
- Test: harness /home/claude/ctest at 1400px and 400px — wide layout, total ৳43,000 from mocked rows, personal Gmail has no WEBSITE bar, no console errors.
- Undo: revert the commit; `drop function admin_customer_money(uuid,text)`.
