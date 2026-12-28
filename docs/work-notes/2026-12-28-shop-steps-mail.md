# Step-by-step help mail for new shop owners (owner Dec 28 2026 10:19)
He asked: owners who took a website and do nothing get, by itself, one video after another, each with its own nice words; the team looks at every shop.
- DB: `shop_step_notes` (one row per shop + step, server only), `_shop_steps_due()` (service_role only): trial shops, opened 3 h ago or more, not suspended, no admin's shop. Own products = made more than 3 minutes after the shop (the samples are made with it).
- Order: no own product → product, logo, product2 · 1-4 products → more · logo · courier · pay (bKash number) · share (no order yet). One mail a day per shop, 10:00-20:59, each step once, a finished step is never asked.
- Function `shop-steps-mail` (our timer only). Words and look: `_shared/shopSteps.ts`; pictures `public/mail/step-*.jpg`. `{"dry":true}` shows who gets what; `{"test":"courier"}` sends an example only to our own Page owner's Gmail.
- Videos: `_shared/guideLink.ts` = the YouTube short once it is public, before that the 10-minute video at the right minute. The same videos on Facebook are "Only me" until their own day: never use those links in a mail (the new welcome mail used them for an hour, only in the test).
- "বন্ধ" in an answer → insert (store_id,'stop').
- **ON since Dec 28 10:37 (owner yes 10:36; first run 5 sent, 0 failed).** On: `select cron.schedule('shop-steps-mail','17 4-14 * * *', …same call as shop-welcome-run…)`. Off: `select cron.unschedule('shop-steps-mail')`.
Undo: unschedule; revert the commit; the table can stay.
