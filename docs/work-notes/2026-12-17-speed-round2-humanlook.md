# Shops faster, round 2 (Dec 17 2026, owner: "যেগুলো বাকি আছে ওগুলো তুমি করতে থাকো")
- public/demos/store.html: humanlook.js (59 KB, demo-only look) is written into the page only when window.__SHOP_DATA
  is absent. Real shops (api/shop.js puts their rows in __SHOP_DATA before the scripts) no longer download it.
  store-app.js already used it only for demos (!S.live && __human.has(key)); no demo key is a stores row (checked).
- Looked at and NOT changed: phone-size banner (412 px × 2–3 DPR needs ~900 anyway), second banner (already lazy),
  stores.js (demo data mixed with helpers every shop uses — splitting it is a bigger, riskier job).
- Test: shadsodai.com → no humanlook.js request; myrosebd.com/demos/store.html?s=foodbazaar → human look as before.
- Undo: git revert.
