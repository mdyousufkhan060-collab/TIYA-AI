# MIRA's self-check and practice run again (owner Jan 2 2027 17:21 "হ্যাঁ পরীক্ষা চালু করো")
They rested since Dec 30: both asked _ours_ai_on(), false while PAUSE AI is on for his own Gmail. His switch was not touched.
**Now:** both ask only _server_ai_on() (the main switch). Keys: only his own FREE key (_user_agent_keys), never ai_server_keys / the paid one. mira-practice read ai_server_keys before.
- _mira_selfcheck_start(): 10 questions a day in turn (87 in about 9 days), small model, so the 20 good free answers a day stay for customers. 24 at once did not fit in the 150 s.
- mira-practice: 2 talks a night, small model, waits 20 s when the free minute is full, keeps the judge's raw words when a talk is not judged.
**First run:** 8 of 10. One was the exam's old wording (r_banglish, corrected), one a real miss → dayOrMonth.ts. Practice: "what do you sell?" four times in a row → focus.ts. After that both talks passed all six rules.
Test: select _mira_selfcheck_start(); a minute later select _mira_selfcheck_eval(); select _mira_practice().
Undo: put _ours_ai_on() back in both places.
