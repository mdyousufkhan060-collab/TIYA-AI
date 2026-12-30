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

## Bars on top of every admin page (asked 10:32)
- `AdminBars.tsx`: the parts of a page are bars in one row, only the chosen one is shown; the chosen bar is remembered. AdminMerged (all tab pages) and AdminStacked (5.2, 5.3) now draw it; 5.1 Team, 1.2 Prices (6 bars), 3.3 Tracking (Facebook, TikTok, Google, Other sites) and Website plans (second thin row) were split.
- 2.1 Customers = `AdminCustomersHome.tsx`: ALL, BUSINESS, PERSONAL, STUDENT, SHOPS with numbers; full width list; a Gmail opens its own page (bars step aside), Back = the same list. Tested with the header Back and the phone's back.
- Shown to the owner 10:50, OK 10:51, live. Undo: revert this commit.

## A Gmail's own page in bars (asked 10:56, 10:57, 10:59 "complete it")
- OVERVIEW · ROSE · WEBSITE · AI KEY · PAYMENTS · MESSAGE · CONNECTIONS; every part stays mounted, CSS shows the chosen one (`.cs[data-sec]`). A line of "What he uses" opens its bar. Two columns on a computer.
- VIEW WEBSITE = the shop as a visitor sees it, new tab. Never the shop admin (that stays behind the Support ID).

## 11:50 the rest of the long pages (owner 10:59)
- AdminShopsPage.tsx: list full width, a shop's own page (header Back and phone back return to the list: back level 6); AdminStack.tsx = thin bars, all parts stay loaded (waiting numbers); MoneyDashboard.tsx, AdminAiKeyPage.tsx thin bars; AdminShopBanners.tsx and demo stores in a grid.
- Tested with made-up data, PC + phone, light + dark. Undo: git revert of this commit.
