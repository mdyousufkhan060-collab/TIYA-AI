# The team practises whole conversations (owner, Dec 25 2026 20:47)
**Asked:** look in different places how to make the team better, and update them.
**What others do:** Lyft and Nubank test support agents with made-up customers who talk several turns, and judges that only say pass / fail. Our morning check only asked single questions.
**Our own numbers (8 days):** 70 people wrote, 23 wrote once, 6 gave a number. 39 same-for-all reminders were sent, 0 people answered.
**Built**
- `mira-practice` (own function) + `_shared/practicePeople.ts`: 12 kinds of customers made from our real chats; the REAL inbox code answers 5 turns; NAIRA judges 6 yes / no rules. Table `mira_practice`. Every night 01:33, 3 people. By hand: `select _mira_practice(array['price','trust']);` wait 90 s, read the table.
- `_shared/steadyAnswers.ts`: true answers under pressure (price, when will you call, how many days, office, Gmail safe, will sales rise); no invented time (noSpeedPromise); a small question is not asked twice (dropAsked); links already sent are listed for her.
- `replyLang.ts`: a Banglish writer does not suddenly get English.
- `src/lib/agentBrains/fieldCraft.ts`: one new part each for ROSE, MIRA, ARIN, ZAYAN, NAIRA (agentTalk.ts, 3 small edits).
**Found, not changed (owner decides):** people who ask the price straight 2-3 times get no amount (his rule of Dec 19); the reminder text is his own approved text.
**Security:** only our timer can start it (jobGuard), table has no access for visitors or users, sends nothing to anyone, only our free keys.
**Undo:** remove STEADY / steadyNow / dropAsked / noSpeedPromise in ourMira.ts and deploy; `select cron.unschedule('mira-practice-nightly');`
**Store update:** none.
