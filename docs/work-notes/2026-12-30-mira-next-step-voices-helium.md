# MIRA: next step, unheard voices, a stronger mind (owner Dec 30 22:00: "আরো ইন্টালিজেন্ট করো … নতুন কোন কিছু বাইরেছে কিনা")
**Read** · every Messenger chat of two days (24 people). Good: courage, free days, video, right shop, prices. Weak, again and again:
1. A warm person gets a kind answer with NO next step and stops (help wanted; a long story told; "কাপড়", once more tonight 22:05).
2. Two voices we had asked for were never heard (19:06), and the same line went out twice.
3. Hard questions mostly went to the small model.
**Why the voices failed** · not a busy Google: some phones write their AAC settings (2 bytes) as the first piece of sound inside the MP4; Google answers 400 "corrupted or malformed" to every name and model. Opus voices (OGG) are fine.
**Built** · nextStep.ts (one line by code, last of all in ourMira, because dropAsked takes a second number line out), hearLater.ts (3, 10, 25, 55 minutes, two voices as one, the "we got it" line once), mp4Sound.ts (AAC out of the MP4, the stray piece left out, written as ADTS), miraVoice.ts (real kind by first bytes, log says why), thinkWays.ts (gemini-helium first for hard questions). ROSE on PC and phone: deepThink.ts THINKERS begins with gemini-helium, gemini-4-hydrogen (own free key, falls back by itself).
**Checked** · nextStep.test.ts 7 of 7; test copy: both voices of 19:06 written down correctly; "help me understand", fashion, jeans, reseller, village, cheated, cheaper, price read, right; Helium 8 s. ADTS decoded by ffmpeg from three kinds of MP4.
**LIVE** · mira-test only. fb-webhook waits for his clear word. hearLater not yet run for real.
**Looked up, not used** · Gemini "computer use" tool: phone, desktop and browser, but not on free keys (looked Dec 27). AppFunctions: private preview. OpenWorker, OpenDroid, PokeClaw and others: the same way of working as ours (screen names + picture); nothing copied. Messenger image grid (2 to 6 pictures in one message, June 2026): idea for showing sample shops, needs his OK.
**Undo** · git revert; fb-webhook in deploy-list.
