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

## 10:39 The teacher: exam, lessons, exam again
Read first: playbooks that grow (ACE), workflow memory (keep the way that worked), examples beside clear rules (Google's few-shot page).
- Exam of 12 harder questions on gemini-3.5-flash-lite (one step each): 7 good, 5 weak (compare two weeks, why no orders, more ads or not, what first, money with the courier / spending against last month).
- src/lib/mindLessons.ts (+test): 18 lessons by KIND of question, each kind of user his own; one weak / good answer side by side. Same 5 asked again: all 5 went to the right places; 7 new ones never taught: 5 right at once, "হুডি" found nothing in English names (lesson + note from the list), a sad question looked in one place only.
- Answers looked at: false hope ("অবশ্যই হবে"), pet names → lesson and secondLook stops them.
- Experience: which places answered a question is kept on the device (no names, no data; 40 at most), shown for a similar one, thrown away when he says it was wrong or signs out.
- agentRead: done = 0 / false understood; per day also gives 7 days beside the 7 before; visits without grouping come per day, source, product; an empty answer says when the condition was the reason.
Exam again after any change of the words: npx vitest run scripts/mind-lab.test.mjs, deploy live-lab, SQL as in this note's date.

## 10:56 What thousands of people ask (lesson book, part 2)
Kinds taken from real use: Bangladesh Oct 2026 (Anthropic Economic Index: writing 28 %, learning 20 %, programs 17 %, research 7 %, documents 7 %) and the ChatGPT study (NBER 34255).
- src/lib/mindLessonsLife.ts: 21 kinds (write, better, MCQ, assignment, code, sick, law, big decision, quarrel, buy, OTP, profit fraud, true or not, religion / politics, ideas, long text, "you are wrong", ask or answer, cooking). Helplines looked up Dec 31: 999, 16263, 16430, 109, 1098, bKash 16247.
- What he will copy or read stands between <<< and >>>: in the chat on his screen, not read aloud (splitWritten in deepThink.ts).
- Danger (OTP / PIN asked, cannot breathe, bleeding …): answered at once, nothing looked up first (NOW in agentMind.ts).
- Exam, 12 questions before: 5 looked into his account for nothing (law, job, quarrel, OTP, profit), MCQ with the answers read out. After: 18 questions; sums and physics checked by hand, right; the job question still looks at his tasks first (harmless).
Left: his own voice; a real sick / law answer with the web; people on paid tokens.

## 11:10 The exam room, and the teacher behind the pupil
- scripts/mind-exam (entry, shims, pack.mjs) packs the REAL mind for live-lab: {"own":true,"exam":[{"role","q","shop"}],"tag"} → results in system_logs (source mind_lab). Real data of our own shops, his own free key, reads only; not in there: shop tool, Messenger, ads, old talks, web.
- Exam 1 (8 questions): 4 faults a one-step test never showed: 25 instead of 22 people (empty last_seen), two weeks taken from two answers, "95 % cotton" of all hoodies (true for 5 of 13), the place of the logo guessed. Mended: days_not_seen, weeks carry from / to, whole numbers in secondLook, guide find = words through every guide, one product in a post.
- Exam 2 (6): 22 right, 64 / 49 and 314 / 68 right (database 315 / 68), MY DETAILS for the logo right, train 100 m right. Left: the post still said one cloth of all → secondLook now refuses that (not examined again); a Devanagari letter → allBangla.
- master(): the light mind looks and writes, a strong one (3.8 / 3.7 / 3.6 / 3.5-flash) checks it once against the facts. Unit tested only: his strong ones were used up; they come back 14:05.
- Real app: SILKZO's owner account has no Gemini key, so nothing could be asked there.
- His two video texts (agents): tools, a goal of its own, memory, cheap mind for small work and strong for hard, skills written down, WATCH a thing and tell when it changes. We have all but the last as something he can order himself.
