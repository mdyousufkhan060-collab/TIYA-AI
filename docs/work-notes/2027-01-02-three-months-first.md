# 3 months first, 1 month last (Jan 2 2027, owner 19:34 asked for advice, 19:53 "ওইভাবেই চালাও")
- Plan agreed: 3 months first and big (live price, real old price), the others under it, 1 month last; ROSE's own monthly plans unchanged. Look again after the first 10 sales; if nobody takes 1 month, take it away.
- Website: src/components/site/ThreeFirst.tsx (new) in WebPriceTable, PlanWords, StartPrices; public/webprice.js (same card, ?v=5); order and first choice = 3 in storePlans.ts, StorePanel BuyPlan, MyPlans, StartStorePage, public/mall. pricing.html row order.
- MIRA: priceLast.ts askCard (3 months, then "১ মাসও নেওয়া যায়"), planCard.ts list order, chatMend.ts, planTalk.ts, tapTalk.ts, callBrain.ts, planWhy.ts. ROSE: plansGuide.ts, planSteps.ts.
- MIRA cleverer: cameBack.ts (his number is here already → not asked again, his sample remembered, goes to INBOX as NEEDS YOU); no domain talk beside the first price or on "এত টাকা".
- Undo: revert the two commits. Prices in the database were not touched.
