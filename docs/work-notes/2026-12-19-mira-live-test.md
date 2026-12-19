# 2026-12-19 — MIRA live test (MY ROSE BD inbox)

Why: owner asked to check carefully after MIRA told lead Ebrahim "trial started" and asked for ৳249.

What was built
- Edge function `mira-test` (cron key only, sends nothing) — same model order as fb-webhook ask(): Groq gpt-oss-120b → Gemini 3.5 flash 900.
- Table `mira_test_prompts` (RLS on, no grants): `head` = MIRA's static prompt; `backup_payment_desc` = old payment_methods/description before today's change.
- SQL `_mira_test(cases jsonb)` (no grants): builds BUSINESS DATA from the live MY ROSE BD row + products, posts to mira-test; read results from net._http_response.

Data changes (MY ROSE BD business row, no code)
- business_rules rule ৩: WhatsApp auto reply also only after Meta; now = phone app collects WhatsApp Business + Page messages into Inbox, MIRA drafts, owner sends.
- rule ৪: no promise about connecting an outside website.
- payment_methods: no money taken now; bKash/Nagad after Meta approval.
- description: ROSE Business line (team does replies/orders/courier/shield/reports; 1 month free, then ৳5,000/year; separate from ROSE Basic/Pro/Premium).
- Undo: copy values back from mira_test_prompts 'backup_payment_desc'.

Results (12 cases): after the changes MIRA no longer says "started", never asks for bKash, says Messenger/WhatsApp auto reply comes after Meta, gives ROSE Business price, sends leads to ask_owner.
Open: Gemini fallback hits MAX_TOKENS at 900 (reply lost → ai_failed). Real inbox: 0 ai_failed in 14 days (Groq answers first). Fix on next fb-webhook deploy: maxOutputTokens 900 → 2000.
Store update: none.

## Update (same day): NAIRA gate + all six tell only the truth
- New `supabase/functions/_shared/sendCheck.ts` — `nairaGate()` runs on every MIRA auto reply in fb-webhook (Messenger + Page comments). Holds a reply (→ ask_owner + holding line + NAIRA's reason to the owner) when it has: a price not in the shop data, an unknown phone number, a secret, "activated / set up / refunded", or asks for money while the shop data says no money is taken. Tested on 11 cases + all 18 real past replies: caught only the bad Ebrahim reply, no false stops.
- fb-webhook v30: `nairaGate(...)` around both `jsonOf(ask(...))` calls; Gemini fallback maxOutputTokens 900 → 2048 (MAX_TOKENS cut replies). Deployed inline (credential-looking refusals); all 21 live files verified identical to repo; GET returns "ROSE page inbox".
- New `src/lib/agentBrains/nowTruth.ts` (TRUTH_NOW) added in `agentTalk.ts` agentPersona for ROSE, the 4 teammates and RAFI: done only when a tool result shows it, no guessing facts, Meta line, no money for MY ROSE BD, re-read before answering. When Meta approves, edit the META line.
- Undo: remove the nairaGate wrap (2 lines) + the 2048 change; remove TRUTH_NOW import and 3 uses.
- Store update: none (web + server only).
