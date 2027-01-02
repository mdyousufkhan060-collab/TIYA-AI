# MIRA · Messenger, WhatsApp, calls
Updated Dec 28 2026.

## Checked
- [x] Free key answers, test copy (mira-test)
- [x] Lesson price filter live

## Left
- [ ] Learning from his answers (fb-webhook): waits for his clear message
- [ ] A real shop customer's connected Page
- [ ] CALL MIRA: his test on a real phone
- [ ] SIM call: first to his own second number
- [ ] RESULT BOOK not started
- [ ] 4 customers without the right text (Mistri Bari, Md Rakib, Avenro Shoe, Sharmin Ira)

## MIRA talks by voice in every shop's chat (Dec 29 2026, note 2026-12-29-mira-talks-in-shop-chat.md)
- [x] SILKZO: chat box with writing and voice, order form filled by voice, order after a clear yes
- [ ] His test on a real phone (silkzo.com, round MIRA button)
- [ ] After his OK: all other shops and demos (host-store.js for store.html; chatvoice.js and mira-sell.js then rest), first IYABD
- [ ] In the shop admin: one line that tells the owner to put his own Gemini key (only IYABD has one of 11)
- [ ] CALL MIRA: his test

- [x] Dec 29 17:45: chat with voice + writing in EVERY shop (demo shops only say "demo"); full address with upazila + district; prices in words. Note: 2026-12-29-shop-chat-in-every-shop.md
- [ ] Shop owners put in their own Gemini key (only IYABD has one), else voice stays off there
- [x] Dec 29 18:54 live on his word: price kept, complaints, handmade / many goods, beginners' words, prices in plain words. Next: see it in real chats.

- [x] Dec 29 21:10 MIRA CHECK live in main admin › Team. [x] 21:01 fb-webhook live on his word (21:00). [ ] see the first UNDERSTOOD line from a real chat
- [ ] Gemini news Dec 2026: gemini-live-1 and gemini-helium free tier; gemini-2.5-*-preview-tts may stop from Jan 30 2027 (13 places in our code, change to gemini-3.8-flash-tts)

- [x] Dec 29 22:10 looked at all chats of the day (10 people): 5 weak answers, all BEFORE the 18:54 / 21:01 deploy (complaint not understood, many goods → clothes shop, handmade → furniture shop, price without the monthly line). First chat after it (22:04 "জি") answered right, first UNDERSTOOD line seen.
- [ ] Small: shop name said twice "Poshakmela (Poshakmela)" (rightShopName.ts turns the old name in brackets into the new one). Needs his word for fb-webhook.
- [x] Munni Khanam: he talked and wrote to her (Dec 29 22:40), marked DONE in the list.
- [ ] To write: Md Nuruzzaman wants help (cosmetics, no number yet).
- [ ] Dec 29 22:11 he asked: MIRA writes by herself on WhatsApp to people who gave their number (slowly, so Meta does not notice). Hiding from Meta: no. Official way: Cloud API, only people who said yes to WhatsApp, approved first message (Bangladesh Oct 2026: marketing $0.0732, utility/service $0.0037, 1,000 service messages a month free), 250 new people a day without verification. Waits: Business Verification, his number choice, his YES (wa-shop / wa-webhook locked). Free now: WHATSAPP button with ready text in MIRA CHECK › WAITING (offered, mockup first).
- [x] Dec 29 22:22 live on his word: voice asked right in Messenger, MIRA hears it, he gets a note with number + words. [ ] see it with a real customer.
- [x] Dec 29 22:31 live (his OK 22:29): GAVE THEIR NUMBER list with WHATSAPP / CALL / DONE, main admin › 5.1 Team › E, on top. [ ] he presses it once on his phone.
- [x] The GAVE THEIR NUMBER list is live on the website since Dec 30 08:32 (Vercel success)
- [x] Dec 29 23:05 live: one message 2-3 h after they go quiet (three lines). [x] looked Dec 30 14:25: none sent yet, nothing wrong (all wrote 22:26-00:44, the time fell in the night; two from today are inside or before their 2-3 h) · [ ] first real one
- [x] Dec 30: shops and CALL MIRA: word list, hear first, second look before a written answer (live)
- [x] Dec 30 08:33: Messenger: customers' shops checked before sending; our own inbox had it since Dec 27; voice notes heard with the word list
- [x] Dec 30 08:32: shop voice: she no longer hears herself (echo.js) · [ ] his test on his phone / PC speaker
- [x] Dec 30 08:40: CALL MIRA uses echo.js too · [ ] his test
- [x] Dec 30 08:40: shops: the same general question is answered from what was kept (shop_answers)
- [ ] Boy / girl voice with picture change + GET FREE KEY button (11 of 13 shops have no key): mockup first, waits for who the boy is
- [x] Dec 30 11:02: no spare words, "ধন্যবাদ" once (shortTalk.ts), every shop · [ ] his test on silkzo.com
- [x] Dec 30 12:3x: a buyer who comes back is known (browser or Gmail); reviews by voice with Gmail, only real buyers · [ ] his test with Gmail
- [x] Dec 30 12:3x: she is quiet when the buyer speaks in the middle, goes on from there · [ ] his test on his phone · [x] the same for CALL MIRA and ROSE (12:28)
- [x] Dec 30: MIRA button opens with one press (slip, glide, slow net) · [ ] his test on his phone
- [ ] Dec 30 12:22: people who talk by voice again and again without ordering: advice given, nothing built; waits for his "ঠিক আছে", then a mockup of the unblock list
- [x] Dec 30 12:47: signed in with Gmail → MIRA never asks for it again
- [x] Dec 30 12:58 VOICE LIMIT live (note 2026-12-30-voice-limit.md): 3 talks a day without an order, UNBLOCK in INBOX › Website chat › the customer · [ ] first real one
- [x] Dec 30 13:20 live: MIRA in the shops thinks like a shopkeeper, sees product photos, order status, asks the owner, budget (note 2026-12-30-mira-thinks.md) · [ ] his test by voice · [ ] waits for his choice: buyer sends a photo, tell me when it is back in stock, size chart by itself, answers the owner gave are kept
- [x] Dec 30 14:1x live: the owner answers a question MIRA sent him → kept for the next buyer (note 2026-12-30-mira-owner-taught.md) · [ ] MIRA LEARNED list with DELETE waits for his OK (mockup sent) · [ ] first real one
- [x] Dec 30 15:1x live: prices as a list with per cent, one length alone, "সেল না হলে", "চলল না", "ওয়েবসাইট কেন", "অফলাইনে দোকান" (note 2026-12-30-mira-price-lists.md) · [ ] look at the first real ones · [ ] CALL MIRA does not have them yet
- [x] Dec 30 15:11: prices per length, no sales, why a website, could not manage, offline shop: also in CALL MIRA, INBOX drafts, ROSE and the team in the app (planWhy.ts)
- [ ] Hear these answers once in a real call

- [x] Dec 30: learns how he answers in Messenger (night study)
- [x] Jan 1 14:54 many kinds of goods: one shop, demo only a sample (mixedGoods.ts)
- [x] Jan 1 14:35 first quiet nudges went out, one person answered in 3 min
- [x] Jan 1 15:02 quiet nudge asks what they sell
- [ ] first owner lesson seen in chat_insights
- [x] GET FREE KEY card: he does NOT want it in the shops (Dec 30 17:14)
- [ ] Dec 30 22:25: next step by code, voices of phones Google refused, Helium for hard questions: ready in the test copy, fb-webhook waits for his word (note 2026-12-30-mira-next-step-voices-helium.md)
- [ ] Idea: sample shops as an image grid in Messenger (needs his OK)
- [x] Dec 30 22:30: MIRA live (his word 22:27): next step, voices of every phone, Helium. [x] 23:00 four pictures of the sample shop in one message; [ ] see the first real one arrive

- [x] Jan 1 2027: night line, English letters, once-only links and pictures, own name later: live
- [x] Jan 1 02:35 focus.ts live; [ ] same for ROSE, ARIN, ZAYAN and shop MIRA; [ ] look at the first real chats
- [x] Jan 1 17:13 lesson 4 live (goodTalk.ts, chatMend.ts); [ ] count Jan 2-4 whether more people write again; [x] ARIN lesson 1 (17:35), his test good 17:43; [x] ZAYAN lesson 1; [x] nextVideo.ts live 18:02, [ ] look at the first idea; [x] NAIRA lesson 1, his test left
- [x] Jan 1 two-word writers (2027-01-01-few-words.md) · [ ] OWNER'S YES on a note must be silent (ownerYes.ts is ready, not live: waits for his word)

- [x] Jan 2 2027 17:20 wrong Bangla spellings mended by code in every answer (spellRight.ts), live; note 2027-01-02-spell-right.md
- [x] Jan 2 17:45 (his yes 17:21) self-check (06:21, 10 questions in turn) and practice (01:33, 2 talks) run on his own FREE key also while PAUSE AI is on; the main SERVER AI switch still stops them
- [x] Found by them and mended, live: "daily or monthly?" gets its plain answer first (dayOrMonth.ts); "what do you sell?" not again within 3 answers (focus.ts)
- [x] Jan 2 17:55 (his word 17:42) our team builds a shop in at most 2 days after photos and prices (teamDays.ts, planWhy.ts), live
- [ ] Weekly list of new wrong words; second reading for stiff / repeated sentences
- [x] Jan 2 18:35 a message that came while his free key was away is answered when the key is back (keyBack.ts); undo = take its line out of fb-webhook
- [x] Jan 2 19:50 the price last, live (priceLast.ts) · [ ] Jan 9: count how many write again after the price
- [x] Jan 2 20:15 3 months first; who comes back is phoned (cameBack.ts) · [ ] after 10 sales: does anybody take 1 month?
