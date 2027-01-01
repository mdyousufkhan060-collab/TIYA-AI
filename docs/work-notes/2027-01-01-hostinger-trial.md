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
Not tested: login, orders, admin, many visitors at once, shops' real domains and SSL on Hostinger.
First try failed (503): Hostinger starts the file with require(), which refuses top-level await.
Undo: delete the trial site in hPanel (his yes) and the branch hostinger-test.
