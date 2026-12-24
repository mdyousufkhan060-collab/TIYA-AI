# Shop DASHBOARD, seven small dashboards (Dec 24 2026, owner OK 20:13)
What: the shop Dashboard now has tabs HOME, CALENDAR, ORDERS, MONEY, VISITORS, PRODUCTS, INBOX and ADD (switch each on/off, kept on the device). The chosen tab is rose text + a thin line, not a red block.
Where: customers' website admin, demo admin, ROSE › Shop dashboard. One component for all.
Files: src/components/workspace/dash/{ShopDash,DashCalendar,parts}.tsx, shopDash.css. Wired: AdminDashboard in StorePanel.tsx (old one kept as AdminDashboardOld, unused), ShopDashboard.tsx (canConfirm, canPlan), DemoAdminPage.tsx (sample plans).
Data: store_orders, store_products, store_coupons, rose_chat, store_checkout_drafts, rpc store_visitor_stats, rpc store_report. New table store_plans (supabase/migrations/20261224_store_plans.sql).
Goal = average selling day of the last 30 days + 20%, rounded up to 500. Best time shows only from 10 orders in 90 days.
Rights: orders/money/calendar hidden without orders or money access; CONFIRM ALL needs ordersWrite and a second tap; plans are written by owner/full/manager.
Tested: build, demo admin on phone and PC, light and dark, every tab, confirm, add/delete plan, ADD switch kept after reload.
NOT TESTED YET: store_plans RLS from two real accounts (the rolled-back SQL test waited for the owner's approval and timed out).
Undo: in StorePanel.tsx render AdminDashboardOld in AdminDashboard. The table can stay.
