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
