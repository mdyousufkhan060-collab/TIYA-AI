# /about and /faq pages (E-E-A-T + GEO) — Dec 16 2026, owner OK 14:27

- public/seo/about.html (Organization + Person + AboutPage schema: trade licence DSCC IT, Kadamtali address, contacts, hours, team photos, promises, where to find us). No licence number printed.
- public/seo/faq.html (12 Q&A + FAQPage schema). First 3 open, rest tap to open.
- vercel.json rewrites /about, /faq (myrosebd.com host only); sitemap.xml entries; About us + FAQ links in nav/footer of every seo page and the home footer (PRODUCT column, also "16 shop designs").
- Source text for regeneration: /tmp/mk.py pattern (header/nav/footer/style copied from a blog page).
- Undo: remove the two rewrites and links.
- 19:20: all shops: api/_seo_fit.js (title 60 / description 160, word-end cut) used by api/shop.js, _product_seo.js, _category_seo.js; one H1 on shop pages without a banner (second becomes H2). Later list: docs/seo/shop-seo-later.md.
