# MIRA tells the website plans step by step (owner, Dec 25 2026 21:22)
**New rule (replaces "only the pricing link", Dec 19):** price asked → first 15 days free, from 1,500 a month, the plans 1 / 3 / 6 / 9 / 12 months and lifetime, "কোনটা নিতে চান?" → the plan they name: its price and saving → what they get → compare → all prices if they ask → start with the free 15 days (no money is taken now).
- `_shared/planTalk.ts` (new): reads store_plan_totals, store_plan_prices (lifetime), site_settings lifetime_hosting_yearly. Change a price there → MIRA says the new one. If they cannot be read, only the pricing link is given.
- fb-webhook answerOurs passes it on; NAIRA's gate knows these amounts, any other amount is stopped. Public comments still never carry an amount.
- Old "no price" lines changed in ourMira FACTS, leadTalk 4, steadyAnswers, chatSense. businesses.business_rules point 10 changed (backup: mira_test_prompts k = backup_rules_dec25_2122).
- 6 new daily tests p_*, 3 new practice customers plan_1, plan_life, plan_unsure.
- A design card goes without a second link.
**Undo:** put the backup rules back, `plans` = "" in answerOurs, deploy.
**Store update:** none.
