# New homepage preview at /new (Dec 14 2026)
What: owner's sample design (dark, helicopter intro, shops+admin pairs, Talk to ROSE, team, admin tabs, game) put live at www.myrosebd.com/new for checking on phone and PC. "/" is NOT changed yet (React Landing stays).
Fixed from the sample: pricing now shows the real website plans (PERSONAL · STUDENT 1,500/mo, 12m 14,400; BUSINESS PREMIUM 3,000/mo, 12m 28,800; LIFETIME 44,999 + 7,999/yr hosting, ROSE 5,000/yr optional) and ROSE Business 5,000/yr — ROSE token packs removed (not on sale); FAQ: free/Business/trial facts, account deletion by request (no in-app button yet); APK link rose-59; author name in capitals; page is noindex while it is a preview.
Files: public/home-new/index.html (new), vercel.json (+1 rewrite /new).
Test: open /new on phone and PC; intro shows once (localStorage roseIntroV2).
Undo: delete public/home-new and the /new rewrite.
Next (after owner OK): make it the "/" page, keep Landing.tsx for undo; remove noindex.
