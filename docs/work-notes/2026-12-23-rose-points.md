# ROSE points at the bar she opened (Dec 23 2026, job 1)

What: when ROSE opens a shop admin bar for the owner by voice or chat (navigation command with storeTab), a yellow
ring is drawn around that bar in the admin menu with a tip "🌹 ROSE · এখানে: <bar name>". Follows the bar, gone after
7 s or on the first tap. Owner's own button taps do NOT show it. Never clicks or changes anything.

Morning briefing part of job 1: ROSE's spoken MORNING REPORT already exists (Dec 8, LOCKED, morningReport.ts; switch in
shop admin › 07 ROSE › CONNECTIONS › MORNING REPORT) and NAIRA's 07:57 morning email (Dec 14). Not built again (no duplicates).

Files
- NEW src/lib/adminPoint.ts
- src/App.tsx: 1 line in handleNavigateCommand after the 'rose-store-tab' dispatch.

Security: UI only, no data, no server. Test: tell ROSE "অর্ডার পেজ খোলো" → ORDERS opens with the yellow ring on its bar.
Undo: remove the line in App.tsx and the file.
