# The mind that looks by itself, and THINKING on the screen (Dec 31 2026, his words 09:49 and 09:51)
He: the team only repeats what it was taught, finds nothing out by itself; and while they think it must be seen, like Claude's turning ring.
- src/lib/agentMind.ts (+test): behind think_deeply. It gets the short business facts, decides itself where to look (shop, customers, ads, tasks, old talks, web), up to 5 rounds / 45 s, then answers. Reading only; phone numbers hidden; his own free key; busy model → the next one.
- ONLY the owner's own account now (mindOn = irisAllowed). Everybody else: the old deepThink. For all: change mindOn after his word.
- "দেখছি" with nothing looked up (businessKnow.ts watchLook) → the mind goes and looks.
- Card: workNow.ts thinkCard, WorkNowCard.tsx side MIND: "MIRA · THINKING" with a turning ring and the real steps, gone 4 s after the answer. Phone home, CHATS, chat on the PC.
Not tested: a real answer from Google's free models inside the app (no key here). Look in voice_trace for `mind` after his talk.
Undo: mindOn → false.

## 10:00 "এটাও কোনো কাজ করে না"
His log 09:58: "কে কবে দোকান নিয়েছে": the quick voice took products, then summary, then business_look; the mind was never called, and no tool held the dates.
- src/lib/agentRead.ts (+test): the mind reads 16 lists of the site itself (shops with dates and plans, accounts, orders, visits per day, bills, payments, problems …), own login, database rules decide; no email, phone, address, buyer's name. New database function shop_visit_rows (admin or own shops; not for visitors).
- deepThink.ts mindFirst: on his account shop_control (reading) and business_look go to the mind, whichever the voice picked; two tools for one question = one thought. guide files can be read by the mind.
- lifeAnswer.ts: a question with a date is no longer answered by the plain list of shop names.
- Tried on his own free key with his own words (live-lab think + tools): all 13 shops with dates in 4 s; "13 জন কোন তারিখে" chose visits per day; "কেন অর্ডার করে না" went to the customers' messages.
- Found: his free key had used up 3.8 / 3.7 / 3.6 / 3.5-flash by 10:07 (comes back 14:05); hydrogen / helium hang. So the lite ones stand before those.

## 10:11 For everybody: Student, Personal, Business, main admin ("তোমার মতন তৈরি করো")
Read first: the talker / reasoner design (a quick mouth, a slow mind with the tools), tools made for the agent and tried with real questions, the maker is not the checker, every loop has a hard end.
- mindOn = has his own key. mindRole: me (Student / Personal) · business (his own shops only) · admin (whole site). Each list in agentRead.ts carries `who`; own things are always held to his own rows, also for the admin; a shop owner is held to his own shops because open shops are public in the database.
- New lists: tasks, money he spent, routine and exams, classes, study notes, test marks, notes, notifications, account; for shops costs, team jobs, page posts; for the admin app errors.
- secondLook: gave up after less than two looks → must look elsewhere; a number that stands nowhere → works it out again. The same look asked twice → told to answer or look elsewhere. No counting by eye.
- No answer at all → one own row in rose_misses (kind mind), to be mended.
- Tried on his free key, gemini-3.5-flash-lite: 11 questions of the 4 kinds, one step at a time (live-lab {"mind":"student"…}; words and tools copied by scripts/mind-lab.test.mjs): all went to a right place; sums 5 m/s², 40 m, 1298.56 Tk right; bills right. Mended after it: 21 counted for 22, "per created_at", same question asked twice.
- Checked: IYABD's owner sees no other shop, person, bill, task or note.
Not yet: people without an own key (paid tokens) keep the old way; no test with a real voice.
