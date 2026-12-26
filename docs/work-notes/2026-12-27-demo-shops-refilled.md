# 16 demo shops filled again (owner, Dec 26 22:35 → Dec 27 01:09) — branch `thalabati-preview`, not live until he writes "লাইভ দাও"
- Places: Shobponno → Gadgetbari (key gadgetzone) · Mobilebari → Thalabati · Islamic Shombhar → Electrohaat (new key electrohaat; Islamic things are in Boibari) · Printghor stays. shopshotoi and noorislamic only left the lists, their links still open.
- Rule 00:55: no people in any picture, no hands either. Every photo was looked at on a contact sheet (Unsplash, free). New photo = look first.
- Files: public/demos/stores.js (block "Dec 27 2026": fill(), every(), tours and machines are patched at the end), public/demos/humanlook.js (slides, "যা যা তুলে বিক্রি করতে পারবেন", strips, no made-up reviews). Bump ?v= in mall, view, store, shops, demos index together.
- Team: supabase/functions/_shared/shopPicker.ts (words → shop, picture), shopRange.ts (+ copy src/lib/agentBrains/shopRange.ts), miraEyes, ourMira, realChats26; app: ourShops, roseShops, storeBuilder, shopShow, pcTour, roseTour, phoneActions storeDesign, home-new SHOPS cards.
- Mixed sellers: no more Shobponno. Shop of the main kind (or Poshakmela), "other things can be added in the same shop".
- At go-live: merge → main, then deploy-list mira-test, change mira_golden k_many_kinds (must: Poshakmela|Thalabati), run _mira_test, then fb-webhook, rose-chat, store-subdomain.
- Test: node over stores.js for duplicate photos / empty categories; pickDesigns with 44 messages. Undo: revert the branch merge. Store update: none.
