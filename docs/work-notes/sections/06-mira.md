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
- [ ] The GAVE THEIR NUMBER list is NOT live yet: database done, commit on main, Vercel said "rate limited" (100 builds a day). Pushed again Dec 30 08:20.
- [x] Dec 29 23:05 live: one message 2-3 h after they go quiet (three lines). [ ] first look Dec 30 14:10
- [x] Dec 30: shops and CALL MIRA: word list, hear first, second look before a written answer (live)
- [ ] The same second look for Messenger (fb-webhook): waits for his word
