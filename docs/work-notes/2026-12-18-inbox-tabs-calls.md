# INBOX tabs + CALLS (Dec 18 2026)
Owner OK on Inbox-tabs-calls-mockup ("আমাদেরটা এভাবে সাজাও… কল এরিয়াও… ওই নাম্বারে কল দেওয়া যায়").
- NEW src/components/workspace/InboxTabs.tsx: tab bar MESSAGES · ORDERS · NO REPLY · COMMENTS · CALLS · UPSET (red counts),
  `tabFit` (ORDERS = order/confirm/address words, NO REPLY = unseen, COMMENTS = Page/YouTube comments, UPSET = upset words),
  `CallsList` (numbers from store_orders of the owner's shops via his own RLS + numbers in messages/WhatsApp names),
  `CallButtons` (📞 CALL = tel: + copies the number; WHATSAPP = wa.me/88…, WhatsApp's own call button is in that chat).
- InboxPro.tsx: tab state, list filtered by tab, CALLS shows CallsList, CALL/WHATSAPP on the customer's page under the phone.
  Duplicates removed: the Upset chip and the PC "Upset" / "Waiting reply" SMART buttons (now the UPSET / NO REPLY tabs).
- Not done on purpose: reading the phone's call log (Google Play does not allow it for this app type).
- Same everywhere: shop admin INBOX, ROSE › MY ROSE SHOP › INBOX, main admin INBOX › MY ROSE BD.
- Security: nothing new on the server; orders are read with the signed-in owner's own RLS.
Undo: git revert this commit.

## Fixes after the live admin check (Dec 18 2026 16:55)
- PC: the six tabs are one wide row over the whole INBOX (InboxTabBar `pc`), list column 380px; CALLS uses list + right side together.
- Numbers written "+880 1712-345678" (how WhatsApp shows unsaved numbers) are now found (phoneOf / phoneIn join digits first).
- Old app status lines and login codes saved before Dec 14 (from Facebook / WhatsApp Business senders) are hidden (InboxPro JUNK) and
  the server now skips every message whose sender is Facebook / Meta / WhatsApp itself (migration inbox_add_many_skip_system).
- A number-only name shows "WhatsApp customer" with ☎.
