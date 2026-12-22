# MIRA customer card + voice check-up counter — Dec 22 2026 (owner: "একটা একটা করে সব করো")

## 1. MIRA remembers returning customers
- New `supabase/functions/_shared/customerCard.ts`. fb-webhook (Messenger replies) puts a CUSTOMER CARD before "CHAT SO FAR":
  first message date, how many messages, phone numbers they gave before (Bangla digits too), and their last 3 orders in
  this owner's shops (number, status, total, courier, tracking). No data → no card.
- So MIRA does not greet a returning customer as new and answers "আমার অর্ডার কই?" from the real order.
- Only this business's own rows (service role inside fb-webhook). Nothing new is stored.
- Already there before (kept): the lessons book (_shared/agentLessons.ts) and MIRA's nightly self-check (cron mira-selfcheck-*).
- Test: write to the Page from a number that has an order; MIRA should know the order. Undo: remove the `card` line in fb-webhook.

## 2. "ROSE does not hear me" — voice check-up
- The check-ups show turns where most mic frames were sent as silence after ROSE spoke (e.g. 148 blocks, 142 silenced,
  loud frames up to 0.027 while the bar was 0.005), and sometimes the phone mic giving zeros (worklet-zero → script).
- One possible cause is the voice print calling his own voice "not him". `voiceDiag.ts` now counts those frames
  (`prints` in the voice_diag detail). clientApi only calls diag.printBlock() in that branch. The gate itself is unchanged.
- Next: after he talks for a while, read voice_diag. prints > 0 in the turns where he wasn't heard → loosen or reset the
  voice print.
