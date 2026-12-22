# MIRA: confidence gate, "don't know" book, lead reminder — Dec 22 2026 (owner: "যেন কোন ভুল না হয়… করো")

1. **Confidence gate** — `_shared/sureGate.ts`. MIRA's JSON now has `"sure":0-100` (comment and Messenger prompts, SURE_LINE).
   If she wants to reply but sure < 60: the customer gets "একটু অপেক্ষা করুন, আমি দেখে এখনই জানাচ্ছি", the reply becomes
   ask_owner (the owner gets her draft and the question in the normal approval/INBOX path), and the question goes to agent_gaps.
2. **"Don't know" book** — table `agent_gaps` (owner reads own rows; admin all), cron `naira-gap-book` Saturday 09:07 Dhaka:
   NAIRA sends each shop owner a list of last week's questions. His INBOX answers already become lessons (agent_lessons trigger).
3. **Lead reminder** — `_shared/leadNudge.ts`, on the fb-webhook followup cron every 15 min. It sends ONE reminder 20–23 h after a
   customer's last message, when the last word was ours and they went quiet. The text is `businesses.lead_nudge_text`, written
   by the owner (NULL = OFF, the default). Once per customer per 24 h; it goes through sendDm, so the STOP-ALL switch stops it too.
   Rows go to lead_nudges + business_messages (status lead_nudge).

Undo: set lead_nudge_text to NULL; remove the sureGate lines in fb-webhook; `select cron.unschedule('naira-gap-book')`.
