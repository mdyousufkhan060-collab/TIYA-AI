# Shop admin Dashboard banners (Dec 24 2026)
- Owner OK on mockup "banner-mockup": his 3 banners as a slider at the top of the shop admin Dashboard.
- Files: src/components/workspace/AdminBanners.tsx (new), public/banners/admin-1..3.jpg (1600 px wide),
  StorePanel.tsx: 1 import + `<AdminBanners />` right under the Dashboard title in AdminDashboard.
- Same everywhere AdminDashboard shows: website admin › Dashboard (customer + demo shops) and ROSE › MY SHOP › Shop dashboard.
- Works: changes every 4 s, swipe left/right, dots, pause on hover/touch. Square corners, 3:1 box, full width.
- Security: only static pictures, no data read or written.
- Change banners: replace public/banners/admin-N.jpg (or add to the BANNERS list). Undo: remove the line + import.
