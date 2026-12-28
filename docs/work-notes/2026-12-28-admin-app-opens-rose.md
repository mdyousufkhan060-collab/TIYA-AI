# Admin app opened ROSE instead of the shop admin (owner, Dec 28 2026 22:31, 22:55)
Two causes: 1) phone: the Gmail he used was not an owner of the shop yet (fixed in fashion_owners). 2) computer, EVERY shop: /app?open=store set the page, but the PC layout
kept showing its own home (desktopTab 'dashboard') and the admin stood behind it.
Fix: App.tsx, the open=store step now also turns the PC to the page area, stops the "shop dashboard first" and "last page" rules for that start, and the "no page → 01 ABOUT"
rule waits once (adminOpening). Staff's first landing and STORE ADMIN too. OPEN ROSE on a PC goes to ROSE's home. Login page says "Store admin" when it came from a shop.
WrongGmail.tsx: a Gmail that is not of the shop sees one clear card with USE ANOTHER GMAIL.
Test: /home/claude/fashtest/adm/app.cjs (built app, answers played: staff, owner, ROSE admin; computer and phone; first start and a second start). Before the fix the PC failed.
Undo: git revert of this commit.
