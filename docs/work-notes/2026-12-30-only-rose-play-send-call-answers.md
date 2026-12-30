# Dec 30 2026 15:10-15:30 · ROSE alone for Personal / Student · Play app messages · CALL MIRA answers

## 1. Personal and Student: always the neon home, ROSE alone
Why it happened: the coloured look became the default for everybody (roseLook.ts), and the team's prompt, tools and TEAM button were never closed for them.
- `src/lib/onlyRose.ts` (new): App.tsx says who is signed in (not admin, no shop, no shop staff, mode not business = ROSE alone; unknown yet = the last answer of the device).
- Look always 'old' (neon) on phone and PC; colour / look words do nothing. No team member can be called (agentTalk.ts, agentTalkNow.ts); nine business tools are taken out (clientApi.ts, usePremiumVoice.ts); prompt line ONLY_ROSE_RULE.
- TEAM → Voice & Language (before: our own work list). PC: no team cards, no TODAY'S WORK, no TAKE THE SCREEN. Workspace pages of a business close by themselves.
- Admin, Business, shop owners and staff: unchanged.
Undo: `setOnlyRose(false)` in App.tsx.

## 2. Google Play app: message to a name
Why: she asked "পাঠাবো?", the app cannot press Send there, the result said "not sent yet", so she asked again.
- `src/lib/playSend.ts` (new, 4 tests): only in the Play app, only WhatsApp / Messenger messages: opened at once with the text, said once "আপনি শুধু Send চাপুন". Name not in Contacts → asks the number once. Same message within 40 s is not opened again. Calls still need a yes. Website, website APK, PC unchanged.
- Works without a new Play build. NOT tried on a real Play phone.

## 3. The new answers everywhere
- `supabase/functions/_shared/planWhy.ts` (new): price per length, "সেল না হলে", "চলল না", "ওয়েবসাইট কেন", "অফলাইনে দোকান" in plain talk. Used by CALL MIRA (callBrain.ts), INBOX drafts (mira-draft) and ROSE + team in the app (planSteps.ts). Prices from the live tables.
- NOT yet heard in a real call.

Checks: build, security doors, walls {} and new shop ok, phone and PC pictures of both kinds of user.
