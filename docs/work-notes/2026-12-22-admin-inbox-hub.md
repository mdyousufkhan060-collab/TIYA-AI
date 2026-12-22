# Admin › 2.4 INBOX hub — Dec 22 2026 (owner OK on mockups, phone + PC)

`src/components/admin/AdminInboxHub.tsx` = first tab "INBOX" of 2.4 (old tabs kept: MY ROSE BD · CONNECT, Shops' inboxes,
myrosebd.com chats). Step 1 channel bars 2.4.1–2.4.6 with official logos + NEW counts → step 2 who wrote (newest/new first,
shop name) → step 3 the customer: phone found in their messages (CALL / WhatsApp), the talk as bubbles, MIRA DRAFT + SEND.
Phone: one step per screen, ‹ Back and the phone Back (history state) go one step back. PC ≥ 900 px: 3 columns.
Light/dark: Tailwind base = light, dark: = dark (html is always .dark; .adm-light turns dark: off) — MiraDraft got the same
light/dark classes so it is no longer white text on white / dark box inside the light admin.
Reads business_messages (RLS business_messages_admin_all) — never marks seen. SEND only works for pages the admin owns
(fb-webhook inbox_reply checks the owner); other shops' chats: COPY.
Profile photos: blocked until Meta "Business Asset User Profile Access".
- Dec 22 13:30: Back fixed — hub steps use lib/backStack (prio 9); the admin header Back runs runDeeperBack(5) first, so chat → list → channels → admin.

## PC layout + MIRA ON/OFF (Dec 22 13:45, owner OK on INBOX-PC-demo, "পাঁচ মিনিট রাখো")
- PC: dashboard (ALL + Messenger · WhatsApp · Instagram · Facebook · TikTok(coming) · Gmail, totals + NEW) → one row of
  channel buttons with logos → left the people list, right the customer: name, shop, phone, chips of every channel they
  wrote on, CALL / WhatsApp / OPEN ↗, ORDERS · BOUGHT (inbox_customer by phone) · FIRST MESSAGE · SHOP, the talk, side
  (where they wrote, looked at, orders), MIRA DRAFT + SEND. Phone: the dashboard on step 1, then steps as before.
- MIRA ON / OFF per customer: table mira_pauses (RLS owner of the business or admin). Switch in MiraDraft (MiraSwitch) →
  shows in every INBOX. fb-webhook: miraPaused → saves the message but no auto reply; ownerReply → ownerTalked (timer
  restarts); followup cron (every minute) → resumeExpired: 5 min after the later of switch-off / owner's last message the
  pause ends and MIRA answers the newest unanswered Messenger message (within 23 h). _shared/miraPause.ts.

## One design everywhere (Dec 22 14:15, owner: admin and shops' INBOX must look the same)
BusinessInbox (shop admin INBOX, ROSE › MESSAGES › INBOX, admin › Shops' inboxes) now renders AdminInboxHub with
businessId (only that business), its website chats (useWebChats → channel "website"), and on top InboxAsks + CONNECT ＋.
Phone numbers found in a customer's messages show in the list row (📞) and the chat head (CALL / WhatsApp).
Admin looking at someone's shop: no SEND for website chats (canSend false). InboxPro.tsx is no longer used (kept).
Undo: restore the InboxPro return block in BusinessInbox.tsx (git history).
