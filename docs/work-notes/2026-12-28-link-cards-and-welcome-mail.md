# Link cards + new welcome mail (owner 08:29, OK 09:07)
**Before:** our link showed ROSE's cut-off picture; a demo shop's link showed no picture at all.
**Link cards**
- Drawings: `scripts/share-cards/` (art.py, make.py, dump.mjs, demos.json). After a change of a demo shop's name or price: `node scripts/share-cards/dump.mjs && python3 scripts/share-cards/make.py`, raise V in make.py's `_demoCards.js` part, push. Fonts: FONTS (Hind Siliguri ttf) and NOTO (@fontsource/noto-sans-bengali 700, for clear Bangla digits).
- Demo shops: middleware.js gives preview robots `demoCard(key)` (api/_demoCards.js) on /demos/store.html?s=<key>; `&go=1` and all other visitors go on to the shop. Only the 16 known keys.
- /start: vercel.json rewrite for robots → public/share/start.html. Home: og tags in public/home-new/index.html. SEO pages, /demos, /shops, /mall: only the og picture.
- /app and the policy pages keep the old picture (they are about ROSE).
**Welcome mail**
- `_shared/welcomeMail.ts`; pictures public/mail/. Free days are written only when website_access.plan = trial, with the real last day. First name skips MD / Md. / মোঃ.
- Test: call shop-welcome-run with the cron key and `{"test":true}`; it goes only to our own Page owner's Gmail, never to an address from the call.
- Turn on for customers: NEW_LOOK = true + deploy-list. Undo: false.
**Test:** node test of middleware.js with robot and phone user agents; mail drawn at 360, 412, 700 px, light and dark; deno check.
**Undo:** git revert this commit.
**Found with Facebook's own check (Graph `?id=<link>&scrape=true`):** `og:locale bn_BD` is refused ("could not be parsed as enum") and the card of the home page could not be read at all; now bn_IN everywhere. Facebook also follows a meta refresh, so the card pages send people on by script. After new pictures: raise ?v= and ask Facebook to read the links again the same way.
