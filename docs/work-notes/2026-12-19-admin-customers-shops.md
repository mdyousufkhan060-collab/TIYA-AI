# Admin 2.1 Customers page + 2.2 Shops (owner OK Dec 19 2026 20:23, mockups customer_page_mockup / shops_mockup)
## 2.1 Customers (src/components/admin/AdminCustomers.tsx)
- Look only: PlanBar is now always open (no tap), square card; parts stand in ONE column (was 2-column grid on PC); Line puts its switch in its own column (border-left); Switch is square. All features unchanged (mode, ROSE, website + GiveWebsite, AI + GiveCredits, contact, payments, connections).
- New export GiveWebsiteForEmail (wrapper of GiveWebsite) for the Shops page.
## 2.2 Shops (new src/components/admin/AdminShopsPage.tsx; wired in AdminWebsiteBuilderDemo.tsx page 'stores')
- Shop cards (name, LIVE, address, Gmail, mobile, plan + days-left bar, products/orders, Open website, Plan & invoice).
- Tap a shop: owner card (Call/WhatsApp/Email), live website preview (iframe, read-only), Open website / Open shop admin (StorePanel forceStoreId, back returns), SHOP INFO + Website on/off (admin_customer_switch) + PRODUCT LIMIT (AdminProductLimit), PLAN (website_access), INVOICES (money_in kind 'shop', View = printable invoice), GIVE / CHANGE PLAN (GiveWebsiteForEmail).
- PC ≥1320px: cards | shop | plan & invoice; 1050–1320: cards | shop+plan; phone: cards → shop (back handler).
- New RPC admin_shop_detail(store) — admin only (is_admin), read only: owner id/email/name/phone, website plan, sales.
- Old "WHAT YOU SEE HERE" box and search hidden on the stores page (the page has its own search).
Undo: revert commit; drop function admin_shop_detail.
Android/Microsoft Store: no update (web).
