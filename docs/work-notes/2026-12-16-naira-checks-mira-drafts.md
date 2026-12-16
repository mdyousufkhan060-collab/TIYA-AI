# NAIRA checks MIRA's drafts before the owner sees them (Dec 16 2026, owner "ঠিক আছে" to 1-2-3)
- supabase/functions/mira-draft (deployed v8): after MIRA writes a reply → code check (nairaProblem: price / phone / secret) → separate AI check by NAIRA against SHOP FACTS (price, stock, options, delivery, payment, promises).
- Wrong → MIRA writes once more with NAIRA's correction → checked again; still wrong → safe line ("নিশ্চিত হয়ে জানাচ্ছি").
- Response now also has `naira: {status, why}` (the app ignores it for now; a badge can be shown later after a mockup).
- Nothing is sent by this function; the owner still copies/sends. No new permissions.
- Found while checking 2 and 3: daily self-test (rose-selftest) + NAIRA daily check of real shop-chat answers (naira-check) already exist; risky COD orders already get an advance request / SMS code (store-shield) and confirmed orders go to courier via ARIN (courier-arin). Not rebuilt.
- Undo: redeploy mira-draft v7 (git 0a77302 version).
- Dec 16 19:00: badge added (InboxExtras.tsx), mira-draft v9 returns status ok|fixed|safe with the first mistake as why.
