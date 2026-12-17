# IRIS report now reaches the owner (Dec 17 2026)

Owner: "রিপোর্টটা দিচ্ছে না আমাকে". IRIS (iris-daily, 07:13 / 13:13 / 21:13 Dhaka) only saved to iris_reports (IRIS screen).

## What changed
- NEW `supabase/functions/_shared/irisSend.ts` — `sendIrisReport()`:
  - every morning/noon/night run: `notify_admins` (app notification) with title "IRIS · <slot> রিপোর্ট — সব ঠিক / Nটা সমস্যা"
  - e-mail (Brevo, one roseMail design) to `site_private.rose_contact_email` for morning + night; noon only when something is "bad"
- `iris-daily/index.ts`: import + one line after the insert; response now has `sent`.
- Manual "Check now" (slot "now") sends nothing extra.

## Deploy
iris-daily v7, verify_jwt false, files: iris-daily/index.ts, _shared/irisSend.ts, _shared/roseMail.ts (entrypoint iris-daily/index.ts).

## Test
net.http_post with x-cron-key, body {"slot":"night"} → 200, `sent: {notified:true, mailed:true}` (Dec 17 21:33 Dhaka).

## Noticed (not changed)
news = 0 in every report since Dec 16 — the strict check step removes all news. Part of the "smarter agents" plan.

## Undo
Remove the import + the `sent` line in iris-daily/index.ts and redeploy.
