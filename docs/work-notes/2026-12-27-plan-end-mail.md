# When the free 15 days (or a plan) is over: 3 days, a mail a day, then closed (Dec 27 2026, 16:30)
Owner 16:02: 3 more days after the free 15, tell them, a mail too; no answer → they cannot use it, no data deleted; a month of silence → ask the owner first.
## Already there since Dec 14 (not touched)
3 extra days (store_owner_active, _public_store_ids, StorePanel), bell + phone push every day (_website_expiry_reminders), red line + RENEW, the paused shop page.
## New
- website_expiry_notes.mailed_at; _plan_over(), _plan_closed_watch() (cron plan-closed-watch, 09:14 Dhaka), _plan_end_mail_list(). No grants to anyone but the server.
- edge function plan-end-mail (our timer only) + words in _shared/planEndMail.ts: g3, g2, g1, closed. A renewed shop gets no mail. Never twice.
- 30 days closed → note 'm30' and a bell note to the admins only. NOTHING deletes a shop; that is a separate job after the owner decides.
## Switch
The mail timer (cron plan-end-mail) is NOT set until the owner says yes to the mail (line at the end of the migration). First shop: free days end Jan 2 2027 21:19, first mail Jan 3.
## Test
Rolled-back SQL with a moved end date: see the note in LOCKED. Undo: unschedule both crons.
## 16:25 new look (owner 16:21: "সাজাও সুন্দর করে")
Three day boxes, the shop's products and orders, what happens when (with the closing minute), "at least 1 month everything is kept", WhatsApp logo, square. _plan_end_extra(email) gives the numbers (server only). Timer still OFF until his yes.
- 16:27 TIMER ON (owner 16:23: "ঠিক আছে ওকে এভাবে তাহলে তৈরি কর"): cron plan-end-mail 09:20 Dhaka. First mail Jan 3 2027. Off: select cron.unschedule('plan-end-mail').
