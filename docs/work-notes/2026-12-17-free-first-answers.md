# Free first answers in the shop chat (Dec 17 2026, owner: "সাধারণ মেসেজ অটোমেটিক যাবে, টোকেন খরচ না হয়")

What it does
- Before any AI call, the shop chat (rose-chat) answers the most common short questions straight from the shop's own
  data: greeting, thanks/ok, delivery charge + days, cash on delivery / bKash-Nagad-Rocket numbers, address, phone /
  WhatsApp, return rule (only if the shop wrote one), how to order, order status (→ shop WhatsApp), price of ONE named
  product (+ stock + delivery charge, MIRA's THINK AHEAD rule), bare "দাম কত?" (asks which product).
- Only messages of ≤ 14 words with exactly one topic; mixed or unclear → MIRA (AI) as before. Missing data → AI.
- A bare "দাম কত?" / greeting in the middle of a talk (customer wrote in the last 30 min) → AI (needs context).
- The same free answer never twice in one chat (second time → MIRA / the shop).
- Order: the shop's own AUTO REPLIES (store_auto_replies, owner-written) first — now also for AI shops — then free
  answers, then MIRA. Website-only shops without AI also get free answers (then the owner answers by hand).
- Saved as rose_chat sender 'owner' with new column auto = true; MIRA's owner-style examples skip auto rows.
- Bangla / Banglish → Bangla script answers with Bangla digits; English → English.
- Demo shops: data read from the demo info text. The 3 new demo shops (dapperclub, bytebuild, powertech) were missing
  from DEMO_IDS (their chat said "No chat") — fixed.

Files
- supabase/functions/_shared/freeAnswers.ts (new) — freeAnswer(), demoShop().
- supabase/functions/rose-chat/index.ts (v45) — builds FreeShop for store / business / demo, wiring, auto flag.
- supabase/functions/_shared/ownerStyle.ts — skips auto rows.
- Migration rose_chat_auto_flag: rose_chat.auto boolean default false.
- Deploy v45 also carries the repo's Dec 14–15 laterBuyer (server AI switch) and promptGuard (mira-draft) edits.

Test (done live): demo foodbazaar "ডেলিভারি চার্জ কত?" → free answer; demo powertech "siemens v20 er dam koto?" →
price + stock + delivery; "বিরিয়ানিতে কয় পিস মাংস…" → MIRA (AI).

Undo: remove the free-answer blocks in rose-chat (marked Dec 17 2026) and redeploy; the auto column can stay.
Next: same free answers for WhatsApp (wa-shop) and Messenger when those channels answer customers.
