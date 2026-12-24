# Full check: locks, links, SEO (Dec 24 2026, owner 21:58 + his video about bots and Cloudflare)
Looked at: Supabase (rights of a visitor and of a plain signed-in user on every table, public functions, storage, cron), Vercel firewall, runtime errors, npm audit, key scan of the whole git history, all 110 links of myrosebd.com, iyabd.com (25 pages), all 25 bars of the shop admin at 1440 and 390 px.
Fixed here:
- public/black-guard.js: no reload while ROSE talks (__roseVoiceOn); a missing piece is a normal error, not an empty answer (app_errors "isOrderAsk of undefined").
- Product Google title cut in the middle of a word → src/lib/seoTitle.ts, used in StorePanel seoFromProduct. 17 iyabd products' saved seo.title corrected in the DB (old text = the first 52 letters of the name + " | IYABD").
- api/shop.js: real shops' pages no longer carry the hidden "এটা ডেমো দোকান" bar and its demo-admin link (it led to a 404 on the shop's domain).
- Picture + text for shared links (og) on terms, policies, refund, privacy, acceptable-use, delete-account, /demos, /mall, /shops-live.
- vercel.json: Strict-Transport-Security.
Open (owner decides): see ROSE-Work-List.
Undo: git revert this commit.
