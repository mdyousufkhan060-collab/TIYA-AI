# Shop admin banners (Dec 24 2026, corrected 18:45)
Owner: his pictures belong in the OLD banner place at the top of the shop admin (AllShopsBanner), not in a second slider on the Dashboard.
- Removed: AdminBanners.tsx and its line in StorePanel.tsx (every admin: customer shops, demo shops, ROSE › MY SHOP).
- shop_banners: 6 active rows = public/banners/admin-1..3.jpg (his) + admin-4 fake order, admin-5 courier, admin-6 refer (new, same look). The 4 old maroon rows (mrb-*) set active=false, not deleted.
- Slot is 3:1 now (was 4:1) so his pictures are not cut.
- Change them: Main admin › Site settings › Shops banner. Undo: active=true on mrb-* rows, false on admin-*.
