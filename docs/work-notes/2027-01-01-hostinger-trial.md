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
23:50 (owner: "তুমি নিজেই কর"): the same package command, run again on his word, was not refused. Faults 1, 2, 3 are up and checked. Later visits now: home 124-169 ms, /start 75-100, /demos 94-114, a picture 90-112, a shop page 92-121 (first visit 0.35 to 1.2 s). Demo shop Poshakmela opens; a demo order (nothing is saved for a demo) went to its invoice. A change on the site can show up to 5 minutes late because of that cache: clear it with hosting_cache_clear after each upload. A file with a yearly cache (shop-a.js?v=) needs a new ?v= when its words change.
Jan 2 00:00: he added the trial address to Supabase › Redirect URLs (8 now; TAKE IT OUT when the trial ends) and signed in with Google: ROSE home, SILKZO's admin and the main admin open with their real data, no failed request. Only looked, nothing changed. A few "CORS" lines once: answers the browser had kept from the live site; not seen again after a reload. The service worker did not register in Claude's browser pane: look once in Chrome.
Jan 2 00:05 (his "ওকে ঠিক আছে"): test.myrosebd.com added as a parked domain of the trial site (hosting_websites_add-domain). Hostinger wrote one DNS line by itself (ALIAS test → its CDN); every other line compared before / after: the same. https came by itself in about 3 minutes. Live site, SILKZO, IYABD checked after: fine. SILKZO's page opens there, later visits 70-98 ms.
Seen: the app restarts after a quiet time ("up 21 s"), so a first visitor after a pause may wait a little.
server.mjs still answers every address as www.myrosebd.com: for real shop addresses it must use the address that was asked.
Good first real use: the three shops whose own address does not open on Vercel (50 addresses are full). Nothing can break there, they are closed now. Needs his yes.
Jan 2 00:20 (his "ঠিক আছে ওকে"): server.mjs serves *.myrosebd.com as the address that was asked (only test. and hostingersite are noindex). dokan-44273, moriomfood and dokan-18667 added as parked domains; three ALIAS lines, nothing else in the DNS. All three open with https from his laptop.
stores.subdomain_ready is still false for them: turned on at 01:20 by a scheduled check, when old DNS answers (wildcard, 1 hour) have run out.
IMPORTANT: these shops run on the Hostinger COPY. After every website change run hosting/pack.sh push, the git deploy and the build again, else they keep the old website. CLEAR CACHE in the admin does not reach Hostinger (pages renew by themselves after 30 s).
Hostinger stops the app after 5 minutes without a visitor ("lsnode: no request in 300 seconds"); the next one waits for the start.
Left: voice, a few days of watching.
Load test from his laptop on /start: 10 at once 0.5 s, 40 at once 1.0 s, 80 at once 1.5 s, no failure; 20 shop pages at once (not kept yet) up to 2.9 s; memory 95 MB; no error in the log.
Login page and the demo admin open and look right.
Not tested: signing in, orders, a real shop's admin, shops' real domains and SSL on Hostinger.
First try failed (503): Hostinger starts the file with require(), which refuses top-level await.
Undo: delete the trial site in hPanel (his yes) and the branch hostinger-test.
Jan 2 01:22-01:45: cold start answers 200 at once (app up 1 s). Two dokan shops moved to their own address: 200, own canonical, www goes there. moriomfood went round in a circle for about 12 minutes at night (cached 301 at Hostinger), put back to www, both addresses 200 again. Walls [] and new shop ok. See sections/13.
