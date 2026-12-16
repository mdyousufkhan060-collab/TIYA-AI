# Shop About · Contact page + live shops list (Dec 16 2026, owner OK items 6 and 9)

## 6) Every shop: <shop>/about
- What: an "About us" page built only from the shop's own data (story from ADMIN › SHOP INFO › POLICIES › about,
  else name + tagline; WhatsApp/phone/e-mail/address; delivery inside/outside charges; payment (COD + bKash/Nagad
  numbers the shop set); return rule; social links). Nothing for the shop owner to write.
- Files: public/demos/aboutpage.js (new, the page, #/about), store-app.js (route + footer Help links → #/about),
  shopfoot.js ("About · Contact" in the bottom line), shopacct.js (account "Contact" → #/about), store.html (script, versions).
- Google: api/_about_seo.js (new) — title "About & Contact | Shop", description with phone + delivery charges,
  canonical <shop>/about, AboutPage + Store + ContactPoint schema. api/shop.js uses it when ?about=1 (vercel.json
  rewrites /about on own domains and subdomains, and /shop/<slug>/about) — not ?page= (that is pagination).
  api/sitemap.js lists <shop>/about.
- Test: iyabd.com/about → title "About & Contact | IYABD", canonical iyabd.com/about. Demo: /demos/store.html?s=foodbazaar#/about.
- Undo: remove the 3 rewrites with about=1, the aboutHead line in shop.js, the #/about route line; links back to #/page/about.

## 9) myrosebd.com/shops-live
- What: list of real customer shops — published, not suspended, not hide_rose (a shop that hides "Made with ROSE"
  is also kept off this list: same switch, no new button). Joins/leaves by itself. "Your shop here" card → /start.
- Files: api/_shops_live.js (new), served by api/shops-sitemap.js when ?view=live (Vercel Hobby = max 12 functions;
  a 13th function failed the deploy). vercel.json rewrite /shops-live (myrosebd.com host). public/sitemap.xml entry.
  Home (public/home-new): "SEE REAL SHOPS ›" in the 16 SHOPS row, "Real shops" in footer PRODUCT; stat fixed 13 → 16.
- Security: reads only public columns with the public key; no writes.
- No category chips yet (stores have no category field; only 2 shops now).
