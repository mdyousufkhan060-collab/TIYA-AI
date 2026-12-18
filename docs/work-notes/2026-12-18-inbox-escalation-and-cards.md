# Inbox: 10 design cards, Bangla by default, MIRA speaks only on real escalation (Dec 18 2026, 21:30)

Owner: a real customer got only 2 shops; MIRA still talked again and again; asked to research how such systems work.
Research (chatbot → human handoff practice): the bot answers routine questions itself and notifies the team only on clear
triggers (asks for a person, frustration/complaint, discount/authority, not in the data), with the full context, once.

- `_shared/shopPicker.ts` designList(): matching designs first, then the others — 9 + "all designs" = 10 cards
  (Messenger generic template and WhatsApp carousel both max 10).
- `_shared/replyLang.ts` (new): reply in Bangla unless the message is clearly English (Banglish "Kapor", "Ekhon 15 den
  free" → Bangla). Used by shopPicker.designsReply and ourAnswers.
- `fb-webhook/index.ts`: a sticker / 👍 (sticker_id) is kept as "seen" — not flagged for the owner.
- `src/hooks/useInboxVoice.ts`: MIRA speaks only for needs_human, and once per customer per 10 minutes.
- Deployed: fb-webhook v29 (all 17 files verified identical to the repo), wa-webhook v6.
- Undo: revert the commit and redeploy the two functions.
