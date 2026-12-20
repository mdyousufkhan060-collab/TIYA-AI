# MIRA / ROSE customer replies think like a person (Dec 20 2026)

Owner 15:35: "মানুষের মতন ভেবে উত্তর… ইন্টেলিজেন্ট".
- LIVE now (no deploy): `site_settings.sales_talk` got a new section "THINK AND TALK LIKE A REAL PERSON" (think first about the
  person and feeling, understand meaning not keywords, natural small talk, human length, empathy, general knowledge OK but shop
  facts only from shop data, remember the chat, honest if sincerely asked "are you human", mirror style). salesTalk() feeds it
  to the website live chat (rose-chat) and Messenger (fb-webhook). Old text kept in `sales_talk_backup_20261220`.
- Repo, waits for the PC deploy of fb-webhook: Messenger chat memory 8 → 16 lines, 300 → 500 letters each.
- Kept on purpose: never invent prices/stock/offers; discount, refund, complaint → owner YES.
Undo: `update site_settings set value=(select value from site_settings where key='sales_talk_backup_20261220') where key='sales_talk';`
