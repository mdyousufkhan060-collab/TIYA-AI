# Shop DASHBOARD, new first page "Sales Overview" (Dec 24 2026, owner OK 21:43, Mix-dashboard-demo)
What: the 7 tabs are gone. First page = MixHome: Weekly/Monthly/Yearly + Export, 4 cards, Revenue, Sales Goal, Order Status, Visitors From, Income & Cost, Recent Orders, Top Products, Best Time to Sell, Your Team Says, Quick Actions. CALENDAR, ORDERS, MONEY, VISITORS, PRODUCTS, INBOX pages open from its boxes, with ‹ Dashboard (phone back too, prio 12).
Owner's photo: the names in Visitors From left the box → names now always sit under the ring.
Where: customers' website admin, demo admin, ROSE › Shop dashboard (one component).
Files: src/components/workspace/dash/MixHome.tsx, mixHome.css (new); ShopDash.tsx (loads data, orders page by page past 1,000 rows); public/fonts (Inter, ৳ sign); DemoAdminPage.tsx (3 months of sample orders, buy prices, report like the server).
Numbers: Sales = all orders but cancelled/returned. "was" = the same time of the period before. Profit, Income & Cost = the MONEY page's sums (delivered orders − buying − courier − expenses). Goal = the period before + 20%. Best time = last 90 days, 8am to midnight. Yearly visitors = last 90 days (server limit).
Rights: no new table or function. Money parts show only when store_report allows it; RLS decides orders, expenses, visitors. Confirm needs ordersWrite and a second tap (Yes).
Round corners here are the owner's choice (mixHome.css beats the square rule only inside .mx / .sdx.sv).
Tested: build; demo admin 344–1536 px, light/dark, nothing leaves a box; pages + both backs; confirm; export; empty shop.
Undo: git revert this commit.
