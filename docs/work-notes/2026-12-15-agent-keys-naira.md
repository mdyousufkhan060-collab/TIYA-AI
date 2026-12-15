# ZAYAN / ARIN key rules + NAIRA text check (Dec 15 2026)

Owner asked: team agents only for Business users; Premium buyers use MY ROSE BD's server key from their tokens;
others use their own key; Personal / Student get only ROSE. Never our key for free.

## What changed
- `supabase/functions/_shared/agentKeys.ts` (new): admin → skip Business check; else `can_use_business` must be true.
  SERVER AI switch ON + (admin or `premium_consume(p_user,'text').ok`) → server keys. Else own key from Vault
  (`_user_agent_keys`). None → `noKeyLine()` (Bangla).
- `supabase/functions/_shared/nairaCheck.ts` (new): `nairaProblem(text, brief, checkMoney)` → 'secret' / 'price' / 'phone' / ''.
- `fb-ad-create` (v12): ZAYAN ad text uses agentKeys + NAIRA check. Before this, v11 used the env GEMINI_API_KEY
  directly (ignored the switch) — that gap is closed.
- `fb-page` (v24): `reel_caption` uses agentKeys + NAIRA check (money checked only when the video was not watched).
- Migration `20261215_user_agent_keys.sql`: `_user_agent_keys(p_user)` security definer, EXECUTE only service_role.

## Security check
- `_user_agent_keys`: only service_role can run it (keys never reach a browser).
- Both functions verify_jwt true; user from the token; tokens are taken only on the Premium path.
- SERVER AI switch stays OFF (owner turns it on himself).

## Test
- Personal/Student account → reel_caption / ad_plan answer the Business-only line.
- Business without key and without Premium → "Settings › CONNECTIONS-এ নিজের Gemini key দিন…".
- Business with own key → works, nothing charged to MY ROSE BD.

## Undo
- Redeploy fb-ad-create v11 / fb-page v23 from git history (commit before this one).
