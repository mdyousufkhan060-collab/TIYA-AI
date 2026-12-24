# MIRA: no more same message again and again (Dec 24 2026)

Owner: "একই মেসেজ দেখা যায় অনেকবার … মানুষের মতন উত্তর দিতে পারে".

What was wrong (business_messages, last 10 days): every repeat was a FREE ready answer (ai_generated=false):
the "অবশ্যই 😊 মাত্র কয়েক মিনিটে…" welcome went out 22 times to 19 people (3 got it twice), the designs list twice to
one person, "হ্যাঁ 😊 প্রথম ১৫ দিন ফ্রি" twice to one person. MIRA's AI replies did not repeat (NO_REPEAT).

Change
- NEW supabase/functions/_shared/freshReply.ts
  - fresh(db, bizId, senderId, body): a ready answer goes to one customer only once in 14 days (fingerprint = text
    without its opening words). Second time → null → MIRA answers with the chat history in fresh words.
  - Opening words varied (অবশ্যই 😊 / জি, অবশ্যই পারবেন 😊 / হ্যাঁ, খুব সহজেই 😊 …; designs intro 3 ways).
  - HUMAN_LINE added to MIRA's Messenger instructions.
- fb-webhook/index.ts: 1 import + designsReply / ourAnswer / freeAnswer wrapped in fresh() + HUMAN_LINE next to NO_REPEAT.
- Deployed via GitHub workflow (supabase/deploy-list.txt). Also puts the Dec 22 MIRA ON/OFF per customer (miraPause)
  wiring live (it was in the repo, fb-webhook had not been redeployed since).

Security: reads only this business's own messages inside the function (service key); no new table or key.
Cost: a repeat question now goes to MIRA (AI) — paid by the same whoPays rule.
Test: write "ওয়েবসাইট নিতে চাই" twice to the MY ROSE BD Page → 1st ready answer, 2nd MIRA's own short answer.
Undo: remove the fresh(...) wrappers and HUMAN_LINE in fb-webhook/index.ts, redeploy.
