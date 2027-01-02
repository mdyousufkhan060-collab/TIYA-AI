# 13 HOSTINGER — read this before every website change

## THE RULE (owner, Jan 2 2027 00:20: "দুই জায়গায় আমার করতে হবে পরিবর্তন … বার্সেলও আছে হোস্টিংগারও আছে")
The website runs in TWO places. A website change is finished only when both have it.
1. **Vercel** (main): www.myrosebd.com, silkzo.com, iyabd.com and all other shops. `git push` to `main`, wait for success.
2. **Hostinger** (copy): the 11 shops of the list below (Jan 2 14:25), moriomfood .myrosebd.com, and test.myrosebd.com.
   - `npm run build`, then `hosting/pack.sh push` (branch hostinger-test), then remove the temp folder that it prints
   - Hostinger connector: `hosting_git_deploy-website-repository` (domain meteoric-salmon-heron-88.hostingersite.com, repository_url of TIYA-AI, branch hostinger-test, directory pkg)
   - `hosting_nodejs_start-build` (node 22, app_type other, entry_file server.js, npm, archive pkg/app.zip, a message)
   - `hosting_cache_clear`, then open https://test.myrosebd.com/_trial and one of the three shops
Products, prices, orders, login and MIRA come from Supabase: they are the same in both and need nothing. Edge functions: once only (Supabase).
A new rule in vercel.json, middleware.js or a new file in api/ goes along by itself, except a NEW api file: add its import in hosting/server.mjs.

## What was done (details: ../2027-01-01-hostinger-trial.md)
- [x] Trial site, server file, package script (Jan 1)
- [x] Speed, demo shop, demo order, Google login, SILKZO admin, main admin looked at
- [x] test.myrosebd.com + https; three shops' addresses + https (Jan 2)
- [x] Redirect URL of the trial added in Supabase by him (take it out when the trial ends)

## Left
- [x] 01:22 links of dokan-44273 and dokan-18667 go to their own address (subdomain_ready=true)
- [ ] moriomfood: stays on www.myrosebd.com/shop/moriomfood. Turned on twice, turned back: a named shop (not dokan-12345) is sent from its address to www by a 301, Hostinger keeps that 301 longer than 5 minutes and hosting_cache_clear does not throw it away for a parked address → the two addresses send each other round in a circle. First give every redirect in hosting/server.mjs "no-store" (also on X-Rose-Cache), build + deploy there, wait until the old copy is gone (moriomfood.myrosebd.com/ answers without a cached 301), then turn it on and test both addresses. Never turn a named shop on before that.
- [ ] Measure the first visit after a quiet time (Hostinger stops the app after 5 minutes)
- [ ] Voice on the Hostinger copy
- [ ] A few days of watching, then ask him about the other shops
- [ ] CLEAR CACHE does not reach Hostinger; /api/geo gives no city there

## His Hostinger account (looked at Jan 2, nothing changed)
Plan Business. Sites: myrosebd.com (old, not in use), imtiazcreative.com, modeststyleo.com, the trial.
Domains and end dates: aurielcanvas.com Jan 27 2027 · iyabd.com Mar 3 2027 · modeststyleo.com Jul 7 · imtiazcreative.com Aug 11 · shadsodai.com Sep 17 · myrosebd.com Nov 16 · silkzo.com Dec 29 2027 · tazumartbd.com EXPIRED Nov 25 2026.
modeststyleo.com: an older fashion shop of its own (code in another GitHub account, last put up Sep 2 2026, own Supabase project). Opens, slow; the banner says "৳undefined", a category is called LOL, and the home page asks for the orders table without a login (timed out; not looked into). To join us: a shop in ROSE with its products, then the domain is pointed to it. Waits for his word.
modeststyleo.com (00:25, his words): NOT his, it belongs to another person; he wants its look changed to be like our fashion shop. Nothing is changed before that owner's yes. If it joins us: the shop stands under the OWNER's own Gmail, he helps through the RS code.
00:35 design picture sent (our Poshakmela design, black + yellow, men's wear, our sample pictures). Waits for: his OK on the look, the owner's yes, the owner's shop + RS code. Then: products by hand / IMPORT, look, and the domain last (it may stand on the Hostinger copy: add the host in hosting/server.mjs).
00:45 (his words: take everything and the Gmail from there, finish it): read only. The shop's own Gmail has NO account with us yet, so the shop cannot be opened: its owner signs in himself at /start. 5 products read; 2 look like test entries (plants, "thumbel"), 1 has the wrong photo, 1 shows a foreign brand's mark. List: E:\ROSE Studio\MODEST-STYLEO-Products.md. No photo copied. Next: owner's yes + sign-in + RS code → products in OFF, logo, colours, then the owner looks, then the domain.
01:00 MODEST STYLEO IS SET UP with us (he opened it with the shop's Gmail; RS code given by him): shop dokan-79236. Name, Bangla name, tagline, colours #111827 / #f59e0b, phone, address, 4 social links, delivery 60 / 120, one banner, 3 own products with photos copied to our storage (T-shirt, T-shirt & shorts set, joggers), 3 logos (MS monogram: main, white footer, black print). 21 sample products hidden, not deleted. Left out: plants, the test picture of the two owners ("thumbel"), a photo with a foreign brand's mark. Photos put in through the shop admin's own upload. bKash number: none on the old site, the owner types it himself. Old site untouched. LEFT: owner's look, real address checked, colour choice per photo, then modeststyleo.com → this shop (only after the owner's yes).
00:50 modeststyleo.com → our shop (his word 00:47). Not done yet: Vercel is full (50 addresses, project_domain_limit_reached); on Hostinger the domain is the plan's MAIN website, so it cannot be parked on our copy without deleting that site. DNS looked at, NOT changed (@ ALIAS modeststyleo.com.cdn.hstgr.net, www CNAME www.modeststyleo.com.cdn.hstgr.net, mail MX + SPF + DKIM stay). PLAN: he signs in to Vercel once → take out the 8 old addresses (his yes Jan 1 19:46) → add modeststyleo.com + www → A @ 216.198.79.1, CNAME www cname.vercel-dns.com → stores.custom_domain + domain_ready → shop-in.html OURS list (+ build, both places). Deleting the old site's files and its own database (another person's Supabase, no access from here): cannot be undone, asked him to confirm.
Jan 2 06:38-06:55 modeststyleo.com DONE (his word). He signed in to Vercel in Chrome; dokan-66214 and dokan-30565 taken out (no shops), modeststyleo.com + www added and verified. DNS at Hostinger: @ ALIAS and www CNAME now cname.vercel-dns.com. (before: modeststyleo.com.cdn.hstgr.net. / www.modeststyleo.com.cdn.hstgr.net.), 2 TXT _vercel added, mail untouched. UNDO = put the two old values back. stores.custom_domain + domain_ready. shop-in.html + authTo know the domain. Website pushed (a465c013, Vercel green), Hostinger copy rebuilt with "redirects no-store". Old site's files still on Hostinger, nobody sees them; deleting = only after his clear yes.
Vercel has 50 of 50 again; 6 old addresses may still go (dokan-37080, 37064, 11867, 43441, 57982, 58634). CAREFUL: the 3-minute timer then takes dokan-79236 and moriomfood at once and marks them ready; moriomfood's DNS points at Hostinger, so settle it first.
NOT tested: Google login of a customer on modeststyleo.com.
- Jan 2 08:54: own login per shop is on both (Vercel 32603e78 green, Hostinger build 01a2d451 live)

## Jan 2 2027 12:20 (owner 11:51: "প্রতিদিন একটা দুইটা করে উঠাও, আগে দেখো, স্পিড যেন ঝামেলা না হয়")
- SPEED measured from the database's server: awake and kept page < 0.2 s, same as Vercel. Asleep (nobody for 5 minutes): 1.5 to 2.2 s. So a timer wakes it: pg_cron job `hostinger-awake`, every 4 minutes, reads test.myrosebd.com/_trial. Undo: select cron.unschedule('hostinger-awake').
- MOVED TODAY: dokan-34526 and dokan-39284 (both "My Shop", no orders). hosting_websites_add-domain (parked) writes one ALIAS line by itself, every other DNS line the same. https after a few minutes. Their Vercel addresses stay there for now: old DNS answers (1 hour) still open the shop.
- UNDO one shop: hosting_websites_remove-domain + delete its ALIAS line; the * line sends it to Vercel again.
- On Hostinger now: dokan-44273, dokan-18667, dokan-34526, dokan-39284 (moriomfood parked, still shown on www).
- NEXT, one or two a day, no orders first: dokan-82287, dokan-70859. Named shops (rowza, tutul, mst-akhi …) only after moriomfood is settled. Own domains (silkzo, iyabd, shadsodai, modeststyleo) last, each on his word.
- Jan 2 13:10 CORRECTION: every address has its OWN app on Hostinger (its own "up" time, about 80 to 90 MB each). Waking test.myrosebd.com did not wake the shops. `hostinger-awake` now reads /_trial of each moved shop. A NEWLY MOVED SHOP MUST BE ADDED to that list (cron.schedule with the same name replaces it). Before many shops move: look at the plan's memory limit (18 shops = about 1.5 GB).
- dokan-34526 opens from Hostinger with https (13:07).
- ROSE-Work-List on the laptop: today's Hostinger job and the many-sizes/quantity job are not in yet (laptop not connected).
- Jan 2 14:15 HOW MANY SHOPS FIT (owner 13:53: three or four a day, can we take all?). His plan (business v3): 3 GB memory and 120 processes + threads for everything together (Hostinger's help pages); over it every shop answers 503. Each address = its own app: was 11 threads, ~95 MB. Env UV_THREADPOOL_SIZE=2 and NODE_OPTIONS=--v8-pool-size=1 → 6 threads (measured, /_trial shows it). hosting_nodejs_replace-environment-variables replaces ALL: always send both.
  ROOM: about 12 shops (72 threads) and the rest free for the build, which needs threads too. All 18 = 108, too close. So: dokan shops up to 12, main site, SILKZO and the busy own domains stay on Vercel. More than that: a bigger plan (200) or a VPS (one app for all), costs money, only on his word.
  Before every new group: read /_trial of all, add them to hostinger-awake.
  Seen: the first DNS question for a Hostinger address took about 1 s from the database's server (Vercel 0.06 s); not seen from a phone.
- Jan 2 14:25 (owner 14:09: "যে কয়টা উঠানো যায় ওই কটা উঠাও"): 11 SHOPS ON HOSTINGER: dokan-44273, 18667, 34526, 39284, 82287, 70859, rowza, rh-fashion, mst-akhi, confidence-bd, fashoin-dhara. All 200 with https; all in hostinger-awake. An update beside 11 running shops was tried: fine, all answered during it (always send the git deploy first: app.zip is used up by a build; without it the build fails at once and the shops stay as they are).
  Named shops with subdomain_ready = true make no circle. STOP HERE (about 12). On Vercel: www + ROSE, silkzo.com, iyabd.com, shadsodai.com, modeststyleo.com, tutul, unique-fashion, demo shops; moriomfood is shown on www (not turned: it works, and she is busy with customers).
  Their old Vercel addresses stay as a way back; taking them out (makes room there) only after some quiet days.
