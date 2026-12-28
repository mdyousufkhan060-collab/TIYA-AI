# The next-day reminder fits the person (owner Dec 28 2026 10:03 "ঠিক আছে তুমি মেসেজ বদলাও")
Before: one line for everybody, day and night (53 sent, 1 came back); off since Dec 26 08:05.
Now (`businesses.lead_nudge_text` of MY ROSE BD): `ভাই/আপু, কাল আপনি {পণ্য} দোকানের কথা বলছিলেন। কোথাও আটকে গেলে শুধু "দেখান" লিখুন, আমি দেখিয়ে দেব।`
- "ভাই/আপু" becomes the name + স্যার / ম্যাডাম (whoIsIt.ts), {পণ্য} the goods from their own words (nudgeText.ts, a fixed list, no AI).
- Goods unknown → no reminder (he said yes only to this line). Wrote today, 21:30-9:00, gave a number, said no, illness → none.
- "দেখান" after it = "কিভাবে দোকান খুলব, আমাকে দেখিয়ে দিন" for MIRA: our first video + the number is asked. After "নমুনা দোকান দেখাব?" it keeps its own meaning.
- Test copy: 3 of 3 good; build check in old-mistakes.mjs.
Look at the result after some days: status lead_nudge in business_messages, who wrote after it.
Undo / off: `update businesses set lead_nudge_text=null where id='9a1e970b-…'`.
