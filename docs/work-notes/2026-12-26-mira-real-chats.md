# MIRA and the team learn from the real chats of Dec 24-26 (owner, Dec 26 2026 00:35)
- Read: every Messenger chat and page comment of 36 hours.
- `_shared/realChats26.ts`: REAL_CHATS (nine moments and how to answer) goes into ourMira.ts after the plans; laterLine() in fb-webhook answerOurs: they wrote one more line while she was writing → only the newest message answers, once (never when a number was given, never after 45 s).
- `src/lib/agentBrains/fieldCraft.ts` MIRA line: the same for the team in ROSE.
- chat_insights: two old hints corrected (price: step by step, not only the link; reseller: name our wholesale).
- Tests: mira_golden q_free_first, q_goods_after_price, q_three_buttons, q_own_brand; each run 3 times before live: 12 of 12.
- Open for the owner: (1) after the first price answer few people write back; asking "কী বিক্রি করেন?" instead of "কোনটা নিতে চান?" may work better, his rule of Dec 25 21:22 was not changed; (2) direct-call number 01777885978 in support_info against the Dec 8 rule "only 01719188777".
- Undo: remove REAL_CHATS and laterLine lines, deploy with deploy-list.txt.
- Store update: none (server); fieldCraft goes with the website.

## 07:40: the night of Dec 26 (owner 07:33)
- 11 people wrote between 00:30 and 07:12; every one was answered. New lines in realChats26.ts: small pieces after a number get one short line; no number request together with a sample shop; boosting question answered first; one way of addressing.
- `laterNumber()`: "সাহায্য লাগবে" and the number seconds later → the number message answers both, once (fb-webhook answerOurs). Complaints and refunds are never merged.
- Tested 6/6 with the real AI before live. Not changed (owner decides): "কোনটা নিতে চান?" after the price (3 of 8 answered, 0 numbers since Dec 23); the day-after reminder (53 sent, 0 answered, also goes out at 1-6 at night).

## 07:50: the owner left both decisions to us ("যেটা ভালো মনে হয় … সেটাই কর")
- The day-after reminder is OFF: businesses.lead_nudge_text = null (53 sent, 0 answers, also at 1-5 at night). To switch it on again put this text back:
  `ভাই/আপু, গতকাল আপনি আমাদের সাথে কথা বলেছিলেন 😊 আর কিছু জানার থাকলে নির্দ্বিধায় জিজ্ঞেস করুন — আপনার দোকানের ওয়েবসাইট ১৫ দিন ফ্রিতে চালিয়ে দেখতে পারবেন: myrosebd.com`
- After the price MIRA no longer asks "কোনটা নিতে চান?" but "আপনি কী বিক্রি করেন?" (or offers a sample shop when the goods are known): _shared/planTalk.ts steps 1 and 5. Look at the result after a few days: how many answer.

## 20:00: "set it up on my page, explain how" and the WhatsApp voice (owner 19:51, 19:54)
- realChats26.ts, FROM THE EVENING OF DEC 26: set-up request gets yes + the real steps (never only "the team will explain"); "৯৯, ৯৯+" = a 99-taka shop; "আজকে না কাল" → ask the time, tell the owner; "একটা স্যাম্পল বানিয়ে দিন" → ask shop name and photos. fieldCraft.ts MIRA line: the same for the team in ROSE.
- leaveVoice.ts: who gives a number always gets the same two clear steps at the end, written by CODE (MIRA had softened it to "চাইলে … রাখতে পারেন"). Her own lines about WhatsApp / voice / "team will contact" are taken out first, so nothing is said twice. Our own inbox and our own page comments only.
- Tests with the real AI before live: 12 of 12 and 6 of 6. Golden: q_setup_on_page, q_number_voice.
- Undo: git revert of leaveVoice.ts / realChats26.ts, deploy fb-webhook and mira-test with deploy-list.txt. Store update: none.

## 21:45: no adverts for others; people who sell their WORK (owner 21:14)
- Seen: an electrician (21:06) got a goods shop, then "our team helps with adverts", and gave his number for that. Also a homeopathy seller at 02:15.
- `_shared/ourServices.ts` (new): what we do (website, ROSE, wholesale clothes) and do not do (adverts, boosting, notices, jobs, workers); tradesmen sell work: no goods shop, no sample. Wired into ourMira.ts; the old boosting line in realChats26.ts replaced; "বিজ্ঞাপন" taken out of the ready ROSE answer (ourAnswers.ts, also WhatsApp).
- ROSE and MIRA inside the app: fieldCraft.ts rose + mira. A shop owner's own ads stay ARIN's lane.
- Tests: real AI before live 7/7 on the final version. Golden: q_no_adverts, q_tradesman_work. WhatsApp: no such message found in 10 days; WhatsApp answers only the ready questions, the rest waits for the owner.
- Undo: remove OUR_SERVICES from ourMira.ts, deploy fb-webhook and mira-test. Store update: none.
