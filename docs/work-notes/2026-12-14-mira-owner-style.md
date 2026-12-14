# MIRA learns the shop owner's own way of replying (research item 3) — Dec 14 2026

Owner: "রোজ ওদেরকে যে 5 জনকে আরো ইন্টেলিজেন্ট… রিসার্চ করে কি পেয়েছো ওগুলো তুমি কাজ করো".

## What changed
- New file `supabase/functions/_shared/ownerStyle.ts` → `ownerStyleLine(db, 'store_id'|'business_id', id)`.
  Reads the last 120 days of `rose_chat` for that shop, finds replies the owner/staff typed (sender = owner), pairs each
  with the customer line before it (same visitor), up to 6 pairs. Auto-reply texts that repeat are skipped (templates).
  Gives MIRA: "copy their tone, length, greeting, words; prices/stock ONLY from the live shop info".
- `rose-chat` v40: 3 lines (import, `const STYLE`, `STYLE,` in the system prompt). Demo chats: no style line.
- Deployed from the LIVE code (commit da2da8a^ + these lines): the repo's aiSwitch change for rose-chat is still NOT live
  (same as before). Price check still runs after.
- No new table, no new button, nothing to switch on. Reads only the shop's own chat with the service role.

## Status of research list (Dec 13, "ROSE আর চার এজেন্টকে আরো বুদ্ধিমান করা")
1 price check ✓ (Dec 13) · 2 daily check = naira-check ✓ · 3 this ✓ · 4 returning customer = laterBuyer reminder ✓ ·
5 lanes = agentTalk laneRule ✓ (prompt) · 6 report card = NAIRA morning mail ✓.

## Test
- Offline: fake chat → only the hand-typed pair came out; repeated auto reply skipped ✓.
- Live demo send → function runs to the end ✓. While SERVER AI is OFF the chat AI gives no answer (keys empty), so the
  customer gets the "message reached the shop" line — the style line works as soon as AI is ON again.

## Undo
Remove the 3 lines from rose-chat/index.ts and redeploy (files from da2da8a^ + ownerStyle not needed).
