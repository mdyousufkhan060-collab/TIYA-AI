# Dec 31 2026 20:48 · MIRA tells customers about landing pages
Owner: people in Messenger ask for landing pages; MIRA must be able to say for sure that they can run landing pages with our website.
- supabase/functions/_shared/landingTalk.ts (new), wired into ourMira.ts beside newToWeb; one phrase in ourServices.ts. Only spoken when the person says landing page (also misspelt).
- True: in every plan and in the free days, no extra cost, inside Website › 5.4 Landing pages. Guaranteed: that it is there and works. Never guaranteed: sales or advert results. Not sold alone.
- Test: _mira_test with 7 questions (has it, price, sales guarantee, what is it, only a landing page, price alone, boosting): all right. Then fb-webhook.
- Undo: take landingTalk out of ourMira.ts, redeploy fb-webhook and mira-test. No store update.
