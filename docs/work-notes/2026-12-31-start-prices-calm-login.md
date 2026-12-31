# /start: prices at the bottom, no prices after the login (Dec 31 2026, 22:46, owner)
- `src/components/site/StartPrices.tsx` (new), called in `StartPhones.tsx` under all the phones: 15 days free, 12 months big, 1/3/6(/9) months, lifetime, "3 websites" behind a tap. Live prices.
- `src/components/site/StartMaking.tsx` (new), wired in `StartStorePage.tsx` (`making`): from the Google return until the shop opens only "লগইন হয়েছে · দোকান তৈরি হচ্ছে · এখন কোনো টাকা লাগবে না".
- `EasyLogin.tsx`: prices closed behind "১৫ দিন পর দাম কত? দেখুন"; open by itself when he came from "দাম দেখুন".
- The 1-year offer ends by itself (server `_year_offer_pct`, `utils/yearOffer.ts`): Jan 10 night 9,000 → 14,400, no work needed.
- Tested with faked answers: new Gmail (calm screen → shop, no price seen), no Gmail chosen, has a shop, server error; offer ending on an open page, phone and PC.
- Undo: remove `<StartPrices />`, the `making` lines and the `prices` toggle.
