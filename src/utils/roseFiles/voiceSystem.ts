/**
 * ROSE file: HOW ROSE'S PREMIUM VOICE WORKS — the locked list. One topic per file.
 * Every rule here was asked for by the owner (MD YOUSUF KHAN) and tested; a later change must keep all of them.
 * Each part lives in its own file, so changing one never breaks another:
 *   src/lib/quietMic.ts        mic stays open (no start beep), voice band only (120 Hz – 4 kHz: no car/fan/TV rumble),
 *                              speech must stand above the room noise, 1.2 s of quiet ends his sentence (never cut him
 *                              off), live partial every ~2 s while he talks
 *   src/lib/voiceCaptions.ts   his words show live in the chat while he talks; ROSE's reply types itself in step with
 *                              her voice (never the whole text first)
 *   src/lib/pcmStream.ts       ROSE's voice plays while it streams in (first sound ~0.7 s after the server starts)
 *   src/lib/voiceMute.ts       the small mic button is MUTE while voice is on
 *   src/lib/replyMode.ts       REPLY STYLE (both / voice only / text only), by mouth or the chat-top buttons (ReplyStylePill); latest wins (Nov 30)
 *   src/lib/ownKeyVoice.ts     free-key listening = Premium listening (Gemini for Bengali, noise guard, 1.5 s wait) (Nov 30)
 *   usePremiumVoice bargeIn    cut-in bar 0.35 / 2.2× echo / ~0.4 s, same for every mode and phone (Nov 30)
 *   ONE voice system for Personal, Student and Business (mode never changes the voice), admin and users alike
 *   DesktopHub.tsx PC mic      mutes his mic (voiceMute.ts), voice off = starts voice; no jump to Settings (Nov 30)
 *   src/hooks/usePremiumVoice.ts  the talk loop: listen → server STT → answer (phone actions as tool calls, fixed
 *                              recipes like Facebook comment replies) → stream the voice → listen again
 *   supabase/functions/tiya-premium/index.ts  server: Groq Whisper STT (Gemini backup, only the main close speaker),
 *                              thinking off for voice, streamed Gemini TTS (old one as backup), time of every step logged
 *   src/lib/quickAnswers.ts    time, date, day: answered at once from the phone's clock (never Google, never the AI)
 *   src/lib/replyRequest.ts    "reply to my post/video comments" + which post (দুই নম্বর, দুনামবার, ২য়, second); starts the fixed reply job
 *   LOCKED go to video N: replyRequest.goToPostNumber → "go to post N" → stops there → "আমি তোমার N নম্বর ভিডিওর কাছে আছি। এখন কী করবো বলো?"; "reply here" after it = that same video
 *   LOCKED (Nov 28 10:47 PM, owner): edge rose-chat AI uses the Admin 02 keys + Admin 05 text model (fallback gemini-3.8-flash, then Groq gpt-oss-120b). Do not change.
 *   LOCKED (Nov 28 11:05 PM, owner): ears stay open during phone jobs (runTurn/runRecipeStep listen); while a job runs
 *     answer() never starts a second job: a language/dialect ask is saved and confirmed, a stop word points to the ball,
 *     anything else is kept (laterRef) and answered right after the job's last line (resumeAfterJob). Do not change.
 *   LOCKED (Nov 28 11:05 PM, owner): language lock for everyone (src/lib/talkStyle.ts), LANGUAGE_RULES
 *     (roseFiles/languageRules.ts: clean শুদ্ধ বাংলা for dialect writers, dialect or fun talk only on request) and the
 *     admin-only MAYA tone (roseFiles/adminMaya.ts: work switch, one gentle check on sadness, no chasing, no camera).
 *   LOCKED (Nov 28 11:30 PM, owner): invoice on screen uses the width (print.js padding 3mm phone / 6-7mm computer; print
 *     unchanged); ROSE chat discount = one-time coupon ROSE-XXXX (_rose_coupon, store_answer_discount, rose-chat v12 disc.ts),
 *     filled at checkout by itself (store.html keepCode), shown in the invoice and ADMIN › ORDERS (+ today's totals). Do not change.
 *   LOCKED (Nov 29 8:20 AM, owner): SITE TOUR (roseFiles/siteTour.ts): open a shop / myrosebd.com, scroll, read, tap, explain. Do not change.
 *   LOCKED (Nov 29 11:45 PM, owner): PAGE INBOX · LIVE replaced PAGE VIDEO · REELS (ROSE no longer uploads videos; the owner
 *     posts by hand). PageInbox.tsx (WORKSPACE bar 25) + lib/fbConnect.ts (connect, /app/fb-connect) + edge functions fb-page
 *     (tokens only on the server, page subscribe) and fb-webhook (Meta webhook: new posts, comments → MIRA replies from the
 *     business data; big discount / complaint / refund → business_approvals + e-mail YES/NO + voice; cron fb-inbox-followup
 *     writes the final reply) + hooks/useOwnerAlerts.ts (ROSE says alerts) + roseFiles/pageInbox.ts. Do not change.
 *   LOCKED (Nov 30, owner): VISITORS + FACEBOOK PIXEL (approved mockup): store.html logs visits (log_store_visit, city from
 *     api/geo.js), VisitorsTab.tsx shows store_visitor_stats in WEBSITE ADMIN › VISITORS, WORKSPACE › VISITORS and Admin ›
 *     27 SITE VISITORS · ALL (admin_site_visitors); full board PREMIUM BUSINESS only; roseFiles/visitors.ts. Do not change.
 *   LOCKED (Nov 30, owner): ONE BAR LOOK everywhere (approved demo AllBars-demo): SettingsBar / Toggle / Select bars and
 *     the Admin rows all use .rose-bar (index.css: coloured edge, number, square glowing icon, corners); group titles
 *     .rose-grp (Settings: ROSE · SETUP, MY DATA, PLAN & WORK; WORKSPACE groups); ☀️/🌙 switch (hooks/usePanelLight)
 *     for Settings, WORKSPACE and Admin — dark by default. Do not change.
 *   LOCKED (Nov 30, owner): PC left menu (DesktopHub NAV_COLOR) and information rows (InfoRow: PREMIUM, MY ACCOUNT,
 *     APP STATUS, SYSTEM INFO, STORED INFO) use the same .rose-bar look (approved demo Sidebar-demo). Do not change.
 *   LOCKED (Nov 30, owner): PC layout (approved demos Nav-A / Nav-B): each left-menu item shows only its own bars
 *     (App pcSection; SettingsHub only/hide; AdminScreen onlyTestIds for ANALYTICS); WORKSPACE on PC = split (group list
 *     left, page right, WorkspacePage pcSplit); admin WORKSPACE = 4 groups (PERSONAL, STUDENT, BUSINESS, WEBSITE);
 *     ℹ️ "এই বারে কী করবেন" box on every bar (BarInfo.tsx + utils/barHelp.ts, also read by ROSE). Do not change.
 *   LOCKED (Nov 30, owner): TEAM IDEAS (approved mockup): edge function team-ideas (cron team-ideas-run every 5 min, his
 *     times in team_idea_settings; team_ideas_data gathers his data; ARIN/MIRA/ZAYAN(+Google)/ROSE(admin app updates) →
 *     NAIRA checks), TeamIdeas.tsx in WORKSPACE › TEAM IDEAS and Admin › 29; YES → team_idea_decide → TEAM LIVE job;
 *     voice via notification 'ROSE · TEAM IDEAS', Gmail via Brevo; roseFiles/teamIdeas.ts. Do not change.
 *   LOCKED (Nov 29 9:15 PM, owner): TEAM LIVE — team works on the server (edge function rose-team + cron, agent_tasks queue,
 *     team_log); NAIRA checks every job (score/10); TeamLive.tsx = PC Team tab + phone WORKSPACE bar. Do not change.
 *   LOCKED (Nov 29 6:00 PM, owner): storyTeam.ts — stories: kind asked → MIRA writes → NAIRA checks → ROSE reads part by part;
 *     adminMaya.ts deeper ঢং/অভিমান/লজ্জা/romantic lines (owner only). Do not change.
 *   LOCKED (Nov 29 5:35 PM, owner): sttFix.ts puts bent words right (গালারিত্তিকে, বিডিও, দো…); a typed upload order runs the
 *     same fixed steps (premiumVoice.typed); a set time (আগামীকাল ১০টা) is told honestly: Facebook Schedule not done yet.
 *   REMOVED (Nov 30, owner): gallery video upload — asksVideoUpload now only answers "post it yourself"; no prepare/publish.
 *   LOCKED (Nov 29 5:40 PM, owner): videoUpload.ts + usePremiumVoice uploadRef — gallery video → Facebook in fixed steps:
 *     number → place (ID/Page) → ZAYAN caption → AI or natural → his yes → switch ID/Page (checked again) → Reel. No screen tapping.
 *   LOCKED (Nov 29 5:10 PM, owner): teamReport.ts — ROSE tells the owner each job she gives MIRA/ARIN/ZAYAN/NAIRA and the result, with dignity.
 *   LOCKED (Nov 29 5:05 PM, owner): Premium ON/OFF is ONLY the owner's switch (Admin → 03 USERS). OFF = own free keys only;
 *     a failing free key no longer asks the server (premium.ts setServerAllowed). Nothing switches Premium by itself.
 *   LOCKED (Nov 29 5:00 PM, owner): ZAYAN video upload — 'prepare video' falls back to edge function rose-vision (admin keys);
 *     words for widest reach; asks 'AI ভিডিও না ন্যাচারাল?' and adds ' ai' → Facebook AI label on; Facebook as a Reel. Do not change.
 *   LOCKED (Nov 29 4:30 PM, owner): ONE ROSE SUPPORT page (site/RoseSupportView.tsx) in ROSE, Admin MYROSEBD.COM, /rose-support and
 *     /developers: CALL US and WHATSAPP US = 01719188777 (Dec 8 2026: old WhatsApp 01719188777 was banned, removed everywhere); devs from Admin 22. Do not change.
 *   LOCKED (Nov 29 4:15 PM, owner): website buttons side by side on phones (home hero 2×2, builder 2); demos page bottom = the
 *     ROSE SUPPORT card → /rose-support (RoseSupportPage = same AdminBrandPage as in ROSE, data from roseContact.ts). Do not change.
 *   LOCKED (Nov 29 3:45 PM, owner): WEBSITE ADMIN ☰ menu = WHITE square bars (workspace/AdminMenuBars.tsx) in every shop admin
 *     (demo, customers' website admin, ROSE's admin); light/dark switch does not change it. Do not change.
 *   LOCKED (Nov 29 3:30 PM, owner): 'এক নম্মার / এক নম্বর / প্রথম ভিডিও' = video 1 (the newest). Do not change.
 *   LOCKED (Nov 29 3:10 PM, owner): video age with Bangla number words 11–60 ('তেতাল্লিশ মিনিট আগে', bent 'তল্লিস'/'তাতালেশ' = 43)
 *     (replyRequest.ts bnWordNumber; one letter off at most, never a guess). Do not change.
 *   LOCKED (Nov 29 3:05 PM, owner): 13 SITE STUDIO → ADMIN PANEL: full admin of that shop (OPEN FULL ADMIN / tap a bar),
 *     ROSE changes only its bar list look (lib/adminStudio.ts, stores.admin_studio), NEW FEATURE REQUESTS list. Do not change.
 *   LOCKED (Nov 29 3:00 PM, owner): Admin bar numbers run 00–27 top to bottom in screen order (OVERVIEW 00–02, USERS & MONEY
 *     03–08, WEBSITES & STORES 09–15, MESSAGES & AUTO 16–21, TEAM & APP 22–27); every ROSE file uses the same numbers.
 *   LOCKED (Nov 29 2:55 PM, owner): SITE STUDIO one part at a time: colours only via 'paint' with exact part names
 *     (add_to_cart, header, bottom_nav…); a colour request never changes css/--c/header/other parts. Do not change.
 *   LOCKED (Nov 29 2:50 PM, owner): SITE STUDIO reads the page's parts before ROSE answers, maps his words (বাটন/কাট=Add to Cart…),
 *     never adds things he did not ask; on a phone the ask box + SAVE/REVERT/DISCARD stay at the bottom. Do not change.
 *   LOCKED (Nov 29 2:30 PM, owner): 13 SITE STUDIO (AdminSiteStudio.tsx, roseFiles/siteStudio.ts, public/demos/studio.js,
 *     stores.studio / studio_draft / store_studio_history, studio_* RPCs admin only). Owner 'ASK ROSE' stays BUSINESS only. Do not change.
 *   LOCKED (Nov 29 2:00 PM, owner): ADMIN home = square list in 5 coloured groups (AdminHubList.tsx). Do not change.
 *   LOCKED (Nov 29 1:55 PM, owner): 'নাই/নয়/নই নম্বর' = video 9 (also সাত/আট/দশ নম্বর); the logged-in Facebook profile is kept
 *     on the phone, and when it is not known an 'আইডিতে' order switches to his ID first (never works on the Page). Do not change.
 *   LOCKED (Nov 29 1:50 PM, owner): 'মোবাইলের/ফোনের হোমে আসো' (even misheard 'হুম') = the PHONE's home screen. Do not change.
 *   LOCKED (Nov 29 1:45 PM, owner): admin/Premium never drops to free keys mid-job (admin check kept on a failed reload;
 *     own key slow/failing → ROSE server asked once; own-key voice talk waits 9 s, not 25 s). Do not change.
 *   LOCKED (Nov 29 1:35 PM, owner): every new job step clears the old 'drop the late answer' mark (found video → silence fixed).
 *   LOCKED (Nov 29 1:20 PM, owner): ownKeyVoice.ts — FREE users (own keys, Premium off) run the SAME engine as Premium
 *     (all Facebook jobs, Live voice reading) on their own keys; premium.ts routes there while own keys are set.
 *   LOCKED (Nov 29 1:15 PM, owner): number words like "তুই নম্মার" = 2 (replyRequest NUM_WORD); after "নিচের ভিডিওতে যেতে পারি" a
 *     plain yes goes to the next video and replies; noise "00:00" is ignored. VOICE CHAIN LOCKED — do not change.
 *   LOCKED (Nov 29 1:00 PM, owner): tiya-premium v30 liveTts.ts — ROSE PREMIUM's voice is read by Gemini LIVE first (no daily
 *     limit; the TTS models only allow 100 a day). TTS models are the backup.
 *   LOCKED (Nov 29 12:50 PM, owner): ROSE speaks only in her own woman's voice — she waits up to 15 s for it; the phone voice
 *     only if the server gives no voice at all. tiya-premium v29: 'Say:' retry for preview models, 12 s preview timeout.
 *   LOCKED (Nov 29 12:40 PM, owner): Settings → VOICE ▶ previews play through ROSE PREMIUM (voicePreview.ts) when there is no own key.
 *   LOCKED (Nov 29 12:15 PM, owner): voiceOwner.ts — one talking ROSE page at a time (starting stops other pages, STOP stops
 *     all); Android MainActivity.onDestroy destroys the page. Fixes two answers / two voices / talking after STOP.
 *   LOCKED (Nov 29 12:05 PM, owner): premiumSwitch.ts — Premium (admin Gmails too) follows the GEMINI / GROQ / PAUSE switches
 *     in 03 USERS; Premium ON = the phone's free keys are not used; OFF = own free keys work again by themselves.
 *   LOCKED (Nov 29 12:00 PM, owner): talkRef — every START/STOP is a new talk; an old mic is closed and an answer from an
 *     older talk is never said (before: STOP→START left old mics open = 2-3 answers, two voices, talking after STOP).
 *     Android RoseSpeak.pickWoman: the phone fallback voice is always a woman's.
 *   LOCKED (Nov 29 11:55 AM, owner): tiya-premium v27 — when the Gemini voice models are at their limit, Google Cloud
 *     Text-to-Speech (Chirp 3 HD, same voice name, bn-IN) answers in about 1 s, before the slow preview models.
 *   LOCKED (Nov 29 11:45 AM, owner): backup voice = every sentence made at once (splitAll); a sentence late (>4 s) or
 *     failed → the phone's voice says all the rest; she never stops after the first sentence.
 *   LOCKED (Nov 29 11:40 AM, owner): AUTO SWITCH — Admin → 04 AI KEY holds up to 10 Gemini/Groq keys (ADD KEY; main in
 *     'gemini', extra in 'gemini_more'); tiya-premium v25 tries the best voice model on every key, then the next model
 *     (ttsPairs + ttsGuard skip out-of-limit pairs). Last guard: the phone voice after 6 s. Do not change.
 *   LOCKED (Nov 29 11:25 AM, owner): when Google's voice is out of quota the backup voice waits at most 6 s
 *     (VOICE_WAIT_MS), then the phone's own voice speaks with the words typing; never whole text with silence.
 *   LOCKED (Nov 29 10:10 AM, owner): his words type live while he talks (SHOW_LIVE_WORDS=true, LiveWords in ChatScreen,
 *     partials every 1.4 s), the live bubble becomes his one message; ROSE's ears close while she says a job line
 *     (speakLine, micOnRef) so her own voice never comes in as his text; her words type with her voice. Do not change.
 *   LOCKED (Nov 29 9:55 AM, owner): ID or PAGE for every user — a video/post/comment order saying আইডি/প্রোফাইল or
 *     "<name> পেজ" switches Facebook to that one first (activePageRef), then does the order (laterRef). Do not change.
 *   LOCKED (Nov 29 9:30 AM, owner): COMMENT SAFETY file (no comments -> tell him, never type; never tap names/profiles;
 *     check comments + reply all); his new phone order during a step-by-step job is done at once (old step dropped). Do not change.
 *   LOCKED (Nov 29 9:20 AM, owner): empty answer -> a short ask back (never silent); never mention his spelling; shop asks
 *     open OUR designs at once (no "which one"). Android (rose repo): renderer priority, wake lock, mic freed on close.
 *   LOCKED (Nov 29 8:50 AM, owner): while a phone job runs, talk / questions are answered at once (short, no tools);
 *     only new phone tasks wait for the job. Tour closes on home words / go_home. MORE MAYA lines. Do not change.
 *   LOCKED (Nov 29 8:40 AM, owner): ROSE TOUR inside ROSE (src/lib/roseTour.ts, wired at the top of executePhoneAction;
 *     main.tsx ?tour=1 shows the website): open / scroll / read / tap / back / close, results carry the screen text;
 *     stuck-job watchdog answers his waiting words (resumeRef). Do not change.
 *   LOCKED (Nov 29 8:25 AM, owner): openTracked in the Android app changes the page to the outside link (the app opens it in
 *     the phone browser) instead of a blocked pop-up. Do not change.
 *   LOCKED (Nov 29 8:45 AM, owner): tours open go.myrosebd.com (Vercel redirect to www, opens in the phone browser) and
 *     the 12 demo subdomains (all added to Vercel); three asks A own site / B our designs / C customers' shops. Do not change.
 *   LOCKED (Nov 29 8:30 AM, owner): OUR SHOPS (roseFiles/roseShops.ts): 12 demo designs = our shops; customers' shops listed
 *     by themselves from the database, mentioned and opened only when asked. Do not change.
 *   LOCKED (Nov 29 7:55 AM, owner): time asks in any district form (src/lib/timeAsk.ts) are answered from the phone clock
 *     in answer() before any phone job; LANGUAGE_RULES warns about misheard district speech; ADMIN_MAYA made deeper. Do not change.
 *   LOCKED (Nov 29 12:50 AM, owner): new ROSE picture (pink blazer, pink headphones) in public/tiya-home.jpg?v=4 (home,
 *     chat backgrounds phone + PC, login, hub) and the new logo in icons/icon-*.png, maskable-*.png, tiya-avatar.png,
 *     agents/rose.png (?v=4). Website banner (banner.jpg) unchanged. Welcome mail: Brevo from info@ (rose-welcome-run, cron
 *     every 2 min; rose-welcome sends nothing). Do not change.
 *   LOCKED (Nov 28 10:16 PM, owner): AUTO-PILOT (BUSINESS PREMIUM): src/components/workspace/AutoPilot.tsx, admin/AdminAutoPilot.tsx (26), roseFiles/autoPilot.ts,
 *     DB store_autopilot / store_discount_rules / store_discount_requests / store_answer_discount, edge rose-chat (disc.ts) + store-discount (cron every minute). Do not change.
 *   LOCKED (Nov 28 9:30 PM, owner): 12 demo designs in public/demos/stores.js (new: glowbeauty, gadgetzone, noorislamic, boighor, cakehouse with kinds beauty, electronics, islamic, books, cake). Do not change.
 *   LOCKED (Nov 28 9:13 PM, owner): public/demos/view.html preview (PHONE + COMPUTER / PHONE / COMPUTER, fills the screen, no black edges). Do not change.
 *   LOCKED (Dec 14 2026, owner OK — replaces Nov 28): STARTER 1m 1,500 · 3m 4,200 · 6m 7,800 · 9m 11,250 · 12m 14,400; BUSINESS PREMIUM 1m 3,000 · 3m 8,400 · 6m 15,600 · 9m 22,500 · 12m 28,800; LIFETIME 26,000, with ROSE 1 year 31,000 (+ yearly domain & hosting 8,000 from year 2; Dec 19 2026),
 *     only Business changes the website design; same CONDITIONS (src/utils/planConditions.ts) for every plan. Do not change.
 *   LOCKED (Nov 28 8:36 PM, owner): website plans + ROSE PLANS GUIDE: src/utils/storePlans.ts, liveStorePrices.ts, roseFiles/plansGuide.ts,
 *     DB store_plan_totals / store_plan_price / start_website_trial (15 days) / _approve_store_payment (plan starts on the purchase day) /
 *     store_design_allowed (only BUSINESS PREMIUM changes the design). Do not change.
 *   LOCKED (Nov 28 8:14 PM, owner): /start page (src/components/site/StartStorePage.tsx) pink square-corner design, full width, designs left + sign-in/form right on computers. Do not change.
 *   LOCKED (Nov 28 7:53 PM, owner): public/demos/index.html pink design (hero + laptop, 4 steps, card list). Do not change.
 *   LOCKED (Nov 28 7:04 PM, owner): shop Account → "Store admin" ALWAYS opens the website owner's 6-bar WORKSPACE
 *     (App.tsx sets sessionStorage rose_from_store → WorkspacePage reads it even in MODE ADMIN · ALL). Do not change.
 *   LOCKED (Nov 28 6:31 PM, owner 100%): "ফেসবুকে ঢুকো" = only open Facebook + say so (pageRequest.asksOpenFacebookOnly);
 *     "নিচে স্ক্রল করো" = one feed post down + whose post ("feed next", Android FeedNext.kt); "হোম স্ক্রিন" = phone
 *     home and stay (asksPhoneHome); back to ROSE by the ball = stop the job and talk (rose-user-back, JobGuard.kt)
 *   LOCKED video by age: replyRequest.postAgeMinutes ("৩ ঘণ্টা আগে") → "find post age <min>" (Android PostByTime.kt) → exact: go on / ask; closest: "এটাতে ঢুকবো?" → yes → "open comments here" (+ reply all)
 *   src/lib/nameCall.ts        calls him by name ("ঠিক আছে ইউসুফ, …"); "রোজ" alone → "জি ইউসুফ, আমি আছি…"
 *   LOCKED CLEAR WORDS: tiya-premium callStt keeps unsure Bengali words (no more broken sentences); when Whisper is
 *                              unsure, Gemini listens once more (max 7 s). usePremiumVoice: an answer with no words
 *                              is asked again once, then ROSE says "কথাটা ঠিক ধরতে পারিনি" (never silent, never stuck)
 *   LOCKED NEVER SILENT: supabase/functions/tiya-premium/ttsGuard.ts (skips a voice model/key that is out of Google quota
 *                              or broken, tries every TTS model the key has) + src/lib/phoneVoice.ts and Android
 *                              RoseSpeak.kt (the phone's own voice says the words when the server gives no sound)
 *   phoneActions waitNativeResult  comment jobs get time: open post 90 s, reply all 4 min (was 20 s → "দেরি হচ্ছে")
 *   usePremiumVoice watchdog   a phone step with no result for 30 s (or 12 steps) → ROSE says so and listens again, never silent
 *   usePremiumVoice wantsWebAnswer + LIVE ANSWER  news, prices, weather, scores: the server's Google search answers and
 *                              ROSE says it on her home screen; a question is never turned into "open Google"
 *   src/utils/prompts.ts (ownerTimeContext) + roseFiles/talkWithAdmin.ts  back after 30+ minutes: one warm playful line
 *                              with the real clock times
 *   Nov 30 2026 11:20 PM (owner): in the ROSE Android app (12.0.3+) his words are heard by Google's own speech
 *                              recognizer (NativeStt.kt + usePremiumVoice nativeSttOn) — the same engine as Gboard voice
 *                              typing; the web/PC keeps the quiet-mic + server STT. Cutting in while ROSE talks is not
 *                              available with the phone recognizer.
 */
export const VOICE_SYSTEM = `ROSE VOICE (for questions about how the voice works): ROSE listens all the time while voice is on without the start beep; she hears only the person close to the phone (TV, traffic, fans and far voices are filtered out); she waits about 1.2 seconds after he stops so she never cuts him off; his words appear live in the chat while he talks and her reply types itself while she speaks; the small mic button mutes his microphone while ROSE stays on; when he comes back after 30 minutes or more she notices it once with the real times. Time and date come from the phone's clock; news, prices and weather from a web search she reads out herself. CAMERA ON (Dec 28 2026): when he has switched the camera on and sits quietly, ROSE may speak first now and then about something she really sees (a book, tea, somebody coming in), at most 5 times, and waits after two without an answer; camera off = never. He can say "নিজে থেকে কথা বলো না" to stop it and "নিজে থেকে কথা বলো" to have it again. No picture is kept. She never opens Google or a browser to answer a question. In the Android app she hears him with Google's own speech recognizer (the same as Gboard voice typing), so his words are clear even from a distance.`;
