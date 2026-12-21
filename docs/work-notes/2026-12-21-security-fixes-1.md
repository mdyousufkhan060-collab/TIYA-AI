# Security fixes 1 + RAFI guard — Dec 21 2026 (owner: "এগুলো ঠিক করো… পাহারা বসাও")

Follows `2026-12-21-security-audit-1.md`.

## What changed
1. **Fake payment SMS** — new `_shared/smsSender.ts`. `store-payment-sms` and `payment-sms` now count an SMS only when the
   forwarder's sender field (from / sender / address …) is bKash, NAGAD, Rocket/DBBL or 16247/16167/16216. The SMS text is
   never trusted for the sender. Anything else is not marked PAID: the shop owner (or the admins, for plan payments) gets a
   "⚠️ পেমেন্ট SMS — হাতে চেক করুন" notification instead. Owner's rule: personal or merchant bKash both count when
   the SMS comes from bKash itself; an SMS from a normal number never counts. "SMS to URL Forwarder" sends `from` by default.
   Both functions' sources are now in the repo (before, they were only on Supabase).
2. **fb-webhook** — GUARD_LINE + STRICT_LINE (`_shared/promptGuard.ts`) in the comment and Messenger prompts; `replyProblem`
   → `safeLine` on the reply after nairaGate.
3. **Messenger owner link** — `_shared/ownerTalk.ts tryLinkOwner`: 3 wrong RS- codes a day per person (table
   `owner_link_tries`, service role only), then codes from him are ignored.
4. **PC pair code** — `rose_helper_pair`: at most 60 wrong codes in 10 minutes site-wide (sequence `pc_pair_fail_seq` keeps
   counting through the failed call's rollback; cron `pc-pair-fail-mark` writes a mark every minute into `pc_pair_fail_marks`).
   The helpers still get an exception, as before.
5. **Small DB items** — `_shield_bad/_shield_defaults/_shield_net` search_path = public; `ai_calls_trim` revoked from
   anon/authenticated (only rose-pool calls it, with the service role).
6. **guide-bundle** — runs only with the job key (x-cron-key) or a signed-in admin (public.admins).
7. **RAFI nightly guard** — `rafi_security_nightly()` (cron `rafi-security-nightly`, 22:13 Dhaka) replaces the weekly
   `security_weekly_report` job. It compares against `security_baseline` (approved public functions and public buckets) and
   checks for tables without row security, new public functions, new public buckets, missing search_path, pair-code guessing
   and owner-code guessing. It sends the owner "🛡️ RAFI · নিরাপত্তা পাহারা" only when something is found, plus an
   all-OK line on Fridays. To approve a new public function: `insert into security_baseline(kind,name) values ('anon_fn','<name>')`.
8. **Dependabot** — `.github/dependabot.yml` (npm, security fixes only).
9. **ROSE 63 (Android, repo ROSE)** — new `PageGuard.kt`: only www.myrosebd.com, myrosebd.com, tiya-ai.vercel.app and our
   own Supabase host open inside ROSE (exact match; before, "…tiya-ai.vercel.app" and any "*.supabase.co" passed). TiyaNative
   run / sendVoiceNote / updateApp / updateInstall / saveFile / listFiles / openFile refuse when the main page is not ours.
   AppUpdater accepts only our download hosts. Geolocation uses the exact host check. The android-check build passed.
   The black-screen fix (PageHealth.kt) is NOT in ROSE 63. It is still local, waiting for the owner.

## Guards that already existed (kept)
`security-check.yml` (mobsfscan, Android), ZAP weekly (website), NAIRA reply check, MIRA promptGuard, Bank Guard.

## Test
- `do $$ begin perform rose_helper_pair('ZZZZZZ'); exception when others then null; end $$; select last_value from pc_pair_fail_seq;` → the number goes up.
- Payment SMS: POST `{"from":"bKash","text":"You have received Tk 500 … TrxID ABC123"}` → counted. With `"from":"+88017…"` → ignored and the owner is notified.
- `select rafi_security_nightly();` → a notification only when there are findings.

## Undo
Restore the old function bodies from the audit note (git history), `select cron.unschedule('rafi-security-nightly')`, and re-schedule `security-weekly-report`.
