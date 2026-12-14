# 2026-12-14 · NAIRA morning report (idea 2)

**Asked:** owner OK on mockup naira_morning_report_email_mockup — automatic for every shop, no work for shop owners.

**What it does:** every day 07:57 Dhaka each shop owner gets ONE email (ROSE mail design): yesterday's orders + total,
delivered / returned, risky orders still waiting (ROSE check < 80%), fake-order tries stopped, low stock (≤3), a product
many look at but nobody buys, chat answers NAIRA found wrong / missing, and a "today's work" line. Nothing to say → no mail.
No AI used (no key cost). The old 21:03 shop-owner mail in rose-alerts is off (admin's own 21:03 report stays).

**Files / pieces**
- `supabase/functions/naira-morning/index.ts` (new, deployed v1, verify_jwt off, own check: x-cron-key from cron_keys; once per Dhaka day via site_private `naira_morning_sent`; admin test: body {only:slug, test_to:email} with the cron key).
- DB: `public._naira_morning(uuid)` (service_role only) — see supabase/migrations/20261214_naira_morning.sql.
- Cron: `naira-morning-daily` 57 1 * * * UTC.
- `supabase/functions/rose-alerts/index.ts` v12: shop-owner daily loop off (one line), everything else same.

**Tested:** test mail for IYABD went to the admin contact email (sent 1); call without key → 401; rose-alerts minute run OK; anon/authenticated cannot run _naira_morning.
**Where:** nothing to press — it comes to the shop owner's email (ROSE CONTACT email, else login Gmail).
**Undo:** `select cron.unschedule('naira-morning-daily')`; redeploy rose-alerts from the commit before this one.
