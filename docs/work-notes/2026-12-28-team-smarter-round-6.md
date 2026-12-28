# Team smarter, round 6: research (owner Dec 28 2026 09:26)
**Biggest find.** Google's own refusal text: `GenerateRequestsPerDayPerProjectPerModel-FreeTier=20`. The good free models (Gemini 3.5 / 3.6 / 3.7 / 3.8 Flash) give 20 answers a DAY on a free key, new count at 14:00 Dhaka (midnight Pacific). Every message asked the good one first, so it was used up early; the logs of Dec 28 00:00-08:40 show 15 refusals (429) and every one of those answers came from the small Flash-Lite. Flash-Lite: a much higher daily limit, but about 40 questions in one minute were too many.
**5 days of our Messenger (130 people, 317 answers, day-after reminders left out):** 64 people got two answers or more: 29 of them heard "15 days free" twice, 12 three times or more. 172 of 317 answers carry it. 7 asked to be shown, 3 of those were never asked for a number. The day-after reminder: 47 people, 1 came back. MIRA's instructions are 41,500 letters with about 92 rules: the model forgets some → important ones must be code.
**Others:** Anthropic "Building effective agents" (simple parts, retrieval + good examples first, a second look at an answer); Fin (Intercom) picks only the few passages that fit the question before answering (own reranker); Agent-in-the-Loop (arXiv 2510.06674): learning from human answers +8.4 % helpfulness.
**Built and live 10:45:** remembers.ts, brainPick.ts (fb-webhook, mira-test, mira's shops too: pickWays). mira-test now writes which limit was hit.
**Measured on the test copy, all by the small model:** 34 of 35 answered golden questions right (miss: courier "how" without the courier video), 14 not answered in a run of two batches at once (too many a minute, my test), 10 of those asked again: 10 right. 7 real chats of this week: all better.
**Next (order):**
1. After 14:00: do 3.6, 3.7, 3.8 each have their OWN 20? If yes: use them one after another for hard questions = up to 80 a day. Test: _mira_test with {"try":{"model":...}} one question each, read "fails".
2. LEARN FROM HIS ANSWERS + RESULT BOOK (approved Dec 27 18:26).
3. Day-after reminder that fits the person (what they sell, their open question) instead of one line for all: needs his YES to the text (customers get it by itself).
4. Only the rules that fit the message (half the instructions): test copy first, golden set before / after.
5. Nightly self-check stands still since the paid switch is OFF (_ours_ai_on()); could run on the small free model.
Never: several Google accounts to get round the limit (against Google's terms), the paid key.
Undo: revert the commit, redeploy fb-webhook.
