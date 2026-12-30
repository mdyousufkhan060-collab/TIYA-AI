# Main admin: clear in ☀ and 🌙 + new first page (Dec 30 2026)
Asked 09:33, 09:41 (every button, every word readable), 09:44 (dashboard first, bars on top, lists of Gmails), 09:51 (round logos). Owner OK on the mockup 09:58.

## Colours
- `src/styles/admin-clear.css`, only inside `.madm` (AdminScreen.tsx), stops at `.rose-adm` (@scope), so shop admins, ROSE and websites are untouched. One line outside: typed words in the shop admin's menu search were white on white in ☀.
- Checked with a local copy with made-up data: every button of every admin page pressed in both looks, contrast measured (phone 390 and PC).

## First page
- `AdminBoard.tsx` (+ `admin-board.css`): DASHBOARD · WEBSITE · STUDENT · PERSONAL · BUSINESS · ALL GMAIL. Phone: ADMIN opens it, STOP ALL and the 5 parts stand under it. PC: right side, menu stays left.
- `AdminPeople.tsx`: long rows, and on a Gmail's page total paid, what he uses, CAME FROM. AdminCustomers.tsx got `part`.
- The old visits dashboard = view `visit_board` (VISITORS IN DETAIL).
- Database `20261230_admin_board.sql`: admin_board, admin_came_from, admin_set_came_from (main admins only, tested with another Gmail: closed), i_came_from (own Gmail only, source read from site_visits), table user_came_from (no direct access).
- Payments of the admins' own Gmails are not counted as income (shown as a line).
- Where a payment came from is known only for Gmails that sign in on myrosebd.com from now on, or by tapping CAME FROM.

## Undo
Remove the import of admin-clear.css; in AdminScreen render `hubBars` for hub and AdminDashboard for dashboard.
