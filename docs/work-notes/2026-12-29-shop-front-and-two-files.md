# Dec 29 2026 · Shops' front page like SILKZO + faster (owner 17:55, 18:12)
- public/demos/topsearch.js: front page with a banner → body.tsr: banner edge to edge under the logo bar, search box on the banner; scrolled past it → the box joins the bar (tsd). Other pages unchanged. SILKZO unchanged.
- scripts/shop-pack.mjs (in npm run build): 22 small files → demos/shop-a.js + shop-b.js, kept one year (vercel.json), ?v= from the content. Edit the SMALL files, never these two.
- Tested: 13 demos, a live-like shop, product, categories, account, checkout, 390 / 1366 px, dark, order by voice and by hand: no page error, no side scroll.
- Undo: take 'demos/topsearch' out of shop-pack.mjs (front page); git revert (both).
- Security look 18:20: 63 functions open to visitors read one by one: owner checks and limits are there; two visitor logs had no limit in all → added. No table without rules, no open write rule. Left: Supabase's leaked-password check is off (Auth settings, his click).
- Home page: 75 small pictures at once on a phone → 14 (content-visibility on .scr / .ab).
