# 1-YEAR OFFER, 50% off for 15 days (owner Dec 27 2026 14:55-15:07, mockup 1-YEAR-OFFER)
His words: 12 months, 50% off in all (20% is there already, 30% more), an own domain free, 15 days, then off by itself unless he turns it on again; only who takes a year from today; MIRA tells and explains it to people who write.
- 1 shop 18,000 → 9,000 (normal 14,400). 3 shops 36,000 → 18,000 (normal 28,800). Next year the normal price.
- Who opens a shop during the offer keeps the price until the free 15 days end. No money is taken before the free days (his Dec 18 rule stays).
- Never added to the friend discount (that one waits, nothing is lost).
- 15:27 owner: the DOMAIN is counted apart: own price 1,800 Tk (.com, 1 year), free with the offer, in the name the customer chooses if nobody has it.
- ON since Dec 27 2026 15:26, last day January 10 (ends Jan 11 00:00 Dhaka).
- After the end, tried with a moved clock on a copy: Jan 10 23:59:59 = 9,000; Jan 11 00:00:00 = 14,400 / 28,800, friend discount back; a shop opened Jan 5 keeps 9,000 till its free days end; an open page goes back by itself (onOfferEnd); ON again = 15 new days.
## Where
- DB: supabase/migrations/20261227_year_offer.sql: table year_offers (admin reads, nobody writes directly), _year_offer_pct, view store_plan_totals_now, year_offer_now (public, only amounts and date), admin_year_offer (admin only), store_plan_price and ref_discount_for changed. store_plan_totals (normal prices) is never touched.
- Pages: src/utils/yearOffer.ts, components/site/YearOfferCard.tsx (card, line), WebPriceTable, EasyLogin, StorePanel BuyPlan, MyPlans, public/webprice.js (v=2), mall. If the server part is missing or fails, all of it shows the normal prices.
- Switch: components/admin/YearOfferSwitch.tsx → ADMIN › Customers › Website plans › 1-YEAR OFFER.
- MIRA: _shared/yearOffer.ts (chat + CALL MIRA), used by planTalk.ts and callBrain.ts. ROSE: src/lib/planSteps.ts. Nobody is written to first.
## Test
SQL tried on a throw-away Postgres 16: visitor and customer cannot switch or write; 9,000 / 18,000 while on; opened inside = keeps, opened before / after / free days over / paid = normal; OFF works. Pages at 320, 390, 1366 with the offer on and off.
## Undo
Switch OFF. (Or: update year_offers set ends_at = now().)
