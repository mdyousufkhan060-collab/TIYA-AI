# MAIN ADMIN DASHBOARD, new look (owner Jan 1 18:31). WAITS FOR HIS OK, not wired in
Built: src/components/admin/MainDash.tsx + mainDash.css (same drawing as the shops' dashboard, white and dark). Mockup sent: Main-Dashboard.png.
Kept from the two old ones: see the head of the file. Left out: "our videos" (empty), tap-sheets, the second dashboard hidden in "ব্যবসা".
To switch on after his OK: in AdminScreen.tsx, view visit_board: <MainDash> instead of <AdminDashboard>. Old files stay. The Visitors card opens visit_board = this same page: give it another place or no tap. No new table or function.
Data: admin_dash, admin_home_stats, admin_voice_cost (is_admin on the server).
