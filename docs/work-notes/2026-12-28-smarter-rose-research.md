# ROSE smarter: what was found, what was added (owner, Dec 28 2026 13:57)

He asked: look online for what makes an assistant intelligent, and add it.

## Found
1. Fast voice + a slower, stronger mind behind it (talker / reasoner). The live voice model answers in under a second but reasons weakly.
2. She learns single lines from her own mistakes after a talk; short added lines, never a rewritten long text.
3. Old facts must be replaced, not kept beside the new ones.
4. Google's Live guide: who she is → rules → limits; say exactly when a tool is used; avoid very long rules.

## Added
- `src/lib/deepThink.ts`: tool `think_deeply` for advice, decisions, plans, "why does this happen", sums with several steps. It only thinks: no sending, no changing. Own free key; without one the shared pool.
  `firstMind`: the next model is asked after 4 s (strong free models are often "busy": 503 after 6-7 s); a strong answer wins at once, a light one waits up to 14 s for a strong one; end at 36 s.
- `supabase/functions/_shared/companionPlus.ts` (rose-companion): after each talk also "শব্দ: heard = meant" and "শিক্ষা: what she did wrong and what to do". Same table and limits as before, no new door. A RULE is still saved only on his yes.
- `src/lib/liveShort.ts`: the long demo-shop list is no longer in the live rules; she reads it with read_rose_guide `demo_shops` when needed (about 4,000 letters less).
- Wired in: clientApi.ts (both live connects, typed chat), usePremiumVoice.ts, ackFirst.ts ("একটু ভেবে বলছি"), guideOnDemand.ts.

## Measured (own free key)
- Live 3.8: greeting, song, tasks, capital city → not called; "আচার নাকি জামা" and "মেসেজ দেয় কিন্তু কেনে না" → called, after "একটু ভেবে বলি…". 6 of 6 right.
- Same question: 3.6-flash 24.5 s good; 3.5-flash-lite 5.1 s good; 3.8 and 3.7 busy at that minute.
- Not tested with his own voice. rose-companion's new lines appear only after a real talk.

## Undo
Take `think_deeply` out of the tool lists and THINK_RULE out of sysText in clientApi.ts; learned lines can be seen and removed where his other learned style lines are.

## Left (needs him)
Phone test book with ROSE 68 · plan first, then do · SHOW ONCE (mockup first) · "where she works now" card (mockup first) · fewer rules per message for the team.
