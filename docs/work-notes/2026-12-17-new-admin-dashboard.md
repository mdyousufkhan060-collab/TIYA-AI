# New main-admin DASHBOARD (Dec 17 2026, owner OK on Dashboard-demo.html)
- NEW src/components/admin/AdminDashboard.tsx — tap-to-see design: range (আজ/৭/৩০/১ বছর), hero total + spark, 5 cards
  (today, design opened, WhatsApp taps, free starts, from ads), sources donut (Facebook/direct/Google/YouTube/TikTok, ad
  count per source), daily / hourly bars, funnel, live feed (refresh 30 s), devices, places (foreign = "বিদেশ", mostly
  bots), top shops, top pages, videos card (connect later), ROSE's analysis (rules over these numbers, no AI cost),
  "ব্যবসা" card that opens the old AdminHome (shops, income, plans) — nothing of the old dashboard is lost.
- NEW DB function admin_dash(p_days) (migration 20261217150000_admin_dash.sql): SECURITY DEFINER, raises unless
  is_admin(), execute revoked from anon. Reads site_visits + store_visits.
- AdminScreen.tsx: dashboard view shows AdminDashboard instead of AdminHome (user stats below stay). The small summary
  above the menu bars (AdminHome compact) is unchanged.
- Later: YouTube views (enable YouTube Data API on the owner's Google key), Facebook video/ad numbers (Meta permission),
  TikTok (TikTok app approval), ROSE voice answers from admin_dash.
- Undo: git revert; drop function admin_dash.
