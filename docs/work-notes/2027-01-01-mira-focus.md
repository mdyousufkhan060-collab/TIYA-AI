# MIRA reads only the rules she needs (Jan 1 2027, 02:35)
**Why:** owner asked how good website agents answer so well. They sort the question first, give the AI only the pages that fit, check before sending, and test on real chats.
**What:** `_shared/focus.ts`: `chapters()` picks how / goods / ads / any; `askOnce()` drops a closing question already asked in the last 8 messages. Wired in `ourMira.ts` (`whole: true` = the old way, used only for comparison in mira-test).
**Measured:** rules 44,421 letters before, 30,000-40,000 now. 24 golden cases, old against new: no case fell. Four answers failed first time only because the free key was tired; asked again, right.
**Judge:** mira-practice (NAIRA) now has the list of our own videos; before, she called them invented.
**Golden set:** courier case accepts our newer short video; new case v_no_same_question.
**Undo:** pass `whole: true` in fb-webhook's ourMira call, or revert the commit.
**Only MIRA (Messenger of our Page) and NAIRA's nightly judging changed.** ROSE, ARIN, ZAYAN and the MIRA inside customers' shops: not yet.

## 10:40 (owner 10:17: look at the chats, every answer exact)
- Looked at the chats since 02:35 (3 people): answers right. Weak: a middle name used ("… স্যার" with the second name), half names, one long block of text; clear men's names got no স্যার.
- `_shared/callName.ts`: only the first real name is said, half names never, ~60 more names and the usual endings known. Read by whoIsIt.ts.
- `_shared/airy.ts`: a paragraph over 170 letters is cut after a full sentence; a sentence behind a link gets its own line. Last step of ourMira.
- Where people stop (124 people since Dec 26): 34 after an answer without a question, 23 at "what do you sell", 20 at "yourself or shall we help".
- Undo: take the airy line out of ourMira.ts; in whoIsIt.ts use her / him again.
