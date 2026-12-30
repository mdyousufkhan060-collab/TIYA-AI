# MIRA stopped after a few words in the shop's voice chat (owner Dec 30 08:32)
**Why** · shop_talks d1d6b7b5: the "buyer" lines held MIRA's own words ("আজকে আপনাকে"). Her voice came from the speaker into the microphone, Google took it for the buyer and stopped her. A browser takes only sound of a call out of the mic, not sound played by Web Audio (ROSE had the same on Dec 9, echoLoopback.ts).
**Changed** · public/shopchat/echo.js (own file): loop() plays her through a WebRTC line inside the page; guard() sends silence while she speaks unless a voice is clearly louder than her echo for 0.3 s, so he can still stop her. Wired in chat.js; loaded by chatdoor.js (SILKZO) and door-store.js (all other shops). Loop fails → plays as before.
**Tests** · Chrome: the line opens in 57 ms and sounds; guard: only echo at 4 loudnesses → nothing passes; he speaks over her → passes after 0.3 s with his first letters; t4.py phone + PC no errors.
**Not tested** · a real speaker and mic: he tries it. Very quiet voice over a loud speaker may not stop her.
**Same day, Messenger (08:33)** · our own inbox already had this check since Dec 27 (nairaReads.ts). New: customers' shops in fb-webhook (secondLook), and voice notes are heard by gemini-transcribe-1 with the word list first (miraVoice.ts), old models after it.
**Undo** · revert the commit; deploy fb-webhook.
