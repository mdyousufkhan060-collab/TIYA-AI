# INBOX › CONNECT ＋ (Dec 18 2026, owner OK)

- `src/components/workspace/ConnectChannels.tsx` (new), opened by the CONNECT ＋ bar in `BusinessInbox.tsx` (owners only, not for the admin viewing a shop).
- `my_channels()` (migration 20261218110000_my_channels.sql): for auth.uid(): fb_pages name/picture/page_id (never the token), last inbound message time per channel of their business, shop count.
- Status rules: WhatsApp / Email CONNECTED when a message has arrived; Facebook when a page is in fb_pages; Messenger / Instagram AFTER META until messages arrive; YouTube SOON; Website chat AUTO ON with a shop.
- Actions: Facebook = startFbConnect (Meta login) / fb-page disconnect; WhatsApp = phone app Notification access (TiyaNative) / note; Email = copy forward address.
- InboxPro: + `youtube` and `facebook_comment` channels; comment rows only when the text asks to buy (BUY regex). BusinessInbox DB_CH includes them.
- Main admin › 2.4 INBOX: new first tab "MY ROSE BD" = BusinessInbox for the admin's own business (with CONNECT).
- YouTube later: Google OAuth (youtube.force-ssl), poll commentThreads.list (1 unit), reply comments.insert (50 units), 10,000 units/day per project.
