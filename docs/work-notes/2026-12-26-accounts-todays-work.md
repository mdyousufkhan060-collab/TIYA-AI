# ACCOUNTS (3.7, was PAYMENTS) + TODAY'S WORK (Dec 26 2026, owner 10:24, place agreed 10:53, OK 10:54)
**Accounts** = shop admin › 03 Orders › 3.7. Own file src/components/workspace/ShopAccounts.tsx around ShopMoney.tsx (payments, as before).
- Top: ADD EXPENSE · EXCEL · TODAY / 7 DAYS / THIS MONTH / YEAR (one period for the whole page) · profit or loss with the period before · sales, costs, with courier (now) · FIX when buying prices are missing.
- Then all payments; then costs + own expenses, stock now, profit by product, forecast / low stock (ShopInsights, moved from Dashboard › Money), REPORT FOR ANY DATES (old Reports page, custom dates).
- Numbers: store_report (server; delivered orders only). New field `discounts` (migration store_report_discounts). Profit = sales + delivery − goods − courier − discounts − expenses.
- Rights: owner, FULL ACCESS and managers with MONEY ACCESS (store_report refuses others; store_expenses and store_orders RLS). Payment numbers: owner only.
- ShopMoney: period, statement and `aside` come from outside; orders are read page by page (before, only the first 1,000 came).
- Dashboard › Total Sales / Total Profit / Quick Actions › Money open Accounts. The old small Money page stays in ShopDash.tsx, not opened.
- A purchase or courier bill typed as an expense while products / orders already have it is counted twice: the form warns.
**Today's Work** = first block of 01 Dashboard: src/components/workspace/dash/TodaysWork.tsx (new orders, parcels to send, payments to check, messages, products almost finished; lines with 0 are hidden) + 7-day accounts.
- MixHome income now = order total (goods + delivery − discount), so Dashboard and Accounts agree.
Test: /demo-admin (sample data; expenses count there too). Undo: StorePanel PaymentsTab → ShopMoney; remove <TodaysWork> from MixHome.
