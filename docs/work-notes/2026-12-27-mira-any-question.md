# MIRA: any kind of question (owner, Dec 27 2026 08:22)
- He asked that the team can answer whatever a person asks.
- 36 questions of every kind were put to the test copy; 8 answers were wrong (made-up weather, "I had breakfast", a 16-year-old told age is no matter, a sample shown as a real customer's shop, "no risk", too sure about Google and safety) and most ended with the same selling question.
- New file `supabase/functions/_shared/anyQuestion.ts`: ANY_QUESTION (rules), trueWords (two sentences that never go out), strayScript / dropStray (letters of Hindi, Telugu … inside a Bangla reply → wording asked once more, then the word is dropped).
- Wired in `ourMira.ts` only (import, one line in the prompt, trueWords and strayScript in the reply path). Shops' own MIRA is not changed.
- Our own editor is named for "free video editing app" (myrosebd.com/editor).
- Tests: mira_golden 67 of 67 good before going live; 6 new golden rows `any_*`.
- Undo: take ANY_QUESTION, trueWords, strayScript out of ourMira.ts and deploy fb-webhook, rose-chat, mira-practice.
