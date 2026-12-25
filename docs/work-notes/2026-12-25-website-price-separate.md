# Website price apart from ROSE's plan (Dec 25 2026, owner 09:24–09:28)

## What changed
- The website's price stands alone everywhere; ROSE's 5,000 / 31,000 no longer appears next to it. Real prices did not change.
- Plan names: 1 SHOP / 3 SHOPS (were PERSONAL · STUDENT / BUSINESS PREMIUM). Database keys stay `starter` / `business`.
- Prices are shown per month with the money saved; the total shows where the plan is bought.
- The "WEBSITE + ROSE 1 YEAR" choice is gone from BuyPlan (server still knows `lifetime_rose` for old requests).
- /mall showed wrong discounts (−39%, −41%, −42%); now the real saving is worked out from the live prices.

## Files
- New: `src/components/site/WebPriceTable.tsx` (app, footer) and `public/webprice.js` (/pricing, /demos). Same table, change both together.
- `StorePlansTable`, `StartStorePage` (plans), `StorePanel` BuyPlan + lifetimeTerms, `MyPlans` WebsitePlanBox, `LifetimeBreakdown`, `storePlans.ts`, `planConditions.ts`, mall, demos, seo/pricing, seo/faq, llms.txt, home FAQ.
- ROSE's words: `planAnswer.ts`, roseFiles plansGuide / plansAndModes / yearlyPremium / premiumBenefits / autoPilot / whatsNew.
- SQL: `_approve_store_payment` label only (`supabase/migrations/20261225_plan_names.sql`).

## Test
/pricing, /demos, /mall, footer PLANS & PRICES, shop admin › PLAN & PAYMENT: only website prices; 3 months = 1,400 a month, 300 saved.

## Security
Nothing new is public; prices are still charged by the server from store_plan_totals.

## Undo
`git revert` of this commit.

## Store update
Website only. Android / Windows apps load the site, no new version needed.
