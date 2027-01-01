# The dashboard charts never go away (owner Jan 1 22:00, OK 22:12 "লাইভ করে দাও", "ঐ লিংকের মত যেন হয়")
Seen: SILKZO and 15 of 17 live shops have no order, so the five charts (ShopCharts.tsx) were hidden; only the demo showed them.
Now: no order in the period = the same five charts, 0 everywhere, rings in pale colours, a short Bangla line. Product Mix takes the shop's own category names. No sample numbers in a real shop.
Phone: Export beside "Sales Overview" (shopCharts.css).
Files: dash/ShopCharts.tsx, MixHome.tsx (names), shopCharts.css. Tested with an empty order list: 390 light/dark, 1440; no errors.
Undo: revert. Store update: none (web).
