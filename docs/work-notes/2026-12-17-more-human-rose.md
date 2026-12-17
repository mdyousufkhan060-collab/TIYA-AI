# More human ROSE — research items 3, 4, 5, 6, 8, 9 (Dec 17 2026)

Owner: "Ok" to doing the rest of the list in order. Items 1, 2, 7 were done last night (companionPlus.ts).

## What changed (server only, no app rebuild — every ROSE voice/chat already reads the rose-companion "get" block)
- NEW `supabase/functions/_shared/companionHuman.ts`
  - `roseMood()`: ROSE's own small mood (Dhaka time of day × date, 12 Bangla moods); leans to "চিন্তিত, জানতে চায়
    কেমন আছে" when his last mood was low. (item 3)
  - `humanWays(mood)`: one block "YOUR OWN SIDE": mood lightly, said only if asked; feelings in words
    (আহা/ইশ/বাহ, max one) (4); two speeds — easy = 1-2 lines, hard = "একটু ভেবে বলি…" then careful (5);
    listening "হুম…/আচ্ছা…/তারপর?" + short replies while he tells a story (6); honest "জানি না", never invent (8).
  - `humanCheckPrompt()`: NAIRA's weekly check prompt (9).
- `rose-companion/index.ts` (v13, verify_jwt true):
  - `get` adds `humanWays(roseMood(...))` at the end of the block (for every user, even with no memory yet).
  - NEW `humanCheck(uid,key)`: chained after the daily `reflect` (same key rule). Once a week (no "NAIRA…" insight
    in 7 days), needs ≥3 talk summaries; one AI call → up to 2 rows kind "insight", weight 4,
    text "NAIRA (score/10): rule". They show in the insights part of the prompt.
- Deployed files verified SAME (index + aiSwitch + companionPlus + companionHuman). Boot test: 401 "Not signed in".

## Test
Talk to ROSE: tell a sad story → starts "হুম…", short; ask something unknowable → "ঠিক জানি না"; "তুমি কেমন আছো" →
her mood. After a week with ≥3 talks: `select text from rose_companion where kind='insight' and text like 'NAIRA%'`.

## Undo
Remove the `humanWays(...)` line in get(), the `.then(() => humanCheck(...))` in the get trigger, the humanCheck
function and the import; delete companionHuman.ts; redeploy rose-companion.
