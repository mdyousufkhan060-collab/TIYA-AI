# Dec 20 2026 — Demo shops: clear ADMIN PANEL bar (owner OK on demo_admin_bar.png, 14:18)

Owner: visitors of the demo shops couldn't find the admin panel (only a tiny grey "See admin" at the very top).
- public/demos/store.html: the DEMO strip is now a black bar that stays on top while scrolling, text
  "এটা ডেমো দোকান · দোকানের মালিক যা দেখে, সেটা দেখুন", red ADMIN PANEL › button (same /demos/admin.html?s=… link).
  `body.demoshop header.top {top:40px}` so the shop header sits under it.
- public/demos/store-app.js: demo branch of start() adds `demoshop` to body (v=inbox177).
- Customers' real shops: unchanged — the bar is hidden there (start() with liveId), visitors never see admin.
Test: /demos/store.html?s=fashionhub on phone and PC, scroll — bar stays, button opens the demo admin.
Undo: restore the old .demo CSS and strip text.
