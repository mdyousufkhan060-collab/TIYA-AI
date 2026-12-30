# ARIN makes two lists of people in Meta by himself (owner Dec 30 17:46)
**What** · "looked, did not buy" (30 days) and "cancelled or returned" (180 days), Meta website audiences from the shop's own Pixel. Free; no running ad is touched.
**Who gets it** · everybody with CONNECT ADS whose Pixel stands both in a shop here and in his own ad account at Meta (Meta's adspixels list = proof that it is his). Others' accounts work after App Review.
**Where** · _shared/adLists.ts (rules), _shared/adListsRun.ts, called from ads-care (timer 11:07 and 20:07, and action "lists"); src/lib/adLists.ts; manage_ads action lists, new_ad who = looked. Table ad_lists (own rows readable, only the server writes). fb-ad-create: a new ad leaves the cancelled list out, shown in the plan before his yes.
**Not a new function** · the free Supabase plan is full (402 "Max number of functions reached").
**Tested** · 4 rule tests, 6 ad tests; real run: IYABD's ad account found, Meta answers 2663 "terms not accepted" → the owner accepts himself. Lists themselves and an ad with them: not seen yet.
**Undo** · take the two lines out of ads-care, deploy; lists in Meta stay until he deletes them.
