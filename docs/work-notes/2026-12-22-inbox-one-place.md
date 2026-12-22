# INBOX = one place — Dec 22 2026 (owner sent a "Unified Message Center" demo, OK on mockup)

Found already built (Dec 7–18, owner-approved, LOCKED): BusinessInbox + InboxPro = WhatsApp, Messenger, Facebook comments,
Instagram (after Meta), YouTube, website chat and e-mail in one list, official logos (BrandLogo), counts head, search,
customer card, CONNECT ＋ (ConnectChannels: each shop's forward address <key>@inbox.myrosebd.com with COPY + steps),
admin › Shops › All inbox for every business. No e-mail has arrived yet only because no shop has set forwarding.

Added now: `InboxAsks.tsx` — MIRA's open questions to the owner (business_approvals from customer messages) with YES / NO
at the top of INBOX, so the owner does not have to open PAGE INBOX for them. Same update as PageInbox.decide; fb-webhook
followup cron replies within a minute. Wired with one line in BusinessInbox.tsx (not for admin viewing another shop).
PAGE INBOX tab stays (post check reports, rules). Undo: remove the InboxAsks line.

## + SEND from INBOX (Dec 22 13:10)
MiraDraft (InboxExtras.tsx): for Messenger / Page comments that came straight from Meta (row has ext_id + page_id, and a
sender_id for Messenger) a SEND button posts through fb-webhook `inbox_reply` (owner check on the server; Meta's 24 h rule
for Messenger — a clear Bangla note if it is past). Same component in ROSE, shop admin and main admin 2.4 INBOX.
Messages that came from the phone's notifications (no sender id) keep COPY + OPEN Page.
Profile photos: Graph `/{psid}?fields=profile_pic` answers "missing permissions" — needs Meta's "Business Asset User
Profile Access" (App Review). Until then the coloured letter stays.
