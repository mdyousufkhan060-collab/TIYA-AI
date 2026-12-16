# Demo shops that look made by people (Dec 16 2026, owner OK 13:43 on human-design-mockup.png)

- New own file `public/demos/humanlook.js` (window.__human.has / .home). One entry per demo shop in `H`; FoodBazaar first, others one by one.
- store-app.js home(): first line returns __human.home(...) when the shop is a DEMO (`!S.live`) and has an entry. Live/customer shops never change.
- Home of such a demo: who-we-are line, facts chips (rating, hours, delivery), today's special photo + rotated price sticker (Bangla digits), round category photos (Bangla labels), "সবচেয়ে বেশি অর্ডার হয়" list (photo, Bangla name, short description, + নিন), 2 reviews, "আমাদের কথা" owner note, then "আরও খাবার" grid and the trust row. Header, search and bottom bar unchanged.
- All names / reviews / notes are SAMPLE demo text. New shops copy only products/categories, never this.
- Radius uses !important because LOOK2 squares corners.
- Test: /demos/store.html?s=foodbazaar (phone + PC). Other shops: unchanged.
- Undo: remove the humanlook.js script tag (home() falls back to the old home).
