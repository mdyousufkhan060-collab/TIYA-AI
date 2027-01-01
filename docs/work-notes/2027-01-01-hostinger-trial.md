# Hostinger trial (owner 23:33 "শুরু করো তবে সাবধানে")
Trial address: https://meteoric-salmon-heron-88.hostingersite.com (new empty site on his Business plan, free subdomain, noindex). Live site, domains, DNS, Vercel, Supabase: nothing touched.

How: hosting/pack.sh makes a copy of dist/ + api/ + middleware.js + vercel.json, one zip, branch `hostinger-test` (Vercel does not build it). Hostinger: git deploy of that branch into pkg/, then start-build from pkg/app.zip, entry server.js. hosting/server.mjs reads vercel.json and runs the same rules. The Git link on Hostinger belongs to another GitHub account, so no auto-deploy.
Not in the package (sent to the live site): APKs, 3D models, ad, avatars, editor music / tv / vendor / video / fonts.

Works: 25 addresses checked, same answers as live, wrong address 404, source files and .git closed, shops by own address and by subdomain open (checked with a test header), memory about 80 MB, build 16 s.
Speed from his laptop (ms, later visits): start page Hostinger 311-393 / Vercel 72-90; CSS 115-132 / 75-77; a shop page 102-118 once Hostinger's Mumbai cache has it / Vercel 461-651 (Vercel was asked with a random query, so not a fair pair).

Faults found, not mended yet:
1. Pages are not kept by Hostinger's cache: needs Cache-Control s-maxage in server.mjs.
2. A shop's /llms.txt gives the sitemap: req.url must carry the query of the rewrite.
3. Demo shops say "This store is not open yet": they know only myrosebd.com / vercel.app addresses by name (only a trial problem).
4. /api/geo has no city (Vercel's own headers).
5. The step with 1 to 3 was refused by the privacy check on the computer where it runs; not tried again. Needs his word.
23:46 (owner: "শেষ কর"): faults 1, 2 and 3 are mended in hosting/server.mjs and hosting/links.py but NOT packed or put up: the package step was refused a second time by the same privacy check. Not worked around. Next: he may allow it, or Imtiaz runs `hosting/pack.sh push` on his own computer.
Load test from his laptop on /start: 10 at once 0.5 s, 40 at once 1.0 s, 80 at once 1.5 s, no failure; 20 shop pages at once (not kept yet) up to 2.9 s; memory 95 MB; no error in the log.
Login page and the demo admin open and look right.
Not tested: signing in, orders, a real shop's admin, shops' real domains and SSL on Hostinger.
First try failed (503): Hostinger starts the file with require(), which refuses top-level await.
Undo: delete the trial site in hPanel (his yes) and the branch hostinger-test.
