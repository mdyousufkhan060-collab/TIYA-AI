# Shop admin: Reports and Visitors bars removed (owner Dec 24 2026 23:18)
- They repeated the Dashboard. 06 is now one bar, Tracking & Pixels. Nothing deleted: Dashboard › Total Sales › EXPENSES / FULL REPORT, Dashboard › Total Visitors › FULL REPORT.
- Files: StorePanel.tsx (navGroups, active), dash/ShopDash.tsx (two buttons), adminViews.ts, adminAutoTour.ts, pcTour.ts, websiteGuides.ts, roseFiles/visitors.ts, OwnerAdminPreview.tsx. Same in demo, customers' and ROSE admin.
- Tested on the demo admin, 1366 light and 390 dark, with back. Undo: remove the `used.add('reports')` lines and the key filter in navGroups.
