# MIRA tells the website plans step by step (owner, Dec 25 2026 21:22)
**New rule (replaces "only the pricing link", Dec 19):** price asked → first 15 days free, from 1,500 a month, the plans 1 / 3 / 6 / 9 / 12 months and lifetime, "কোনটা নিতে চান?" → the plan they name: its price and saving → what they get → compare → all prices if they ask → start with the free 15 days (no money is taken now).
- `_shared/planTalk.ts` (new): reads store_plan_totals, store_plan_prices (lifetime), site_settings lifetime_hosting_yearly. Change a price there → MIRA says the new one. If they cannot be read, only the pricing link is given.
- fb-webhook answerOurs passes it on; NAIRA's gate knows these amounts, any other amount is stopped. Public comments still never carry an amount.
- Old "no price" lines changed in ourMira FACTS, leadTalk 4, steadyAnswers, chatSense. businesses.business_rules point 10 changed (backup: mira_test_prompts k = backup_rules_dec25_2122).
- 6 new daily tests p_*, 3 new practice customers plan_1, plan_life, plan_unsure.
- A design card goes without a second link.
**Undo:** put the backup rules back, `plans` = "" in answerOurs, deploy.
**Store update:** none.

## 21:34 ROSE and the whole team (owner: "রোজদেরকেও শিখিয়ে দাও")
- `src/lib/planSteps.ts` (new): the same steps in ROSE's chat and voice, live prices. planAnswer.ts now answers one step at a time (it used to list every price); "৩ মাস" / "লাইফটাইম" within 10 minutes after is understood. agentTalk.ts gives the steps to ROSE, MIRA, ARIN, ZAYAN, NAIRA. plansGuide.ts "how to say it" line changed.
- mira-draft: drafts for our own page get the live plans.
- Checked by running planAnswer with 11 sentences ("৩ মাস আগে কত বিক্রি" is left to the model). Not yet heard by live voice.
- Keep planSteps.ts and _shared/planTalk.ts the same.

## 21:39 Lifetime questions (owner)
"কিভাবে চালাব" → he only collects goods, uploads, sells; every website / plugin problem is ours. "পরে ৮ হাজার কেন" → yearly rent of domain + hosting, first year free, not the website's price. Small fixes free for life, a big change is agreed first. In planTalk.ts (LIFETIME QUESTIONS) and planSteps.ts (lifeCare). free15(): the free time is always written as 15 days. Tests l_run, l_fee, l_fix; practice customer life_care.
