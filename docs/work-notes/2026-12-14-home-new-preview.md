# New homepage preview at /new (Dec 14 2026)
What: owner's sample design (dark, helicopter intro, shops+admin pairs, Talk to ROSE, team, admin tabs, game) put live at www.myrosebd.com/new for checking on phone and PC. "/" is NOT changed yet (React Landing stays).
Fixed from the sample: pricing now shows the real website plans (PERSONAL · STUDENT 1,500/mo, 12m 14,400; BUSINESS PREMIUM 3,000/mo, 12m 28,800; LIFETIME 44,999 + 7,999/yr hosting, ROSE 5,000/yr optional) and ROSE Business 5,000/yr — ROSE token packs removed (not on sale); FAQ: free/Business/trial facts, account deletion by request (no in-app button yet); APK link rose-59; author name in capitals; page is noindex while it is a preview.
Files: public/home-new/index.html (new), vercel.json (+1 rewrite /new).
Test: open /new on phone and PC; intro shows once (localStorage roseIntroV2).
Undo: delete public/home-new and the /new rewrite.
Next (after owner OK): make it the "/" page, keep Landing.tsx for undo; remove noindex.

## Update 23:50 — ROSE token plans (owner: "set a bit higher, I adjust with customers")
- premium_plans prices raised ~20% in the database (live everywhere): Basic 299→359, Pro 699→839, Premium 1,399→1,679, Mini top-up 99→119, Top-up 129→159 (tokens unchanged). Undo: set the old price_bdt back for the same ids.
- livePrices.ts defaults changed to match. /new shows ROSE AI plans + top-ups first, then the 3 website plans (grid .plans.p3).
- Server AI switch stays OFF until the owner turns it on (bought tokens work only after that).

## Update 23:55 — owner: "same to same as my sample, only fix the prices"
public/home-new/index.html rebuilt from his sample file with only these changes: author in capitals + noindex, token prices 359/839/1,679 and top-ups 119/159 (= database), APK link rose-59, two FAQ answers corrected (free/Business facts, account deletion by request). Website-plan cards I had added are removed. Layout identical to the sample.

## Update 00:00 Dec 15 — owner OK: the new design is now the main home page
- middleware.js: www.myrosebd.com/ (and bare domain) → /home-new/index.html, except ?code= / ?error= / ?tour= / ?open= / ?buy= (those still open the React app page).
- home-new: noindex removed; a sign-in coming back (#access_token) or the installed app (standalone) is sent to /app; Meta Pixel added (2 s after load, same id as before).
- Old home (src/components/site/Landing.tsx) untouched. Undo: remove the 2 marked lines in middleware.js.
- Test: open www.myrosebd.com in a private window → new design; Google login → /app works; shop subdomains unchanged.
