# ROSE reads and answers the Page's customers; MIRA sees photos (Dec 24 2026, owner 21:13)
Problem: he told ROSE three times to send the pharmacy shop link to the customer who sent Pampers photos. She had no tool for Page customers, so she only opened the phone's Messenger ("check messenger"). A message with only a photo was saved as "[ছবি / ফাইল]" and nobody looked at it.
New:
- src/lib/customerInboxTool.ts: tool customer_inbox (waiting / read / reply) and CUSTOMER_INBOX_RULE. Wired in clientApi.ts (chat, both live voices), usePremiumVoice.ts, agentTalk.ts (rule for all agents), nowTruth.ts (one line).
- supabase/functions/_shared/miraEyes.ts + 1 block in fb-webhook onMessage. Product photo: saved as "[ছবি] …" and answered (MY ROSE BD: matching demo shop; other shops: usual answer from shop data). Payment slip, complaint, damaged item, person, paper or unsure: only described, stays for the owner.
- shopPicker.ts: Pampers / diaper words = MediCare; designKinds().
Safety: first reply call only keeps a draft; his yes sends exactly that draft (10 min). Sending uses fb-webhook inbox_reply, which checks the page belongs to the caller. Reads only his own business_id under RLS. Other shops' photo reading uses whoPays (their key or tokens).
Tested: build, webhook bundle, tool with a fake inbox (unread photo, bent words, name, yes with other words sends only the draft). NOT tested yet: a real photo on the live webhook, a real voice talk.
Undo: remove customer_inbox from the tool lists; remove the photo block in fb-webhook and redeploy.
