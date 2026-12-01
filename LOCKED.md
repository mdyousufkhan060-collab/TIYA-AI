# ROSE web — LOCKED parts

Every part below is finished and LOCKED by the owner (MD YOUSUF KHAN). Change one only when he asks for that part.
Each feature lives in its own file, so changing one never breaks another.

## Locked Dec 1 2026, 1:28 AM

| Part | File(s) | What it does |
|---|---|---|
| Knowledge by meaning | `src/utils/roseBrainFiles.ts`, `supabase/functions/rose-kb` | The 2–3 knowledge files that fit his words are given to ROSE (one file per topic) |
| Long-term memory (server) | `supabase/functions/rose-brain` | Each user's memories and Smart Recall (source kept here so it is never lost) |
| Memory in voice | `src/lib/voiceMemory.ts` | Saves "মনে রেখো / আমার …" facts, uses saved notes, recalls past talks |
| Free key reasons | `src/lib/ownKeyErrors.ts` | Says the real reason a free key failed and what to do |
| Free key models | `src/lib/ownKeyModels.ts` | 7 free models; one at its limit rests, the next answers |
| Listening choice | `src/lib/sttChoice.ts`, `supabase/functions/rose-stt` | Google's transcribe model first; Bangla never in Hindi letters |
| Phone recognizer guard | `src/lib/nativeSttGuard.ts` | Google's phone recognizer; if it keeps failing, ROSE's own listening |
| Far voice | `src/lib/voiceBoost.ts` (used by `quietMic.ts`) | Soft voice starts a sentence, sentence made loud, voice band 7 kHz |
| AI pool | `src/lib/aiPool.ts`, `supabase/functions/rose-pool` | When the main server fails, many AIs are tried in turn; every try logged |
| Owner name and মায়া | `src/utils/roseFiles/adminMaya.ts` | Only "ইউসুফ"; more feeling; asks before the camera (his Gmail only) |
| Update for old apps | `src/components/beta/BetaShared.ts` (openApk) | Old apps download through go.myrosebd.com |
| Daily self-test | `supabase/functions/rose-selftest` (cron 'rose-selftest-daily', 3:41 AM Dhaka) | 30 knowledge questions, 6 Bangla listening sentences, memory check; results in rose_selftest |
| Study and personal knowledge | `src/utils/roseFiles/study/` (44 files: class 1-2, 3-5, 6-8; SSC common/science/business/humanities; HSC common/science/business/humanities; 17 diploma technologies; 8 BSc subjects; admission; job; 6 personal topics) | One file per topic, picked by meaning |
| Syllabus auto-update | `supabase/functions/rose-syllabus-watch` (cron every Saturday 2:23 AM Dhaka) | Google-searched syllabus/book/exam changes into one separate file "syllabus-updates"; study files never overwritten |
| Admin 29 AI HEALTH | `src/components/admin/AdminAiHealth.tsx` | Daily self-test results (RUN NOW), AI calls 24 h, syllabus check |
- Dec 1 2026 9:50 AM (owner): /start with a Gmail that already has websites — StartMyStores.tsx lists them all with OPEN (straight to that website admin, no second login; one website + fresh Google login = opens by itself in 3 s, STAY HERE stops it) and + TAKE ANOTHER WEBSITE (fresh empty form, same Gmail; plan website count still decides, BUSINESS PREMIUM = 3). utils/pickStore.ts makes the store admin open the website he tapped. LOCKED.
- Dec 1 2026 9:55 AM (owner pasted PERSONALITY CORE — EMOTIONAL AI COMPANION): roseFiles/emotionalCore.ts (own file). EMOTIONAL_CORE for him (after ADMIN_MAYA, work switch still applies) and for adult users on Companion / GF Mode; EMOTIONAL_LIGHT (mood, natural talk, safety, no romance) for everyone else and under-18. Wired in prompts.ts. LOCKED.
- Dec 1 2026 10:20 AM (owner: chosen dialect started in শুদ্ধ, then slid into Barishal): roseFiles/dialects/ — one file per district (guide + word swaps); every reply gets the full file from the first word; fixed spoken lines go through dialectize(); talkStyle.ts only locks on a clear ask ("<district> ভাষায় বলো"), never on loose words or a sentence naming 2+ districts; old locks cleared once. LOCKED.
- Dec 1 2026 10:35 AM (owner sent the "AI Companion Memory" pictures): companion memory — table rose_companion (profile, relationship, emotional, event, summary, mood), edge function rose-companion (learn/get; server key only for admin or GEMINI switch ON, else the user own key), lib/companionMemory.ts + hooks/useCompanionLearn.ts (learn after 6 things he says or when he leaves the app), block in prompts.ts for everyone. personality_core = roseFiles/emotionalCore.ts. LOCKED.
- Dec 1 2026 10:40 AM (owner OK, mockup install_admin_app_mockup): SHOP ADMIN APP — WORKSPACE › 00 INSTALL ADMIN APP (owners) opens public/shop-admin.html?s=<slug>; api/admin-manifest.js gives ROSE logo + the shop name read live from the shop (name changes follow); the app opens /app?open=store&store=<id> (App.tsx → pickStore). In the ROSE Android app it opens in Chrome. LOCKED.
- Dec 1 2026 10:55 AM (owner OK, mockup site_owner_flow_plan_v2, name STORE ADMIN): website owner flow — WORKSPACE 6 bars removed (WorkspacePage hub = ROSE business bars); StoreOwnerTop.tsx on top of every admin home (MY DETAILS card with SUPPORT ID → SiteProfile / demo CompanyTab, ROSE SUPPORT, 00 INSTALL ADMIN APP, DEMO in demos); OPEN ROSE in the admin header; StoreAdminBar.tsx above the Gmail card in Settings; site-only Gmail lands in the admin once per visit (App.tsx); ?open=store opens the admin itself; 16 STAFF Gmail tap shows name, added, status, bars. LOCKED.
- Dec 1 2026 10:55 AM: BACK TO MY WEBSITE ADMIN (Settings top) and the staff first login open the website admin itself. LOCKED.
- Dec 1 2026 10:55 AM (owner): Settings has ONE store button, at the top, named STORE ADMIN (opens the admin); the bottom STORE ADMIN bar removed. LOCKED.
- Dec 1 2026 11:20 AM (owner, ZatiqEasy-style admin): admin top bar shows MYROSEBD.COM; home = greeting + shop name + status + logo, shop address (COPY · OPEN), ALL SHOPS BANNER slider (AllShopsBanner.tsx, table shop_banners, set in Admin › 30 ALL SHOPS BANNER = AdminShopBanners.tsx; first 6 banners public/banners/*.jpg), MY DETAILS, 00 INSTALL ADMIN APP. ☰ menu top = shop logo, name, plan; Ask ROSE and Support at the end; Support (ShopSupport.tsx: both developers' photo, call, WhatsApp, Gmail, POLICIES book = PoliciesBook.tsx) only in ☰, never on the home page. LOCKED.
- Dec 1 2026 11:30 AM (owner): admin top bar = ☰ left, ROSE logo + MYROSEBD.COM (small) + ROSE on the far right (tap = open ROSE); OPEN ROSE button and light/dark removed from the bar (light/dark in ☰); MY DETAILS card removed from home (☰ shop card opens it); shop logo in front of the address; header box shows only PUBLISH / OPEN STORE for the owner; 12 demo-design banners (public/banners/demo-*.jpg) first in ALL SHOPS BANNER. LOCKED.
- Dec 1 2026 11:40 AM (owner): demo admins load the same ALL SHOPS BANNER list as real shops; light/dark next to ☰; Ask ROSE and Support in ☰ look like the numbered bars (22, 23); home greeting = logo + name + state (LIVE only when published, not suspended and the plan is running; PAUSED · plan ended otherwise), not a button; ☰ shop card shows the logged-in Gmail short; Support holds GET ROSE and WEBSITE PLANS details (no extra bars). LOCKED.
