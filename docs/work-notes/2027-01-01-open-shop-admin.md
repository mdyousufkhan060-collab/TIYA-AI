# OPEN SHOP ADMIN: one bar at the bottom of the main admin (owner Jan 1 19:01)
Main admin › 06 Open shop admin. Paste (or type and OPEN) a customer's RS code → that shop's full admin panel at once (StorePanel, whole screen). Exit admin or back → this page, with 01 owner details, 02 ALL ADMIN PANEL, CLEAR.
Site studio (was 4.1, where he put the code and got the site, not the admin) is the second tab here. The SUPPORT ID tab of 2.2 Shops is gone (no double).
Files: AdminNav.tsx (menu), AdminScreen.tsx (page), StorePanel.tsx › AdminSupportOpen (opens by itself, paste, back). Server: admin_store_by_code, main admins only, not for anon; unchanged.
Tested with a made-up shop at 390 and 1280: paste → full panel; back → page; back → the bar.
Undo: revert the commit.
