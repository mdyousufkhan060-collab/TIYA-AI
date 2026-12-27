# Oshudhghor: herbal and Ayurvedic medicine too (owner, Dec 27 13:49)
"বিভিন্ন ধরনের গাছ লতাপাতা দিয়ে ওষুধ তৈরি করে ওগুলো যেন মানুষ চাইলে ওয়েবসাইটে দিয়ে বিক্রি করতে পারে"
- public/demos/stores.js: new kind `herbal` (ADD PRODUCT › What are you adding? › 🌿 Herbal & Ayurvedic; boxes: made from, form, how to use, expiry, made by, licence / DAR no., storage), 3 categories (Herbal & Ayurvedic, Leaves & Powder, Herbal Oil & Honey), 18 products. The first 12 products keep their place (humanlook.js points at them by number). Works in every shop, real ones too.
- humanlook.js: slide, strip, Bangla names. No promise to cure anything; "ask your doctor, herbal too".
- Team: shopRange.ts (two copies), shopPicker, miraEyes, ourMira (shop name letter by letter: she had written "ওযুঢ ঘর"), ourShops, shopShow, roseShops, storeBuilder, phoneActions.
- Photos: Unsplash, no person or hand. No browser was open, so they were looked at with `mira-test {"look":[ids]}` (his own free key; one picture with a hand and two with a brand were left out). Look at them once more by eye when a browser is open.
- Versions: stores.js v=n19 (8 places), humanlook.js v=18.
- Law (DGDA, Drugs and Cosmetics Act 2023): Ayurvedic, Unani, herbal and homeopathy medicine needs a licence / registration; the seller writes his number in the box.
- Same day: fb-webhook askGemini order 3.5-flash → flash-lite → flash-latest, 20 s each (a customer had waited 60 s while Google was busy).
- 14:30: _shared/rightShopName.ts: old or self-made shop names → the right name, double demo link out.
Undo: git revert. Store update: none.
