# Security audit 1 — Dec 21 2026 (owner: "মানুষের যেন কোনো ক্ষতি না হয়, কোনো ফাঁক না থাকে")

Read-only check. Nothing was changed. Fixes wait for the owner's OK.

## Checked
- Supabase security advisor; every anon / signed-in SECURITY DEFINER function that has no caller check in its body was read by hand.
- Storage buckets and storage.objects policies.
- Website packages: `npm audit --omit=dev` (temp lockfile in /tmp) → 0 known vulnerabilities.
- Repo secret grep (Google/OpenAI/Groq/GitHub/Meta keys, service_role JWT, private keys) → none.
- 55 edge functions with verify_jwt=false: each checks a cron key, a long key/token, or is public on purpose (avatar). Payment SMS read closely.
- ROSE Android: manifest (allowBackup=false, cleartext off), WebView navigation and the TiyaNative JS bridge.
- Customer auto replies (fb-webhook) and the Messenger owner link.

## Found (most urgent first)
1. HIGH — `store-payment-sms` and `payment-sms` mark an order or plan PAID from the SMS **text** only. Nothing checks that the SMS came from bKash/Nagad/Rocket. A customer can order with a made-up TrxID and then send the owner's phone a fake "You have received Tk …" SMS from a normal number. The forwarder app passes it on, and the order turns PAID. Fix idea: auto-PAID only when the forwarder sends the sender ID (bKash / NAGAD / 16216 …); otherwise mark it "check by hand".
2. HIGH — ROSE Android `MainActivity.handleUrl` keeps `host.endsWith("tiya-ai.vercel.app")` and `*.supabase.co` inside the WebView. `xyztiya-ai.vercel.app` (anyone's Vercel project) passes. A page loaded there gets the `TiyaNative` bridge: `run` (tap jobs in other apps), `sendVoiceNote`, `updateApp(url)` (any https APK shown as a ROSE update), `saveFile`. The geolocation check uses `contains("myrosebd.com")`. Fix: exact hosts only, and the bridge answers only when the page host is www.myrosebd.com / myrosebd.com; updateApp accepts only our own download host. Needs ROSE 63.
3. MEDIUM — `rose_helper_pair` (anon): 6 hex pair code, 10 min, no limit on wrong tries. Add a wrong-try limit.
4. MEDIUM — Messenger owner link (`_shared/ownerTalk.ts tryLinkOwner`): Support ID RS-XXXXXX can be guessed by messaging the Page, no try limit. Add 3 wrong tries a day per person.
5. MEDIUM — fb-webhook AI replies don't use `_shared/promptGuard.ts` on the incoming text (mira-draft and rose-chat do). NAIRA checks the reply before it goes out.
6. LOW — `_shield_defaults/_shield_net/_shield_bad` search_path not set; `ai_calls_trim` executable by any signed-in user; `guide-bundle` edge function open to anyone (only rebuilds guide/all.bin from existing files).
7. LOW — Auth "leaked password protection" off (Supabase dashboard setting, may need a paid plan).

## Fine
Most public functions check the caller (store_role / is_store_owner / phone + order no / long tokens). Storage writes are owner- or admin-only; pay-proofs are jpg-only and size-limited.

## Next
Owner picks which to fix. Then RAFI gets a nightly guard: Supabase advisor + npm audit, with a Bangla report and fixes only after YES.
