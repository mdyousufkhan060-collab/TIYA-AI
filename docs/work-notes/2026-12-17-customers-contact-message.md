# Admin › Customers: stage + contact + message in one place (Dec 17 2026, owner OK on Customers-Message-mockup)
Owner: message Gmails that only logged in / took a shop / left, all from the existing Customers bar (no new bar, the
ROSE · WEBSITE · AI parts stay exactly as they were).
- NEW src/components/admin/CustomerReach.tsx: stageOf() (ONLY LOGIN / TRIAL nD / TRIAL ENDING ≤3 days / LEFT / PAID),
  StageFilter chips, ReachBody (contact lines + MESSAGE: MIRA's Bangla text per stage, editable; WhatsApp = wa.me with the
  text, Email = mailto, App = admin_notify; asks "Send?" first; logs each send; shows last 5 sends).
- AdminCustomers.tsx (wiring only): filter chips under the search, stage tag on each Gmail, 4th bar CONTACT · MESSAGE
  (not for admin Gmails).
- AdminScreen.tsx: the Users page SEND NOTIFICATION form removed (moved here) — one place to message a person.
- DB (migration 20261217140000_admin_customer_reach): table admin_customer_msgs (RLS on, no grants to anon/authenticated),
  admin_customer_contact(uuid) and admin_customer_msg_log(...) — SECURITY DEFINER, raise unless is_admin(); execute
  revoked from anon. WhatsApp/phone come from their shop (stores) or business row.
- SMS not added: the admin SMS account is not set up; add later with store-shield admin_sms if wanted.
- Undo: git revert + drop the 2 functions and the table.
