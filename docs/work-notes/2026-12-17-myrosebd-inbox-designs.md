# MY ROSE BD inbox → matching demo designs (Dec 17 2026, owner)

- New supabase/functions/_shared/shopPicker.ts: 16 demo designs with Bangla / Banglish / English business words.
  designsReply(text) → when the person names their business (শাড়ি, cake, computer parts, VFD …), a ready free reply with
  1–3 matching design links + myrosebd.com/mall + "১৫ দিন ফ্রি"; no match → null. OUR_DESIGNS_LINE → MIRA asks
  "কী বিক্রি করেন?" and sends matching links.
- fb-webhook (Messenger DM): when the page's business is MY ROSE BD, designsReply runs BEFORE the AI / premium quota
  (free); otherwise MIRA gets OUR_DESIGNS_LINE.
- STATUS: in the repo, NOT deployed yet — Messenger messages reach us only after Meta gives pages_messaging (Business
  verification). Deploy fb-webhook together with Messenger free answers when the permission arrives (all imports:
  roseMail, salesTalk, thinkAhead, shopManager, noRepeat, ownerTalk, miraVoice, shopPicker …).
- WhatsApp: same designsReply to be used by the WhatsApp inbox when the WhatsApp Cloud API number is live.
- Add a line in shopPicker.ts whenever a new demo design is added (also ourShops.ts).
