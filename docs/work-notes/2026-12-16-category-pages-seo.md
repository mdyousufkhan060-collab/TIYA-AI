# Category pages for Google (Dec 16 2026, owner: "দোকানগুলো র‍্যাঙ্কিং-এ থাকার জন্য যা যা করণীয়")
Research: category (collection) pages rank for broad searches ("hoodie price in Bangladesh"); product pages, schema, sitemaps, feed, llms, IndexNow, speed were already done (see Dec 9–15 notes).
- api/_category_seo.js (new): ?c=<english slug of the category name, or id> → title "<Category> price in Bangladesh | <Shop>", description (shop's own category description first, else items + lowest price + COD), canonical, OG, CollectionPage + ItemList (product links) + BreadcrumbList; hidden list of that category's products; hidden links to every category on the shop's first screen.
- api/shop.js: wiring (import, cat block after the product block, no prev/next on category pages, 301 keeps one ?c= key, wrong ?c= = 404 noindex).
- api/sitemap.js: category URLs (categories with ≥1 product).
- public/demos/store-app.js: ?c= opens #/c/<name> (parent/child for a sub-category). store.html → store-app.js?v=cat162.
Test (live): iyabd.com/?c=hoddi → 200, title "HODDI price in Bangladesh | IYABD", canonical, CollectionPage; store-sitemap.xml lists ?c=hoddi.
Undo: remove the import + cat block in shop.js, catLocs in sitemap.js, the ?c line in store-app.js.
Security: read-only, same public data the shop already shows.
