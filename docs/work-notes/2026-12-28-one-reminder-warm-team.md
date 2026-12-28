# One reminder, said once · the team talks with more care (Dec 28 2026, owner 08:30)
**Asked:** (1) last night he asked the PC ROSE to remind him at 10; she said the same thing again and again. (2) teach the team how Claude talks with people: warm, understanding.
**What was wrong (his log Dec 27 23:41):** "ঠিক আছে" → "ঠিক আছে … মনে করিয়ে দেব" → saved → "দুঃখিত, ঠিক বুঝিনি" (the saved answer was read as unclear words) → another sentence saved the same reminder again. Two rows for 10:00.
**Done**
- NEW src/lib/remindOnce.ts: the same thing at the same time is kept once; after saving one line, and silence when she already said it; time spoken like people (কাল সকাল ১০টায়); at the time his own words, once.
- Wired: saveItemTool.ts, clientApi.ts (live + chat), usePremiumVoice.ts (ready line, no second AI round), useOwnerAlerts.ts.
- DB: _rose_fire_task_reminders: "শেষ সময়" only when it is another time. Grants unchanged (nobody from outside).
- His double row for 10:00 ("কাজ আছে") marked done; "আমার একটা কাজ আছে" stays.
- NEW src/lib/heartTalk.ts (ROSE, MIRA, ARIN, ZAYAN, NAIRA, RAFI through agentPersona) and supabase/functions/_shared/heartTalk.ts (MIRA with customers, ourMira.ts).
- scripts/old-mistakes.mjs: 3 new lines.
**Test:** "কাল সকাল ১০টায় মনে করিয়ে দিও, আমার একটা কাজ আছে" → one line; TASKS & REMINDERS shows one row. Not tested on his real PC.
**Undo:** revert the commit; fb-webhook deploy again. **Store update:** none (website code).
