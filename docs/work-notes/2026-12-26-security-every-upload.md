# Security looked at on every upload (Dec 26 2026, owner 11:22)
**Before every build:** scripts/security-doors.mjs (package.json build): each server function must ask who is calling, no secret key in the code. An open door stops the upload.
**Before saying done, and every night 22:19 (cron walls-nightly):** `select _walls_check()` looks into every table as a visitor, as a stranger with a login and as each shop owner into the other shops. {} = closed. Tables open on purpose are in security_baseline kind 'open_table' (15). Something found at night → notification to the owner. Proven: with two doors opened on purpose (rolled back) it named store_orders for all three.
**Checked today:** a shop owner cannot read, change or add products, orders, customers, expenses or reports of another shop; buying prices are not readable by visitors; storage: licences, payment proofs private.
**Closed today:** guide-voice, promo-voice, video-voice could be started by anybody (they use the AI quota) → jobGuard.
Still open, owner / plan: leaked-password check in Supabase Auth; Vercel API rate limit rule only logs; 2-step logins; repo is public.
