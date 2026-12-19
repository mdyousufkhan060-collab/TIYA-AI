# MIRA nightly self-check (Dec 19 2026)

Owner asked that the agents check themselves and report to him so mistakes are caught.

## What it does
- 06:21 Dhaka (cron `mira-selfcheck-start`, 00:21 UTC): `_mira_selfcheck_start()` sends every active test chat in `mira_golden` to the `mira-test` edge function through `_mira_test()`. The prompt is MY ROSE BD's live one: rules, products and lessons. Nothing is sent to any customer.
- 06:41 Dhaka (cron `mira-selfcheck-eval`): `_mira_selfcheck_eval()` reads the answers from `net._http_response` and checks each one for:
  - a false "done" claim;
  - asking for money;
  - forbidden words (`must_not`);
  - missing required words (`must`);
  - a missing `ask_owner` where one is needed.
  Bangla digits are converted before matching. The result goes into `mira_selfcheck`, and the owner gets one notification: "ROSE · মিরার সকালের পরীক্ষা".
- If no answer came back, the notification says so.

## Files and objects
- `supabase/migrations/20261219_mira_selfcheck.sql`: tables `mira_golden` and `mira_selfcheck`, the two functions and the two cron jobs.
- `supabase/functions/mira-test/index.ts` (v5):
  - Gemini maxOutputTokens 900 → 2048, the same as fb-webhook;
  - a 4 s pause between cases, because the first run hit Groq's per-minute limit and Gemini then cut off the answers.

## Security
- RLS is on for both tables.
- `mira_golden` has no grants.
- `mira_selfcheck` can be read only by admins (`is_admin()`).
- Both functions are security definer, with execute revoked from public, anon and authenticated.
- `mira-test` accepts only the cron key.

## Cost
About 12 small AI calls a day on the server's Groq key, with Gemini as the fallback.

## Test
- Run 1: 6/12 failed because of the tool itself (rate limit and token cut). Fixed.
- Run 2: 12/12 answered. 11 passed. One correct answer ("ROSE Business চালু নেই") was flagged because the rule was too strict; the rule was widened. Final result 12/12.
- To check by hand:
  1. `select _mira_selfcheck_start();`
  2. Wait about 2 minutes.
  3. `select _mira_selfcheck_eval();`

## Add a case
Insert into `mira_golden(k, user_text, must, must_not, want_action)`.

## Undo
- `select cron.unschedule('mira-selfcheck-start'); select cron.unschedule('mira-selfcheck-eval');`
- Dropping the tables needs the owner's yes.
