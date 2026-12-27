# MIRA helps people get the shop ready, part by part (owner 10:52) + our AI key ran out
- `_shared/helpSteps.ts` (wired in ourMira.ts): videos → still stuck: our help and a WhatsApp voice → what is needed (no papers, never a password) → no computer: phone is enough → goods yes / no → address (name.myrosebd.com or own .com). One part per reply. The same in ROSE: fieldCraft.ts MIRA line.
- Tests: 5 new in mira_golden (w_*). Answered by the AI and right: 24 of 24 + 39 of 39; d_guide_video's test was older than the first short video (public since Dec 27 10:45) and was widened. 13 more got no answer because the key ran out: run them when a key works.
- **The key:** ai_server_keys gemini answers HTTP 402 "prepayment credits are depleted" since about 11:00. It is a PAID prepay key; the owner's rule (Dec 24) is free keys only for our own Page. The many tests ran on it too. Needed: a free key from a Google project without billing (ADMIN › Money › Prices & AI keys › ADD KEY).
- `_shared/keyEmpty.ts`: 402 → one notification to the owner in 6 hours. mira-test takes the newest key first.
- Free AI calls (owner's SeloraX video): mockup MIRA-call-mockup.png sent, waits for his OK. Plan: browser call with Gemini Live on a free key; phone network calls cost money per minute; WhatsApp calls from customers are free but need our number on the Cloud API.
- Undo: git revert; deploy-list.
