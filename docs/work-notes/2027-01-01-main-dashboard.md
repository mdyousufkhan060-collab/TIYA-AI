# MAIN ADMIN DASHBOARD, new look (asked Jan 1 18:31, OK on the picture 18:38, live 18:41)
Where: main admin, first page, bar DASHBOARD. The bars WEBSITE · STUDENT · PERSONAL · BUSINESS · ALL GMAIL stay as they were.
Files: src/components/admin/MainDash.tsx + mainDash.css (new, same drawing as the shops' dashboard: mixHome.css, ShopCharts.tsx). AdminBoard.tsx keeps the bars and loads admin_board; its old drawing is in git (commit before this one).
Mistake on the way: the picture was first compared with the visits page of Dec 17 (AdminDashboard.tsx), not with the first page of Dec 30. Before going live, everything of the Dec 30 page was put in: income without the admins' own Gmails, All Gmails, Payments From, Payment History, Who Uses What, Apps and downloads, VISITORS IN DETAIL.
Numbers: admin_board, admin_dash, admin_home_stats, admin_voice_cost, admin_use_counts. No new function or table; all raise for anybody but a main admin.
Tested with made-up data: 390 and 1280 px, white and dark, four periods, payment / income / Gmail taps, nothing leaves a box.
Undo: revert this commit.
Left: [ ] he looks at it with the real numbers
