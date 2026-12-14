# SERVER AI master switch + own free key fallback (Dec 14 2026)

## Asked
"টোটাল বন্ধ রাখো, দাম ঠিক হলে খুলব" — not one taka of AI spending on our keys, admin included; the admin turns it ON
himself. Then: while OFF (or Premium tokens finished) everyone must keep working on their own FREE key (CONNECTIONS).

## Finding that started it
api_usage_logs, last 30 days: ~$39 (≈৳4,768), 99% `voice_live` (fast voice), ALL from md.yousuf.khan060 (admin).
No customer had spent anything.

## Database (migration `server_ai_master_switch`, note file supabase/migrations/20261214_server_ai_master_switch.sql)
- `site_settings` key `server_ai_on` (jsonb true/false). Default false.
- `public._server_ai_on()` — reads it (service only, revoked from anon/authenticated).
- Table `ai_server_keys` RENAMED to `ai_server_keys_vault`. New VIEW `ai_server_keys` = vault rows only while ON
  (granted to service_role only). Every edge function reads `ai_server_keys`, so with OFF they find no admin key.
- Admin key RPCs (admin_add_ai_key, admin_set_ai_key, admin_remove_ai_key, admin_ai_key_status) now write/read the vault.
- `server_ai_ok_user`, `server_ai_ok_store` → `_server_ai_on() and …` (also the free-slug shops IYABD / SHAD SODAI).
- `premium_consume` → returns `{ok:false, reason:'server_ai_off'}` while OFF.
- `submit_payment_request` (token packages) → refuses while OFF with a Bangla line.
- `set_server_ai_on(boolean)` — admins only (is_admin()).

## Old Supabase secrets GEMINI_API_KEY / GROQ_API_KEY
They are DIFFERENT keys from the admin's vault keys (checked with a temporary function, booleans only; that function
`ai-env-check` is now closed: returns 410, JWT required). Owner chose NOT to delete them.
- `supabase/functions/_shared/aiSwitch.ts`: `loadAiSwitch(db)` + `envIfOn(name)` → the secrets are used only while ON.
  Wired into every function that reads them (code in repo). Goes live with each function's next deploy.
- Live now via cron (no deploy needed): jobs naira-check-daily, rose-knowledge-6h, rose-selftest-daily,
  rose-syllabus-weekly got `where public._server_ai_on()` → they run only while ON.
- Still able to use the secrets until redeployed (tiny): rose-chat demo-shop chat (9 msgs / 30 days), problem-report
  night summary (1/day), admin-only tools (video/promo/guide/customer voice, fb-page, fb-ad-create, rose-brain).
  fb-webhook NOT touched (owner YES needed to redeploy; its AI is behind premium_consume anyway).
  fb-page: repo is newer than the deployed version — deploying it would also ship other changes; ask first.

## App
- Admin switch: ☰ › 💰 Money › 1.3 Prices & AI keys › tab "AI key & billing", first line "SERVER AI".
  `src/components/admin/ServerAiSwitch.tsx` (+1 line in AdminAiKeyPage.tsx). ON asks a confirm first.
- User text for reason `server_ai_off`: `src/lib/premium.ts` tokenWords().
- Own free key takes over: `src/lib/serverAiSwitch.ts` (reads site_settings, caches in localStorage `rose_server_ai`,
  re-checks when the app comes to the front). `src/lib/premiumSwitch.ts`: OFF → premium off for everyone (admin too);
  Premium tokens used up (premium_voice_left & premium_text_left ≤ 0, not admin, not granted) → premium off → own key.
  `App.tsx` calls useServerAiSwitch() right before premiumUse().

## Tests done
- Rolled-back SQL: OFF → view 0 rows, vault 2, admin/shop AI false, premium_consume server_ai_off; ON → view 2, true.
- Non-admin cannot call set_server_ai_on; anon/authenticated have no SELECT on view or vault.
- Vercel deploy success for every app commit (13c6e7c, ee05a8f).

## Locks / security
- Only admins can flip the switch (RPC check + site_settings RLS admin-only write).
- Keys never readable by app users (vault + view revoked).
- LOCKED.md lines added (3 lines, Dec 14).

## Turn ON / undo
- Admin switch ON (or SQL `select set_server_ai_on(true)` as admin).
- Full undo of the DB part: drop view ai_server_keys; rename ai_server_keys_vault back; restore the 4 key RPCs,
  server_ai_ok_*, premium_consume, submit_payment_request from before (see Supabase migration history).

## Left
- Redeploy the remaining functions with the aiSwitch guard when each is next touched.
- Voice/token price decision (owner) before turning ON.
