# The team writes right Bangla (owner Jan 2 2027 17:06)
**Asked:** research how the big ones make their assistants smarter, and make the team's writing faultless.
**Counted:** 662 answers of our own inbox in 10 days; 30 had a wrongly or unevenly spelled word (4.5 %).
**Built:** `supabase/functions/_shared/spellRight.ts` (+ test). Code, no AI, no cost: wrong words → right ones, long dash inside a Bangla sentence → comma. Kept as they are: links, words in quotes, the shop's own words.
**Wired:** ourMira.ts (our Page), shopMira.ts onlyShop (all shops' MIRA), src/lib/agentMind.ts (ROSE and team talk), src/lib/office/officeJob.ts (letters and papers made on the PC).
**Test copy:** 10 of 10 right.
**Found:** MIRA's morning self-check and night practice stand still since Dec 30 because PAUSE AI is on for the owner's own Gmail (his switch, not touched).
**Next, for his word:** self-check on the free key; weekly list of new wrong words; a second reading for stiff or repeated sentences.
Undo: revert the commit, redeploy the six functions.
