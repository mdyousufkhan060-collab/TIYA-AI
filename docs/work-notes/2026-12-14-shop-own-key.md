# Shop chat runs on the shop owner's OWN free key — Dec 14 2026 21:10

Owner: "যারা কি দিবে… অটোমেটিক যেন সার্ভারে চলে যায়… শেষ হলে শুধু দোকানদারের কাছে মেসেজ… প্রিমিয়াম নিতে পারেন".

## Why
The website chat is answered by the server (rose-chat). The owner's free key lived only in the ROSE app (browser), so with
SERVER AI OFF no shop chat had AI (customers only got "message reached the shop").

## What changed
- DB (migration 20261214_shop_own_ai_key.sql): table `owner_ai_keys` (user → Vault secret ids, gem_tail, fail_kind,
  fail_notified_at). RLS on, no policies, no grants to anon/authenticated. Keys are in Supabase Vault (encrypted).
  - `set_my_shop_ai_key(p_gemini, p_groq)` — signed-in OWNER of a shop/business only; format-checked; '' clears.
  - `_store_owner_ai_keys(p_store)` — service_role only (rose-chat).
- App: `src/hooks/useShopKeySync.ts` (+2 lines in App.tsx): Settings › CONNECTIONS key (Gemini, Groq) is sent by itself
  4 s after it is set/changed; only a fingerprint is kept in localStorage; non-owners are retried later.
- rose-chat v41: SERVER AI ON + paid shop → our key (as before). Otherwise → owner's own key only. No key → AI off
  (the shop's AUTO REPLIES / owner by hand). aiSwitch guard now live in rose-chat too.
  Own key gives no answer → `ownKeyFailed`: bell notification ONLY to the shop owner (max once per 12 h), quota vs bad key,
  with "ROSE Premium নিতে পারেন (ROSE › MY PLAN)". Customer only sees the normal "message reached the shop" line.

## Tests
- Grants: anon/authenticated cannot read table or call `_store_owner_ai_keys`; only authenticated can call set ✓.
- Transaction test as IYABD owner: key saved to Vault and read back by the server function ✓ (rolled back, nothing kept).
- rose-chat info iyabd → ai:false (no key yet) ✓. After Imtiaz opens ROSE (with key in CONNECTIONS) → ai:true.

## Undo
Redeploy rose-chat v40 files (commit before this), remove the hook line in App.tsx; `drop table owner_ai_keys` only with
owner YES (also delete vault.secrets named owner_gem_% / owner_groq_%).
