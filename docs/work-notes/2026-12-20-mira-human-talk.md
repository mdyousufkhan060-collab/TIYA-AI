# MIRA / ROSE customer replies think like a person (Dec 20 2026)

Owner 15:35: "মানুষের মতন ভেবে উত্তর… ইন্টেলিজেন্ট".
- LIVE now (no deploy): `site_settings.sales_talk` got a new section "THINK AND TALK LIKE A REAL PERSON" (think first about the
  person and feeling, understand meaning not keywords, natural small talk, human length, empathy, general knowledge OK but shop
  facts only from shop data, remember the chat, honest if sincerely asked "are you human", mirror style). salesTalk() feeds it
  to the website live chat (rose-chat) and Messenger (fb-webhook). Old text kept in `sales_talk_backup_20261220`.
- Repo, waits for the PC deploy of fb-webhook: Messenger chat memory 8 → 16 lines, 300 → 500 letters each.
- Kept on purpose: never invent prices/stock/offers; discount, refund, complaint → owner YES.
Undo: `update site_settings set value=(select value from site_settings where key='sales_talk_backup_20261220') where key='sales_talk';`

## Update 19:10 — Page/WhatsApp auto-reply answer, talk like the customer
- Changed: site_settings.sales_talk section "FACEBOOK PAGE / WHATSAPP / INSTAGRAM AUTO-REPLY FOR CUSTOMERS" (7 rules): match the customer's tone/length, WhatsApp also needs Meta, give the free 15-day news in the same reply, "AI manager" works today on the website chat, other-platform site links are not "checked", no "team will contact" escape.
- Backup before change: site_settings key sales_talk_backup_20261220b.
- Undo: copy that backup value back into sales_talk.
- Test: send Messenger "শুধু হোয়াটসঅ্যাপে চালানো যাবে?" to the MY ROSE BD page.
