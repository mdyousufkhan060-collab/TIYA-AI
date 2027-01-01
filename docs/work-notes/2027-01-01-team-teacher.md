# THE TEAM'S TEACHER (owner Jan 1 2027 12:46: "তুমি একজন শিক্ষক হয়ে ... ইন্টেলিজেন্ট তৈরি করা যায় কিনা"; "এটা তুমি নোট করে রেখো ... আলাদাভাবে")
His order: first finish the job in hand, then the next one. This job has its own note, here.
How: read what MIRA really wrote on OUR OWN Page, find what a good salesman would do otherwise, one small rule in its own file, test copy, live, look at the next real chats.
## Lesson 1 · the same line twice (real chat 12:27) · LIVE 12:54
`_shared/saidBelow.ts` (last step of ourMira.ts): a paragraph that stands again further down is left out.
## Lesson 2 · three jobs at once when they say "আমাকে দেখিয়ে দিন" (real chat 10:30) · LIVE 12:54
`_shared/oneHelp.ts`: one job, the number; the voice as a small second way; no video to somebody who says he cannot do it by the video.
Undo: take the two lines out of ourMira.ts, fb-webhook in deploy-list.
Mistake on the way: I first wrote over the existing `onceOnly.ts` here (never pushed); brought back from git at once. Look whether a name is free before writing.
## Lesson 3 · many kinds of goods (real chat 14:38) · LIVE 14:54
`_shared/mixedGoods.ts`: three or more kinds in one message → "one shop takes them all, each its own category; the demo is only a sample". Undo: its line out of ourMira.ts.
## Lesson 4 · how a good seller talks (owner 16:57) · LIVE 17:13
Read: every talk of our own inbox since Dec 29, and how others teach their agents. Seen: same praise and same demo sentence for everybody ("তোতাপাখির মত"), month price not given when asked "after the free days", a job to do for somebody who said "I am busy, tonight", a reminder next day to somebody who had refused, replies beginning with "আর", jute and clay goods → furniture shop.
- `_shared/goodTalk.ts`: TALK_WELL (in READ_PEOPLE, so every shop's MIRA), SHOW_SAMPLE_WELL (only our inbox).
- `_shared/chatMend.ts`: mendStart, monthFirst (amount from the live plans), afterNumber (busy or goods known → only "what time suits you"; nothing known → his voice request stays), kindFirst. Test: chatMend.test.ts.
- nudgeText.ts GONE: no next-day reminder after a refusal. moreGoods.ts: handmade jute/clay → Thalabati.
Test copy: 13 cases, 2 repaired. Undo: the two import lines and their uses in ourMira.ts, GONE in nudgeText.ts, the first line of G in moreGoods.ts; fb-webhook in deploy-list.
Sources: one question at a time (fastbots, proofschat); two choices instead of "say it again" (doi 10.1080/10447318.2026.2626805); one aim per instruction (Intercom Fin guidance).
## Seen in real chats
- 14:06 "আমাকে দেখিয়ে দিন" → only the number was asked (lesson 2 works).
- 14:35 first quiet nudge; the person answered after 3 minutes.
## Read on the web (14:48)
- Zipchat study, 4.2 million shop chats: people who ask the price buy 1.53x as often as the shop's average; talks of 5+ messages convert 12.6 %, one message 6.6 %; handed to a person 11.4 % against 8.2 %. (Linked, not proof of cause.)
- Berkeley (Apr 2026): say back what was understood, say what the bot can do, easy way to a person, never pretend to be a person.
- Advice "hide the price first" (dev.to): no numbers given; not done, his rule is open prices.
## Next lessons (open)
- [ ] first real chats with lessons 1 and 2
- [x] shorter first price answer? Counted since Dec 28: full list 9 of 14 wrote again, short answer 3 of 5. No difference seen, the list stays.
- [x] 15:02 live (owner 15:00): quiet nudge asks "what do you sell" again when that was never answered (quietNudge.ts goods). Before: 1 of 14 answered.
- [ ] count the answers to the new line Jan 2 evening
- [ ] the same way of thinking for ROSE, ARIN, ZAYAN, NAIRA and shop MIRA (focus.ts is only in our inbox)
- [ ] count Jan 2-4: how many write again after the first answer, before and after lesson 4
