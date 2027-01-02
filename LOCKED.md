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
- Dec 1 2026 11:50 AM (owner): ☰ admin bars use the ROSE bar look (rose-bar: number, lucide icon tile, NAME, tag, ›) in AdminMenuBars.tsx — every admin, demo and real; Ask ROSE opens inside the page (tab askrose) so the side bars stay on a computer; Support photo shows whole. LOCKED.
- Dec 1 2026 12:00 PM (owner): lib/lastBar.ts — on every .rose-bar page (ROSE Settings, ROSE admin, website admins) coming back returns to the bar he opened and marks it (.rose-bar.last ring + dot); website admin shows the Gmail picture as the shop logo when no logo is uploaded; 07 WEBSITE BUILDER DEMO STORES count = real (12). LOCKED.
- Dec 1 2026 12:05 PM (owner): Admin 07 WEBSITE BUILDER opens in the list like 05 (9 INSIDE): 7.1 LIVE NOW, 7.2 ALL STORES, 7.3 ALL ORDERS, 7.4 SIGN-UPS & PLANS, 7.5 PAYMENTS, 7.6 LIVE CHATS, 7.7 STORE ALERTS, 7.8 DEMO STORES, 7.9 ALL SHOPS BANNER (moved from 30); each opens its page straight (AdminWebsiteBuilderDemo startPage). LOCKED.
- Dec 1 2026 12:10 PM (owner): EditDelete.tsx — EDIT (wide, left) and DELETE (small red, right) far apart with 36 px tap areas, under the ON/OFF switch in PRODUCTS and in CATEGORIES; all admins (phone, computer, demos). LOCKED.
- Dec 1 2026 12:24 PM (owner OK): OPEN ROSE button on the website admin home, right of the shop name (StoreOwnerTop.tsx), and the ROSE logo in the admin top bar both use lib/openRose.ts. Not signed in → Gmail sign-in at myrosebd.com/app?open=rose (same Gmail keeps its website). First time a website owner enters ROSE this way → PERSONAL / STUDENT / BUSINESS, then age (OnboardingScreen, App.tsx ownerAsk); asked once, the picked mode is never switched back to BUSINESS. Opening the admin never asks. LOCKED.
- Dec 1 2026 12:31 PM: ROSE's typed chat replies show **bold** as bold, never the stars (components/chat/BoldText.tsx). LOCKED.
- Dec 1 2026 1:16 PM (owner): the PLAN & PAYMENT bar is removed from the admin menu (one plan page: UPGRADE in VISITORS, Go Pro, SUPPORT → WEBSITE PLANS); bars renumber themselves. LOCKED.
- Dec 1 2026 1:13 PM (owner): a short "<app> খোলো / open <app>" opens at once without the AI (lib/quickOpenApp.ts, used first in usePremiumVoice runTurn). Songs, searches, Google/Chrome, bKash/Nagad still go to the AI. LOCKED.
- Dec 1 2026 2:44 PM (owner: PERSONAL / free key very slow, YouTube wrong): free-key talk puts the last working model first, rests a model that timed out (45 s), remembers a model's refused no-thinking setting and refused phone tools (skips that model for phone talk instead of dropping the tools), voice wait per model 7 s (ownKeyModels.ts, ownKeyVoice.ts). LOCKED.
- Dec 1 2026 3:29 PM (owner): "ব্যাকে/ফিরে আসো", "ইউটিউব বন্ধ করো" (close_opened) and "গানটা পরিবর্তন করো / পরের গান" (youtube_next) are done by ROSE herself, same on Admin, Personal, Student (quickPhoneCommand in lib/quickOpenApp.ts). LOCKED.
- Dec 1 2026 4:26 PM (owner): sweet names (সোনা, জান, বাবু…) only for the admin, or a user who picked Companion / GF Mode or emotion High / Very affectionate — prompt rule in chosenStyle + voice reply cleaned (roseFiles/petNames.ts). LOCKED.
- Dec 1 2026 4:37 PM (owner): a song always plays on YouTube (site music → youtube) unless YouTube Music / Spotify is named (usePremiumVoice, phoneTools.ts). LOCKED.
- Dec 1 2026 4:50 PM (owner): "হোমপেজে আসো / হোমে যাও / ঢাকা আসো (misheard ব্যাকে)" = come back; "গানটা চেঞ্জ করো" = next song (quickPhoneCommand). After a personality / emotion change the prompt says for 15 min that the style just changed, so old replies' tone is not copied (prompts.ts). LOCKED.
- Dec 1 2026 4:54 PM (owner): personality buttons are felt in EVERY reply (stronger GF Mode, Companion, Friendly, Funny, Hungry, Nautanki with examples); the user's Settings name is said exactly when asked and otherwise only now and then, never at the start of every reply (prompts.ts). LOCKED.
- Dec 1 2026 5:00 PM (owner): one file per personality (roseFiles/personalities/*.ts, rules + example), the picked one's block FIRST and LAST for users; with GF Mode / Companion the emotion level Off/Low no longer cancels the loving tone (prompts.ts emotionText). Each mode has its own icon and colour on Settings → PERSONALITY (settings/personalityLook.tsx). LOCKED.
- Dec 1 2026 5:08 PM (owner): every personality file has its own CALL THEM line (how to address the user at the start): GF Mode "বসসস… / এই বস…" sweet and cute, Teacher "প্রিয় শিক্ষার্থী", Friendly "দোস্ত", Professional "জি", etc. LOCKED — personalities change only when the owner asks.

## ROSE website logo (Dec 1, owner approved mockup) 🔒
- New line-art rose logo: `src/components/brand/RoseLogo.tsx` + `public/brand/rose-mark.png` (one file, change only here).
- Takes the text colour around it: WHITE on dark backgrounds, BLACK on white (admin light look turns it black automatically).
- Used in: Landing header + footer, Developers page, Beta page, ROSE Support page, website admin header brand (MYROSEBD.COM).
- Browser tab icon: `public/brand/rose-favicon-32/192.png` (black rose on white).
- NOT changed: ROSE girl picture in chat / OPEN ROSE / Ask ROSE, app icons (phone APK, Windows package, manifest, apple-touch-icon).

## PC home for PERSONAL / STUDENT (Dec 1 8:10 PM, owner approved pc-home-mockup) 🔒
- File: `src/components/desktop/PcLite.tsx` (PcLiteSide + PcLiteHome). Wired in App.tsx as `pcLite` (wide window, signed in, not business/admin).
- Left menu: ☰ · rose logo · ROSE → Home, Chat, Talk to ROSE, History, Tools, Personality, Settings, Help & Support, Upgrade to Pro, light/dark switch (menu only, saved in localStorage `rose_pc_light`).
- ☰ closes the menu to icons only; the page fills the space (no gap).
- Home: ROSE picture left, "Welcome to ROSE", hello bubble (shows শুনছে/ভাবছে/বলছে while voice is on), 4 buttons (Start Chat, Explore Tools, More Features, Go Pro), message box with + · mic · send.
- Other menu items open the same phone pages FULL WIDTH (no 420/760px phone cap, no black side, phone bottom bar hidden — the left menu replaces it). Business + admin keep DesktopHub unchanged. Phones unchanged.
- Dec 1 8:26 PM (owner): PC home — the 4 buttons smaller, always ONE line, just above the message box.
  Top-right: **Talk to ROSE** (starts/stops the voice talk) · **mute my mic** (red when off; ROSE still talks — same switch as phone, lib/voiceMute.ts) · language · bell · account.
  Message-box mic = dictation only (`components/desktop/pcDictation.ts`): what he says is written into the box. Desktop only; phone unchanged.
- Dec 1 8:35 PM (owner OK, chat-mic-mockup): PC chat page (pcMode) — the round mic LEFT of the box is removed; a mic INSIDE the box on the right
  writes what he says into the box (pcDictation.ts; red while listening, tap again to stop, he presses send himself). Phone bottom bar hidden on PC chat. Phone unchanged.
- Dec 1 8:42 PM (owner "এ্যাবসল্যুটলী", pc-chat-mockup): PC chat (pcMode only) — background `public/brand/pc-chat-bg.jpg` (dark plum, glowing rose, clear middle).
  Empty chat: ROSE picture with pink ring, "Hi! আমি ROSE 👋", "আজ আপনাকে কীভাবে সাহায্য করতে পারি?", 4 quick-ask buttons (send at once).
  Messages: his on the RIGHT in pink, ROSE on the LEFT in a dark box with white 16.5px text + small ROSE picture. Bigger pink input + send. Phone chat unchanged.

## Admin switch = ROSE server for that Gmail (Dec 1 9:05 PM, owner) 🔒
- Admin → 03 USERS → a Gmail's GEMINI / GROQ ON now lets that Gmail use the ROSE server even without a bought Premium
  (no credit count). Client: `src/lib/premiumSwitch.ts`. Server: `premium_consume` (migration premium_consume_admin_switch_grants).
- Every Gmail starts OFF (column default false). PAUSE or both OFF = own free keys again.

## PC CONTROL (Dec 1 11:11 PM, owner OK on pc-control-mockup) 🔒
- Page: `src/components/desktop/PcControl.tsx` (PC menu → PC Control, Personal/Student PC layout). Commands: `src/components/desktop/pcCommands.ts`.
- DB (migration rose_pc_control): pc_devices, pc_commands (RLS: own rows only), rose_pc_new_code (6-letter pair code, 10 min),
  rose_helper_pair / poll / done / bye. Jobs older than 2 minutes expire (an old shutdown never runs).
- Helper: `public/pc-helper/ROSE-Helper.zip` (Python, no extra installs; source kept in the zip). Shutdown / restart / close app need YES (confirmed_at).
  Never deletes files; bank / money / password apps and sites are blocked.
- Dec 1 11:22 PM: PC Control also in the Business/Admin PC menu (DesktopHub, after AI Tools), shown in the main area (embedded).

## ONE PC design for everyone (Dec 1 11:30 PM, owner: "এটার মতন হবে" on the Personal PC home) 🔒
- PC_DASHBOARD = false in App.tsx → every signed-in wide window (Personal, Student, Business, Admin) uses PcLite (same home, same left menu, same light/dark switch).
- Business gets extra menu items: Website Admin, Analytics. Admin also gets Admin Panel (opens AdminScreen inside the page).
- DesktopHub.tsx is kept in the code but switched off (no deletion).

## SOCIAL POST → CHECK POST (Dec 1 11:55 PM, owner OK on the mockup) 🔒
- One new button CHECK POST under WRITE WITH ROSE in SocialPostPanel.tsx (nothing else in the panel changed).
- src/lib/postCheck.ts: 6 pictures from the video (or the photo/poster) + the written texts → /api/post-check (clientApi.ts) → score, verdict, ZAYAN (video), MIRA (title & caption), ARIN (ad potential, plan only, never spends money), ROSE SUMMARY.
- src/components/workspace/PostCheckReport.tsx: the report window; FIX TEXT WITH MIRA rewrites the platform texts; SAVE REPORT keeps the last 30 in localStorage rose_post_checks_v1.

## AUTO POST CHECK on the Facebook Page (Dec 2 12:15 AM, owner OK on auto-post-check mockup) 🔒
- Owner: "no video upload box, no extra buttons" — ROSE checks every post on a connected Page by itself.
- fb-webhook (v5): new Page post → checkPost(): caption + cover picture + video length from Graph API → Gemini → report in fb_page_posts.report (score, ZAYAN, MIRA, ARIN, summary, fixed_caption); notification carries the score.
- Cron fb-post-check (every 10 min, {action:"post_check"}): retries unfinished checks; 24 h later stores likes/comments/shares (+views if Meta allows) in fb_page_posts.stats, compares with the last 5 posts, NAIRA's next video idea → team_ideas (tag NEXT VIDEO).
- PAGE INBOX (PageInbox.tsx): the NEW VIDEO card shows the score ring + SEE REPORT → PostCheckReport (AFTER 24 HOURS, NAIRA idea, FIX CAPTION WITH MIRA = copy). Nothing else changed.
- The SOCIAL POST CHECK POST button (Dec 1) stays in code only; SOCIAL POST itself is hidden since Nov 30.

## BUSINESS WORKSPACE · 4 COMPACT BARS (Dec 2 12:40 AM, owner: "bars open small, under their own bar") 🔒
- BizAccordion.tsx: MY BUSINESS (profile+FAQ+what ROSE knows · products+offers · orders+couriers · customers+courier history · website+domain+other site), ROSE AUTO (connections · reply rules · needs you · page inbox · team & ideas), REPORTS (dashboard · visitors · expenses), WRITER.
- A bar opens its sub-bars right under it; a sub-bar opens its page(s) under itself; tap again closes. PC = one 620px column (no left list + big right page). Phone the same.
- Website owners (siteOwner) and admin ALL MODES views are unchanged. No page deleted.

## BLACK & WHITE BARS inside ROSE (Dec 2 12:45 AM, owner: "only black and white, no colours") 🔒
- index.css (end): every .rose-bar and .rose-grp inside ROSE is black/white (dark: black bars, white text; light: white bars, black text). The website admin (.rose-adm) and the websites keep their look — owner: "don't touch the website".
- PcLite.tsx left menu: black (light mode: white), the open item white (light: black). No pink/amber.

## PC LEFT MENU v3 · SETTINGS OPENS UNDER ITSELF (Dec 2 12:55 AM, owner OK on pc-menu-v3-mockup) 🔒
- PcLite.tsx: Home, Chat (PC), PC Control (PC), Settings (+/–), Business (business/admin without a website), Website (website owners/admin), Admin Panel (admin), Support (bottom). History/Tools/Personality live inside Settings (same bars as the phone).
- App.tsx: Settings unfolds the real SettingsHub (embedded) in the menu; a tapped bar stays marked and its page is moved (React portal, pcSlot) right under that bar; tap again closes. Business unfolds the WORKSPACE (4 compact bars) under itself. The right side keeps the ROSE home picture. A page that jumps to Chat folds the menu back.
- index.css: dark bars without boxes (thin line between rows, open bar = grey band + white left line), bar text 900 weight.
- Dec 2 1:00 AM: bars tighter (2.75rem), number first then icon, value close, group titles smaller; menu 460px when open.
- Dec 2 1:00 AM (owner, after seeing it): bars in the left menu are small and tight (.pc-side in index.css, menu 380px when open). A tapped bar's page shows BIG on the right (only the page, never the bars again); tap the same bar again = home picture back. Business: PcBizMenu.tsx (4 bars → sub-bars under them → page on the right; several pages = "multi:a,b,c" in WorkspacePage). The under-the-bar portal is switched off (pcPortalOn = false).

## BACK TO THE PC DASHBOARD + ORIGINAL BARS (Dec 2 1:21 AM, owner sent the old PC screenshot: "this design, same on phone and PC") 🔒
- App.tsx: PC_DASHBOARD = true for every signed-in wide window (not only business/admin) → DesktopHub (left menu Dashboard … Help & Support; middle welcome, stats, Analytics Overview, Quick Tools; right chat).
- index.css: all Dec 2 bar experiments removed (black & white, no-boxes, white pills, small PC-menu bars) → the bars are again exactly as they were in that screenshot, on phone and PC.
- PcLite.tsx / PcBizMenu.tsx stay in the code but are not used while PC_DASHBOARD is true.

## PERSONAL / STUDENT · WEBSITE BARS ONLY WITH A WEBSITE (Dec 2 1:45 AM) 🔒
- WorkspacePage.tsx: WEBSITE and ROSE ACCESS show for Personal / Student only when my_website_access has a row (admin gave website access) or they own a shop — then they appear by themselves.
- Task reminders: Supabase cron rose-task-reminders → _rose_fire_task_reminders() → notifications (user_tasks.reminded_at).

## READABLE TEXT IN LIGHT AND DARK (Dec 2 8:05 AM, owner sent APP UPDATE in light: WHAT'S NEW and CHECK FOR UPDATE were invisible) 🔒
- index.css top: the dark: variant does not apply inside .adm-light (☀️ light look), like .light-zone — dark-only pale texts no longer show on white.
- index.css end: pale pink/cyan/amber/fuchsia/violet/teal/red/sky/emerald/rose/indigo text turns strong in the light look.

## PHONE CONTROL · ONE BAR PER PERMISSION (Dec 2 8:10 AM, owner: "like the website bars, clearer logos and ALLOWED") 🔒
- AboutLookPhonePages.tsx: each permission is its own white bar (.perm-bar), bigger bright icon tiles, bold name, solid green ✓ ALLOWED (.perm-ok); same in light and dark.

## ADMIN › 03 CUSTOMERS (Dec 2 8:40 AM, owner OK on admin-v2-customers-mockup) 🔒
- AdminCustomers.tsx (own file): search (Gmail, name, phone, order no, support ID, shop link) · one Gmail = one bar (logo/letter, place, CREDITS/WEBSITE/BUSINESS tags) · tap → ACCOUNT LOGIN · AI CREDITS (TOKEN) with GIVE (packages or custom, price auto: 1 voice = 1.10 Tk, 1 text = 79/250 Tk, editable) · WEBSITE · ROSE BUSINESS (yearly), each ON/OFF · OPEN THEIR WEBSITE ADMIN (StorePanel forceStoreId) · OPEN THEIR ROSE (USERS page with their Gmail).
- Supabase: admin_customers(p_q), admin_customer_switch(p_user, login|credits|website|yearly, on). Login OFF = profiles.is_blocked + sessions removed; tiya_session_alive() now signs a blocked user out within a minute. Yearly OFF = app_yearly_subs.status 'off' (app_yearly_active ignores 'off').
- Bar 03 USERS became 03 CUSTOMERS (the USERS page still opens from OPEN THEIR ROSE).
- Dec 2 8:50 AM (owner): the Gmail picture never breaks (no-referrer + first-letter fallback); ADMIN tag on admin Gmails; under a Gmail only ACCOUNT LOGIN + the plans they really have (each plan a bar like the Gmail bar, tap = its details); ☰ next to the Gmail: GIVE AI CREDITS · GIVE WEBSITE · GIVE ROSE BUSINESS 1 YEAR · DELETE GMAIL (type the Gmail to confirm → admin_delete_customer removes the auth user, every linked row by cascade, website access and yearly rows; never an admin or yourself).
- Dec 2 9:30 AM (owner OK'd plan): ADMIN list regrouped into 13 big bars — 01 DASHBOARD · 02 CUSTOMERS · 03 MONEY · 04 PLANS & PRICES · 05 AI KEY & BILLING · 06 SHOPS & WEBSITES · 07 VISITORS · 08 CHATS & AUTO-PILOT · 09 SITE · 10 TEAM · 11 SEND · 12 RELEASE · 13 HEALTH. Every old bar is inside one of them (same pages, nothing removed); numbers like 6.1, 9.3 come from the position. Map in roseFiles/roseAdmin.ts.
- Dec 2 9:45 AM (owner: finish the remaining work): ROSE saves TASKS (with a reminder the cron rings), STUDY NOTES and CONTENT IDEAS from voice and chat — one tool save_item in its own file lib/saveItemTool.ts (wired in usePremiumVoice, Gemini Live and Gemini chat). Only the user's own rows.
- Dec 2 9:28 AM (owner screenshot): CUSTOMERS — under a Gmail ALWAYS 3 long bars like the Gmail bar: ROSE · <MODE> (chip FREE PLAN / BUSINESS · N D LEFT; login + ROSE Business switches, GIVE 1 YEAR, OPEN THEIR ROSE), WEBSITE (chip NO WEBSITE / FREE TRIAL / 3 MONTHS · BUSINESS; tap shows the plan: started, ends, days left, paid, limits, shops — never opens their website), AI · API KEY (chip FREE KEY / PREMIUM; server Gemini/Groq, credits, give credits). admin_customers also returns ai_gemini / ai_groq.
- Dec 2 9:28 AM (owner: after Maps directions "ব্যাগে আসো" ROSE said yes but stayed in Maps): live voice and the standard turn voice now run close_opened themselves when his words are a come-back command (clientApi quickBack → quickOpenApp.quickPhoneCommand).
- Dec 2 9:39 AM (owner): every plan is given from INSIDE the Gmail in CUSTOMERS — ROSE bar: MODE buttons PERSONAL / STUDENT / BUSINESS (admin_set_account_mode; Business also offers ROSE BUSINESS 1 YEAR) + GIVE 1 YEAR; WEBSITE bar: GiveWebsite (PERSONAL·STUDENT or BUSINESS, 1/2/3/6/9/12 months, price auto from store_plan_totals, editable PAID Tk; same plan adds to the days left; 10-day trial if none) — no jump to another page; AI bar: give credits. ☰ GIVE … opens the Gmail.
- Dec 2 9:46 AM (owner): WEBSITE bar tidied — a running plan shows one "+ ADD MONTHS · LIFETIME" button at the bottom (free / no plan shows the choices open); months 1·2·3·6·9·12·24 + LIFETIME (ends 2099-12-31, price from store_plan_prices 'lifetime'); a LIFETIME website adds ROSE PREMIUM 1 year free by itself (existing trigger lifetime_gives_app_yearly, 12 months) and the ROSE bar shows "FREE 1 YEAR · LIFETIME".
- Dec 2 9:53 AM (owner): while choosing a plan in CUSTOMERS, the lines above show "old → NEW" (green) at once — WEBSITE: PLAN, ENDS (new date + days left), PAID (new total + this payment); AI: CREDITS, PREMIUM ENDS, PRICE. Extending adds the payment to the total paid. 24M price = 2 × the 12M total when no 24M price is saved.
- Dec 2 9:58 AM (owner: "DELETE GMAIL did nothing, twice"): the server delete works (tested inside a rolled-back transaction); the browser's confirm/prompt boxes are not shown in the phone app, so CUSTOMERS now uses ROSE's own dialog (AskDialog.tsx: type the Gmail → DELETE). A deleted Gmail that signs in again comes back as a new account.
- Dec 2 10:07 AM (owner yes): extras removed — 6.4 BUSINESSES out of the list (owners and their access are in 02 CUSTOMERS; 06 renumbered 6.1–6.6); 4.3 is now LIFETIME GIFT SETTING only (giving / removing by Gmail only in CUSTOMERS); 1.1 renamed STATS. ADMIN GUIDE follows the 13 bars. Phone and PC show the same bar list (same code, AdminScreen hubBars); on PC the chosen page opens on the right.
- Dec 2 10:18 AM (owner OK on the demo): PC admin — bar list 430px with full, slightly bigger names; the opened page starts after it (ml-[442px], no overlap) and is shown at 88% so both sides read clearly.
- Dec 2 10:28 AM (owner, PC Automation = admin WORKSPACE): the 4 groups stay in one list (360px); a group opens its bars right under it (1.1, 1.2 …, one group at a time); the open group and the chosen bar stay marked; the bar's page opens big on the right; a group alone shows on the right what each of its bars does.
- Dec 2 10:46 AM (owner OK on demo, step 1 of 3 = ADMIN): admin Settings = Gmail card on top, then ⚙ ROSE (all ROSE bars open under it) and ♛ ADMIN (the 13 admin bars open under it; tap one → its page opens). One open at a time, remembered while the app is open. SettingsHub adminBars + AdminScreen barsOnly. Next: step 2 PERSONAL/STUDENT, step 3 BUSINESS (see docs/PENDING.md).
- Dec 2 11:07 AM (owner OK, 3-step demo): PC left menu = PcMenu.tsx — 01 PC (Dashboard, Chat, AI Tools·Team, PC Control, Analytics, Projects) · 02 ROSE (the phone's ROSE bars) · 03 BUSINESS (admin, business users, anyone with a shop: My Website, Domain·DNS, Give ROSE your info ›, Orders & Customers ›, Page·Team·Visitors ›) · 04 ADMIN (admin only: the 13 admin bars) · SUPPORT · POLICY · PLAN. Every bar opens its bars right under it, same size, numbered 01, 02…, "N BARS" chip, open/chosen bar glows. Page opens on the right. Old 2nd-column lists off (PC_SIDE_LISTS=false).
- Dec 2 11:18 AM (owner OK on demo): PC menu › ADMIN shows only the 13 bars (no MYROSEBD.COM card, no group titles; same in Settings › ADMIN on the phone). The card is its own bar: SUPPORT · POLICY · PLAN › 01 MYROSEBD.COM · CONTACT (admin and customers alike), its page opens on the right. Workspace pages on PC open alone on the right (the menu holds the lists).
- Dec 2 11:21 AM (owner): PC — after a page refresh the open menu bars stay open (rose_pcm_path), the open admin big bar stays open (rose_adm_open), and the PC page you were on comes back (rose_pc_tab / rose_pc_admin_view). Tapping an open bar closes it.
- Dec 2 11:27 AM (owner, replaces the 11:21 note): PC menu bars always start CLOSED (refresh, reply, coming back) and open only by a tap; ROSE never opens them. A refresh brings back the same page (PC, admin, ROSE or BUSINESS page). Big bars: "N BARS" small in the top-right corner, ⌄/⌃ small in the bottom-right corner, the name on one line.
- Dec 2 11:35 AM (owner OK on phone demo): phone Settings = Gmail card on top + the PC menu's big bars without PC (buildMenuTree in PcMenu.tsx, shared): 01 ROSE · BUSINESS (business users, anyone with a shop, admin) · ADMIN (admin) · SUPPORT · POLICY · PLAN. Bars open under themselves, start closed; a last bar opens its page full screen. Personal/Student see MY WORK · TASKS · NOTES inside ROSE (no BUSINESS bar) until they switch to business.
- Dec 2 11:43 AM (owner): ROSE PREMIUM · YEARLY card is a light amber card with dark text (no dark box inside light pages).
- Dec 2 11:50 AM (owner OK on demo): MY PLAN (PremiumPage) = Gmail card + 3 bars like admin CUSTOMERS (MyPlans.tsx): ROSE PREMIUM · YEARLY, WEBSITE (plan + 1/3/6/9/12 months / LIFETIME, old → NEW preview), AI CREDITS (packages). bKash only for now: Send Money + TrxID → turns on by itself when matched (auto-payment SMS) or approved. Next: bKash merchant checkout (owner sets the keys himself).
- Dec 2 12:07 PM (owner OK): ROSE shop owners — BUSINESS = sync line (✓ taken from <site> · N min ago · SYNC NOW, SiteSyncLine.tsx) · MY WEBSITE · DOMAIN·DNS · FAQ · AI REPLY·WHATSAPP·MESSENGER · PAGE·TEAM·VISITORS. Profile, products, prices, couriers, discounts, orders, customers, expenses live only in the shop; ROSE reads the shop live (modeContext: products, delivery, about, tagline, licence, social links, categories). Business users without a ROSE shop keep the full BUSINESS. Next: READ MY WEBSITE for other websites.
- Dec 2 12:23 PM (owner): the shop admin's plan page (☰ › Upgrade to Pro / Support › plan = BuyPlan) shows the signed-in Gmail on top ("the plan is added to this Gmail's shop") and takes bKash only. No new bars, no colour/design change. ROSE (same Gmail) reads the shop's full address, phone, email from the shop (modeContext).
- Dec 2 12:25 PM (owner OK): LOOK 2 is the design of every shop (demos, live, new): every corner square, cards with category + stars + ADD TO CART, 4 trust tiles under the products, the new footer (offers box, brand, social squares, SHOP/HELP, app buttons, WE ACCEPT, © line + Made with ROSE). store.html LOOK2 = true.
- Dec 2 12:34 PM (owner): shop admin plan page (22 HELP · PLANS › PLAN & PAYMENT, Go Pro, paused-shop box) = the same WEBSITE chooser as ROSE › MY PLAN (MyPlans.tsx WebsitePlanBox / ShopPlanPage): Gmail on top, PERSONAL·STUDENT / BUSINESS, months with price and -% discount, LIFETIME, old → NEW preview, bKash pay. /start keeps BuyPlan.

## READ MY WEBSITE (owner OK Dec 2 2026, 12:44) — LOCKED
- BUSINESS › CONNECT MY WEBSITE: under each site, READ MY WEBSITE / READ AGAIN (src/components/premium/SiteReader.tsx).
- Edge function `site-reader` (own): products+prices+stock (Shopify products.json, WooCommerce Store API, JSON-LD), phone, email, address, About/Return/Delivery/FAQ pages, social links. Public pages only.
- FOUND (green) / NOT ON SITE (amber). SAVE FOR ROSE → ext_site_reads.rose_use; ROSE reads it in modeContext.ts; cron `site-reader-daily` reads it again every day.
- Shopify may answer "too busy" (429) to shared servers → the box says READ AGAIN later.

## ORDER SHIELD new layout + CHECK A CUSTOMER (owner OK Dec 2 2026, 13:16) — LOCKED
- OrderShieldTab.tsx: CHECK A CUSTOMER (ShieldLookup.tsx) → TODAY numbers → bars 01 SHIELD ON/OFF, 02 ROBOTS & REPEAT ORDERS, 03 RISK CHECKS, 04 WHEN RISKY, 05 SMS ACCOUNT, 06 RISKY ORDERS, 07 BLOCK LIST (closed at start, open under themselves). Same settings/rules; store-shield untouched.
- CHECK: edge function shield-lookup + RPC shield_lookup (counts only). Courier: shop's Steadfast keys, else ROSE central keys STEADFAST_API_KEY / STEADFAST_SECRET_KEY (owner sets them himself as Supabase secrets).

## SHOP ANALYTICS bar + PC page fills to the chat (owner OK Dec 2 2026, 13:25) — LOCKED
- BUSINESS › SHOP ANALYTICS (first bar, both BUSINESS trees in PcMenu.tsx = PC + phone) → WorkspacePage view 'shop_analytics' → StorePanel startTab="dashboard" (the shop admin's own home dashboard). "‹ SHOP NAME" opens the full website admin.
- src/lib/pcZoomFill.ts: the 88% PC page is widened when an older Chrome leaves a black gap beside the chat.

## APK GUIDE VIDEO (owner OK Dec 2 2026, 13:25) — LOCKED
- public/guide/apk.html: 6 scenes (9:16), ROSE's voice from storage guide/apk/<n>.wav (list in files.json), captions, BACK / PAUSE / NEXT.
- Voice made once by edge function guide-voice (Gemini voice "Leda"; files already there are kept). Links: Landing download cards + /beta.

## SHOP ADMIN CLEAN MENU + SQUARE CORNERS (owner OK Dec 2 2026, 13:39) — LOCKED
- AdminMenuBars.tsx: navy side menu (MENU_BG #1b3a6b), Search menu, group headings, plain rows (icon + full name + small tag), active = light-blue row + green text.
- StorePanel.tsx AdminFrame: GROUPS (ORDER MANAGEMENT, PRODUCT MANAGEMENT, WEBSITE, MONEY & DELIVERY, TEAM, MORE, HELP). Same in demo, live shops, inside ROSE.
- index.css: .rose-adm * { border-radius: 0 } — square corners everywhere in every shop admin.

## ORDERS list + NEW ORDER (＋) (owner OK Dec 2 2026, 13:54) — LOCKED
- OrdersTab (StorePanel.tsx): ORDERS title + green ＋ (new order), search (no / name / phone), status colours, card: #no · name, items · payment · time, total, ✍ ADMIN ORDER (note starts "Added by admin").
- AddOrderForm.tsx: NEW ORDER — phone first with the courier / ROSE-shops check (shield-lookup), name, address, district / area; products only through ＋ ADD PRODUCT.
- AddOrderPicker.tsx: all products (search, category tabs, picture, price, stock, OUT), how many, size / colour, ADD n PRODUCTS. Server: admin_add_store_order (unchanged).

## SHOP DASHBOARD (first bar) + ROSE runs the shop (owner OK Dec 2 2026, 14:40, demo v2) — LOCKED
- PcMenu.tsx: 'ws:shop_analytics' = SHOP DASHBOARD, the very first top bar (PC + phone) when the user has a shop (or is admin). BUSINESS › SHOP ANALYTICS removed (no double).
- ShopDashboard.tsx: banner (logo, name, address, LIVE) + TODAY/7D/30D/3M, 4 cards with sparklines, Sales Overview, Top Products, Quick Actions (open the website admin on that bar), ROSE strip (YES confirms new orders). Full width on every screen.
- src/lib/shopTool.ts: shop_control tool (summary, list_orders, set_order_status, set_price, set_stock, publish); every change needs confirmed=true after the owner's yes. Wired in clientApi (chat + live) and usePremiumVoice.
- App.tsx: PC dashboard page has no 760px phone limit any more (the black strip beside the chat).

## ORDERS BOARD (owner OK Dec 2 2026, 14:57, final demo) — LOCKED
- OrdersBoard.tsx (used by OrdersTab in every shop admin): Orders + ＋, date filter (ALL/TODAY/YESTERDAY/7/30/📅 day), status filter, search, SELECT ALL + ticks, card = no · Online/Admin · payment · total, picture left + address beside (⚠ short address), status + 📅 date · 🕑 time + ✏ EDIT (opens the edit form; SAVE returns), tap = status buttons + invoice/sticker.
- 🚚 SEND SELECTED / SEND ALL READY → courier sheet with the shop's couriers (courier_status). Steadfast books (store-courier, tracking); others are marked SHIPPED.

## PC CONTROL without Python + ROSE runs the PC by voice/chat (Dec 2 2026, owner asked to finish PC full access) — LOCKED
- public/pc-helper/ROSE-Helper.zip: rose_helper.ps1 (Windows PowerShell, nothing to install) started by "Start ROSE Helper.bat"; same jobs, same safety as the old rose_helper.py (kept in the zip as backup).
- src/lib/pcTool.ts: pc_control tool (parsePcCommand → pc_commands for his online paired PC, waits up to 8 s for the Helper's result). Shutdown/restart/close app need confirmed=true after his yes. Wired in clientApi (chat + live) and usePremiumVoice.

## ROSE picture on the APK page + share previews (owner OK Dec 2 2026, 15:19) — LOCKED
- BetaPage.tsx: ROSE's picture (/tiya-home.jpg) on top. public/share/rose-apk.jpg (1200×630) = share picture.
- /beta for link-preview bots (Facebook, WhatsApp, Telegram…) → public/share/beta.html (vercel.json rewrite by user-agent); /guide/apk.html og:image = the same picture.

## Shop look update — name, gaps, footer bars, POLICIES (owner OK, Dec 2 2026 16:38)
- public/demos/store.html (every shop: demos, live shops, new shops): shop name in CAPITALS, bold, leaning (#logoName);
  thin 5–6px white gaps on phones; bottom bar without Offers (Home · Categories · Cart · Account); footer = logo alone
  (plain one-colour background made see-through by cutBg), WhatsApp | e-mail side by side, official Facebook ·
  Instagram · YouTube · TikTok logos in that order, SHOP / HELP & POLICIES / WE ACCEPT bars that open, address + ©
  at the bottom; product page + checkout link to Delivery & Return pages.
- src/components/workspace/StorePolicies.tsx: ADMIN › SHOP INFO › POLICIES (delivery, return, about, privacy, terms)
  saved in stores.policies; inside CompanyTab, so it is the same in the demo admin, shop admins and ROSE.
- supabase/functions/guide-bundle: joins a guide's voice files into one download (for making guide videos).

## Product page — YouTube videos, size + kg, red offer frame (owner OK, Dec 2 2026 16:47)
- public/demos/store.html: the product's YouTube videos come first in the gallery (one tap plays on the page, two
  taps open YouTube; ▶ thumbnails before the photos, photos unchanged); size chips show who can wear them
  (SIZE_KG table, M 45–52 kg … 9XL 130–140 kg, own ranges from store_products.size_kg) and scroll left-right;
  a discounted price sits in a red frame (Today's offer · -x% · Save ৳ · old price).
- src/components/workspace/ProductVideosSizes.tsx: YOUTUBE VIDEO LINKS + SIZE → KG boxes in EDIT PRODUCT
  (store_products.videos, store_products.size_kg).

## Product page like AliExpress (owner OK, Dec 2 2026 16:57)
- public/demos/store.html product(): on phones no shop header / search / Home › line; the photo starts at the top with
  ‹ back, share, Item n/N (swipe for next) and ♡; then name, stars, red offer price, highlights (short description);
  Photos; size (+kg) and quantity; Delivery / Return / Security rows (from POLICIES); Description with See more,
  Specifications, Size guide; reviews (write with up to 2 photos — made small in the phone, saved in
  store_reviews.photos through add_store_review(p_photos)); You may also like; More from other categories.
  Bottom bar: 💬 chat, 🛒 cart, Add to cart, red Buy now (rounded).

## New ACCOUNT, Sign in / Register, Settings, order tracking, seamless search (owner OK, Dec 2 2026 17:21)
- public/demos/store.html: ACCOUNT on phones without the shop header — Gmail photo + name + e-mail, language / ⚙️ / 🔔;
  guests see the shop's biggest discount + Sign in / Register; My orders (To pay · To ship · Shipped · To review ·
  Returns, counts, each opens its list); live tracking of the latest order (Ordered → Confirmed → Courier picked up →
  On the way → Delivered, no order number); History · Wishlist · Coupons · Addresses · Help · About · Share store ·
  Policies; New arrivals below. #/account/signin: Google or Create account (name, mobile, Gmail, password ×2,
  address) / Log in (Gmail + password, forgot → e-mail link) on one page; saved details fill checkout.
  #/account/settings: profile, MY DETAILS, Language, Notifications, Policies, Log out. #/account/trk/<no>: timeline,
  courier live link (Steadfast / Pathao / RedX), invoice, message the shop. Top-bar Google button removed.
  Phone search = a line under the logo, not a second box.

## Middle offer button, offer banners, straight name (owner OK, Dec 2 2026 17:35)
- public/demos/store.html: shop name straight, letters as typed; logo max 40px then a small gap. Bottom bar: when
  products have 10%+ off, a round picture of one (with "-x% OFF") sits in the middle, inside the bar (not raised),
  changing every 3 s; tap = OFFERS. Offer banners full width on phones and computers, turning every 3.5 s.
- src/components/workspace/OfferBannersBox.tsx: OFFER BANNERS inside HOMEPAGE, BANNERS & DESIGN (same list as
  OFFERS & COUPONS, stores.offer_banners).

## Shop bottom bar OFFERS button (LOCKED, owner OK Dec 2 2026 19:08)
- Middle circle is bigger (48px phone, 54px PC), still inside the bar.
- 10%+ products: their pictures turn every 3 s. None: a red-orange OFFERS button (first offer banner picture if uploaded, else 🎁). Both open OFFERS.

## /beta "App not installed" help box (LOCKED, owner OK Dec 2 2026 19:08)
- Uninstall old ROSE first, download again, free space, Play Protect "Install anyway", Android 7+.

## ROSE for Windows + PC see-think-act agent (LOCKED, owner OK Dec 2 2026 19:32)
- desktop/: Tauri app = myrosebd.com/app + built-in helper (hidden), tray, X hides, starts with Windows; MSIX for Store app 9P2HP5T8T8S5 (identity fixed). Build: Actions → ROSE Windows.
- src/components/desktop/DesktopAllow.tsx: ALLOW PC CONTROL? once inside the Windows app; Allow pairs without a code. Nothing shows in a browser.
- src/lib/pcAgent.ts: pc_task tool — read_screen → AI picks one step → helper does it → look again (max 12). Send/Delete/Pay/Post/Submit/Confirm and Alt+F4 need YES; bank/password windows hidden.
- Helper (desktop/helper/rose_helper.ps1 and the zip): new read_screen, click, type_into, key (allow-list), scroll, focus_app; -Code / -ConfigDir / -Quiet for the app.

## PC jobs run first + DASHBOARD on top (LOCKED, owner Dec 2 2026 20:50)
- src/lib/pcRoute.ts: in the ROSE Windows app (or "পিসি…") a PC job runs before the chat; ROSE says only the real result. One step → pc_control, several → pc_task.
- pcAgent thinks with the user's own Gemini key (then Groq, then pool).
- PcMenu: DASHBOARD is the first bar on the PC (moved out of PC).

## ROSE for Windows: helper built in (LOCKED, owner Dec 2 2026 21:13)
- Avast blocked the hidden PowerShell helper (IDP.Generic). desktop/src-tauri/src/helper.rs now does every job inside rose-desktop.exe (UI Automation, keys, screenshot); no script file. Same safety rules. Only one ROSE runs at a time (single-instance).
- The browser zip helper (public/pc-helper) is still PowerShell; antivirus may flag it too.

## No ROSE folder in Settings (LOCKED, owner OK Dec 2 2026 21:47 on settings-flat-demo)
- PcMenu buildMenuTree: ABOUT & GUIDE … APP UPDATE stand one by one (phone + PC, every mode). BUSINESS / ADMIN / SUPPORT stay folders.

## SMART CARE web side (LOCKED, owner OK Dec 2 2026 21:47)
- Settings › SMART CARE (components/settings/SmartCarePage.tsx, page "smart_care"); lib/smartCare.ts sends care_set to the ROSE Android app every 10 min; "পড়তে বসি" opens WORKSPACE. PC part (watch the window, 30 s shutdown count) is next.

## Update message at the bottom of Settings (LOCKED, owner Dec 2 2026 22:06)
- BetaPages UpdateNotice: last item of phone Settings and of the PC left menu. Newer APK → NEW UPDATE + notes + UPDATE NOW (even after LATER); else ✓ ROSE UP TO DATE + WHAT'S NEW (tap).

## MY WEBSITE once + back to ROSE (LOCKED, owner Dec 2 2026 22:10)
- Shop owner: no BUSINESS › MY WEBSITE bar; the top "‹ STORE ADMIN · MY WEBSITE ›" button opens it.
- Website admin opened inside ROSE (/app): the ROSE logo top-right says "‹ ROSE" and goes back to where he came from in ROSE (rose-admin-exit). On a shop's own site it still says ROSE and opens ROSE.

## Phone see-think-act + PC SMART CARE + voice PC-first (LOCKED, owner Dec 2 2026 22:34)
- src/lib/phoneAgent.ts: phone_task tool — "screen items" → AI picks one step (open / tap item N / type item N / press enter / scroll / back) → again (max 15). Send/Post/Pay/Delete taps need YES. APK 27 adds "type item N: …", "press enter" and text boxes in screen items.
- src/components/desktop/PcCare.tsx: in the Windows app, a video/game window longer than his minutes + a coming task → ROSE shows a caring card; 00–05 h with the PC-shutdown switch ON → 30 s count, "না, আরেকটু" stops. Tauri: fg_window, care_show, care_shutdown.
- usePremiumVoice: routePcMessage first (PC jobs run, then ROSE says the real result).

## Dec 3 2026 — voice language by day, day marks, faster free-key voice (LOCKED)
- talkStyle.ts: a language/dialect asked by voice lasts that day only; next day the Settings language returns.
- dayMarks.ts: his lines from an earlier day go to the AI as "[said yesterday 10:15 PM, an earlier day, not today]".
- ownKeyVoice.ts warmOwnTts: free-key users' voice line (Gemini Live) opens while ROSE thinks, so the voice starts at once.

## Dec 3 2026 7:55 AM — REVENUE FORECAST + LOW STOCK ALERT (approved mockup, LOCKED)
- ShopInsights.tsx: one file used by ROSE › SHOP DASHBOARD and every website admin Dashboard (customers, demo, ROSE admin).
- No new bar. Old "Low stock (3 or less)" card stays only for staff who cannot see orders.

## Dec 3 2026 7:59 AM — POST CALENDAR in SOCIAL POST (owner OK, LOCKED)
- PostCalendar.tsx: closed bar "CALENDAR · <month>" above SCHEDULED POSTS; tap → month slides down, bars below move down.
- Dots per day (waiting/posted/failed); tap a day → only that day's posts; tap again → all.
- Dec 3 8:04 AM (owner): the calendar lives in the SHOP admin Dashboard (ShopCalendar.tsx: orders + coupon end days).
  SOCIAL POST is still removed (Nov 30), so PostCalendar.tsx there is not shown anywhere.
- Dec 3 8:16 AM (owner): admin BUSINESS shows the SYNC NOW line too, only when he has a shop.
- Dec 3: Gemini Live voice: PC job only talked about → run for real at turn end (clientApi.ts turnHeard/turnPc).
- Dec 3 8:38 AM (owner): free users — team runs on own Gemini OR Groq key; no key → clear Bengali message (add free key in CONNECTIONS or take ROSE Premium). Key messages say CONNECTIONS without a number and mention Premium.
- Dec 3 9:15 AM (owner): live words while he talks only on own free keys; Premium shows his words once at the end (saves server cost).
- Dec 3 9:20 AM (owner OK): Premium cost logging — tiya-premium (v36) + rose-stt (v2) write every call to api_usage_logs (user, kind, model, tokens/chars/seconds, estimated USD). Admin COST & PROFIT page: mockup first.
- Dec 3 9:26 AM (owner OK): COST & PROFIT section under the keys in Admin › AI Key & Billing (AdminCostProfit.tsx, RPC admin_cost_profit).

## Dec 3 2026 9:32 AM — PC: Gmail chooser + ROSE BUBBLE (owner OK, LOCKED)
- pcAgent.ts profilePicker: Chrome "Who's using Chrome?" / Google "Choose an account" → ROSE lists the Gmails and asks;
  pcRoute keeps the job (3 min) and runs it with the one he names (name or number). Tool param `profile`.
- Bubble: desktop app window "bubble" (public/pc-bubble.html), commands bubble_show / bubble_action
  (talk · stop/play · next · ROSE home · PC home = Win+D). After a finished media job (waz/song/video) ROSE becomes the
  bubble instead of jumping in front (lib/pcBubble.ts). Questions / failures still bring ROSE back. Desktop 1.2.0.
- Dec 3 9:47 AM (owner test): Gmail named in Bangla matched to Chrome's English names by sound (profileMatch.ts); the question is shared by text, premium voice and live voice (pcAgent.profileAsk).
- Dec 3 9:52 AM (owner): PC media — while a waz/video ROSE started plays, the mic rests (speakers drowned his voice); bubble 'কথা বলো' pauses it first; 'ফিরে আসো' pauses + brings ROSE back; 'বন্ধ করো' pauses; 'আবার চালাও' resumes (pcBubble.ts, pcRoute.ts, clientApi quickBack).
- Dec 3 9:57 AM (owner OK): PC SPEECH GATE (lib/pcVad.ts, only in the Windows app): RNNoise speech probability must say
  "human voice" before a sentence starts; softer start level (0.006, ×1.8 room) so a far voice is heard. Sound untouched.
- Ctrl+Shift+Space anywhere = pause video + ROSE listens (tauri-plugin-global-shortcut). Desktop 1.3.0.
- Dec 3 10:13 AM (owner test): while ROSE asks which Gmail she stays a bubble (the Chrome list stays in front); names
  said cleanly ("ISLAM", not "Open ISLAM profile"); after a Chrome profile, links open in THAT Chrome (Ctrl+L), not Edge;
  live voice fills the chosen Gmail from his words if the model forgets. YouTube "Skip Ad" pressed by itself (pcAdSkip.ts).

## PC: no more "fully mute" after a video (Dec 3 2026 10:18, owner)
- While a waz / video plays ROSE's mic rests (pcBubble.setMicRest). When her window comes in front (click, taskbar, bubble ROSE হোম) she pauses the video and listens again by herself (App.tsx onFront; a click on the orb in that moment wins).
- "অন্য ওয়াজ / পরের গান / গান পরিবর্তন করো" → YouTube's next video at once with the media Next key (pcBubble.pcMediaNext, pcRoute NEXT_MEDIA) — no new search.
- Faster: PC steps are checked every 0.25 s at first (pcAgent.run, pcTool); waits after opening a page 1.5–1.8 s; the search box gets only clean words (no ROSE / YouTube / play).

## Hands-free over a playing waz / song — PC AND phone (Dec 3 2026 11:14, owner OK)
- lib/echoAll.ts: every ROSE mic (quietMic, live voice, dictation) asks for echoCancellation "all" → the device's OWN sound (YouTube, songs, ROSE's voice) is removed from the mic. Chrome / Edge WebView2 / Android WebView 141+; older engines = as before.
- lib/pcWake.ts: while ROSE's video plays and that echo cancel is on, ROSE keeps listening (no click) and answers only a sentence with her name (রোজ / Rose); with the name she pauses the video first, then does the job. App.tsx onMedia no longer rests the mic in that case.
- pcRoute: from the PHONE, "পিসিতে গান বদলাও / অন্য ওয়াজ / থামাও / আবার চালাও" → PC media keys at once.
- Rule (owner): every PC feature also goes to the phone / Android where it can work.
- Dec 3 11:37 (owner test): name also heard as "Aroze" / "ও রোজ" / "আরোজ"; a short clear video order (বদলাও / পরিবর্তন / অন্যটা / থামাও / ফিরে আসো) works even without the name; with ROSE's video playing OR paused a short "এটা পরিবর্তন করো" = next video (the listener bent "গানটা" into "কান্দা"); paused video: play, then Next; Skip-Ad looks every 20 s (not 5) when YouTube is behind another window.

## PC folders & files + Facebook / Instagram / TikTok (Dec 3 2026 11:40, owner OK) — ROSE.exe 1.4.0
- desktop/src-tauri/src/files.rs: find_folder, list_folder, make_folder, write_file, open_path — straight through Windows (no clicking File Explorer), like Microsoft UFO2 / Windows-Use. Only his own folders (user folder + data drives), never Windows / Program Files / AppData; nothing is ever deleted; an existing file is replaced only after his YES; no program / script files.
- pcAgent: those actions + "save this" = ROSE's last reply (lib/lastReply.ts, kept by App.tsx).
- Facebook / Instagram / TikTok videos work like YouTube: bubble, mic/name rules, next = ↓ key on that window (pcAdSkip remembers the site), also from the phone.

## Dec 3 2026 12:01 (owner)
- PC folders & files the FAST way (lib/pcFiles.ts): one AI call → steps → ROSE app does them (no screen reading). Used by pcRoute and by pc_task (live voice). The see-think-click agent now stops after the same step 3 times in a row.
- files.rs: Desktop / Documents found inside OneDrive too (his Desktop is there); helper open_folder uses it. (ROSE.exe 1.4.1)
- Rocket number = 12 digits (11-digit mobile + check digit) accepted in PAYMENTS (StorePanel) and on every shop's checkout (public/demos/store.html); bKash / Nagad stay 11.
- Dec 3 12:16 (owner OK): shop LOGO upload lives in MY DETAILS › SHOP DETAILS (CompanyTab, saved at once, REMOVE too); removed from 06 HOMEPAGE & DESIGN (DesignTab no longer writes logo_url). Same component for demo / customer / ROSE admins.

## Dec 3 2026 12:48 (owner: "PC-র বাকি কাজগুলো করো") — ROSE.exe 1.5.0
- LIVE voice name-call while ROSE's video plays (clientApi.ts + pcWake.wakeOk): a turn without her name / a clear order gets no sound, no words, no PC job; with the name the video pauses first. App no longer rests the mic for Live when echo-cancel "all" is on.
- desktop/src-tauri/src/vision.rs: "peek" (small JPEG of the screen; bank / password windows refused) and "click_xy". lib/pcVision.ts clickByLooking: picture → Gemini (his own key) finds the place → click. pcAgent action {"do":"click_at","what":"…"} when the element list lacks it.
- Dec 3 1:00 PM (owner OK): PHONE folders & files by voice — lib/phoneFiles.ts (plans with pcFiles.planFileSteps, does it with TiyaNative.saveFile / listFiles / openFile of ROSE Android 28 in Download/ROSE). pcRoute: a file job without "পিসি" in the Android app goes to the phone; overwrite asks YES.
- Dec 3 1:25 PM (owner OK, mockup approved): PC SCREEN PICTURE on the phone — lib/pcShot.ts (peek 720 px after a PC job sent from the phone, kept only in the open page) + components/desktop/PcShotCard.tsx under ROSE's reply in ChatScreen: tap to enlarge, STOP · NEXT · REFRESH PICTURE · VOLUME (mute). pcRoute.routePcMessage wraps routePcInner to capture. Needs ROSE.exe 1.5 on the PC.
- Dec 3 1:48 PM (owner OK, mockup approved): shop CATEGORIES page = public/demos/catsplit.js (left list of categories; right: name + product count, round sub-categories, products, SEE ALL). store.html route #/categories and #/categories/<cat>/<sub> uses window.__catSplit; every demo and customer shop gets it at once.
- Dec 3 2:14 PM (owner OK, footer mockup v3): SHOP FOOTER = public/demos/shopfoot.js (store.html foot2 → window.__shopFoot): shop · Contact · Shop · Help (fold on phones), official Facebook/Instagram/YouTube/TikTok + WhatsApp logos (link set = works, none = pale, does nothing), payment LOGOS only for methods ON in 11 PAYMENTS (pictures, never links), © · SSL · "Made with ROSE · MY ROSE BD" (.made-rose: the admin's switch in 5.3 WEBSITE PLANS hides only this). The fake newsletter box is gone. myrosebd.com footer = src/components/site/SiteFooter.tsx (same order; social icons from socialIcons.ts).

## Dec 3 2026 — "রোজ" wake word (LOCKED; ON for the owner's test since 2:50 PM, model v1)
- src/lib/roseWake.ts: openWakeWord in the page (onnxruntime-web 1.22.0 from jsDelivr / unpkg, models public/models/). Same results as Python. Threshold 0.6.
- src/lib/roseWakeBridge.ts: PC only, only while ROSE's video plays: mic resting → "রোজ" = pause + listen (bubble path); name-call mode → pause at once.
- pcWake.ts: wakeFilter / wakeOk also accept a sentence within 6 s after the model heard "রোজ".
- roseWakeBridge.ts also takes 'rose-native-wake' from ROSE Android 29 (WakeWord.kt) → only notes the time (markWake).
- ON (WAKE_DEFAULT_ON = true); one device off: localStorage rose_wake_on = '0'. Stronger model later: tools/wakeword/ Colab → replace public/models/rose.onnx AND the Android assets/wake/rose.onnx.
- Dec 3 2:23 PM: social logos = the owner's official app icons (public/brand/social/*.png, cut from his screenshot); shop footer columns are plain divs (no <details>; the store's own details style doubled the titles on PC); contact lines inline; payment tiles bigger.
- Dec 3 2:24 PM (owner): social logos are round (circle cut); the live-chat button is a small round button in every look (.look2 squared everything).

## Dec 3 2026 2:36 PM — owner OK
- public/demos/shopfoot.js: simple shop footer (footer logo + name, WhatsApp, mobile, 2 Gmails, official social logos, © + Made with ROSE). No payment logos. PC one long row.
- public/demos/shopacct.js: HELP CENTER (guest 6 boxes; signed in +Return order, My reviews; 8th NEED HELP opens #/account/support with chat · WhatsApp · call — numbers only there) · TOP QUESTIONS at the END of the account page; every help page has a ‹ back link.
- StorePanel CompanyTab: three logos MAIN / FOOTER / PRINT (stores.logo_url, logo_footer_url, logo_print_url), auto-saved; print.js + storePrint.ts use PRINT then MAIN.

## Dec 3 2026 3:00 PM — owner OK (pink demo)
- src/components/desktop/PinkMenu.tsx: MY ROSE panel look (phone Settings + PC left menu): MY SHOP (shop owners, Open shop ↗) · HOME (business, today's shop numbers) · PC · ROSE (always open) · BUSINESS · ADMIN · SUPPORT · POLICY · PLAN. Navy cards, pink values, no numbers, no side line; sub-bars open right under, same size. Replaces the phone STORE ADMIN button.
- index.css .pk-zone: every inner ROSE settings bar in the same navy/pink look (not the ☀️ light mode, not website/shop/admin pages).
- Dec 3 2026 4:36 PM (owner): WEBSITE ADMIN ☰ menu (AdminMenuBars.tsx, StorePanel AdminFrame/DemoBar) uses the same navy + pink bars with numbers as the MY ROSE panel — demo, customer and ROSE admins alike.

## Dec 3 2026 5:08 PM — website orders from ads (owner)
- DB: store_orders triggers — owner gets a bell notification "🛒 New order #N" (said aloud by useOwnerAlerts), product stock goes down per order and back on cancel/return; store_orders in realtime.
- DB: store_checkout_drafts + rpc save_checkout_draft (store.html saves a valid mobile + cart at checkout) → OrdersBoard ⏳ INCOMPLETE list (CALL / WhatsApp / REMOVE); an order from that phone removes it.
- OrdersBoard.tsx: realtime list, chime + computer notification + NEW ORDER line, bulk CONFIRM/PACKED/DELIVERED/CANCEL, ⬇ CSV, 🔄 COURIER STATUS (Steadfast sync).
- store-courier v14: action "sync" (Steadfast status → delivered/returned); COD = total − already paid.
- Dec 3 2026 5:30 PM (owner OK, mockup): /start from a demo's "Use this design" — no design list again; chosen design card + Continue with Google, or no Google: Gmail + password + shop details on the same page (10-day trial opens at once). Signed in: chosen card + shop details; other plans behind a link. Direct /start keeps the design list.
- StorePlansTable.tsx (Dec 3 2026 5:54 PM, owner asked): PLANS & PRICES button + table in the myrosebd.com footer; /start shows a PLANS & PRICES button (choose plan) on both the Google/no-Google page and the details form; chosen plan kept through Google sign-in.
- Google sign-in (Dec 3 2026 7:51 PM, owner asked): every Continue with Google (ROSE app, /start, reviews, shop account) shows Google's account list (prompt=select_account); never signs in the last Gmail by itself.
- src/lib/shopIntent.ts (Dec 3 2026 8:19 PM, owner's PC test): typed shop questions (sales 1/7/30/90 days, order lists by status incl. "not delivered") and "open my shop's … page" run every time (before they went to Groq with no shop tool). navigate_app has store_tab → WORKSPACE › STORE on that bar (event rose-store-tab); on PC the page shows (rose-pc-show-app). How / where questions are answered in words, never opened.
- src/lib/autoUpdate.ts (Dec 3 2026 10:16 PM): PC app / open tabs load a new version by themselves when ROSE comes back to the front (never while voice is on or text is typed).
- Shop admin menu ROSE bar (Dec 3 2026 10:23 PM, owner OK mockup): inside ROSE (/app, PC and ROSE app) a pink ROSE bar under the shop card → event rose-go-home → ROSE home (PC dashboard). Customer/demo admin keep OPEN ROSE top right.
- FAST VOICE (Dec 3 2026 10:51 PM, owner chose step 1): ROSE PREMIUM voice on PC / browser talks straight to Gemini Live with a short server token (supabase/functions/rose-live-token: 1 voice credit to start, 1 a minute; key never leaves the server). Files: src/lib/liveToken.ts, clientApi connectWithToken, useTiyaLiveVoice getToken/payMinute/onFastFail, App fastVoice. Any failure → the old ROSE PREMIUM voice starts at once. Android app keeps the old voice until ROSE 31. Off switch: localStorage rose_fast_voice = off.
- Admin › Customers › AI · API KEY (Dec 3 2026 11:29 PM, owner asked): SERVER GEMINI and SERVER GROQ have their own ON/OFF switches (profiles.ai_gemini / ai_groq); OFF keeps days and credits.

## ONE FAST VOICE MODEL (LOCKED, owner Dec 3 2026 11:43 PM)
- Owner: "সব মডেল ফালাইয়া দাও … যেটা ফাস্ট মডেল … ফ্রি হোক পেইড হোক সমান ভাবে"। Compared with another app (free Gemini key, Gemini Live direct, ~1.5-2 s reply).
- useTiyaLiveVoice: voice always uses FAST_LIVE_MODEL `gemini-3.8-live` (spare: 2.5 native audio). The Settings model pick / custom model / fetched model list are no longer used for voice.
- clientApi connect (own key): no key check / model list before connecting; VAD prefix 200 ms, silence 500 ms (same as the Premium token line). Bad key → Groq turn mode or "Invalid API key".
- liveToken.fastVoiceAllowed: the Android app (WebView) gets the fast Live voice too; if Live fails, the old voice takes over.
- Dec 3 2026 11:52 PM fix: SERVER GEMINI / GROQ switches did nothing (flipKey was not handed to the customer card → click error). Now passed in; the middle "OFF" text removed (only the switch shows ON/OFF); a save that changes no row shows an error.
- Dec 3 2026 11:58 PM: owner tested — voice is now very fast. FULLY LOCKED: the one-model fast voice (FAST_LIVE_MODEL, connect, VAD 200/500, Android fast voice, liveToken) must not be changed unless the owner asks.

## ROSE TALKING FACE (LOCKED, owner Dec 4 2026 12:03 AM)
- src/components/RoseTalkingFace.tsx (own file), mounted once in App.tsx. Owner approved the drawn ROSE-style girl (brown wavy hair, pink headset + mic, pink top).
- Shows only while voice is on. ROSE home (phone home / PC dashboard / PC lite home): 120 px face over the ROSE picture, top centre, with "ROSE is speaking/listening/thinking…". Other ROSE pages: 64 px in the corner, tap = back home. App in background: nothing (phone keeps its own small bubble).
- Mouth follows the real voice loudness (audioLevel); upper/lower lips, teeth, tongue, shape changes, eye blink, small head sway. Voice engine untouched.
- Dec 4 2026 12:12 AM: talking face 170 px on home (72 px corner), mouth opens much wider and faster (owner: "মুখটা যেন খোলার জন্য লাফায়").

## HOW ROSE CALLS THE USER, BY MODE + MAYA (LOCKED, owner Dec 4 2026 12:12 AM)
- prompts.ts callByMode(): GF Mode / Companion / Caring / Friendly… use "তুমি" + name / sweet names, never স্যার / ম্যাডাম / বস; Professional = আপনি + স্যার/ম্যাডাম only when the name is unknown. Shop স্যার/ম্যাডাম rules are only for buyers.
- "FEEL IT, DON'T READ IT": every mode answers sad or touching words with real মায়া (comfort first, then help).

## PC DOCUMENT MAKER (LOCKED, owner Dec 4 2026 12:12 AM)
- src/lib/pcDocs.ts: "সিভি লিখে দাও", "বিল তৈরি করো", "দরখাস্ত / চিঠি / রসিদ / কোটেশন লেখো" on the PC → ONE AI call writes the whole document → saved in Documents ("<name> <time>.doc" for Word, ".txt" when he says নোটপ্যাড) → opened. Unknown facts stay as [ ] blanks and ROSE says which ones; nothing invented; totals worked out.
- Hooked in pcRoute.ts (typed, in ROSE PC app or with the word পিসি/ল্যাপটপ) and pcAgent.ts (voice pc_task). Uses the existing write_file / open_path steps — no new ROSE.exe needed.
- Dec 4 2026 12:22 AM (owner: GF MODE still said স্যার): the chat-history label for his own lines was "স্যার:" (memoryEngine.ts) and ROSE copied it → now "User:" / "ROSE:". canDo.ts and premiumBenefits.ts no longer list স্যার; they point to HOW TO CALL THIS USER. Each mode talks only its own way; sweet names only in GF / Companion; the extra Maya tone stays only for the admin.
- Dec 4 2026 12:29 AM: the owner's "12 PERSONALITY MODES" sheet is now MODE_SHEET in prompts.ts (first word, how to call, greeting, behaviour for all 12 modes; স্যার/ম্যাডাম only in Professional, জান/বেবি only in GF, বস only in Funny/Developer/Hungry/Nautanki; serious talk makes Funny/Nautanki serious; Emotion Level sets the feeling; never the same greeting twice; the user's own wish for a name wins).

## PC WHATSAPP TO A NUMBER (LOCKED, owner Dec 4 2026 9:39 AM — free, no paid API)
- src/lib/pcWhatsApp.ts: "০১৭… নম্বরে হোয়াটসঅ্যাপে মেসেজ দাও: …" on the PC → ROSE reads back the number + exact text and asks "পাঠাবো?" → only after YES opens web.whatsapp.com/send?phone=880…&text=…, waits for the chat, presses Enter once. Not on WhatsApp / not logged in to WhatsApp Web → says so.
- Phone already does this (RoseBridge.whatsapp + ROSE Access presses Send).
- pcRoute pending now has kind 'doc' / 'wa' so each YES re-runs the right job.
- Messenger cannot be messaged by phone number (Facebook allows only a name / username); Messenger by name stays the screen agent / Android AppFinder.

## WHATSAPP AUTO CONFIRM (LOCKED, owner Dec 4 2026 9:51 AM "ঠিক আছে, ওকে করো")
- DB: stores.wa_auto_on / wa_template; store_orders.wa_status (queued → sending → sent → yes | replied | failed | skipped), wa_sent_at, wa_reply. Trigger store_order_wa_queue queues new orders of shops with the switch ON.
- src/lib/waConfirm.ts (started in main.tsx, works only inside the owner's ROSE Android app): one message every ≥45 s from his own WhatsApp (RoseBridge whatsapp_message + Send press), back to ROSE; every 20 s reads new WhatsApp notifications ("read new messages"); same number / same name + হ্যাঁ/yes/ji/ok → status confirmed + thank-you reply under the notification; other words → wa_status replied, kept for the owner. Address check: house/road, thana, district — missing parts are asked inside the message. Never while ROSE's voice is on.
- src/components/workspace/WaAutoConfirm.tsx on top of Admin › Orders: switch, EDIT MESSAGE ({name} {shop} {no} {items} {total} {pay} {address} {check}), preview. OrdersBoard shows WA badges and a non-yes reply.
- No new APK needed (uses existing bridge actions). No paid API.
- Dec 4 2026 10:02 AM (owner): WHATSAPP AUTO CONFIRM also runs in the ROSE PC app (owner or staff of that shop): WhatsApp Web link + Enter, tab closed again; the PC waits 2 min so the owner's phone goes first; the PC reads one customer's chat per round (each ≤ every 3 min). OWNER ALERT WHATSAPP (stores.wa_owner_alert) gets every non-yes reply and failed send, from whichever device sends.

## MESSENGER REPLIES + AD REPORTS (LOCKED, owner Dec 4 2026 10:02 AM)
- fb-webhook (deployed v8): entry.messaging → onMessage: MIRA answers Messenger chats (also click-to-Messenger ads, ad id kept in post_id "ad:…"), last 8 lines as the thread, same owner YES/NO + email for big things; followup + owner's own answer go back into the chat (sendDm).
- fb-page (deployed v9): connect also subscribes "messages" and keeps ads: fb_ads (server only) = long-lived user token + his ad accounts; actions ads_status / ads_pick / ads_report (campaigns + spend, reach, clicks, CTR, CPC, messages, purchases). Never starts or changes an ad (money).
- Login uses the Meta Login configuration (FB_CONFIG_ID): pages_messaging + ads_read must be added to that configuration in the Meta app dashboard by the owner.
- Dec 4 2026: MetaAdsBox.tsx on the Pixels page (META BUSINESS & ADS: CONNECT ADS, ad account pick, Business ID, AD REPORT today/7/30 days). adsIntent.ts: "আমার অ্যাডের অবস্থা কী / আজ বিজ্ঞাপনে কত খরচ" → real numbers line (free key path in clientApi, Premium in App); "অ্যাড চালাও / বন্ধ করো" → ROSE explains it never spends money itself. অ্যাড্রেস / অ্যাড করো are not ads.

## WEBSITE TOUR (LOCKED, owner Dec 4 2026 10:02 AM)
- src/lib/pcTour.ts: "myrosebd.com-এ ঢুকে স্ক্রল করে সব দেখাও" on the PC → opens www.myrosebd.com, then the same tab moves to #features, #modes, #store, #pricing, #download, #videos, #faq, #plans every 9 s (Ctrl+L, link, Enter); ROSE says the matching line for each part. Hooked in pcRoute (typed) and pcAgent (voice).

## STAFF DUTIES + JOBS (LOCKED, owner Dec 4 2026 10:02 AM)
- DB: store_staff.duties, staff_jobs (new/doing/done; owner all, staff own), set_staff_duties(), store_staff_duties(), trigger staff_job_notify → staff's ROSE notification. is_store_owner() now also true for the admin.
- StaffJobs.tsx: owner (STAFF bar) = DUTIES · WHO DOES WHAT, GIVE JOB, JOBS list; staff = MY JOBS (DOING / DONE) on top of their panel.
- staffIntent.ts: "স্টাফদের কাজ ভাগ করে দাও / রাকিবকে বলো অর্ডার প্যাক করতে / কে কী কাজ করে" in chat (free + Premium) and voice (pc_task) → ROSE reads the jobs back, asks "দেব?", saves only after YES. Team list cached 5 min.

## Dec 4 2026 11:01 — owner OK (menu_demo, shop_dashboard_demo, admin_dashboard_demo) 🔒
- SHOP DASHBOARD: one page in two places — website admin › Dashboard and ROSE › MY SHOP › Shop dashboard (AdminDashboard in StorePanel.tsx; ShopDashboard.tsx shows it + the ROSE strip). Coloured 4 cards, Sales overview + ORDER STATUS ring, Recent orders with the WhatsApp answer, 6 coloured Quick actions. PC shop owners land on it once per visit.
- PC/phone menu (PcMenu.tsx, PinkMenu.tsx): MY SHOP (admin · Shop dashboard · Open shop) → HOME (ROSE HOME only, no open number box) → ROSE → PC → BUSINESS → SUPPORT · POLICY · PLAN. Anyone with a shop (admin too) gets the short BUSINESS (Domain · Give ROSE your info [sync line, What ROSE knows, FAQ, WhatsApp · Messenger · AI reply] · Page · Team · Visitors). SUPPORT · CONTACT is one bar (MYROSEBD.COM card inside HelpFeedbackPage). The ROSE PC version card is inside ROSE › APP UPDATE.
- ADMIN: no longer a menu bar (PC and phone inner menu). PC: 👑 ADMIN button in the top corner (DesktopHub.tsx), only when is_admin (2 Gmails in public.admins); inside ADMIN the left menu shows only the admin bars + BACK TO ROSE.
- ADMIN dashboard (AdminHome.tsx, first in Admin › Dashboard): shops sold, income, active plans, ending in 7 days, daily chart, plans, newest shops, all shops today — from admin_home_stats() (is_admin only).

## Dec 4 2026 11:28 — owner OK (admin_menu_demo + admin_design_demo) 🔒
- ADMIN menu = AdminNav.tsx: small dashboard on top (phone; AdminHome compact → Open › full dashboard), then 6 parts with a thin colour line: Money · Shops · ROSE users · myrosebd.com site · Team & send · App & health. Parts open 2-column tiles (name + small line, red number when something waits). Soft navy (#121826) / warm paper (#f4f1ea), sentence-case text. Same on phone and PC.
- Merged buttons (tabs in one page, AdminMerged): Sign-ups, plans & access (wb_signups + website_access) · Live now & visitors (wb_live + site_visitors) · Gift codes & lifetime gift (gifts + lifetime_gifts) · Other sites (ext_sites + ext_code + ext_pixel). STATS is inside Dashboard. The myrosebd.com card moved into the site part. No page was deleted.
- 🔒 Dec 4 2026 11:47 (owner, admin_bars_demo): admin bars are full-width bars of ONE size — logo · small number (01, then 1.1, 1.2 …) · name + small line. A part opens its bars under it one under another; the rest moves down. Same in dark and light. Keep this bar design and opening rule everywhere.

## Dec 4 2026 11:51 — owner OK: ROSE menu in the admin bar design 🔒
- RoseNav.tsx (PC left menu + phone Settings) replaces the pink panel: same full-width bars as AdminNav (logo · small number · name + small line), soft navy / warm paper (☀ switch).
- ROSE buttons always open (ROSE home first; PC buttons open too). ALL Business buttons inside ONE Business bar (My shop admin, Shop dashboard, Open shop, Domain, Give ROSE your info …) opening downward (05.1, 05.2 …; inner bars 05.4.1 …). Support · Policy · Plan stays one bar.
- Personal / Student: no Business bar unless the admin turns on BUSINESS ACCESS (Admin › Customers, admin_set_business_access) — their ROSE category does not change; MODE buttons change the category.

## Dec 4 2026 12:03 — owner OK 🔒
- Voice price: 1 voice minute = ৳ 8 (VOICE_RATE_TK). Plans (same prices): Voice Pack 12 · Basic 30 · Pro 75 · Premium 150 minutes (premium_plans). Old balances unchanged.
- Real fast-voice cost: clientApi adds Gemini usageMetadata per talk (server-key only) → rose-live-token action "usage" → api_usage_logs (kind voice_live) → admin_voice_cost() → Admin dashboard "Fast voice cost".
- Open bar is marked in ROSE and Admin menus: colour glow + thicker line + "● Open"; the bar/part holding it is tinted; the last tapped bar stays marked for the visit.

## Dec 4 2026 12:11 — owner OK: ROSE TOKENS 🔒
- One balance for voice + text: profiles.premium_tokens (1 token = 10 paisa). premium_consume: voice 80 a minute, text 3 a reply; spent counted in tokens_used_voice / tokens_used_text. Old premium_voice_left / premium_text_left are mirrors (trigger zz_rose_tokens_mirror), older writers are turned into tokens.
- Giving: admin_grant_tokens (Admin › Customers › Gmail › AI bar › GIVE ROSE TOKENS: packages or custom tokens, price auto = tokens × ৳0.10, shows "if all voice / if all text", spent on voice / text in Tk). Payments use premium_plans.tokens; gifts / old callers convert voice×80 + text×3.
- Plans: Basic 2,500 · Pro 6,000 · Premium 12,000 · Top-up (99) 1,000 · Mini top-up (79) 790 tokens. Customers never see "minutes" — only tokens (MY PLAN, CONNECTIONS, Premium page, landing, store, ROSE knowledge).
- 🔒 Dec 4 2026 12:19 (owner OK): the shop admin ☰ menu (StorePanel AdminFrame — ROSE admin, customers' website admin, demos) uses AdminNav: 01 Dashboard, then Orders · Products · Website · Money & delivery · Team · More · Help & design, each opening its bars below (2.1, 2.2 …); search shows matching bars directly. Menu background soft navy / warm paper with the ☀ switch.
- 🔒 Dec 4 2026 12:23 (owner): shop admin bars stand open one under another (no bars inside bars), in the order of the daily work: Dashboard, Orders, Order shield, Invoice & sticker, Delivery, Customers, Live chat, Products, Categories, Offers, Reviews, Payments, Reports, Design, Domain, SEO, Tracking & pixels, Visitors, Staff, Auto-pilot, then Ask ROSE, Support.
- Give tokens: type the TAKA paid → tokens fill in (৳1 = 10 tokens). Out-of-token messages say "ROSE টোকেন শেষ" (premium.ts tokenWords).

## Dec 4 2026 12:36 — owner OK (tracking_demo): TRACKING & PIXELS 🔒
- TrackingPixels.tsx (StorePanel › PixelsTab — ROSE admin, customers' admin, demos): Server-side switch; Meta Pixel ID + CAPI token + test code; TikTok Pixel ID + Events API token + test code; GA4 Measurement ID + API Secret. Green ✓ while typing when right; nothing required; one SAVE saves whatever is filled and right. Status chip Connected ✓ / Not set / Token not accepted; "Server ✓ · n orders sent today".
- Secrets: store_tracking_secrets (RLS, no client policies) via store_tracking_save; never read back (store_tracking_status says set / not set). Edge function store-track: "purchase" (storefront, after an order) → Meta CAPI Purchase, TikTok CompletePayment, GA4 purchase, event id order_<no> (same as the browser Pixel), phone SHA-256; logged in store_tracking_log; "verify" checks the Meta token on the Pixel.

## sitePixel.ts (Dec 4 2026, LOCKED)
- Meta Pixel 2363643251125495 ("MY ROSE BD Pixel") loads only on myrosebd.com / www public pages (not /app, admin, demo-admin, beta, customer stores). PageView only. Privacy policy line added under "Who processes it".

## Admin 07 · myrosebd.com · Ads — AdminAds.tsx (Dec 4 2026 15:31, LOCKED, ads_bar_demo)
- 7.1 Business info (site_settings biz_* public + 🌹 ROSE CONTACT in site_private: rose_contact_whatsapp/email) + tab "Contact page" (old myrosebd.com card moved here from 04).
- 7.2 Meta / 7.3 TikTok / 7.4 Google: IDs in site_settings (site_pixel_meta, site_pixel_tiktok, site_ga4, site_gads, site_gsc…), tokens via site_tracking_save (site_tracking_secrets, never readable). sitePixel.ts reads the IDs.
- 7.5 Analysis = admin_ads_stats (site_visits via site_visit_log, stores, profiles, approved payments). 7.6 Campaigns = SOON + Ads Manager link (money only with YES). 7.7 Leads = admin_ads_leads.
## RoseContactBox.tsx (Dec 4 2026 15:31, LOCKED, rose_contact_demo)
- Every shop admin › Shop details: owner's personal WhatsApp + email (store_autopilot.owner_whatsapp/owner_email via store_rose_contact_get/save, every plan). Same number as Auto-pilot alerts.

- Dec 4 15:48 (owner): 7.2/7.3/7.4 merged into ONE bar 7.2 Tracking & Pixels (Facebook · TikTok · Google one under another, one SAVE, AdsTracking). Now: 7.1 Business info · 7.2 Tracking & Pixels · 7.3 Analysis · 7.4 Campaigns · 7.5 Leads.

- Dec 4 15:53 (owner): 7.1 has SOCIAL LINKS (site_fb_page, site_social_youtube, site_tiktok_account, site_social_instagram); SiteFooter.tsx reads them for the logos (empty = pale). Owner's ROSE CONTACT saved (site_private).

## Orders 🗑 DELETE (Dec 4 2026 16:01, LOCKED, order_delete_demo)
- OrdersBoard.tsx: red DELETE beside EDIT, owner only (canDelete from StorePanel myRole), YES/CANCEL box, cannot be undone. Demo admin deletes in sample data only.

## ROSE ALERTS (Dec 4 2026 16:05, LOCKED)
- rose_alerts queue (triggers: new order → shop owner; new shop / payment waiting / sale → admin ROSE CONTACT email). Edge fn rose-alerts (cron every minute + daily 21:03 Dhaka report). Mail via Brevo/SMTP like rose-welcome-run, roseMail design. ROSE CONTACT WhatsApp = stores.wa_owner_alert.

- Dec 4 2026 16:18 (owner): web side — Instagram search site (phoneActions + usePremiumVoice + phoneTools), Facebook search = normal in-app search unless it is a person; songs never become a person search. Needs ROSE 31 APK for the in-app parts.

## currentApp.ts (Dec 4 2026 17:32, LOCKED)
- ROSE remembers the app she opened (YouTube/Instagram/TikTok/Facebook, 30 min); "এখানে … সার্চ করো" with no app name searches in it — text chat, Premium voice, Live voice (turn end runs it if the model only talked); a plain Google search while in that app goes to the app. Phone + PC share it.

- Dec 4 17:35: rose-alerts v2 — a 'sale' also sends a Meta CAPI Purchase for myrosebd.com's pixel when the admin saved the CAPI token (07 › Tracking & Pixels).

## ADMIN HEART — owner's emotional talk (LOCKED Dec 4 2026)
- src/utils/roseFiles/adminHeart.ts: ADMIN_HEART (rules only, NO ready lines) + adminHeartContext() (live reading each turn: his mood + trend, his way of talking/dialect/words, ROSE's heart now: মায়া/মমতা base, চিন্তা, খুশি, লজ্জা, অভিমান after long gap or cold leave, small রাগ when he skips food/sleep or her question; melts on sorry/sweet words).
- prompts.ts: for the owner only, OWNER_TALK / ADMIN_MAYA / EMOTIONAL_CORE replaced by ADMIN_HEART; context added before FINAL REMINDER. Same in chat, Premium and Live (all use buildTiyaSystemPrompt). Voice speed/tech untouched. Other users unchanged.

## Hands-free phone words (LOCKED Dec 4 2026) — src/lib/voiceHandsFree.ts + roseFiles/phoneTools.ts lines
- "মাইক বন্ধ / মিউট করো" by voice → voiceMute on (ROSE stays on; un-mute with the mic button). "কেটে দাও" → goodbye, voice ends, Android goes to the phone's home screen (App.tsx hangup effect, hangupHomeRef). Swipe / alarm / read notifications → Android ROSE 32 (RosePhoneExtras.kt). Auto-quiet while he talks: unchanged (owner: works 100%).

## Fast shop opening (LOCKED Dec 4 2026) — api/shop.js + api/_store.js loadShopFull + store.html (EMB)
- The server writes the shop's store row, categories and products into the page (window.__SHOP_DATA); store.html uses them at once (no 2-3 database trips on the visitor's phone). Fresh: CDN 20 s + 40 s; older than 3 min or ?design preview → the old way. Preconnect to Supabase.

## Photo banners + faster first screen (LOCKED Dec 4 2026)
- store.html: a banner with a photo = whole photo (.slide.pic, 16:9 YouTube shape, cover; PC max 420px); optional h (big) / sub (small) words + Shop Now on a soft shade; old title/badge not shown on photos. StorePanel DesignTab: photo banners show Big text / Small text fields, "+ ADD BANNERS (photos)" picks several photos at once (max 8), "+ TEXT BANNER" for the old kind.
- api/shop.js: first screen = first banner photo + 8 products with prices (no "Loading…"); store.html preloads its 6 scripts; footer ROSE face = /rose-face-80.jpg (9 KB, was 309 KB).

## Gold voice orb on ROSE's picture (LOCKED Dec 4 2026 20:34, owner OK) — src/components/RoseVoiceOrb.tsx
- Gold ring + turning cloud of blue dots; tap = start/stop voice; label TAP TO TALK / LISTENING / THINKING / ROSE TALKING. PC: in the chat panel above the input, ROSE's picture clearer, header TALK TO ROSE hidden (mic button stays). Phone home: orb replaces the 5 bars; the last 2 lines (his + ROSE's) show as bubbles over the picture. Old RoseOrb.tsx untouched. Voice engines untouched.
- Dec 4 20:45: voice STOP words in any language (voiceHandsFree.asksVoiceStop: বন্ধ করে দাও, স্টপ, শাটডাউনে চলে যাও, আর কথা বলবো না, সরে যাও, stop, बंद करो…) end the voice after ROSE's short goodbye; short sentences only, never when they name something else (গান/ক্যামেরা/পিসি/অ্যালার্ম…). "সরে যাও / শাটডাউনে চলে যাও" also go to the phone home. Mute words (মিউট, mute, মাইক বন্ধ) mute the mic.
- Dec 4 20:50: small talking face (RoseTalkingFace) removed (owner). ADMIN HEART: PLAY ALONG + SHOW, DO NOT EXPLAIN rules; teasing mood ("খাবার/টাকা দাও") → play, never "আমি তো এআই"; LIVE voice gets a quiet per-turn heart note (clientApi sendClientContent, turnComplete false) for the owner only.

## Extra price for an option (LOCKED Dec 4 2026 20:54, owner OK)
- Admin product form › OPTIONS › "+ ADD EXTRA PRICE" rows (option + Tk) — src/components/workspace/OptionPrices.tsx; saved in store_products.option_prices {"Black":50} (only options that exist, >0).
- Shop (store.html): same option buttons, a small green "+৳50" inside; picking it changes the main price, old price and bottom bar; cart, checkout and abandoned-cart use upr(c) = price + extra.
- Server: place_store_order_v2 charges pr.price + _opt_extra(option_prices, opt) (migration store_product_option_prices).

## Promo codes for chosen products + shown on the shop (LOCKED Dec 4 2026 21:12, owner OK)
- Admin › OFFERS & COUPONS › COUPONS: WHICH PRODUCTS? ALL / CHOOSE (tick list) + "Show the code" switch (CouponProducts.tsx) → store_coupons.product_ids (null = all), show_on_products.
- Server: _coupon_discount_items (discount only on the chosen products, rule (ক): % of the sale price), check_store_coupon_items (checkout), store_public_coupons (shown codes only; no ROSE-chat / visitor codes), place_store_order_v2 uses it and keeps each line's regular price ('old').
- Shop (store.html): green promo box + COPY on the product page, 🏷️ CODE tag on cards, "tap to use" codes at checkout, Account › My Coupons lists them; a copied code fills itself in at checkout.
- Invoice (storePrint.ts + print.js): Regular price, Offer discount, Subtotal, Delivery, Promo code (CODE), Grand total.

## Today's update (LOCKED Dec 4 2026 21:40, owner: "সবার জন্য ভালো, অতিরিক্ত কিছু না") — src/lib/digestIntent.ts
- "আজকের আপডেট / আজ আমার কী কী কাজ / সকালের আপডেট / digest" → own tasks (today, late, undated) + for shop owners: last 24 h orders and total, orders waiting, products with stock ≤ 3. Read only, no button, no schedule. Chat (clientApi + App Premium), Premium voice (runTurn), Live voice (turn end → App result). Every user.
- Dec 4 21:44 (owner): PC shop owners land on SHOP DASHBOARD at EVERY ROSE start (new window / app start), whatever page was open before (the old "only from ROSE home" condition removed). Still once per start, so ROSE home and the rest stay reachable.

## EDIT ORDER extras (Dec 4 2026 23:24, owner OK) — LOCKED
- src/components/workspace/OrderEditExtras.tsx (own file): − / + under each product card (− at 1 removes while more than one product), ＋ ADD PRODUCT (same picker as NEW ORDER), promo code worked out again on edit, PRICING (products × qty at regular price, Offer discount −, Promo code −, Delivery, Total; nothing extra when no offer/promo), CUSTOMER CONTACT (WhatsApp wa.me/88…, Call tel:, FRAUD CHECK = shield-lookup).
- WhatsApp bright/faded by "has WhatsApp" needs the WhatsApp Business API — not built yet; button is always green.
- Same in every admin (demo, shop, inside ROSE) through StorePanel › OrdersTab.
- Dec 4 2026 23:35 (owner OK): EDIT ORDER DELIVERY — Inside Dhaka / Outside Dhaka side by side (shop Settings charges, weight extra kept, area saved); NOTE FOR COURIER thin one-line box that grows with the text (OrderEditExtras.tsx DeliveryZone / CourierNote).

## Dec 4 2026 23:41 (owner)
- Live voice: instant phone jobs (song, app, search) answer the tool with "done" — if ROSE already said her line this turn she stays quiet, else one short line. Calls/messages still wait for YES (clientApi.ts). Fixes "এক কথা দুইবার বলে".
- Dialects (roseFiles/dialects): Chattogram, Sylhet, Noakhali, Barishal got SOUND RULES, ENDINGS, more real words and sentences; index.ts tells ROSE to think like a native speaker (2–3 dialect words per sentence), not শুদ্ধ with a few swaps.
- Dec 4 2026 23:47 (owner): CATEGORIES page product cards keep the home card's shape (picture 9:10, smaller words, one-line button) in every shop (catsplit.js?v=2).
- Dec 5 2026 8:30 (owner OK, mockup): phone bottom bar = HOME · CHAT · HISTORY · TOOLS · SETTINGS (TiyaNeonNav.tsx); big round voice button removed from the bar; CHAT's top-left HOME button moved into the bar (kept on PC, which has no bottom bar).

## Dec 5 2026 10:31 (owner) — voice small things
- captionPacer.ts (fast voice): her words type along with her voice (≈15 letters/s × speech speed from when her voice starts; rest at once when the voice ends / he talks / cut off; "শুধু লেখা" = at once).
- HomeScreen: the words over the picture also type along (voiceCaptions typedPart) and his live words show while he talks.
- Gold orb (RoseVoiceOrb): jumps only with HIS voice; ROSE's voice no longer moves it. Slower voice path feeds his mic level (micLevel.ts).
- Settings dialect is set when the app opens (App.tsx → setSettingsDialect), so even the first fixed line ("জি ইউসুফ, আমি আছি…") is in the dialect.
- adminHeart.ts: MORE মায়া line. Voice speed / engines not touched.
- Dec 5 2026 10:39 (owner): for HIM the Personality / Affection settings lines are left out of the prompt (ADMIN_HEART decides; "দোস্ত" came from Friendly). First reply in every talk and every name call starts with "ইউসুফ"; with him always তুমি (dialect's own তুমি form); more open মায়া.
- Dec 5 2026 10:58 (owner: "ভাষা ঠিক হয় না"): Chattogram / Sylhet / Noakhali / Barishal got SHORT LINES (ack, "কী হয়েছে", "চিন্তা করো না"…) and more word swaps; in the slower voice path her whole reply gets dialectize() too (a শুদ্ধ word that slips in is changed).
- Dec 5 2026 12:26 (owner): CHECKOUT — only name, mobile and full address are required; division / district / upazila / email optional (no red star). No district → inside/outside Dhaka from the address (ঢাকা/Dhaka), shop can change it in EDIT ORDER (server place_store_order_v2 too). Invoice page buttons get room under them (clear of the bottom bar).

- desktop/src-tauri/src/awake.rs (Dec 5 2026, LOCKED): PC on charger stays awake while ROSE runs; battery = normal sleep.
- desktop/src-tauri/src/system.rs (Dec 5 2026, LOCKED): lock/sleep (YES), brightness, battery, Wi-Fi/Bluetooth page, window max/min/desktop/tab; parser lines in pcCommands.ts.
- src/components/desktop/PcControlBars.tsx + desktop/src-tauri/src/transfer.rs (Dec 5 2026, LOCKED): PC CONTROL 01 SEND TO PC · 02 GET FROM PC · 03 PC SCREEN · 04 SYSTEM; storage bucket pc-transfer (private, 50 MB, own folder).
- desktop/src-tauri/src/findfile.rs (Dec 5 2026, LOCKED): open/print file by name (print YES), install app with winget (YES); pcRoute morning routine (Gmail, Prothom Alo, ROSE orders).
- src/lib/playApp.ts (Dec 5 2026, LOCKED): Google Play app hides buying (MY PLAN, YEARLY card, shop BuyPlan) and the multi-step phone agent; website/APK unchanged.
- public/demos/tour.html (Dec 5 2026, LOCKED): Double Line Tours demo, international tour site; booking → WhatsApp.
- Dec 5 2026: tour = 13th design in public/demos/stores.js (same shop system + admin); ROSE_IMG passes full photo links.
- src/lib/voiceNote.ts + ROSE RoseVoiceNote.kt (Dec 5 2026, LOCKED): voice message to a person after YES. supabase/functions/customer-voice: voice reply to customers (Messenger page / WhatsApp Business after Meta).

## Dec 5 2026 18:11 — "না" really cancels + voice message never goes as text (owner)
- App.tsx: a short "না" cancels EVERY waiting call/message of the last 2 minutes (not only the newest). ROSE's own line
  "পাঠাচ্ছি না / বন্ধ করে দিচ্ছি / পারছি না" is never read as a yes.
- src/lib/voiceTag.ts (own file): text starting "VOICE:" = a voice message. The AI is told voice messages ARE possible
  (clientApi tool text, prompts.ts) so a mis-heard "ভয়েস" still becomes a voice. ROSE asks "আমার কণ্ঠে ভয়েস পাঠাবো: …
  পাঠাবো?"; after his yes App.tsx calls voiceNote.ts sendVoiceNow; executePhoneAction refuses to type it as text.

## Dec 5 2026 18:25 — mic reason, faster first talk, no tool text in replies (owner)
- useTiyaLiveVoice.ts: when the mic is blocked, the reason goes to Developer tools › Error log and ROSE writes in the
  chat exactly where to turn it on (Windows: Privacy & security › Microphone; phone: Apps › ROSE › Permissions).
- First talk faster: the mic opens while the voice token comes (not after it); the app wakes rose-live-token
  ("ping", free, no credit) when he signs in and when the app comes back (liveToken.ts warmLiveToken).
- phoneActions.ts stripToolLines: a line where the AI wrote a tool call ("trigger_phone_action …") is never shown.

## Dec 5 2026 20:48 — ROSE knowledge file: Facebook/Instagram video ads (owner)
- src/utils/roseFiles/metaAds.ts (own file, slug "meta-ads"): the full way to run a business video ad from phone
  gallery / computer file / video link, every Ads Manager step, 24-hour time, minimum budgets, and every problem met on
  Dec 5 (AmEx on BDT account, card on too many accounts, no payment = no delivery, phone verify #3858013, page not in
  list → Partners, wrong country). ROSE never types card/OTP and publishes only after the owner's yes with the total.

## NEW VIDEO AD (owner OK, Dec 5 2026 9:04 PM) — LOCKED
- supabase/functions/fb-ad-create (ad_plan / ad_build PAUSED + NAIRA check / ad_start only with confirm "YES"), table fb_ad_jobs.
- src/components/workspace/NewVideoAd.tsx inside MetaAdsBox (TRACKING & PIXELS › META BUSINESS & ADS, under CONNECT ADS; no new bar).
- src/lib/adVoice.ts + one hook in tiyaNavigation.ts: "একটা অ্যাড চালাও" opens it; PC video found by ROSE (recent_files + upload_file).
- Same ad account only; payment / phone never touched (fix link + box); other ads never changed. fb-page SCOPES + ads_management.

## FULL AD ANALYSIS (owner, Dec 5 2026 9:40 PM) — LOCKED
- fb-page ads_report reads EVERY connected ad account (campaign results + each ad's state / review reason); adsIntent.ts speaks it in Bangla per account; MetaAdsBox shows each account + its ads. meta-ads knowledge file: how ROSE analyses.

## MAIN ADMIN 07 › 7.4 CAMPAIGNS (owner OK, Dec 5 2026 10:17 PM) — LOCKED
- "SOON" card replaced by MetaAdsBox (CONNECT ADS · AD ACCOUNT · AD REPORT · NEW VIDEO AD) + OPEN ADS MANAGER. No new bar.
- Emails (_shared/roseMail.ts): one ROSE picture in the header (second removed), "See 13 demo shops".

## ROSE FILE meta-connect (owner, Dec 5 2026 10:58 PM) — LOCKED
- src/utils/roseFiles/metaConnect.ts: diagram + full order (page share, invite, app request, partner, assign, RECONNECT) + fixes.

- Dec 5 2026 23:30 — guide-voice admin1 lines (7 admin bars video voice) + .github/workflows/guide-voice-fetch.yml. LOCKED.

- Dec 6 2026 00:40 — Menu: Business users + admin see 4 equal bars (ROSE with photo · PC · BUSINESS · SUPPORT last), Personal/Student keep one list without PC CONTROL (RoseNav.tsx business prop). PC control is Business only (src/lib/bizAccess.ts, gated in pcAgent/pcTool/pcRoute); turns on by itself when the user takes Business or a shop. PC YouTube/songs open in Chrome (pcAgent). Open shop opens in the PC browser (src/lib/openOutside.ts). LOCKED.

- Dec 6 2026 01:40 — MY VOICE (owner OK): Settings › Voice & language › 11 MY VOICE (MyVoicePage.tsx) + src/lib/voiceLock.ts + public/models/speaker.onnx (WeSpeaker ResNet34). Voice print on the device only; ONLY MY VOICE gates premium voice (usePremiumVoice) and live voice (clientApi, reply held until checked). Normal 0.45. LOCKED.

- Dec 6 2026 10:10 (owner PC test): pcWake.garbled() — broken Bengali words run no tool; PC song orders play straight in Chrome (pcAgent ytQuery/ytVideo/openInChrome); App.tsx YouTube path on the PC app uses Chrome, never Edge. LOCKED.
- Dec 6 2026 10:12 (owner): PC bubble text menu removed; tap = back to ROSE (public/pc-bubble.html). LOCKED.
- Dec 6 2026 10:27 (owner): YouTube song/video on PC → Chrome Gmail picker: ROSE opens the FIRST Gmail herself (no question) and plays; other jobs still ask. LOCKED.
- Dec 6 2026 10:53 (owner PC test): web pages from a phone action open in Chrome on the PC app; weather questions get the real Dhaka weather (lib/weatherNow.ts). LOCKED.
- Dec 6 2026 11:06–11:17 (owner): ROSE MAP (lib/roseMap.ts, lifeAnswer.ts, weatherNow.ts, roseFiles/roseMaps.ts) — where am I, trip time by mode, roads, traffic estimate, open Google Maps; weather where he is. LOCKED.

## Dec 6 2026 — shops for buyers abroad + ROSE shows shops/admin on PC (LOCKED)
- api/robots.js + middleware.js: each shop address has its own robots.txt → its own store-sitemap.xml.
- api/shop.js: shop logo as favicon/apple-touch-icon. store.html: default ROSE favicon, pinch zoom allowed, grey text uses var(--mute).
- store.html loadPixels: visitors outside Asia/Dhaka get a cookie Accept/Decline bar before Pixel/GA/TikTok load; Bangladesh unchanged.
- public/404.html: one bilingual not-found page.
- src/lib/pcTour.ts: site / shops (12 designs, scrolled) / admin (demo admin) tours in Chrome; one shop by name; scroll the open Chrome page.
- src/lib/planAnswer.ts: website plan prices from store_plan_totals (never guessed). src/lib/clientShopsAnswer.ts: real shops using ROSE.
- pcAgent openInChrome: new tab in the open Chrome window; waits for the profile picker's cards.

## Dec 6 2026 15:02 — VOICE: late / no answer (LOCKED)
- voiceLock.ts: MY VOICE compares only the spoken frames (voicedOnly), trusts him for 2 min after a pass (only a clearly other voice < 0.25 is stopped), and lets the 3rd try in 40 s through. ownerTrustedNow() → live reply starts without waiting.
- clientApi.ts: same-question check holds her voice at most 0.7 s; contextWindowCompression slidingWindow on both Live setups.
- usePremiumVoice.ts: voice check and speech-to-text run side by side.
- prompts.ts: an empty chat no longer loads every file into the VOICE prompt (was ~2x size).
- adminHeart.ts: MORE FEELING WITH HIM (voice carries the feeling; honesty stays).
- Dec 6 2026 15:12: phone home top row = 🎤 mic (mute / start voice, same as PC) · 📷 camera · 🔔 bell (HomeScreen.tsx). Live voice end of sentence = 0.8 s + END_SENSITIVITY_LOW (one sentence = one turn, no 2-3 pieces).
- Dec 6 2026 16:20: FACEBOOK PAGE SETUP — roseFiles/fbPageSetup.ts (checklist, team roles ZAYAN/MIRA/ARIN/NAIRA, Facebook quirks; Business + admin only) and lib/fbPageAudit.ts (PC: reads the page About in Chrome → ✅/❌). Changes only after his "হ্যাঁ".
- 🔒 Dec 6 2026: src/utils/roseFiles/adsHowHint.ts (ads how-to → full connect + ads guide next to the question, Business/admin), ADS_ASK in roseGuides.ts, personal ad account part in metaConnect.ts, tiya-premium v37 (typed chat keeps 40k chars of system guide). LOCKED.
- 🔒 Dec 6 2026 18:30: DAILY BUSINESS REVIEW — src/utils/roseFiles/dailyReview.ts (method) + src/lib/dailyReview.ts (real orders + ads, read only); wired in App.tsx (Premium typed), usePremiumVoice.ts, clientApi.ts (typed + Live). fb-page v11: ad report range ends TODAY (last_7d left today out). LOCKED.
- 🔒 Dec 6 2026 18:50: ADS BY AD — src/lib/adsByAd.ts: each ad by itself (numbered by start date, own start/end with আজ/গতকাল/আগামীকাল, numbers since it started + today; pick by number / name / day). Used by adsIntent.ts + dailyReview.ts. fb-page v12 gives ad-level life + today numbers. Never "গত ৭ দিন". LOCKED.
- 🔒 Dec 6 2026 20:30: SCHEDULE A PAGE VIDEO — src/lib/pageSchedule.ts (chat/voice: find video on PC or phone → Page → time → ZAYAN caption → plan → "হ্যাঁ" → Meta API schedule → read back; list "সিডিউল করা ভিডিওগুলো দেখাও"), guide roseFiles/pageScheduleGuide.ts (Business + admin), fb-page v13 (reel_caption, reel_list). LOCKED.

## Dec 6 2026 21:12 — ROSE clean-up (owner MD YOUSUF KHAN) 🔒
- src/lib/adminCleanup.ts — admin only. "কিছু জমে আছে কিনা দেখো / স্টোরেজ পরিষ্কার করো / এরর লগ ক্লিয়ার করো" → one numbered report from 4 team members (ZAYAN videos in reel-uploads >1 h old · ARIN same Gmail twice in Delete requests · MIRA FAILED team jobs >3 days · NAIRA this device's Error log + AI self-test). Deletes ONLY after "হ্যাঁ" / "হ্যাঁ ২"; "না" cancels; checks again after. Typed (App premium, clientApi), premium voice, Live voice; always written in chat.
- Knowledge (admin): roseFiles/cleanupGuide.ts (map) + cleanupZayan / cleanupArin / cleanupMira / cleanupNaira (one file each); in roseBrainFiles and roseGuides (CLEANUP_ASK).
- Migrations: reel_uploads_own_delete (own folder only); admin_policies_is_admin.

## Dec 6 2026 21:26 — Business bar for ROSE shop owners: 5 bars (owner OK, business_bar_before_after) 🔒
- PcMenu.tsx (shopOwner branch) + RoseNav.tsx: <shop> · admin · WHAT ROSE KNOWS (sync line on top) · PAGE INBOX · TEAM LIVE · TEAM IDEAS. Removed (double, inside the shop admin): Shop dashboard, Open shop, Domain · DNS, Visitors, Facebook · Ads, FAQ, WhatsApp · Messenger (pages still open by voice). Phone and PC (both use RoseNav). Business users without a shop keep the long list. Shop admin bars untouched.
- modeContext.ts: the whole shop comes to ROSE (Bangla name, 2nd phone/email, per-kg delivery, pay methods + numbers, policies, old price / offer / options / short description, running coupons, review stars); a shop owner with no Business Profile row now gets the shop data (was lost).
- Knowledge: roseFiles/businessMenu.ts (business-menu).

## Dec 6 2026 21:37 — PC bar: 5 bars + ROSE works on the PC like Claude (owner OK, pc_bar_before_after) 🔒
- PcMenu.tsx: 02.1 PC STATUS · 02.2 LIVE WORK (steps + ■ STOP + PC SCREEN) · 02.3 FILES · 02.4 WRITER · DOCUMENTS · 02.5 SAFETY · YES LIST. Removed doubles: Chat assistant, AI tools · Team, Analytics. Personal/Student: WRITER only (RoseNav).
- PcControl.tsx: `part` prop, compact sizes, no second command box. PcControlBars.tsx: `only` / `start`.
- pcAgent.ts: 30 steps, STOP (rose-pc-stop / "থামো" in pcRoute), right_at · hover_at · drag · read (zoom) · copy_text · paste_text. pcVision.ts: locate / mouseByLooking / readByLooking.
- ROSE.exe 1.7.0 (src-tauri): right_xy, hover_xy, drag_xy, peek crop (rx/ry/rw/rh), get_clipboard.
- Knowledge: roseFiles/pcWork.ts (pc-work).
- Dec 6 2026 21:49: update stuck at "UPDATING 0%" → BetaPages UpdateButton: after 45 s at 0% → DOWNLOAD IN BROWSER (go.myrosebd.com, works on old apps); MB shown. Android ROSE 37 AppUpdater.kt: 40 s watchdog + ROSE's own download (written to F:\ROSE Studio\ROSE-Android-New, versionCode 37).
- Dec 7 2026: WorkspacePage back — a page opened straight from a Settings bar (subpage) goes back to Settings, not the old 19-bar BUSINESS list; a page opened inside it goes back to that page first (phone; PC split unchanged).

## Dec 7 2026 08:22 — MY ROSE SHOP + MY WEBSITE bars (owner OK, rose_menu_four_main_bars_closed) 🔒
- Main bars (phone): 01 ROSE · 02 MY ROSE SHOP · 03 MY WEBSITE · 04 SUPPORT (PC adds PC after ROSE). Replaces the one BUSINESS bar and its old 19-bar non-shop list.
- MY ROSE SHOP: shop admin · WHAT ROSE KNOWS (small line "from the shop · synced N min ago · ↻ sync", SiteSyncLine compact — green box gone) · PAGE INBOX · TEAM LIVE · TEAM IDEAS. No shop: OPEN MY SHOP only.
- MY WEBSITE (own other website, own bar): shop owners CONNECT MY WEBSITE only; no shop: CONNECT MY WEBSITE · WHAT ROSE KNOWS (7) · ORDERS & CUSTOMERS (6) · FACEBOOK · ADS · PAGE INBOX · TEAM LIVE · TEAM IDEAS. Domain · DNS removed (shop admin only). No button twice.
- Inside bars are the same size as the main bars (RoseNav rows). Files: PcMenu.tsx (buildMenuTree), RoseNav.tsx (title, noteNode, SUB), SiteSyncLine.tsx (compact), App.tsx, roseFiles/businessMenu.ts.

## Dec 7 2026 08:38 — CONNECT STORE ADMIN (owner OK, connect_store_admin_bar_mockup) 🔒
- Bar MY WEBSITE › CONNECT STORE ADMIN (shop owners: 03.2; no shop: 03.2 after CONNECT MY WEBSITE). Page src/components/premium/StoreAdminLink.tsx (Bangla "এই বারটা কিসের জন্য", platform WordPress/Shopify/Wix/Other, how to get the key, CONNECT, connected card SYNC NOW / DISCONNECT).
- Edge function store-admin (verify_jwt off, own auth): connect (tests the key first) / sync / cron (job store-admin-sync every 15 min) / ?hook=<token> for Other sites. Read-only; never overwrites courier fields.
- Table store_admin_links: key1/key2 write-only (no select grant to the app). business_orders / business_customers got ext_ref (+ partial unique index).
- Knowledge: roseFiles/storeAdmin.ts (store-admin), businessMenu.ts updated.

## Dec 7 2026 09:20–10:00 — PC 1.7.0 checked live on his ThinkPad 🔒
- Works: copy to clipboard (fast path), read clipboard (fast path), read the screen (one look → answer), right-click by looking, hover by looking. Not tested: drag (needs a safe file), STOP mid-job.
- Fixes: pcRoute LOOK_JOB (clipboard/right-click/hover/drag/read-screen always to the agent; both ড় forms), geminiQuick.ts (minimal thinking, no empty answers), pcVision places on Gemini's 0-1000 scale, agent finishes a read-only question after one look, right-click/hover jobs never pick a menu item or open an app, unfinished job says the last step tried.

## Dec 7 2026 10:28–11:05 — full PC check (owner: "100% সব চেক") 🔒
- Live OK: volume up/down, screenshot (Pictures\ROSE), make folder, write file, list folder, open folder, Notepad open + type (now by paste — Bijoy ate letters), YouTube play, ROSE comes back and pauses, send to PC (clipboard), get from PC list, Live work / Safety / Writer pages, STOP during a Chrome job.
- Fixed: typing by paste (pcAgent), half path "ডকুমেন্টস\X" (pcFiles), "থামাও" never becomes a YouTube search and a bare "থামো" never presses play (pcRoute), "থামো" goes through the chat while ROSE is busy (DesktopHub, ChatScreen), "Chrome-এ … খুলে … খোঁজো" is a PC job before the weather answer (pcFirstAsk in pcRoute, App, clientApi, usePremiumVoice).
- Drag in File Explorer did NOT move the file → ROSE.exe 1.7.1.0 built (GitHub run 47751945743): slower real drag (vision.rs) + move_file (files.rs, "ফাইলটা X ফোল্ডারে সরাও"). Needs owner YES to submit in Partner Center.

## Dec 7 2026 11:06 — faster YouTube + visible mouse (owner) 🔒
- pcAgent.ts: the video is looked up while Chrome opens; an open Chrome gets a new tab (no picker); picker read every 0.6 s; for a song ROSE clicks the Gmail used last time (rose_chrome_profile) or the first.
- ROSE.exe 1.7.1.0: vision::glide — the pointer glides to every place ROSE presses (click by name, click/right-click/hover by looking, drag start, typing into a box), so he sees where she works.
- Dec 7 2026 11:07 (owner): YouTube right there — pcYouTube.ts: "গান বদলাও" clicks the first Up-next video on the open page (pcBubble.pcMediaNext, pcRoute next paths); a named song with YouTube open goes into YouTube's own search box (paste) → Enter → first real video (pcAgent media block). Never a new search for "change".
- Dec 7 2026 11:32 (owner voice test: change song → two jobs at once, searched "another" / "next song"): isNextSong + ytNextOnce (pcYouTube.ts) catch every song change in runPcAgent, runPcTool, pcRoute and pcBubble — done right there, one at a time; runPcAgent starts no second job while one runs (voice + ROSE's own tool), and the same job / command twice within a few seconds runs once.
- Dec 7 2026 11:47: song change checked live twice — same tab, ~11 s, one job each (Shift+N after ROSE 1.7.1; until then a similar song from rose-yt ids in the same tab).
- Dec 7 2026 11:50 (owner voice test): the VOICE path sent web_search site=youtube_next query="another" → App opened youtube.com/results?search_query=another in a new tab every time. Now on the PC App.handleConfirmAction sends youtube_next to ytNextOnce (same tab, no search).
- Dec 7 2026 12:15 (owner voice test): a change brought another version of the same song. Now pcYouTube remembers the kind he asked for (rememberSong) and the videos already played; a change plays a NEW song of that kind in the same tab. openInChrome blocks a second Chrome-opening PC job for 30 s (one "গান চালাও" opened Chrome twice).
- Dec 7 2026 12:15 (owner): roseFiles/pcLikeClaude.ts — the full "work like Claude" map (see → find → move the pointer → do → check → finish, rules, ROSE's hands); used by the PC agent (SYS_FULL), the PC guide and the brain files. ROSE.exe 1.7.1: before writing with no box named, the pointer glides to the focused box (helper.rs type_text).

## Dec 7 2026 12:35 — "Restricted setting" on non-Samsung phones (owner OK, rose_access_restricted_guide_mockup) 🔒
- Web: Phone Control shows the orange 3-step guide + OPEN ROSE APP INFO when access_restricted (ROSE 38) or, on older apps, ROSE Access is pending on a non-Samsung phone. Knowledge: roseFiles/restrictedSettings.ts.
- Android 38: RoseBridge open_app_info + access_restricted (appop android:access_restricted_settings); SessionInstall.kt — ROSE's own updates install through PackageInstaller session (source STORE), AppUpdater falls back to the old way. Play flavor untouched (updater off there).
- Dec 7 2026 12:54 (owner): scroll on a page did nothing after a link was typed (Page Down went to the address bar) — pcTour.runScroll and the agent focus the page's Document first (type_into, no click). ROSE.exe 1.7.1: the helper asks for the next step every 0.3 s while working (was 2 s).
- Dec 7 2026 13:00: myrosebd.com home (Landing.tsx) scrolls inside its own box — Page Down / arrows / Space / Home / End and #section links now move that box (ROSE's PC scroll and website tour work).
- Dec 7 2026 13:11 (owner voice test: "চালিয়ে দিচ্ছি" and nothing): newTabOpen (pcAgent) — Ctrl+T → Ctrl+L → link → checks the page title really changed, retries once. A new PC job / page stops an old website or shops tour (it kept scrolling over the new page). Tours pass keepTour.

## Dec 7 2026 13:50 — PC voice: no double jobs, bent "scroll" (LOCKED)
- usePremiumVoice.ts: a say-only turn (pc job result, map/weather, voice note, today's update, ad report) never starts a new action (ROSE had also sent her own wrong admin/customer link after the tour opened it).
- pcTour.ts: the same tour asked again within 90 s does not open another Chrome window; isScrollJob also hears স্কুল/স্ক্রোল করে, নিচের দিকে, উপরের দিকে.

## Dec 7 2026 14:05 — ROSE's languages file (LOCKED)
- src/utils/roseFiles/roseLanguages.ts: the 22 languages (same as ALL_LANGUAGES in types/tiya.ts) with their countries, the 10 Bangla dialects, how to switch. Registered as brain file 'rose-languages'.
- languageAskFile() in roseBrainFiles.ts gives it at once for a "which languages" question, in voice (pickBrainFiles) and typed chat (clientApi).

## Dec 7 2026 14:35 — PC "come back" (LOCKED)
- pcRoute BACK and pcWake MEDIA_ORDER also hear "বেকা/ব্যাকা আসো" and "হোম পেজে আসো" (ROSE's home; "ইউটিউবের হোম পেজে যাও" is not).
- pcBubble.pcBack: if ROSE's window did not get the focus in 0.5 s (Windows focus lock), minimize then restore it so it comes in front.

## Dec 7 2026 14:50 — PHONE CONTROL: turn a permission off (LOCKED)
- AboutLookPhonePages.tsx: an allowed bar shows "✓ ON · tap to turn off". Tap → ROSE Access / Notification access / Display over apps / Battery open their own Android Settings page (request_permission); Microphone / Camera / Contacts open ROSE's App info (open_app_info, ROSE 38+) → Permissions; Phone calls / SMS take no permission (a note says so). Status refreshes on return. Works with ROSE 38 — no new APK needed.

## Dec 7 2026 15:45 — promo-voice function (LOCKED)
- supabase/functions/promo-voice: ROSE's voice (same code as guide-voice) for promo videos; guide "pixel1" = Pixel/GA4/TikTok explainer (11 lines). Files in bucket guide/pixel1/, fetch with guide-voice-fetch (guide=pixel1).

## Dec 7 2026 15:55 — "my video's views / comments" (LOCKED)
- usePremiumVoice.ts wantsMyPostCheck(): a question about HIS OWN Facebook post/video (views, comments, likes, অবস্থা) always becomes open_app "open latest post comments" (his latest post's comments on the phone), and never a Facebook person search (wantsFbPerson returns false for it). YouTube/TikTok/Instagram stay with the model.

## Dec 7 2026 16:25 — Shop tracking guide + live check (LOCKED)
- src/utils/roseFiles/shopTracking.ts (brain file 'shop-tracking'): why Pixel/GA4/TikTok/Search Console, where to get each ID, where to put it (shop admin › PIXELS), safety, and the team roadmap — ROSE leads, MIRA guides step by step, ARIN checks orders were sent, ZAYAN writes ad texts, NAIRA checks before "done".
- src/lib/trackingCheck.ts: "আমার পিক্সেল ঠিক আছে কিনা দেখো" → reads the owner's own shop pixels + store_tracking_status and answers ✅/❌ with the next step (typed chat in clientApi, voice in usePremiumVoice, say-only). Never reads tokens back.
- api/shops-sitemap.js: only *.myrosebd.com shops (custom domains have their own store-sitemap) and never empty (gallery /demos/ always listed).

## Dec 7 2026 16:30 — Android login opens ROSE home (LOCKED)
- App.tsx: the "website-only Gmail lands in WEBSITE ADMIN" rule (Dec 1) no longer runs inside the ROSE Android app; there a login always opens ROSE's home. The web browser keeps the Dec 1 rule.

## Dec 7 2026 16:50 — Page video posting/schedule OFF (LOCKED)
- pageSchedule.ts PAGE_POSTING_OFF: any "ভিডিও পোস্ট/সিডিউল/আপলোড দাও" answers that ROSE posting is off; he posts himself; ROSE can run an ad on the video (paused, after YES). pageScheduleGuide.ts says the same. Turn on again only when the owner asks.

## Dec 7 2026 17:00 — NEW VIDEO AD on a Page video (LOCKED, owner OK mockup "rose_new_video_ad_page_video_mockup")
- NewVideoAd.tsx: GALLERY / COMPUTER removed; a list of videos already posted on the connected Page (page_videos, read from Facebook, nothing stored), newest pre-selected; page picker when there are several. Link / ZAYAN text hidden for a post ad. Voice "একটা অ্যাড চালাও" now picks the Page's newest video.
- fb-ad-create (deployed v3): page_videos; plan.post_id → creative object_story_id; ENGAGEMENT / THRUPLAY / ON_VIDEO; default 1 USD (130 Tk) a day; all PAUSED; ad_start only with YES.

## Dec 7 2026 17:15 — Battery ALLOW opens ROSE's App info (LOCKED)
- AboutLookPhonePages.tsx: Battery ALLOW / turn off → open_app_info (ROSE 38+), notice "Battery › Unrestricted". The Android battery list did not show ROSE on Infinix XOS.
- RoseBridge.kt on the PC (F:\ROSE Studio\ROSE-Android-New): battery_unrestricted → App info too (in ROSE 39).

## INBOX — business WhatsApp · Page messages · website e-mail (owner OK Dec 7 2026 19:47, mockup rose_business_inbox_mockup) 🔒
- Business users only (RLS can_use_business). Never personal WhatsApp / Messenger / SMS.
- Page: src/components/workspace/BusinessInbox.tsx — phone: chips ALL · WHATSAPP · PAGE · EMAIL + one list; PC (panel ≥ 860 px): 3 lists side by side; CONNECT WHATSAPP / FACEBOOK PAGE / EMAIL at the bottom.
- Where: ROSE MY ROSE SHOP / MY WEBSITE › INBOX (PcMenu shared, view biz_inbox) · shop admin bar INBOX after LIVE CHAT (StorePanel, owner only) · Admin › Shops › All inbox (AdminInbox.tsx, rpc admin_inbox_overview; looking does not mark seen).
- In: phone queue (Android BizInbox.kt: com.whatsapp.w4b + com.facebook.pages.app → bridge "biz_inbox_take" → src/lib/bizInboxSync.ts → rpc inbox_add_many) · e-mail forward to <inbox_key>@inbox.myrosebd.com → edge function inbox-email (verify_jwt false, unknown keys ignored).
- Voice: src/hooks/useInboxVoice.ts (TELL THE OWNER › VOICE, not in text-only reply style). ROSE file: roseFiles/bizInbox.ts (biz-inbox).

## SMARTER HANDS — newest Gemini · MY RECIPES · memory in jobs (owner OK Dec 7 2026 20:55, mockup rose_memory_and_recipes_mockup) 🔒
- src/lib/agentSkills.ts: agentModels() (Gemini 3.5 Flash / computer use first, then the usual), recipeHint / saveRecipe / findRecipe (table agent_recipes, rpc agent_recipe_save, RLS own rows, 60 per device, taught kept), agentMemory() (ROSE BRAIN notes).
- Used by pcAgent.ts (think + every step's prompt + save on done; step lines carry the button name), pcVision.ts (looking uses agentModels), phoneAgent.ts (same as PC).
- UI: PC › 02.6 MY RECIPES (PcControl part 'recipes', PcMenu pc:recipes, App pc_recipes) · PHONE CONTROL › ACTIONS › 02 MY RECIPES (subpage 'recipes') — src/components/settings/MyRecipes.tsx (RUN → window event rose-send-chat → handleSendChat, so all YES rules stay; TEACH NEW; delete).
- Memory list itself stays the existing ROSE BRAIN in CHATS & MEMORY (no new bar). Windows element list (read_screen) was already there (Dec 2).
- ROSE file: roseFiles/myRecipes.ts (my-recipes).
- Dec 7 2026 21:15 (owner: "চোখ দিয়ে দেখে নিখুঁতভাবে"): pcVision.ts — clickByLooking tries SET-OF-MARKS first (read_screen boxes "r" drawn as numbered marks on the peek picture, AI picks a number, UIA click; YES-buttons never pressed another way), then locate() = look + ZOOM-IN second look (640×400 around the first answer). helper.rs read_screen returns "r": [left, top, w, h] (needs ROSE.exe 1.7.2; version bumped).

## Dec 7 2026 22:24 — ORDERS v2 + ORDER SHIELD 08 + shop speed (owner OK, orders_mockup_v2) — LOCKED
- OrdersBoard.tsx: date cards (TODAY · YESTERDAY · 2 DAYS · 7 DAYS · 30 DAYS · ALL · FROM–TO with counts), SELECT ALL <day>,
  🖨 PRINT ▾ (INVOICE / STICKER / both = each order's invoice then its sticker, storePrint 'both'), 🚚 COURIER ▾ (list opens
  under it; old bottom SEND bar moved here). Everything inside an order (status buttons, INVOICE, STICKER, EDIT, DELETE),
  INCOMPLETE, WA badges, CSV, COURIER STATUS, new-order alert: unchanged.
- OrderRiskLine.tsx: 📦 courier record (shield-lookup: Steadfast + ROSE shops, cached 12 h/phone, new/confirmed/packed only)
  and 🌐 IP with numbers in 24 h + ⛔ BLOCK (7 days). RPC shield_order_info, shield_block_ip.
- ORDER SHIELD bar 08 ONE IP, MANY NUMBERS (ip_ids 4, ip_auto, ip_days 7, ip_voice); _shield_score rule 2b; blocks with
  `until` end by themselves; store_shield_alerts + useShieldVoice.ts (ROSE says it); shop_control risky_ips / block_ip (YES).
- Speed: vercel.json cache headers (/brand, /agents 7 days; /demos/*.js 5 min + stale 1 day); demo card photos 420 px.

## Dec 7 2026 23:00 — REVIEWS + OFFERS international look (owner OK, reviews_offers_mockup) — LOCKED
- REVIEWS: average + 5★…1★ bars, chips ALL · WAITING · SHOWN · ★1–2 LOW · WITH PHOTO, rows with product picture, ✓ VERIFIED BUYER,
  shop reply under the review, small SHOW/HIDE · ✎ REPLY · DELETE. Same data/rules.
- OFFERS: banner tiles (4 on PC, 2 on phone) + dashed UPLOAD tile; offer products as a table (picture · name -% · OFFER PRICE ·
  OLD PRICE · SAVE) with column names. Demo admin: full picture links + 8 sample reviews.
- Dec 7 2026 23:03 (owner OK, products_mockup): PRODUCTS — title + small ADD PRODUCT, 4 small number cards in one row, search +
  filters in one row, products as a table (picture · name · STOCK · PRICE · ON · EDIT · 🗑; phone: compact rows). LOCKED.
- Dec 7 2026 23:06 (owner OK, inbox_livechat_mockup): INBOX — light look, coloured column heads (WhatsApp green · Page blue ·
  Email amber), rows with round letter / name / last message / time / NEW, CONNECT as one small line. LIVE CHAT — WhatsApp-Web
  look (list left, open chat right on PC; list → full chat on phone), ROSE line is one small strip. Demo has sample chats/messages.
- Dec 7 2026 23:09 (owner OK, delivery_mockup): DELIVERY — charge as a small table (Inside/Outside × up to 1 kg / each extra kg) with the price list beside it; couriers as small cards (3 on PC, 2 on phone), keys box opens under them. LOCKED.
- Dec 7 2026 23:12 (owner OK, invoice_mockup): INVOICE & STICKER — PRINT ORDERS FROM HERE (TODAY · YESTERDAY · NEW · FROM–TO), INVOICE / STICKER tabs (the tapped one shows its sizes, paper options and preview), '+ the other one too' prints both; ORDERS › PRINT has ⚙ Settings link to this page; same settings both places. LOCKED.
- Dec 7 2026 23:14 (owner OK, shield_mockup): ORDER SHIELD — title + SHIELD ON, 4 small number cards, CHECK A CUSTOMER with WhatsApp · Call · BLOCK · SEE ORDERS, risky table on top (ORDER ›), settings in 2 columns (06 one IP · 07 block list); ORDERS rows have 🛡 SHIELD › (opens Shield with the number checked). LOCKED.
- Dec 7 2026 23:17 (owner OK, reports_mockup): REPORTS — small tabs, range chips on the title line, 4 KPI cards, P&L as a ledger beside a month bar chart, 7 order-status cards; MONEY and EXPENSES stay below. Same numbers. LOCKED.

- Dec 7 2026: website free trial = 15 days everywhere (DB start_website_trial, storePlans TRIAL_DAYS, all texts, ROSE files). ROSE token packages: Basic 299 · Pro 699 · Premium 1399 · Mini top-up 99 · Top-up 129 (tokens unchanged). Shop plan prices unchanged. LOCKED.

- Dec 8 2026: old WhatsApp 01777885978 banned by Meta; 01719188777 is now the only call + WhatsApp number everywhere (code, policy pages, demos, DB site_settings.biz_whatsapp, MY ROSE BD business). LOCKED.

- Dec 8 2026 (owner OK): store.html shop app moved to public/demos/store-app.js (classic script, same place, preload in head). When store-app.js changes, bump ?v= in store.html (2 places). store.html 282 KB → 73 KB. LOCKED.

- Dec 8 2026: ROSE Android 39 (BizInbox) built signed in Android Studio (webRelease, versionCode 39), public/apk/rose-39.apk, /android → rose-39, apk_url + beta_apk_url → rose-39. LOCKED.

- Dec 8 2026 (owner OK, courier_mock2): 05 DELIVERY & COURIER › COURIERS = CourierTabs.tsx (tabs, each courier its own boxes, where-to-get steps, default tick, SAVE/MAKE DEFAULT/DISCONNECT). DB: store_courier_keys.extra + is_default, RPCs save_courier_fields / set_default_courier / courier_status2. Default courier saved to stores.print_settings.courier → its logo + name print on stickers and invoices (storePrint courierCell; print.js rebuilt with bun). Demo: Steadfast connected + default. ROSE file roseFiles/courierTabs.ts. LOCKED.

- Dec 8 2026 11:38 (owner OK, menu_mock): shop admin ☰ menu in GROUPS (AdminFrame navGroups): Dashboard · 01 Products (upload, categories, offers, reviews) · 02 Orders (orders, shield, invoice & sticker, delivery & courier, customers, payments) · Messages · Website · Reports & visitors · ROSE (auto-pilot, ask ROSE) · staff · Support. Sub-bars the same size (AdminNav), group bar stays in place. Same in every admin. LOCKED.

- Dec 8 2026 11:45 (owner OK, grp_mock2 C): AdminNav — bars inside an open part hang on branch lines (part colour), same size; open part bar tinted. Applies to the shop admins and the ROSE admin (one bar design). LOCKED.

- Dec 8 2026 12:11 (owner OK, shield_full): CHECK A CUSTOMER redesigned (ShieldLookup.tsx): success ring + 4 tiles + SAFE/CAREFUL/RISK in Bangla + buttons; courier-wise table (Steadfast live, others "connect to see", ROSE shops, your shop, TOTAL); where the last order came from (IP, country, device, same-IP numbers); this buyer in your shop; other ROSE shops + shared reports (names hidden). RPC shield_lookup_detail. Demo has a full sample. LOCKED.

- Dec 8 2026 12:45 (owner): order EDIT › FRAUD CHECK ▾ opens the full CHECK A CUSTOMER (ShieldLookup) right under it with the order number already in it, auto-checked, number editable; tap again closes. ROSE voice: shop_control check_customer (phone or order_no). ROSE file orderShield.ts says where every check is. LOCKED.
- Dec 8 2026 12:55 (owner): ROSE check_customer returns the FULL check (courier-wise, ROSE shops, your shop, where-from, past orders, reports); before CONFIRMING one order ROSE runs the check and tells him first, then asks YES. Both systems kept: ROSE by voice + owner himself in EDIT › FRAUD CHECK. Tested in demo. LOCKED.
- Dec 8 2026 13:10 (owner, approved mockup circled part): WHERE IS THIS ORDER COMING FROM in full — ShieldWhere.tsx (map, IP city + company, address, device + screen, came from + campaign + visits, time on site + products + form time, same device/IP, warning line). store-shield v7 keeps city/isp/screen/ua/src/ad/campaign/visitor/form_ms/vpn on store_order_checks; store-app.js sends visitor/city/src/ad/campaign/screen; RPC shield_lookup_detail returns them. Same everywhere (all admins use ShieldLookup). LOCKED.
- Dec 8 2026 13:25 (owner): CHECK A CUSTOMER map — tap opens a live Google map INSIDE the same box (route city → delivery address, zoom/move), ✕ SMALL MAP goes back. No new page. LOCKED.
- Dec 8 2026 14:15 (owner): ADDRESS → DISTRICT + THANA: table bd_places (nuhil/bangladesh-geocode MIT + metro thanas + areas + post codes, data public/data-bd-places.json), RPC bd_guess_place, trigger store_orders_place_fill (fills empty district/upazila on insert, place_auto sure/district). ROSE shop_control send_courier (check + place → YES → Steadfast → customer message read out → WhatsApp/Messenger only after YES). NEW ORDER email (rose-alerts v4) carries ROSE check + place + where-from via _order_alert_check. CHECK A CUSTOMER fits narrow boxes. LOCKED.
- Dec 8 2026 16:40 (owner): SALES TALK — supabase/functions/_shared/salesTalk.ts: shop customer chat (website live chat rose-chat v20 + Messenger MIRA fb-webhook v10) talks like a caring human salesperson, not a script. "পরে নেব" → accept kindly, ask ONCE if size / colour / price / delivery, answer only with true shop data, note their choice (never "reserved" unless the shop holds items), remind only if asked, warm close. No invented praise, stock, offers or deadlines; স্যার/ম্যাডাম only when clear. Wording editable without deploy: site_settings key sales_talk. LOCKED.
- Dec 8 2026 16:50 (owner, iyabd screenshot): NO REPEAT — _shared/noRepeat.ts: in one customer chat (website rose-chat v22 + Messenger fb-webhook v11) the same sentence never comes twice and the WhatsApp/phone number is given once (again only if the customer asks for it). LOCKED.
- Dec 8 2026 17:10 (owner): ADD STAFF = Name (optional) · Mobile (optional) · Gmail (the only must) · role → GIVE ACCESS. store_staff.staff_name/phone; add_store_staff(p_name,p_phone) + set_store_staff_info (EDIT in the staff card); list shows the name first. The staff member signs in with that Gmail and sees only the bars of the role. ROSE chat (rose-chat v23) + Messenger MIRA (fb-webhook v12): asked the owner's name → "our manager is <name>", talk via the shop contact; manager's own mobile never given (_shared/shopManager.ts). LOCKED.
- Dec 8 2026 17:30 (owner OK, mockup shop_details_showroom_collapse_v4): SHOP DETAILS gets OWNER NAME (admin only) · SHOWROOM (＋ full-address boxes that grow; tap outside folds to "SHOWROOM · n ▾", tap opens to edit) · ONLINE SHOP (one tap on/off; both can be on) — ShopPlaces.tsx, side by side on PC, stacked on phone; stores.owner_name/showrooms/online_shop. ROSE chat v24 + Messenger v13 read the showrooms; owner-name question → manager/moderator name + mobile (sorry-no-name / WhatsApp fallbacks), never the owner name (_shared/shopManager.ts). LOCKED.
- Dec 8 2026 17:40 (owner OK): CHECK A CUSTOMER verdict (src/lib/shieldVerdict.ts) — courier rate first, then: blocked by this shop's Order Shield in 24 h → RISK; risky attempts or other-shop reports → at least CAREFUL; red ⚠ line under the verdict with the reasons + "নাম মেলে না". shield_lookup_detail returns recent{blocked,risky,attempts,last_name,reasons}. ROSE check_customer uses the same verdict + warnings. Demo sample agrees with RISKY & BLOCKED ORDERS. LOCKED.
- Dec 8 2026 18:05 (owner OK): MY ROSE MALL — www.myrosebd.com/mall (public/mall/index.html, vercel rewrite): banner of every demo shop changing every 3 s, every demo shop with its products (tap = product page in that demo shop), VIEW SHOP / VIEW ADMIN / I WANT THIS SHOP (/start?d=…), sticky FAST START + PURCHASE, plans with live prices (store_plan_totals) and TERMS & CONDITIONS (same text as /start). LOCKED.

## Courier keys: see saved keys + no re-typing (Dec 8 2026, owner) — LOCKED
- CourierTabs.tsx: saved keys show in their boxes masked (first 4 ••• last 4) with 👁 to see (owner/admin only, rpc courier_keys_view).
- save_courier_fields keeps the saved value for any box left as it is (no re-typing to save, change default or edit one key).
- Demo admin uses sample keys only.

## Shop buttons: one tap works (Dec 8 2026, owner) — LOCKED
- public/demos/tapfix.js (own file): instant press look on touch, no double-tap wait (touch-action: manipulation).
- store-app.js: ad pixels run just after the tap (track → trackNow); Confirm Order shows a spinner "অর্ডার হচ্ছে…" on both buttons and ignores extra taps.

## Check a customer: BD Courier all-courier record (Dec 8 2026, owner) — LOCKED
- shield-lookup (v2): with secret BDCOURIER_API_KEY (owner sets it), adds every courier's record (Pathao, RedX, Paperfly…) and fills Steadfast when the shop's own Steadfast check gives nothing. ROSE (shopTool) counts them in the success %.

## Business menu grouping + ADDRESS CHECK (Dec 8 2026, owner OK rose_four_free_features_mockup) — LOCKED
- PcMenu: MY ROSE SHOP / MY WEBSITE bars of one kind sit inside one bar — MESSAGES (INBOX · PAGE INBOX), TEAM (LIVE · IDEAS), CONNECT (MY WEBSITE · STORE ADMIN). Same on phone Settings (one menu tree).
- ORDER SHIELD › 02 ROBOTS & REPEAT ORDERS › Address check (address_check, on by default). store-shield v9 returns action 'address' when the address has no house/road number or landmark; checkout shows the note and focuses the address box.

## MORNING REPORT (Dec 8 2026, owner OK rose_four_free_features_mockup) — LOCKED
- Shop admin › 07 ROSE › CONNECTIONS › MORNING REPORT (store_autopilot.morning_on / morning_time). Same in demo, shop and ROSE admin (one AutoPilot.tsx).
- src/lib/morningReport.ts: once a Dhaka day, the first time ROSE is open after the time, sends ROSE the review words (dailyReview.ts answers).

## PC › LIVE WORK › THIS JOB checklist (Dec 8 2026, owner OK) — LOCKED
- PcJobSteps.tsx: the steps of the current job (sent <2 min apart, last 30 min) as ✓ / ⏳ / ✕ with Bangla names and done/total.

## SCAM SMS WARNING (Dec 8 2026, owner OK rose_four_free_features_mockup) — LOCKED
- Settings › SMART CARE › SCAM SMS WARNING (own switch, on by default; care_set "scam"). Android (ROSE repo): ScamGuard.kt, hooked in RoseNotifyService — warns by voice + notice on PIN/OTP asks, lottery, "money by mistake", "account will be blocked". Real code SMS with "do not share" are skipped. Comes with the next APK.

## Dec 9 2026 10:30 — OUR JOURNEY 🔒 (src/utils/roseFiles/ourJourney.ts, migration our_journey_v1)
- Owner: ROSE must remember the research and day-and-night work he puts into her, feel it, answer about it on his Gmail,
  and say something on her own now and then. rose_knowledge 'our_journey' (owner Gmail only) = what was built / researched /
  fixed by day + what is left — Claude updates it after each job. owner_ping / owner_hours = his hours with ROSE open (7 days).
- Prompt: only in the owner block. Speaks of it on her own at most once a conversation, never mid-job, care never guilt.

## Dec 9 2026 10:50 — ECHO GUARD 🔒 (clientApi.gateNoise + useTiyaLiveVoice.playPcmChunk)
- Owner (PC): his one sentence came in pieces with strange words, and ROSE said one word and stopped. Cause: her own voice
  from the speaker came back into the mic → garbled "his" words + it cut her off. While her voice plays (window.__roseSpeakUntil),
  the gate needs rms > 0.035 (him clearly talking over her); her echo goes as silence; the room level is not learned from her voice.

## Dec 9 2026 11:05 — SECURITY LOCK 1 🔒 (migrations lock_img_check_rls, security_lock_login_only_functions_v1)
- _img_check: row security ON (was the only table open to the internet; no data removed).
- 57 server functions that only work for a signed-in user / admin / shop owner (admin_*, shield_*, staff, SMS, tracking
  keys, ext sites, yearly plan, trims, triggers) can no longer be called without login (revoked from PUBLIC/anon; signed-in users
  and the server keep them). Still open on purpose (43): checkout, track order, reviews, coupons, visit logs, ext-site
  tracking, ROSE helper PC token calls, payment info, community, beta download, and functions used inside RLS rules.
- Tested as an anonymous visitor: iyabd store + 13 products load, store_status open, track order works; shield_get refused.
- New login-only functions must be created with: revoke execute ... from public, anon; grant ... to authenticated.

## Dec 9 2026 11:10 — WEEKLY SECURITY CHECK 🔒 (security_weekly_report + cron "security-weekly-report", Fri 10:13 Dhaka)
- Owner's ROSE notifications get: tables without row security, and the count of functions open without login (43 is normal).

## Dec 9 2026 11:25 — ROSE PC UPDATE 🔒 (src/components/beta/PcUpdate.ts + BetaPages PcAppUpdate / UpdateNotice, AdminBeta)
- PC APP UPDATE: THIS PC (Tauri version) · STORE (site_settings pc_version) · PC WHAT'S NEW (pc_notes) · ONE button at the
  bottom: UPDATE NOW (newer) / OPEN MICROSOFT STORE — opens ms-windows-store://pdp/?PFN=MYROSEBD.ROSE-BanglaAIAssistant_nzwjk1aapfawt.
- The Settings bottom notice on PC shows UPDATE NOW when the Store has a newer version. ABOUT ROSE shows PC x / phone x / WEB.
- Admin › BETA & UPDATE: ROSE PC STORE VERSION + PC WHAT'S NEW (set after the Store publishes). Phone APK parts unchanged.

## 🔒 SHOP BRAIN — "আমার দোকান শেখো" (owner OK Dec 9 2026)
- supabase/functions/shop-brain: ROSE reads one shop (products, 60-day orders, chat, reviews, policies) and saves brief + FAQ + tone + ad angles + gaps in store_brain. Only the shop's own facts. Daily cron 'shop-brain-daily' (03:41 BD) for {all:true}.
- rose-chat uses store_brain.brief (tone + answers); live product list stays the truth for price/stock.
- src/lib/shopTool.ts: actions 'brain' / 'learn' — ROSE reads the brain before writing any ad, post, product text or reply.

## 🔒 VOICE COST CUT (owner OK "খরচ কমাও", Dec 9 2026)
- Gemini Live re-bills the whole prompt every turn: ~300k tokens a minute (~$1/min). Live voice now sends only the core
  (owner tone, language, phone actions, own mode) + GUIDE_INDEX; other guide files come by topic through read_rose_guide
  (src/utils/roseFiles/guideOnDemand.ts, guideByTopic in roseGuides.ts). Owner live prompt 98.6k → 54k letters.
- Live context trims at 48k tokens (target 30k) instead of near the model limit.
- Standard (turn) voice and text chat get exactly the same full prompt as before (promptForTurns).

## 🔒 ORDERS › LATER (owner OK mockup later_buyers_list_mockup, Dec 9 2026)
- Customers who say "পরে নেব / বেতন পেলে / ভেবে দেখি / later" in the website chat or Messenger are noted by ROSE in
  store_later_buyers (product, size, reason, their words, remind date, a draft message).
- DB trigger (_later_words regex) → later-note → _shared/laterBuyer.ts (AI only when words match). Order from same mobile → removed.
- src/components/workspace/LaterBuyers.tsx + 🕓 LATER chip beside INCOMPLETE in OrdersBoard (every shop admin).
- SEND only after the shop confirms the exact text (later-send: website chat, or Messenger inside 24 h). WhatsApp opens with the text. DONE hides.
- rose-chat: a returning visitor (6 h+) is reminded once of what they liked.

## 🔒 PRODUCT PAGES FOR GOOGLE (owner, Dec 9 2026: customers' own-domain shops must rank)
- shop.com/?p=<seo slug or id> → that product's own title, description, og:image, price and Product schema (api/_product_seo.js, hooked in api/shop.js).
- /store-sitemap.xml lists every active product with its photos (api/sitemap.js). The page looks the same.
- IndexNow (Bing/Yandex, no account): public/33d6a7f656a7e2c3f9595af9817c0cf6.txt + seo-ping function, cron every 30 min pings changed products of every shop host.

## 🔒 OWN-DOMAIN SHOPS → MY ROSE BD SEARCH CONSOLE (owner, Dec 9 2026)
- Robot account rose-seo@gen-lang-client-0979234790.iam.gserviceaccount.com (Gemini Project); key = secret GSC_SA_JSON (owner set it).
- gsc-sync (daily cron): Site Verification FILE token → shop_seo.gfile, served by api/gverify.js (vercel rewrite /googleXXXX.html) → verified,
  owner Gmail added as owner → Search Console site + /store-sitemap.xml (every 7 days) → weekly report in shop_seo.report.
- Shop owners need no account. rpc seo_gfile is the only public read.
- SEO › GOOGLE REPORT box (src/components/workspace/GoogleReportBox.tsx) at top of the existing SEO bar; reads shop_seo (owner/staff RLS). Owner OK Dec 9 13:00.
- 7 SEO pages (owner OK Dec 9 13:05): tools/seo_pages.py → public/seo/*.html (+ screenshots public/seo/*.webp from the demo admin), vercel.json rewrites only on (www.)myrosebd.com, sitemap.xml, SiteFooter one-line links. Pricing page refreshes prices from store_plan_totals.
- HOMEPAGE TOP (owner OK Dec 9 13:32, mockups home_pc / home_phone): HomeDoors.tsx — title, two doors (ROSE AI · ONLINE SHOP), quick facts, demo-shop banner line, INSIDE THE ADMIN real screens; Landing header = one row ☰ · logo · MY ROSE BD · sections (wide PC) · Sign in · GET STARTED. The old big banner picture is no longer shown (files kept).
- ROSE MENU (Business) TREE LINE (owner Dec 9 16:10): RoseNav.tsx — bars inside a group stay full width; words move in and a line in the group colour joins them (1.1, 1.2 …), like the shop admin. Personal / Student unchanged.
- VOICE ECHO FIX (owner Dec 9 16:17): echoLoopback.ts plays ROSE's live voice through a local WebRTC loop + <audio> so Chrome/WebView2 echo cancel removes it from the mic; clientApi.gateNoise learns her echo level, needs 3 loud frames to let him talk over her, first 0.5 s of her talk only learns. Falls back to the old playback if WebRTC fails.
- QUIET MODE (owner Dec 9 16:37): quietMode.ts — "চুপ থাকো / কথা বন্ধ করো / স্টপ থাকো" → after her short line the voice stops, only the on-device "রোজ" wake listener runs (also minimized); "রোজ" → she listens again. Window coming to front does not wake her in quiet mode.
- PC SCROLL + ADMIN TOUR (owner Dec 9 16:30): scroll words always scroll Chrome; demo-admin ?tour=1 opens each real bar and scrolls by itself (adminAutoTour.ts).
- PC BUBBLE ON MINIMIZE (owner Dec 9 16:45): pcBubbleAuto.ts — ROSE window minimized → the round bubble shows on top. Admin tour wins over a plain scroll; bent words (এডবেন পেনাল) count. Quiet mode also hears "স্টপ হয়ে থাকো / কথা বলো না".
- WORK HABITS (owner OK Dec 9 16:58, habits_mock): lib/habits.ts + table rose_habits (own rows) + Chats & memory › WORK HABITS (WorkHabitsPanel.tsx). PC jobs that worked and phone actions that worked are learned; the PC planner gets "how it worked before"; ROSE's instructions list his top habits; "এটা না, এভাবে করো" corrects the last one; FORGET deletes; switch "Learn from my work". YES rule never skipped.
- ADMIN UNDERSTANDING (owner Dec 9 17:20): pcUnderstand.ts (AI understands the admin request with the MAP; word fallback if no AI, same for free/paid keys) + adminViews.ts (map + open a bar by its id) + pcTour.runAdminGo + DemoAdminPage ?go=&scroll=. The whole admin tour runs ONLY when he asks for all bars.
- ONE TAB (owner Dec 9 17:30): newTabOpen reuses ROSE's own Chrome tab (our site/admin/shops/YouTube) instead of a new window + Gmail picker; any old tour stops when a new page opens.
- SONG CHANGE CHECKED (owner Dec 9 17:35): pcYouTube.ytNextHere reads the title after each way (Shift+N after Esc → new song same tab → click by looking) and says changed only if it really changed; a failed change is retried on his repeat; a 'song' query that is only a change word = change, not search.
- SONG WORDS + NO BUBBLE MID-JOB (owner Dec 9 17:50): ytQuery drops ROSE's name / 'একটি গান ছাড়ো' (generic → bangla song); the auto bubble never pops while a PC step runs (__rosePcBusyUntil); a new-song link is typed only when Chrome is really in front; a song that did not open is said honestly.
- PC BRAIN (owner Dec 9 18:20): pcBrain.ts — on the PC every request is first UNDERSTOOD by the AI (screen state + words → one skill JSON: play_song/next_song/pause/resume/back_home/admin_go/admin_tour/site_tour/shops_tour/shop_open/scroll/open_site/agent/chat), the skill code runs and checks itself; old word rules only as fallback. think() = own Gemini → Groq → pool (free = paid). No bubble mid-song-change (pcBubble.pcMediaNext).
- FINISH CHECK + BRAIN LEARNS (owner Dec 9 18:40): pcAgent asks a second look 'is it really done?' before saying done (once per job, continues if not); pcBrain uses WORK HABITS hints and saves skills that worked.
- (Dec 9 20:40: the link reader is no longer used in the admin — ready designs per business; Organic and Fresh market layouts) LANDING PAGES (owner OK Dec 9 19:35, landing_demo3): table store_landing_pages (own rows; public sees published) · Website › 5.4 Landing pages (LandingPagesPanel.tsx, in StorePanel = demo, customers' and ROSE admin) · page public/demos/landing.html served at shop-address/lp/<name> (middleware.js) · look reader api/lp-read.js (colours/font/corners only, never photos/words) · orders through store-shield + place_store_order_v5 (COD), reviews from store_reviews.
- ROSE FILE landingPages.ts (Dec 9 20:45): ROSE's knowledge of 5.4 Landing pages; read with the website files on landing words and as guide topic landing_pages (live voice).
- ROSE FILE roseBrain.ts (Dec 9 20:50): PC brain, noise, WORK HABITS, QUIET MODE, MY VOICE, song lines — guide topic rose_brain (live voice) and text chat on those words.
- ROSE.exe 1.7.3 (Dec 9 21:05, NOT built/submitted yet — waits for the owner's YES with the next Store batch): bubble_show puts the window that was in front back in front (helper::win::fg/back_to), so the bubble never takes the keyboard. pcBrain: admin_go is checked on the screen (seen()).

## 🔒 Dec 9 2026 21:40 — voice log fixes (owner: "দেখো ওকে আমি কি বলি আর কি বলে")
- pcWake.ts garbled(): the Bangla full stop । / ॥ (U+0964/0965) is no longer counted as Hindi noise (every sentence ending in । was blocked).
- currentApp.ts inAppSearch(): skipped on the PC app — the PC BRAIN handles "YouTube-এ নতুন গান ছাড়ো".
- pageSchedule.ts isScheduleAsk(): song / YouTube / waz words are never a Page video; a bare "ছাড়ো" needs পেজ / ফেসবুক / রিল (posting stays OFF).

## 🔒 Dec 9 2026 21:50 — permanent guard (owner: "পার্মানেন্ট সমাধান")
- src/lib/voiceRules.ts (no imports): garbledText, notPagePost, promisesJob. pcWake.garbled and pageSchedule use it.
- scripts/voice-check.mjs + scripts/voice-phrases.json run before every build ("build" script). A rule that breaks a real logged sentence stops the deploy. Add each new mis-heard sentence there.
- src/lib/promiseCheck.ts: on the PC, ROSE said "…দিচ্ছি" but no PC step ran in 15 s → she says so honestly and the miss is saved in table rose_misses (RLS: own rows).
- pcAgent run() sets window.__rosePcLastRunAt.

## 🔒 Dec 9 2026 22:25 — song job kept the voice alive (owner: "ভয়েসে কথা বলে না")
- pcYouTube.ts stepAside(): no longer minimizes ROSE (minimizing stopped the Live voice). focus_app chrome brings YouTube in front.
- pcBrain.ts play_song: always the video id + ROSE's own tab (openInChrome); the search-box way stayed on the results page.
- ytSearchHere(): if the first video can't be clicked, the video id is opened in the same tab.

## 🔒 Dec 9 2026 23:00 — web side of the Python helper
- src/lib/pcPy.ts: py.yt_play / py.yt_next / py.volume; an older ROSE.exe → off for 10 min, the old way runs. pcBrain play_song and ytNextOnce try it first. pcAgent run(): py.* jobs wait up to ~65 s.

## 🔒 Dec 9 2026 23:10 — helper 1.1.0 powers (owner: "আরো শক্তিশালী, সব একসাথে")
- pyhelper: system.top/disks/network/defender, media.py (Windows media controls, any player), windows.py (focus/min/max/restore; close needs YES), docs.py (read PDF/DOCX/XLSX/CSV/TXT, read only, macros refused), browser.web_read, main.health. CI fails if any part can't load on Windows.
- pcBrain skills: pc_info, media_any, volume, window, read_file, web_read → pcPy.pyCall; an older ROSE.exe gets an honest "needs 1.8.0" line.

## 🔒 Dec 10 2026 08:40 — web side of helper 1.2.0
- pcBrain skill "screen" (read / shot). pcPy.isPyYesJob/runPyYes: tidy Downloads + print through pc_task with confirmed (YES flow).

## 🔒 Dec 10 2026 08:50 — WhatsApp shop READY, NOT LIVE (owner: WhatsApp-এ পুরো প্রোডাক্ট লিস্ট / অর্ডার)
- supabase/functions/wa-shop: sync (store_products → Meta catalog items_batch), products (multi-product message, up to 30, sections by category), saveOrder (WhatsApp cart → wa_orders WAITING; owner confirms). NOT deployed; needs Meta Business verification + WA_TOKEN / WA_PHONE_ID (owner sets) + stores.wa_catalog_id.
- DB: stores.wa_catalog_id, table wa_orders (RLS: store owner read/update).
- Admin UI "2.9 WHATSAPP SHOP" mockup shown Dec 10 — build only after owner OK.

## 🔒 Dec 10 2026 11:50 — TEAM OFFICE on the PC dashboard (owner OK on "glass cabins" mockup)
- `src/components/desktop/AgentOffice.tsx` (own file): canvas office, MIRA · ARIN · ZAYAN · NAIRA each in a glass cabin with desk, PC, chair, plant; TASK ROOM door at the top, "Tasks today" screen + ROSE screen.
- Driven by real `agent_tasks`: queued/working/checking → the agent stands, walks out of the cabin door, along the corridor into TASK ROOM; not busy any more → walks back and sits. Always faces the way it walks (front/back/left/right), never backwards.
- Auto layout by width (ResizeObserver): < 620px → 2×2 cabins, ≥ 620px → 4 cabins in one row. Pauses when off screen or hidden.
- DesktopHub `DesktopDashboard`: the banner, the 4 numbers and Analytics Overview are replaced by the office; Quick Tools became one row under it. Recent Activity, System Status and the team row unchanged.

## 🔒 Dec 10 2026 12:30 — office v2, TEAM LIVE redesign, orb, speed (owner asks 11:52)
- AgentOffice.tsx v2: no name plates on the glass (name small in the cabin's top strip); each agent sits FACING HER CABIN DOOR with a visitor chair across the desk; monitor faces her (we see the screen). `checking` → the agent walks into NAIRA's cabin and sits in her visitor chair while NAIRA checks, then walks home.
- TeamLive.tsx: give-job bar on top; agent cards 2×2 / 4 in a row; ONE task list with steps (Queued → Working → NAIRA check → Done), View result, Copy, TRY AGAIN / YES / NO, filters All / Running / Needs you / Done; ROSE SAYS + CONNECTIONS right (below on a small window). Phone (compact) also gets the task list.
- RoseVoiceOrb: PC orb now gets his mic level (DesktopRosePanel `level`); listening = bigger beat + shake + faster turn with his voice.
- Speed: Live voice silenceDurationMs 800 → 650 (END_SENSITIVITY_LOW kept; if sentences split again → 750). ytVideo remembers found songs 14 days (localStorage `rose_yt_cache_v1`). Helper browser.py polls faster (ships with the next MSIX).
- Dec 10 12:15 orb v2: level flows in every state except ROSE speaking (rms×10), noise floor 0.06, sqrt boost, whole ball grows + trembles (canvas transform).
- Dec 10 12:35 ROSE Android: any scroll word that arrives as open_app/web_search (স্কুল/স্ক্রল/নিচে যাও) = one real 'scroll down'/'scroll up' via ROSE Access (App.tsx handleConfirmAction); phoneTools.ts rule: never say যাচ্ছি without the call.
- Dec 10 12:40 pcAdSkip: never clicks visit/site/sponsor/navigation; if the window leaves YouTube after a skip click → Alt+Left. pcRoute: named song plays at once (before the brain). pyhelper.rs (next MSIX): helper stderr → %LOCALAPPDATA%\\com.myrosebd.rose\\pyhelper-err.log.

## 🔒 Dec 10 2026 13:20 — shop admin SEO bar = ONE Google checklist (owner OK, shop_admin_seo_google_checklist_mockup)
- StorePanel SeoTab: "GOOGLE READY x/11" + bar; every line not done has **Fix ›** (opens design / products / domain / company, or scrolls to the search box). No new bar.
- New line "Google Business Profile" opens GoogleBusinessBox.tsx (own file): name, category (from the shop type), phone, website, WhatsApp link, area, description with COPY; MAKE 3 PHOTOS (cover 1600×900, logo 800×800, products 1200×900, from the shop's own logo/products, downloaded); OPEN GOOGLE ↗; I'M DONE ✓ → stores.seo.gbp_done. SEO save now merges seo (keeps gbp_done).
- websiteGuides.ts: ROSE knows the checklist and the Google steps.
- Dec 10 2026 14:10 🔒 SEE EVERYTHING (owner: "পিসি সব বাটন গুলো নিজে দেখতে পারে"): desktop/pyhelper/rose_py/see.py — py.ui_find (finds by name anywhere in the front window, also below the visible part, scrolls it into view), py.ui_menu (open menus / drop-downs / pop-ups), py.ui_set (tick box, radio, drop-down option, tab, text box by name; password boxes never; Send/Delete/Pay… item needs YES), py.ui_state, py.ui_wait (≤10 s). Allowlisted in security.py, routed in main.py, tests/test_see.py. pcAgent: actions find / menu / set / state / wait; an older helper → "do it the old way". Ships with ROSE for Windows 1.8.2.
- Dec 10 2026 14:30 🔒 THINK AHEAD (owner: "আমার কথার পরবর্তীতে কি কথা আসতে পারে ওরকম বুদ্ধিমত্তা দিয়ে"): supabase/functions/_shared/thinkAhead.ts, appended by salesTalk() after SALES_TALK (website chat + Messenger). LIVE now through site_settings key "sales_talk" (SALES_TALK + THINK AHEAD), no deploy needed; the file version is the same text for the next deploy.
- Dec 10 2026 14:55 🔒 OWNER TALK (owner: "এডমিনের সাথে কথার ধরন"; his contact details already live in the shop admin, so NO new bar): _shared/ownerTalk.ts + fb-webhook onMessage. The owner sends his shop's ROSE SUPPORT code (RS-…, MY DETAILS card) once to his Page from his own Messenger → owner_links; after that ROSE answers him like a boss's assistant with today's orders/money, waiting orders and approvals (never changes anything from chat). Anyone else claiming to be the owner stays a customer. Table owner_links (RLS, service writes). fb-webhook NOT redeployed yet — goes live with the Meta permission (Messenger is not live before that).
- Dec 10 2026 15:40 🔒 PC FAST LANE (owner "1/2 ওকে"): src/lib/pcFast.ts, called in pcRoute before the brain. Short clear one-step orders (≤40 letters): open a known app (Chrome, Notepad, Calculator, Word, Excel, PowerPoint, File Explorer, Settings, Paint, Edge), volume up/down/mute, stop/resume ROSE's video, come back — done in ~1 s without AI. Two-job, unknown-app, close/shutdown/delete orders never take this lane. (#1 "start with Windows" was already in the MSIX: StartupTask + hidden near the clock after boot.)
- Dec 10 2026 16:20 🔒 ROSE HOME v3 (owner OK on rose_home_office_hud_mockup + rose_office_real_walk_mockup): AgentOffice v3 — between tasks agents walk like people (water corner at each corridor end, visit a colleague's cabin and sit for a chat, then home; straight lines, turns, stops; a real task wins), ceiling lights, wall picture, water corners; when ROSE gives a job the agent's big orb flashes "NAME · READY" in her colour. Dashboard order: team cards on top → office → one row QUICK TOOLS · RECENT ACTIVITY · SYSTEM STATUS. Menu: all buttons inside ☰ (starts closed; closed shows only ☰ + ROSE); HOME first, CHATS (open · clear · delete) second, then ROSE's main bar. Phone: same look next (owner: "মোবাইলে পিসি দুইটা এক রকম").
- Dec 10 2026 16:30 🔒 AGENT ARRIVES (owner: phone the same as PC, 'লাইটিং হয়ে যেন আসে'): src/components/AgentArrive.tsx on the phone only — a new agent job → her photo in a glowing ring in her colour + NAME + READY · job, 2.6 s, tap to close. The ROSE picture home stays underneath.
- Dec 10 2026 16:45 🔒 CALL AN AGENT (owner, Maya-AI video): src/lib/agentTalk.ts + components/desktop/AgentStage.tsx. 'মিরাকে ডাকো / পাঠাও / সাথে কথা বলব' → PC: intro (LINK SECURE · NAME · ONLINE) then her own screen over the office — LEFT her vitals + skills, CENTRE big orb + voice dots, RIGHT her modules (RUN asks her) + her tasks, only hers; phone: she arrives with light (AgentArrive). Chat answers AS her (agentPersona in clientApi + premium voice prompt); each has her own voice (MIRA Aoede, ARIN Charon, ZAYAN Puck, NAIRA Kore; live voice from the next voice start). 'রোজকে ডাকো' / × ROSE → back. A job order ('মিরাকে বলো … লিখতে') is not a call: only the small flash.
- Dec 10 2026 16:25 🔒 (owner) call words: ROSE only says 'ঠিক আছে, আমি মিরাকে ডেকে দিচ্ছি' (AGENT_CALL_RULE in live/text prompts), the stage opens from the live voice turn too (agentCalled); office: NO idle walks (IDLE_WALKS=false) — they move only for real work; mic gate: learned room floor capped 0.011 (bar ≤ 0.022) so a normal voice passes, no shouting.
- Dec 10 2026 16:35 🔒 (owner screen test) ROSE's own words '…কে ডেকে দিচ্ছি' bring the agent too (agentFromSaid); 'মিরা কে বলো আমাকে / আসতে বলো' = call when no job words; live talk switches to her persona by a note; MIC PRE-ROLL: the last ~0.5 s before the gate opens is sent with the word, so first sounds are no longer cut ('তমি').
- Dec 10 2026 16:40 🔒 (owner) a called agent STAYS and talks herself: during a live voice talk, calling an agent (or ROSE back) restarts the live talk by itself 1.6 s after ROSE's short line, with the agent's own voice + persona — ROSE says nothing more until he calls 'রোজকে ডাকো'; NAIRA → 'জায়ানকে ডাকো' swaps straight to ZAYAN. Calling the same agent again keeps her (no new intro, no restart).
- Dec 10 2026 16:45 🔒 (owner screen: 'জিয়ানরে পাঠাও' and MIRA said 'জায়ান আসছে' but ZAYAN never came): more spellings of the names (জিয়ান, জাহান, যায়ান, মেরা, নাইরে …), the speaking agent's words 'X আসছে / পাঠাচ্ছি' bring X; chat header shows the called agent's name and photo instead of ROSE.
- Dec 10 2026 16:50 🔒 (owner) FULL-SCREEN STAGE on PC and phone: AgentStage is mounted once in App (reads its own tasks), fills the whole screen (chat panel hidden), floating CHAT orb (bottom-right, glows with her voice) → back to home + chat while she stays; 'রোজকে ডাকো' brings ROSE's own full-screen stage too; phone: orb + name + voice dots + her modules/tasks (vitals PC only). Voice dots dance while a reply plays (__roseSpeakUntil).

## 🔒 Dec 10 2026 16:50 — voice never silently off
- Turning the voice talk on always sets REPLY STYLE back from "Text" to "Both" (useTiyaLiveVoice startVoice).
- In voice talk, "words only" changes only with a clear শুধু / কেবল / only (live + premium). Cause of "কোন ভয়েস নাই": a misheard "…ভয়েস…বন্ধ" had turned her voice off, and the PC chat has no style sign.

## 🔒 Dec 10 2026 16:52 — the one who talks says her own name
- agentTop() goes FIRST in every prompt (live, text chat, premium voice) and a FINAL IDENTITY RULE goes last: a called agent says "আমি মিরা…", never "আমি রোজ". "রোজকে ডাকো" switches back to ROSE (agentTalk.ts).

## 🔒 Dec 10 2026 16:57 — WHO TALKS is decided by the AI (no word lists)
- Tool switch_speaker {who: rose|mira|arin|zayan|naira} in live voice, text chat and premium voice (agentTalk.ts). The model understands any wording ("এই রোজ", "তুমি রোজকে ডাকবে?") and calls it; that is the only way the speaker changes. Old regex calls (agentCall in live/pcRoute, agentFromSaid) are no longer used.
- Swap restart waits 2.4 s for the hand-over line and never toggles a running talk OFF.

## 🔒 Dec 10 2026 17:05 — speaker swap inside the same talk
- clientApi LocalLiveSocket.swapSpeaker(): on 'rose-agent-stage' it waits for the hand-over line, closes only the AI line, gets a fresh token (Premium) and reconnects with the new member's voice + identity; mic, speaker and chat stay. She greets him by his saved name. App.tsx no longer switches voice off/on.

## 🔒 Dec 10 2026 17:09 — agent stage v2 + brains
- AgentStage: her big picture in the middle (rings, float), her small pictures orbit with her work names (tap = ask her), soft big picture behind, TEAM row (tap = call that one), left panel adds HOW I THINK. Phone: one scrolling column, same look.
- src/lib/agentBrains/{rose,mira,arin,zayan,naira}.ts — each one's way of thinking, added to her prompt (agentPersona).

## 🔒 Dec 10 2026 17:14 — stage v3 + hearing rule
- Around her: her WORK cards (icon, work, how she does it; tap = ask) instead of small pictures. Left adds MY RULES; right (PC) DONE LATELY + TOOLS I USE; phone keeps MODULES buttons.
- hearingRule.ts: she judges what she heard; broken / other-language words → "ঠিক বুঝিনি, আর একবার বলবে?", TV/others → silent, never invents facts. In live, text chat and premium voice.

## 🔒 Dec 10 2026 17:20 — lanes, who-said-it, work lines, stepped arrival
- agentTalk LANES + laneRule(): ROSE answers everything; MIRA/ARIN/ZAYAN/NAIRA answer only their lane, otherwise "এটা আমার কাজ না, এটা X দেখে, Xকে পাঠাবো?" → on yes switch_speaker. Real data with tools in the same turn, never "চেক করে জানাচ্ছি" and stop.
- Each new assistant chat message carries agent (App updateMessages); chat shows her name + photo (phone ChatScreen, PC DesktopHub).
- workLine(): "⚙️ ARIN · দোকানের আসল তথ্য দেখছে…" in the chat when one of them uses a tool (kept out of the AI's history).
- Stage intro: small ball grows in steps into her big picture (st-grow).

## 🔒 Dec 10 2026 17:25 — barge-in + smart outside the lane
- clientApi gateNoise: while she talks, his voice passes at echo×1.7 (min 0.022) for ~0.25 s; then she stops at once on this side (interrupted + her rest of the turn dropped until the server's interrupted/turnComplete). Hook clears __roseSpeakUntil on interrupted.
- laneRule: lanes limit only business work/data; everyday talk, knowledge, advice, feelings → each one answers herself with real thinking.

## 🔒 Dec 10 2026 17:39 — hand-off note + team log (handoffNote.ts)
- On every speaker swap the new one gets the last 8 lines of the talk (HIM / who spoke) and today's agent_tasks log in her prompt, and continues without asking him to repeat. Free key and Premium alike.

## 🔒 Dec 10 2026 17:45 — live prompt smaller (cost)
- In live voice COMMENT_SAFETY, SPEAKING TO SOMEONE, TEAM_REPORT, PAGE_INBOX, TEAM_IDEAS are read on demand (read_rose_guide topics comment_safety, speak_to_someone, team_work, page_inbox). Text chat / standard voice unchanged. Live core 57.7k → 51.6k letters.

## 🔒 Dec 10 2026 17:48 — ads_report tool (adsIntent.ts)
- Live voice (free key + Premium): the AI calls ads_report itself in any wording (read only). The old word check runs only when the tool was not used that turn. Work line "অ্যাডের আসল রিপোর্ট দেখছে".

## 🔒 Dec 10 2026 17:50 — PC: map + check before done
- see.py map_ (py.ui_map, allowlisted, read only, no password boxes): the whole front window by name grouped by kind with state; pcAgent {"do":"map"}. Ships in ROSE for Windows 1.8.2 (older helper → "do it the old way").
- pcAgent rule CHECK BEFORE DONE: before done she checks the result is really on screen; one other way; else honest stop. Live now.

## 🔒 Dec 10 2026 18:20 — self-healing live talk (clientApi tryHeal / trySwapQuiet)
- Unexpected close (network blip, Google's time limit) → the same talk reconnects in the background (same speaker + voice + hand-off note), max 4 in 3 min; quota/key/policy errors keep the old behaviour. goAway → moves to a fresh talk when she is quiet. Phone + PC, free key + Premium.

## 🔒 Dec 10 2026 18:30 — PC background press + green frame (see.py press, 1.8.2)
- py.ui_press: presses by name through UI Automation only (invoke / toggle / select / expand), never the mouse or keyboard; a green frame flashes around the thing first (also on find / set). Password / bank refused; danger words need YES. pcAgent {"do":"press"} preferred over click when the name is known.

## 🔒 Dec 10 2026 18:35 — learn from his corrections (learnRule.ts)
- After a correction she fixes it, then asks "এখন থেকে এভাবেই করবো — মনে রাখবো?"; only on yes → brain_remember "RULE: …" (preference, importance 5), which comes back in every prompt for all five. Live, text chat, premium voice.

## 🔒 Dec 10 2026 18:50 — end_talk tool (quietMode.ts)
- The AI understands "রেখে দাও / কেটে দাও / পরে কথা বলবো / বাই…" and calls end_talk → QUIET MODE (voice off, only the on-device "রোজ" listener). Waking keeps the one who was talking (talkAgent) — she answers. Other names as wake words need new wake models (tools/wakeword).

## 🔒 Dec 10 2026 18:55 — proactive audio + affective dialog (clientApi liveExtras)
- Live setup gets proactivity.proactiveAudio (setup level) and generationConfig.enableAffectiveDialog — both verified accepted by Google on Dec 10 (live-probe). If a server refuses them, the device turns them off (localStorage rose_live_extras_off=1) and connects without.

## 🔒 Dec 10 2026 19:15 — PC live prompt: phone-only rules on demand
- OWNER_PHONE_RULES (roseFiles/ownerPhoneRules.ts, moved as-is): in the PC app's live voice read on demand (topic phone_control); phone app, text chat and standard voice unchanged. PC live 51.6k → 43.2k letters.

## 🔒 Dec 10 2026 19:28 — business address on the site = trade license (Meta verification)
- roseContact.address + legalName MY ROSE BD; footer shows "MY ROSE BD" over the address; the five policy pages' last line: MY ROSE BD · ROSE · MD YOUSUF KHAN · House 31/2, Dakshin Janatabag, Rais Nagar, Ward 60, Kadamtali, Dhaka 1236 · +8801719188777 (was the Moghbazar ID address). Same as the Meta portfolio.

## 🔒 Dec 10 2026 19:40 — SHOP SHOWCASE (shopShow.ts + ShopShowcase.tsx)
- show_shops tool (live, text, premium): start / next / prev / goto <name or kind> / visit / use_design (/start?d=key) / close — the AI decides by meaning. Big card with the real photo, name, kind, link, VISIT · PREV · NEXT · USE THIS DESIGN; the one talking on the left; 13 shops on the right (phone: a row under). Mockup shops-mockup.png.

## 🔒 Dec 10 2026 19:50 — PC: FREE WORD CLICK (py.ocr_find, pyhelper 1.2.1)
- screen.find_text / best_span: Windows OCR (offline) gives each word's box; the named word is found and ROSE.exe click_xy presses it. pcVision.clickByLooking + mouseByLooking (right-click, hover, drag) try this FIRST (wordSpot) (no AI, no key), then the AI look. Send / Delete / Pay … never go this way. Tests: tests/test_ocr.py.

## 🔒 Dec 10 2026 19:55 — PC FAST LANE + screen light / charge / desktop / screenshot (pcFast.ts)
- "স্ক্রিনের আলো বাড়াও/কমাও", "চার্জ কত আছে" (not phone), "ডেস্কটপ দেখাও", "স্ক্রিনশট নাও" go straight to ROSE.exe (brightness, battery, desktop, screenshot) with no AI step. Lock / sleep stay out (they ask YES).

## 🔒 Dec 10 2026 21:32 — live voice: proactive audio + affective dialog OFF (owner: no reply, voice keeps changing); TV guard reverted
- liveExtrasOn() returns false: the model always answers him and keeps one steady voice. The TV guard (21:25) was reverted at once.

## 🔒 Dec 11 2026 08:50 — LIVE MIC: audio-thread tap + no-duplicate word start (owner: phone hears him wrong, has to repeat)
- His chat log 08:22–08:24 showed Gemini getting broken sound ("বর বর ব বো…", Italian, Cyrillic). Two causes fixed:
  1. micTap.ts: the mic is read by an AudioWorklet (audio thread), not a ScriptProcessor on the busy main thread — no lost pieces on phones while the screen animates. ScriptProcessor stays as fallback.
  2. gateNoise look-ahead: a quiet frame is held one step (sent as sound if the next frame opens the gate, else as silence). The old pre-roll sent those frames twice (silence, then sound) and put the stream out of step at every word start.

## 🔒 Dec 11 2026 08:55 — heard-text language: inputAudioTranscription.languageCodes ['bn-BD','en-US'] (clientApi.ts txConfig)
- Gemini Live understood him, but the "what he said" text came in random languages (known Live API issue). Probe Dec 11: gemini-3.8-live and the 2.5 native-audio model both accept languageCodes. If a model ever refuses, rose_tx_lang_off turns it off by itself.

## 🔒 Dec 11 2026 09:10 — /demos App-Store style shop blocks (public/demos/index.html; owner OK on shop-page-mockup-pc/phone.png)
- Each of the 13 demo shops: icon + name + OPEN DEMO / PHONE + PC / USE THIS DESIGN, a facts row (1 min · COD·bKash · 15 days · Courier · বাংলা·EN), feature chips, then 5 tall phone screens drawn from the shop's own data in stores.js (home, product, checkout, receipt, admin), side-scroll with › on PC. Screens open the demo / demo admin. Trial text fixed 10 → 15 days (TRIAL_DAYS = 15).

## 🔒 Dec 11 2026 09:20 — homepage: tall demo-shop phones up top, wide banners down (owner screenshots)
- ShopPhoneRail.tsx: 13 tall phone screens (from public/demos/stores.js: colour, banner, categories, products) with OPEN · ADMIN, side-scroll, right under the quick facts in HomeDoors.tsx (replaces the running banner row there).
- The running wide banner row (/banners/demo-*.jpg) moved down into WEBSITE BUILDER in Landing.tsx, replacing the old square photo cards.

## 🔒 Dec 11 2026 09:45 — NEW HOMEPAGE (owner OK on homepage-mockup.png, "ইন্টারন্যাশনাল ভাবে গোছাও")
- HomeV2.tsx: hero (Your business, run by AI. In Bangla. + Start free · 15 days, two shop phones, order + Order Shield bubbles), numbers, TWO POWERS (ROSE AI / Online Shop), TEMPLATES (ShopPhoneRail, 13 tall phones), HOW IT WORKS (3), INSIDE THE ADMIN (6 real screens). Then Pricing, Download, FAQ, CTA, footer (same 1200 px width, one dark style).
- Nav: ROSE AI · Online Shop · Templates · Pricing · Download · FAQ; ☰ also lists own pages /videos, /reviews, /community, /developers, /demos, /rose-support (Landing shows those sections alone on those paths).
- Removed from the home: old two doors (HomeDoors.tsx kept, unused), FEATURES, MODES, TAGLINE, old WEBSITE BUILDER block, DEVELOPERS card.

## 🔒 Dec 11 2026 09:31 — FOOTER REDESIGN (owner OK on footer-mockup-pc/phone.png)
- SiteFooter.tsx: gradient "Start your shop in 1 minute" band over the footer edge; 5 columns (brand + social · PRODUCT · ECOMMERCE 7 SEO pages · POLICIES · CONTACT + Plans & prices button that opens StorePlansTable below, also opens on /#plans); bottom row © · bKash/Nagad/Rocket · SSL. Same 1200 px width as the homepage.
- ShopPhoneRail: ‹ › arrows for laptop users, scrollbar line hidden.

## 🔒 Dec 11 2026 09:45 — OFFLINE ROSE (owner: "কোন বাটন অতিরিক্ত দেওয়ার দরকার নাই যেন কাজ করে")
- src/lib/offlineAi.ts: when Gemini and Groq both fail (no internet, quota, no key) chat answers come from Ollama on this PC; reply ends "(অফলাইন ROSE · এই পিসির AI)". No switch, no button. Text only; voice stays Gemini.
- Way 1 Python helper py.local_ai (desktop/pyhelper/rose_py/local_ai.py, helper 1.2.2, fixed 127.0.0.1:11434 only, tests pass) — ships with the next ROSE for Windows build.
- Way 2 direct fetch to 127.0.0.1:11434 (needs OLLAMA_ORIGINS to allow myrosebd.com). Nothing found → retries after 2 min.

## 🔒 Dec 11 2026 10:40 — phone floating ball colour (ROSE 41)
- App.tsx voiceLevel effect also sends TiyaNative.voiceAgent(talkAgent()||'rose') when the talker changes → Android ball colour + her arrival on the empty screen. Older APKs: ignored.

## 🔒 Dec 11 2026 10:50 — PC bubble = phone ball (owner: "পিসি মোবাইল সেম টু সেম")
- public/pc-bubble.html: the round ROSE photo bubble → the same ball as inside ROSE / ROSE 41 phone (ring + turning light dots, 84 px), colour of whoever talks (reads localStorage rose_talk_agent, same origin, storage event + 1 s check); a new talker arrives above the ball: photo grows in a glowing ring + NAME + ● ONLINE, 3.2 s. Drag / tap unchanged. Live from the website (no MSIX needed).
- 🔒 Dec 11 2026 11:30 (owner phone test: MIRA here, "এই রোজ কেমন আছো" → she said "মিরাকে ডেকে দিচ্ছি"): agentPersona adds WHO HE IS TALKING TO — addressing another member by name (even a greeting) = switch_speaker to her; asking for the one already talking = "আমি তো আছি", no tool; never "নিজেকে ডেকে দিচ্ছি", never copy old hand-over lines.

## 🔒🔒 Dec 11 2026 11:35 — OWNER CONFIRMED ON HIS PHONE ("খুব সুন্দর কাজ করে … ব্লক করে ফেল"): DO NOT CHANGE
- ROSE 41 floating ball (BallView, colour of the talker), agent arrival on the empty phone screen (ArriveView), PC bubble = same ball (pc-bubble.html), App.tsx voiceAgent, and the WHO HE IS TALKING TO rule in agentPersona. Change only when the owner asks.

## 🔒 Dec 11 2026 11:55 — COURIER DAY BOOK (owner: "আজকে কয়টা কুরিয়ার… কালকে কোনগুলো… রাতে যা এসেছে")
- DB: store_orders.courier_sent_at + trigger trg_store_orders_courier_sent (set when a tracking code first appears, any path: ROSE, admin, store-courier). Old rows back-filled from updated_at.
- shopTool.ts action courier_day (read only, Dhaka days): sent today / yesterday, last send time, to-send-now split by older / last night after the last send / today, not confirmed yet. ARIN brain rule 6.
- 🔒 Dec 11 2026 12:05: shopTool actions incomplete (store_checkout_drafts minus buyers who ordered later, 14 d), edit_order (address/district/upazila/phone/name/note/discount/delivery, total recomputed, not after courier, YES first), send_courier_all (confirmed/packed without tracking, ≤40: list + buyer checks 5 at a time + risky named → YES (+skip) → Steadfast 4 at a time, failures reported). ARIN brain 7–8.
- 🔒 Dec 11 2026 12:25: shopTool order_report (courier_day + incomplete + payments + delivery_status + today's orders/sales in one), delivery_status (store-courier sync then on the way / delivered 7 d / returned), payments (read only: online orders whose money has not come / partial, SMS money with no order; matching stays automatic), customer_sms (exact text + YES → new edge function store-customer-sms: owner/manager only via _shield_boss, only this shop's buyers or checkout starters, ≤320 letters, ≤40 numbers, shop's own SMS account). send_courier now offers SMS first. ARIN brain 9.

## 🔒 Dec 11 2026 12:35 — TEAM SMARTER, inside their lanes (owner: "আরো ইন্টেলিজেন্ট … বাইন্ডিং-এর ভিতর")
- src/lib/agentBrains/method.ts WORK_METHOD (understand → plan small → act with real tools → check before speaking → YES for changes → learn from corrections via brain_remember "শিক্ষা (name)" → speak like a person). Added after every member's brain in agentPersona (ROSE too); lanes unchanged.
- Brains grown: ROSE (split big jobs, NAIRA checks numbers/texts, 3 most important first), MIRA (shop brain first, one next step, SMS text ready), ZAYAN (build on what worked, ready-to-make idea), NAIRA (checks orders/money with order_report/payments/delivery_status, cost in Taka), ARIN (courier day, orders, SMS, payments).

## 🔒 Dec 11 2026 12:45 — ROSE LEARNS HIS VOICE (owner OK: "মোবাইলে হালকা, পিসিতে বড়")
- src/lib/voicePrint.ts: tool learn_my_voice (live voice; any wording, also "ভুলে যাও") → ~20 s of his talk → voice print (band shape + pitch) saved only on this device (localStorage rose_voiceprint_v1). Phone LIGHT (16 bands, every 2nd block keeps the last decision); PC app FULL (32 bands, 2× windows, bands weighted by his steadiness, stricter bars).
- clientApi.gateNoise: with a print, a loud block that is clearly not him (other band shape, or a clearly other pitch over the last blocks — most TV, women/children for a man) is sent as silence and closes the gate; not sure = passes as before; once recognised his sentence stays open 3 s; his quiet/far voice is lifted up to ×2.2. No print = nothing changed.
- Next (needs the owner's YES + MSIX): a real neural speaker model in the PC Python helper.

## 🔒 Dec 11 2026 14:30 — BANGLA NAMES + BRIGHTER ARRIVAL (owner OK agent-name-mockup.png: "আগের কোন কিছু যেন পরিবর্তন না হয়")
- Bangla name small beside each member's name (agents.ts nameBn): AgentArrive, AgentStage (intro, big picture, team strip), ShopShowcase, DesktopHub team cards, AgentOffice cabin tags, PC bubble arrival, phone ArriveView (ROSE 43). Arrival light brighter (white core + double glow) in AgentArrive, AgentStage intro, PC bubble, ArriveView. Nothing else changed.
- 🔒 Dec 11 2026 14:50 (owner, phone: after "আমার কণ্ঠ শেখো" MIRA did not hear him / call ARIN failed): on the PHONE the voice print NEVER blocks (it only recognises him to lift a far voice); blocking stays on the PC app only. Website side, no APK needed.
- 🔒 Dec 11 2026 14:52 (owner, PC: "চিল্লাইতাছি, আমার কথা নিচ্ছে না"): voice-print blocking OFF on PC too — nothing is ever blocked; only the far-voice lift remains. A real speaker model comes later with the owner's YES.
- 🔒 Dec 11 2026 16:55 (owner phone screen: garbled words after MIRA came): far-voice lift OFF. The voice print now changes NOTHING in what is sent (only saved for a later real speaker model). The gate is exactly as before Dec 11.

## 🔒 Voice check-up (Dec 11 2026 20:20) — src/lib/voiceDiag.ts
While the live voice is on, every 15 s one line of numbers (mic blocks, passed/silenced by the gate, loudness, bar, what Gemini heard, closes, errors, worklet/script, sample rate, model) goes to system_logs (source voice_diag; admin-only RLS). Read only; the gate and mic are unchanged. Hooks: clientApi.gateNoise wrapper, emit, onClose; micTap setup.
## 🔒 Mic tap zero-guard (Dec 11 2026 20:25) — src/lib/micTap.ts
PC check-up showed the AudioWorklet giving pure zeros (maxRms 0, 176 blocks). If the worklet's first ~3 s are all exact zeros, it is dropped and the ScriptProcessor takes over. Phone with a working worklet is unchanged.
## 🔒 Silent-mic reopen (Dec 11 2026 21:25) — src/hooks/useTiyaLiveVoice.ts
PC check-up: the mic stream gave pure zeros (worklet and ScriptProcessor). If the first ~3 s are all exact zeros, the mic is reopened once with plain echoCancellation:true (system "all" echo cancel can mute the mic on new Edge WebView2). A working mic is never touched.
## 🔒 PC echo bar (Dec 11 2026 21:30) — src/lib/clientApi.ts gateNoise
Check-up: on PC her voice from the speaker came back into the mic up to 0.39 and cut her mid-sentence. On PC only, talking over her needs echo×2.6 (min 0.05) for ~0.45 s. Phone unchanged. Barge-ins are counted in voice_diag.
## 🔒 Real 404 for wrong addresses (Dec 11 2026 23:20) — api/spa.js + vercel.json
Known pages on www (/, /app…, /start…, /developers…, /rose-support…, /demo-admin…, /videos, /reviews, /community, /beta, SEO pages, shops, files) go straight to their files as before. Any other address on www goes to api/spa.js: people still see the normal ROSE site, Google gets 404 + noindex (no more soft 404). A new website page must be added to the known list in vercel.json.
## 🔒 Real 404 for shops too (Dec 11 2026 23:35) — api/shop.js
Every customer shop (name.myrosebd.com, own domain, /shop/<slug>): "/" stays 200. A wrong path, a deleted product link (?p=…), or a shop that does not exist → 404 + noindex for Google; people still see the shop. Shop pages live after "#", so nothing real changes.
## 🔒 ROSE's own courier record (Dec 12 2026 00:15) — supabase/functions/_shared/courierCheck.ts
Owner: BD Courier is limited (~80/day), so ROSE checks each courier with its own merchant account, one courier at a time. Pathao: secrets PATHAO_MERCHANT_EMAIL + PATHAO_MERCHANT_PASSWORD (set by the owner in Supabase only). shield-lookup (CHECK A CUSTOMER) shows a Pathao line from it; BD Courier fills the other couriers. store-shield (checkout score) adds it too, with a 3.5 s cap — deploy store-shield only after the Pathao check is tested live. No secret = skipped, errors = skipped.

## Pathao rating in Order Shield (Dec 12 2026, owner) — LOCKED
- Pathao's merchant check gives a customer RATING (new / excellent / good / moderate / risky / fraud), not counts.
- CHECK A CUSTOMER shows it as a coloured tag on the Pathao line; FRAUD/RISKY also goes in the red warning line.
- Checkout score (store-shield, now deployed) turns the rating into a small stand-in record; never slows checkout (3.5 s cap).
- If BD Courier gives Pathao numbers, the Pathao line keeps those numbers. pathao-probe test function retired.

## Trial text 15 days everywhere (Dec 12 2026, owner) — LOCKED
- Banner public/banners/trial.jpg now "15 DAYS FREE / ১৫ দিন সম্পূর্ণ ফ্রি"; ROSE's knowledge file, terms, refund page and the FB caption example say 15 days (TRIAL_DAYS = 15).

## 301 redirects — one address per shop and product (Dec 12 2026, owner SEO "4") — LOCKED
- api/shop.js: name-link → own domain (when ready), www/shop/<slug> → <slug>.myrosebd.com, ?p=<id> → product name-link; 301, other query kept.
- tiya-ai.vercel.app answers X-Robots-Tag noindex (not redirected: logins use it). myrosebd.com → www and www.<domain> → <domain> are 308 in Vercel.

## Faster shop pages (Dec 12 2026, owner SEO "5") — LOCKED
- api/_store.js loadShopFull: shop + categories + products in ONE database trip (embedded select); old 2-trip way stays as fallback.
- api/shop.js: page design and shop rows fetched at the same time; the short shop record comes from the same answer (no second query).
- The design file (public/demos/store.html) ships inside the shop function (vercel.json functions.includeFiles) and is read from disk; fetch is the fallback.

## Small copy of every shop photo (Dec 12 2026, owner) — LOCKED
- src/lib/shopThumbs.ts: every uploaded shop photo (max ≥ 800 px) also gets name-s.webp (480 px, WebP 0.8); older photos get theirs in the background when the shop admin is opened (60 at a time).
- Shop pages (store-app.js pic(), api/shop.js first cards) show the small copy; missing → big photo → emoji. Product page/zoom keep the big photo.
- Big photo aim lowered to 160 KB (quality never below 0.68, 1200 px).

## List pages for Google — pagination (Dec 12 2026, owner SEO "6") — LOCKED
- Shop ?page=2,3… = 24 products each (home = page 1): own title "– Page n", canonical, rel prev/next, card links to each product (?p=), Previous/Next links; ?page=1 → 301 home; wrong page → 404.
- Home first cards are real product links; hidden product list for Google is links too. store-sitemap.xml lists the pages.
- The app opens ALL PRODUCTS for a ?page= address. What visitors see otherwise is unchanged.

## Photo descriptions for Google — alt-text (Dec 12 2026, owner SEO "7") — LOCKED
- Shop pages: product photos = product name (gallery "name – photo n"), category/sub-category pictures = category name, banners = banner title, offer pictures = product name, logo = "<shop> logo", review photos = "Customer photo".

## GOOGLE REPORT, tidy 4 parts (Dec 12 2026, owner OK google-report-mockup-3, SEO "8") — LOCKED
- GoogleReportBox.tsx: ON GOOGLE (seen · clicks · CTR · position) · PEOPLE SEARCHED (bars) · IN YOUR SHOP (rpc store_google_visits) · PAGES THEY OPENED (GOOD / pink FIX ›).
- FIX on a product page sets sessionStorage rose_open_product → PRODUCTS opens that product; home/other pages → DESIGN.
- GOOGLE READY (with the GBP OPEN button) and GOOGLE SEARCH below are unchanged.
- store-app.js logs the first page after ?p= / ?page= set it (setTimeout), so Google landings count on the right page.

## Back goes to where you came from (Dec 12 2026, owner) — LOCKED
- StorePanel (every shop admin, demo admin, admin inside ROSE): each bar remembers the bar it was opened from; ‹ BACK shows that bar's name and goes there (phone back button too, via history entries); from the first bar it goes to the admin home as before.

## One back rule for the whole app (Dec 12 2026, owner) — LOCKED
- src/lib/backStack.ts: useBackHandler(active, onBack, prio). Phone back (Android app / phone browser) and browser back run the deepest open screen's back; only ROSE home leaves the app.
- App.tsx (prio 0): notifications → motivation → admin screen → handleNavigateBack (sub-page → page → menu → before). StorePanel (prio 10): bar → the bar it came from (‹ BACK shows its name).
- (Dec 12 2026, owner check on PC) Admin pages: Back goes to the admin page you came from (AdminScreen view history, onViewBack keeps the left menu light in step); only the first admin page leaves the admin.
- PC: a ROSE page's Back returns to the PC place it was opened from (office home, PC, admin…), not 01 ABOUT. PC / WRITER / TEAM pages got ‹ BACK. PC page titles use the menu numbers 4.1 … 4.6.
- (Dec 12 2026 admin check) Motivation's Back returns to the admin page it came from. Admin dashboard title has no number (1.1 is Income). Old "04 PLANS & PRICES › 4.2" pointers now say 2.3 SIGN-UPS, PLANS & ACCESS / 3.2 AI CREDIT PACKAGES / 4.2 SITE SWITCHES.
- Page titles show the name only (SettingsShell strips the number; PC titles too) — menu numbers differ by user type.
- POLICIES opens inside ROSE (settings page 'policies', iframe /policies.html) with Back.
- myrosebd.com visit counting (site_visit_log) and beta download log now really run (.then) — before, nothing was ever saved, so 7.3 Analysis showed 0.

## Delivery charges in Google results + faster search-engine pings (Dec 12 2026, owner "3 আর 4") — LOCKED
- api/_product_seo.js shipReturn(s): each product (and the shop's offers) carries the shop's DELIVERY & COURIER charges as OfferShippingDetails (BD = outside-Dhaka rate, Dhaka = inside rate). Return policy only when the shop set policies.return_days (or returns=false) — never guessed.
- seo-ping (IndexNow → Bing, ChatGPT search, Yandex…) now every 10 min, and also sends products just turned OFF, shops whose details changed, and the ?page= list pages.

## 🔒 Return rule — Dec 12 2026 (owner OK, return-mockup)
- src/components/workspace/ReturnRule.tsx (own file): DEMO_RETURN Bangla template, ShopReturnBox (05 DELIVERY & COURIER › RETURN RULE · ALL PRODUCTS: No return / 3 / 7 / 14 + policy text), ProductReturnPick (PRODUCTS › edit › RETURN · ফেরত).
- DB: store_products.return_days (null = shop rule, 0 = no return); stores.policies.return_days + .return.
- StorePolicies.save keeps non-text keys (return_days).
- Storefront store-app.js: retOf/retLine — green line near ORDER buttons, Return row tag + full text, checkout line (shortest window), default return page text from the rule. CSS .retl/.rtag in store.html.
- SEO: _product_seo.js shipReturn(s, p) — product rule over shop rule (0 = MerchantReturnNotPermitted).
- ROSE knowledge: src/utils/roseFiles/returnRule.ts.
- Dec 12 2026 11:47 (owner): typed days box (1–90) on shop + product; product's own return text (store_products.return_note, prefilled, null = shop text) shown in that product's Return row.

## 🔒 Rewards — Dec 12 2026 (owner OK, rewards-mockup)
- Admin: src/components/workspace/RewardsBox.tsx (OFFERS & COUPONS › REWARDS tab). COUPONS list hides review/refer coupons.
- Storefront: public/demos/rewards.js (window.__roseRw: catchRef, reviewHint, afterReview, trackCards, accountBox); hooks in store-app.js.
- DB (migration store_rewards): stores.rewards, store_coupons.phone/ref_order/ref_code, store_referrers, _reward_coupon, _review_reward (inside add_store_review + add_store_review_order), store_my_rewards, a_reward_guard (phone-bound + refer first-order/not-own), zz_reward_delivered (giver coupon), rewards_sync, store_rewards_report; store_public_coupons hides reward coupons.
- ROSE knowledge: src/utils/roseFiles/rewards.ts.

## 🔒 Admin shop reports + spoken name — Dec 12 2026
- src/lib/shopTool.ts: admin without an own shop → args.shop picks a shop; reports with no shop run for every live shop (one block each); changes ask which shop.
- src/utils/spokenName.ts: "YOUSUF" → "ইউসুফ" in the agent hello (App.tsx, clientApi.ts, AgentStage.tsx).
- src/lib/pcBrain.ts (Dec 12 2026): admin_go/admin_tour only when he names the admin or says open/show; order questions go to ROSE's answer (shop tool).

## 🔒 Personal / Student menu + Business only by admin — Dec 12 2026 (owner)
- business_access = the admin's on/off switch (default ON) — it never makes a user Business. Business = admin, account_mode business, or a shop (App.tsx showBusiness, bizAccess.ts).
- RoseNav.tsx: non-Business users get no MY ROSE SHOP / MY WEBSITE; ROSE bars in one list; SUPPORT · POLICY · PLAN.
- SettingsHub.tsx: the Gmail card is at the very bottom (after the update card), for everyone.
- DB: set_account_mode + protect_profile — Personal/Student → Business only via admin_set_account_mode (shop owners/staff still switch); birth year never changes; under-18 never Business.
- App.tsx (Dec 12 2026): SENT_ONCE — the same message/call runs once in 3 min; home/back words never count as a yes for a waiting message.

## 🔒 MY ROSE BD bills (invoices) — Dec 12 2026 (owner OK, invoice-A4-mockup) — ADMIN ONLY
- DB: admin_invoices (+ seq, token), _make_invoice, triggers on app_yearly_payments / payment_requests / store_payment_requests (approved) and premium_payments, admin_create_invoice, invoice_by_token, admin_invoices_to_ask.
- A4 page: api/invoice.js at /i/<token> (vercel.json rewrite), QR via npm qrcode, print = PDF.
- Mail: edge function admin-invoice (Brevo, roseMail design).
- UI: src/components/admin/AdminBills.tsx (Money › 1.5 Bills), AdminBillAsk.tsx (30-min ask, mounted in App for admins).
- ROSE knowledge: src/utils/roseFiles/bills.ts.
- src/lib/billTool.ts (Dec 12 2026): shop_control bill_make/show/send/list — admin only; asks every fact (method never guessed); send only after his yes.
- 🔒 Dec 12 2026 21:21 — Personal/Student Facebook replies by voice (owner: "খুব সুন্দরভাবে করছে … লক করো"): replyChain.ts (open comments → reply all by itself, one comment job at a time, own post retried as mine), commentPrep.ts (the ID / Page he names is entered first; "একদিন আগের ভিডিও" found by age; end line "তোমার রিপ্লাই কমেন্টগুলো শেষ হয়ে গেছে… এখন কী করবো?"), jobInterrupt.ts (only a short call stops a job). Business stays a separate system (bizCommentReply.ts, notifications).
- 🔒 Dec 12 2026 21:56 — HOW TO SET UP bar (Personal/Student only, after APP UPDATE): opens https://youtube.com/shorts/E1upGrDT5l0 (lib/howToVideo.ts).
- 🔒 Dec 12 2026 22:09 — HOW TO SET UP page (HowToSetupPage.tsx): why-watch note + YouTube buttons from tutorial_videos (audience setup/all/mode); Admin › Tutorial videos SHOW TO has PERSONAL + STUDENT (HOW TO SET UP). Nearest-video offer: no exact age → ROSE says the nearest video and its date, waits; his yes opens those comments and replies (commentPrep.ts offer*).
- Dec 13 2026 (owner: "একটা একটা করে কর"): product page star rating for Google — api/_product_rating.js (own file) reads only the shop's real approved reviews for that product (store_reviews, approved = true) and adds AggregateRating + up to 5 Review to the Product schema (api/_product_seo.js `extra`, api/shop.js one line). No reviews → nothing added; database slow (>1.2 s) or failing → page goes out without it. LOCKED.
- Dec 13 2026 (owner: customers send voice; customer replies = MIRA's lane): MIRA VOICE — supabase/functions/_shared/miraVoice.ts (own file). Messenger voice message → hearVoice() (Gemini listens, Bangla in Bangla letters) → MIRA answers it like a text message from the shop's real data; the inbox shows "🎤 <words>"; the text answer goes first, then the same answer as a female Bangla voice note (sendVoiceDm) only when the customer spoke. fb-webhook: 3 small wiring edits. BUILT, NOT DEPLOYED — goes live together with Messenger after Meta permission and the owner's YES. Lock after the first real test.
- Dec 13 2026 (owner OK "2"; checking = NAIRA's lane): NAIRA CHECK — supabase/functions/naira-check (own function, deployed v1, verify_jwt off; cron 'naira-check-daily' 22:17 UTC = 04:17 Dhaka). Every day NAIRA reads the shop chat answers customers got (rose_chat, sender rose, since the last check) and checks each against the shop's real data (prices, old prices, stock, options, delivery, return rule, payment, contact) → ok / wrong / unsure + the true fact; saved in naira_checks (owner can read own); owner gets ONE notification only when something is wrong. Never changes a price, the chat or writes to customers. First test (iyabd, 14 days): 18 answers, 3 wrong (hoodie price said 600, true 670), 3 unsure (showroom). LOCKED.
- Dec 13 2026 (owner: "দাম পরিবর্তন করলে যেন অটোমেটিক আপডেট হয়ে যায়"): SHOP BRAIN AUTO REFRESH — trigger store_products_brain_stale (price, old price, stock, name, on/off, new or deleted product) marks that shop's store_brain stale; cron 'shop-brain-refresh' every 10 min calls the existing shop-brain {all:true} only when a stale brain exists, so the brain is rebuilt within ~10 min. The shop chat already reads live prices on every message. Tested on iyabd (marked → rebuilt 03:40 UTC). LOCKED.
- Dec 13 2026 (owner PC test: "আমার তথ্য দিয়ে সিভি তৈরি করো" → twice "পারিনি"; ROSE said she only knew his name): pcDocs.ts now writes with src/lib/longThink.ts (own file — the same key chain with 45 s, think() skips any model slower than 4 s, so a whole CV always failed) and a CV / biodata / "আমার তথ্য" document gets ROSE's notes about him (brainContext). voiceMemory.ts: "আমার নামে একটা সিভি তৈরি কর" is no longer saved as a FAMILY fact (word after আমার must end there; commands ending কর/বল/লেখো/বানাও/তৈরি কর are skipped; family only for the whole word মা/বাবা…, "আমার" holds মা); "আমি একজন …" (his profession) is now saved. LOCKED.
- Dec 13 2026 (owner PC test: "স্ক্রিন পড়া গেল না (gemini-2.5-flash: 404 no longer available to new users)"): geminiRest.ts pickChatModels — the names put first are now gemini-3.5-flash, flash-latest, 3.8-flash, 3.5-flash-lite, flash-lite-latest; any gemini-1.x/2.x from the key's own list goes to the very end. agentSkills.ts BEST also tries gemini-3.8-flash. Same Gemini key, nothing new to set. LOCKED.
- Dec 13 2026: longThink.ts — Groq for long writing with 8000 tokens + JSON (groqChat stops at 700 → a CV came back half), and an answer is used only when it is a full document. Tested on his PC: CV made and opened in Word. LOCKED.
- Dec 13 2026 (owner PC test: free key at today's limit → "স্ক্রিন পড়া গেল না (429)"): pcVision.ts askPicture — his own Gemini key first, then ROSE's server look (rose-vision, admin keys, ROSE Premium) so reading / finding on the screen keeps working; readByLooking no longer stops early when there is no own key. LOCKED.
- Dec 13 2026 (owner OK, mockup pc-work-strip-mockup): PC WORK BAR — src/lib/pcWorkBar.ts (own file) + public/pc-strip.html + public/pc-frame.html + ROSE for Windows 1.8.4 (main.rs: windows "strip" top centre and "frame" full screen click-through, commands work_bar / work_stop; build.rs; capabilities). runPcAgent shows the bar at the start, each step on it, hides it at the end; STOP or a short "রোজ / থামো" (jobInterrupt.ts) stops the job before its next step. Older Windows app = no bar, nothing breaks. Package ROSE-1.8.4.0.msixbundle (windows-build branch, E:\ROSE Studio\Microsoft Store). Lock after the first test on his PC.
- Dec 13 2026 (Google review rule 24 Jul 2026 — no undisclosed incentivized reviews in markup): api/_product_rating.js gives NO stars for a shop whose review coupon (rewards.review.on) is on, until rewarded reviews are marked as such on the page. shop.js passes s.rewards. LOCKED.
- Dec 13 2026 (owner "2", Google merchant listing additions Jul 2026): api/_product_extra.js (own file) — product schema gets "category" (the shop's own category name) and, only when old_price > price, the old price as StrikethroughPrice (Google can show the sale). No sale end date (shops don't set one; nothing guessed). _product_seo.js productHead(…, extra, offerMore); shop.js one line. LOCKED.
- Dec 13 2026 (owner: price changes must update everywhere by themselves): _product_seo.js — a price written inside a product's saved description ("Price 700 Tk", "দাম ৭০০ টাকা") always shows today's price in Google's description and schema (Bangla digits stay Bangla). LOCKED.
- Dec 13 2026 (owner "1", Google Shopping free listings — Bangladesh/BDT supported): /google-products.xml on every shop address = Merchant Center product feed (api/_google_feed.js, own file; served by api/sitemap.js because the Vercel plan allows no new function; vercel.json rewrite → /api/sitemap?feed=google). id = SKU or id, title, description, link (?p=), image + up to 9 more, in/out of stock, price (old price) + sale_price, brand, condition new, identifier_exists no, product_type = shop category. Products without photo or price are left out. Tested: iyabd.com 13 products. LOCKED.
- Dec 13 2026 (owner OK 12:05, mockup naira_daily_tips_shop_dashboard_mockup): NAIRA · TODAY'S TIPS card on the shop Dashboard, right under the 4 coloured cards (src/components/workspace/NairaTips.tsx, 2-line wiring in StorePanel.tsx AdminDashboard). Supabase rpc shop_naira_tips(p_store) (owner/staff/admin only, read-only): products opened by 15+ people in 14 days with no order, NAIRA "unsure" chat questions (→ COMPANY INFO), NAIRA "wrong" answers (→ Live chat). No stock tips (Low stock alert already there). No new menu bar. LOCKED.
- Dec 13 2026 (owner OK 12:15, mockups admin-banners-mockup.png + referral_promo_code_start_and_admin_mockup): ALL SHOPS BANNER now 4 MY ROSE BD banners (public/banners/mrb-designs|mrb-lifetime|mrb-rose-team|mrb-refer.jpg; old 13 demo/feature rows set inactive, not deleted). REFER & EARN: code = shop slug in capitals; optional "Promo code" in /start shop fields (StartStorePage.tsx, ?ref= works, kept across Google login) → stores.ref_by; shop_referrals table; 5% coins on the new shop's FIRST approved paid plan (trigger on store_payment_requests); ShopReferralCard on the PLAN page, ShopReferralLines under the Gmail in Admin support shop page (src/components/workspace/ShopReferral.tsx). Coin redemption on renewal: next step. LOCKED.
- Dec 13 2026 (owner OK 12:15, mockup admin_products_row_edit_delete_mockup): shop admin pages fill the whole PC screen (AdminFrame children no longer max 1200 px). Products list: EDIT (with its name) right after ON on the left of the action column, DELETE red with its name on PC (🗑 on phones). Same in demo, customers' admin and ROSE (one StorePanel). LOCKED.
- Dec 13 2026 12:36 (owner OK): REFER & EARN discount rule — friends counted (paid plan) since the last used discount: 1-2 = 10%, 3-4 = 15%, 5+ = 50%, taken only when the referrer pays a 12-month plan (not 1/3/6/9 months, not lifetime). Server: ref_discount_for + submit_store_payment (amount already reduced, ref_pct stored); on approval the counted friends are marked used and counting starts again. UI: MyPlans.tsx WebsitePlanBox + StorePanel plan box show the -% only on 12 months; banner mrb-refer-6.jpg. LOCKED.
- Dec 13 2026 (owner OK 12:41, mockup product_page_questions_mockup, "no extra buttons"): PRODUCT QUESTIONS on every product page under Description, above Reviews (public/demos/pfaq.js, one call in store-app.js, script tag in store.html). Up to 4 questions built at view time only from real shop data: delivery days+charge, size/options, return rule, payment methods. Tap a question to open it. No admin button. LOCKED.
- Dec 13 2026 (owner OK 12:51, mockup verified_shop_badge_mockup): VERIFIED SHOP (12:55: only shops running 6+ months may apply; before that COMPANY INFO shows the days left). No new bar. Owner: COMPANY INFO bottom — choose Trade licence / NID / Passport, upload photo (private bucket shop-licences). Admin: shop page under REFERRALS — View photo, Approve / Reject (photo deleted after the decision). Approved → stores.verified + verified_doc; shop shows a green row on the product page and a line in the footer: licence = "Verified shop", NID/passport = "Verified owner". Files: src/components/workspace/ShopVerify.tsx, store-app.js (2 small parts). LOCKED.
- Dec 13 2026 13:00 (owner): REFERRALS and VERIFIED SHOP also show under each Gmail in Admin › Customers › WEBSITE bar (AdminCustomers.tsx, per shop). LOCKED.
- Dec 13 2026 13:02 (owner OK): myrosebd.com footer (SiteFooter.tsx CONTACT) and /demos page show 'Registered business · Trade licence · Dhaka South City Corporation' — no licence number. LOCKED.
- Dec 13 2026 13:06 (owner): VERIFIED SHOP upload = 📷 Take photo (phone camera) or choose a file → cleaned like a scan (upright, max 1600 px, light/dark stretched) → preview with ↺ RETAKE / ✓ SAVE & SEND; nothing is sent before SAVE. Demo admin shows the box (SAVE says demo only). Place: ☰ menu → shop card at the top → My details → bottom. LOCKED.
- Dec 13 2026 13:10 (owner): demo shops show the Verified shop badge as a 'demo example' so buyers see what they get. LOCKED.
- Dec 13 2026 13:10 (owner OK, mockup review_ask_after_delivery_mockup): ASK FOR A REVIEW AFTER DELIVERY — switch under WHATSAPP AUTO CONFIRM in Orders (ReviewAsk.tsx); engine src/lib/waReviewAsk.ts (started in main.tsx, owner's ROSE phone/PC app); trigger store_orders_review_queue (Delivered → queued, due +1 day); one WhatsApp per order with the product link; same phone skipped for 30 days; 2 min gap. waConfirm.ts not changed. LOCKED.
- Dec 13 2026 13:21 (owner): BLUE verified tick ✓ after the name — myrosebd.com header (Landing.tsx) and footer (SiteFooter.tsx, MY ROSE BD + legal name) via src/components/site/VerifiedTick.tsx; every verified shop header after the shop name (public/demos/vtick.js): real shops tap = nothing; demo shops tap = note how to get it (register after 6 months). LOCKED.
- 2026-12-13 · Verified badge = ROSE red badge (#e11d48, owner chose 14:14) (SVG) right after the name — src/components/site/VerifiedTick.tsx, public/demos/vtick.js (v=4), Landing.tsx header. LOCKED.
- 2026-12-13 · ZAYAN photo fix (owner OK 14:54, mockup-8-9): product photos become square with white sides, dark ones a little brighter, under 500 px flagged; no button — src/lib/productPhoto.ts, wired in StorePanel ProductsTab ADD PHOTOS + offer PHOTO. LOCKED.
- 2026-12-13 · ROSE · ONE LINE on /start (owner OK 14:54): one line → name, Bangla name, district, area, web address, categories (no phone/prices/products) — src/components/site/OneLineShop.tsx, supabase/functions/shop-oneline (public, 5/min per visitor), StartStorePage (cats field). LOCKED.
- 2026-12-13 · Verified badge after MYROSEBD.COM in every shop admin header (logo 32, text 12px) + ADMIN·ROSE and ROSE SUPPORT cards — StorePanel.tsx, AdminBrandPage.tsx. LOCKED.
- 2026-12-13 · COURIER: Pathao + RedX book for real (store-courier v22, Pathao city/zone auto, RedX area from district); OrdersBoard sends them too; ARIN · WHICH COURIER box (CourierModeBox.tsx, stores.courier_mode ask/always, ROSE premium); courier-arin function + cron every 5 min (asks once per order, store_orders.courier_ask_at; always = default courier); shopTool send_courier / send_courier_all take courier + split. LOCKED.
- 2026-12-13 · PC "রোজ" wake also when ROSE's voice is off (after a job / talk ended / minimized), mic not switched off → ROSE window to front, glowing stage of the current one (ROSE or last agent), listening — roseWakeBridge.ts, App (setVoiceStateGetter), AgentStage (wake intro). Every PC job → ROSE becomes the round bubble (pcBubble afterPcJob). Bare agent name = call (switch_speaker description). LOCKED.
- 2026-12-13 · Offline page only after 3 tries (sw.js v2: 0.7 s, 1.5 s retries); offline.html reloads itself when the internet returns / once after 4 s. LOCKED.
- 2026-12-13 · Safety: _make_invoice, _next_invoice_no, _reward_coupon, _review_reward, _coupon_discount_items no longer callable from the internet (only from server functions); store_owner_premium / set_courier_mode not for anon. Checked: shop coupon check still works.
- 2026-12-13 · Safety headers on every page (vercel.json): nosniff, Referrer-Policy, frame-ancestors (only myrosebd.com pages may show ROSE inside a frame — stops fake sites wrapping the admin). cron_keys + naira-check {all} needs the schedule key; place_store_order v1–v4 inner only; shop-licences bucket 8 MB images/PDF. LOCKED.
- 2026-12-13 · Safety: shop owners can no longer give themselves the verified tick or change support_code / ref_by (store_guard_admin_fields + store_guard_new_shop on insert). Tested as an owner: verified stays false.
- 2026-12-13 · PRIVATE SHOP FIELDS: Support ID + owner alert WhatsApp moved to store_private (owner/staff/admin read only); stores.support_code / wa_owner_alert always empty (triggers zz_store_private_new / zz_store_private_move, store_support_code_fill); admin RPCs read store_private; client src/lib/storePrivate.ts fillPrivate (StorePanel, WorkspacePage, waConfirm); _shared/ownerTalk.ts updated in repo — goes live with the next fb-webhook deploy. LOCKED.
- 2026-12-13 · PRICE CHECK before a shop-chat reply goes out (rose-chat v34 + _shared/priceGuard.ts): every ৳/টাকা amount must be in the shop info (prices, old prices, delivery, sums, 2–10 pieces); else rewritten once, else a safe line + NAIRA notification to the owner. Tested live (demo: 1250 + 70 = 1320 passed). Deployed with the LIVE salesTalk (repo salesTalk has THINK_AHEAD, not live on rose-chat). Messenger (fb-webhook) gets it with its next deploy. LOCKED.
- 2026-12-13 · DAILY PROBLEM REPORT (problem-report v2 + codeMap.ts, table problem_reports admin-read only, RPC problem_report_data service-only, _mask hides numbers/emails, cron 24 problem-report-daily 22:30 Dhaka, x-cron-key or admin login only). Mail to ROSE CONTACT Gmail in the roseMail design + notify_admins. Tested: mail sent, anon/wrong key 401. LOCKED.
- 2026-12-13 17:50 · PC wake fixes (owner: "৫-৬ বার ডাকার পরে সাড়া দেয়", "ডাকলে ফোনের পেজ আসে, রিফ্রেশে অফিস"): roseWake.ts weak "রোজ" (≥0.3) twice in 5 s also wakes + voice_trace wake/wake_near; roseWakeBridge.ts wakeCheckNow + worker 1 s tick (minimized window timer is slowed) + App calls it on voice state change; App isWide ignores hidden/minimized sizes and re-checks on resize/focus/visibility. LOCKED.
- 2026-12-13 18:00 · (owner) PC: ROSE comes BIG with her glowing stage (works on both sides) on "রোজ", on the bubble TALK and once when the PC app opens (event rose-stage-show: shows only, live talk not restarted); a PC job closes the stage (rose-stage-hide) and she becomes the small ball. Voice (phone + PC, useTiyaLiveVoice): when her sound queue runs dry, play starts 0.22 s (phone) / 0.08 s (PC) later so late pieces no longer break her words; mid-reply holes logged as voice_trace gap. LOCKED.
- 2026-12-13 18:10 · (owner PC) "লাইন কেটে দাও" counts as hang-up; "হোমপেজে/হোমে যাও" → big stage closes + PC home (office); on web/PC goPhoneHome closes the stage and goes home. problem-report v3: MEMORY (problem_memory: days/times/gone, admin read only), open complaints of any age, yesterday numbers → early warnings, per problem best idea + how to check fixed. LOCKED.
- 2026-12-13 19:00 · APP ERRORS caught by themselves (owner chose research item 1): src/lib/errorCatch.ts (main.tsx starts it: ROSE app, PC, site, admin) + public/demos/errcatch.js (shop websites, store.html) → RPC log_app_error → table app_errors (admin read only, numbers/e-mails masked, same error counted, flood limit) → problem_report_data().app_errors for the nightly senior report. Tested as anon: write ok, read denied, masked, counted. LOCKED.
- 2026-12-13 19:20 · AGENTS + SECURITY PACK (owner: "যা ভালো মনে হয় সব করো"): (ক) rage clicks (4 presses in 1.2 s) caught in errorCatch.ts + errcatch.js v2; (খ) MIRA finds complaints in ROSE chats and shop chats (only "not working" lines about the app/page/button/order, masked, no names); (গ) NAIRA hourly spike check → admin notification (max once / 3 h); (ঘ) problem_memory keeps the LESSON when a problem goes away and reminds it if it comes back; (ঙ) Supabase hardening: trigger functions not callable, admin_* not callable without login, fixed search_path. LOCKED.
- 2026-12-13 19:35 · FAKE ORDERS vs FACEBOOK (owner OK, mockup meta-real-sales-exclude-mockup, ARIN): REAL SALES → META (function real-sales + cron every 10 min: confirmed/packed/shipped → ConfirmedPurchase, delivered → DeliveredPurchase, once, ≤6 days, phone hashed; box RealSalesBox.tsx in TRACKING & PIXELS Meta card) and ORDER SHIELD › 08 FACEBOOK EXCLUDE LIST (ExcludeListBar.tsx, RPC store_exclude_list: blocked + returned + risk 80+/blocked phones, CSV for Meta, owner/manager only). Knowledge: roseFiles/fakeOrdersMeta.ts (+roseBrainFiles, roseGuides), ARIN brain item 11. Tested: anon denied, stranger denied, owner sees counts. LOCKED.
- 2026-12-13 19:45 · SECURITY CHECKS (owner OK): .github/workflows/zap-weekly.yml — ZAP baseline (look only, no forms sent) every Sunday 20:00 UTC on myrosebd.com + shadsodai.com, findings → app_errors "ZAP: …" → nightly report. ROSE repo .github/workflows/security-check.yml — mobsfscan on every push, never blocks, findings → summary + app_errors "MOBSFSCAN: …". SafeLine WAF kept for later (own server). LOCKED.
- 2026-12-13 19:55 · ZAP finding fixed: Permissions-Policy header (camera/mic/location only for our own pages; usb/serial/bluetooth/hid off) in vercel.json. CSP script/style unsafe-inline, COOP/COEP/CORP left as is (would break shop pages, Facebook/Google login and pixels) — noted for later. LOCKED.
- 2026-12-13 20:08 · Vercel Firewall (owner OK, via his Chrome): rule "Block hacker probe paths" (regex wp-admin|wp-login.php|wp-content|xmlrpc.php|phpmyadmin|.env|.git|cgi-bin|config.php|shell.php) = Deny — tested /wp-admin → 403, /app → 200; rule "API rate limit" /api/ 120 per 60 s per IP = Log (watch until ~Dec 20, then 429). Owner turned on Vercel 2FA. LOCKED.
- 2026-12-13 20:40 · (owner OK 20:26) PC: ROSE'S PINK MOUSE only — no bar, no STOP, no marks (pc-frame.html draws a pink pointer from Windows 1.8.5 cursor.rs event rose-cursor; strip never opened; older app shows nothing). "রোজ স্টপ / দাঁড়াও" or his own mouse moving (cursor.rs rose-owner-move, ROSE's glide/drag never counts) PAUSES: pcAgent returns paused, the screen stays held 90 s, ROSE says "জি, বলুন" and runs his next words with the earlier job as context; "রোজ ছেড়ে দাও" (jobInterrupt RELEASE) ends and gives the screen back. Package ROSE-1.8.5.0.msixbundle (windows-build, E:\ROSE Studio\Microsoft Store). Lock after his test.
- 2026-12-13 20:45 · public/.well-known/assetlinks.json — com.myrosebd.rose, own signing key SHA-256 (from ROSE-45.apk, v2 block). Play App Signing key to be added when the Play Store version goes out.
- 2026-12-13 21:15 · Published ROSE 58 (owner's ask): public/apk/rose-58.apk, /android → rose-58, apk_url + beta_apk_url + beta_version 58 + beta_notes (Bangla). Same signing key as 57.
- 2026-12-13 22:10 · (owner OK 21:47, mockup shop_staff_full_access_premium_mockup) SHOP FULL ACCESS + SHARE ROSE PREMIUM. Roles now manager · moderator · support · full (store_staff_role_check; unique index store_staff_one_full = 1 per shop). FULL = store_can true for every area + is_store_boss (owner or full) in 22 owner-level functions (couriers, reports, tracking, domain (store-domain v21), pay numbers / slug via store_guard_admin_fields) — never add/remove/change staff, premium switch, licence, plan, delete shop (still is_store_owner). Owner Gmail fixed (owner_id guarded). SHARE ROSE PREMIUM: store_staff.premium_share, rpc set_staff_premium / store_staff_premium_list (owner only), _premium_sharer, my_shared_premium; premium_consume (wrapper) → premium_consume_own, staff falls back to the owner's Premium tokens. UI: StaffExtras.tsx (OwnerLockRow, StaffPremiumSwitch, roleLabel) wired in StorePanel (STAFF + TEAM view), premiumSwitch.ts + App my_shared_premium. ROSE file roseFiles/fullAccessPremium.ts. Tested: full = boss not owner, can't add staff / share premium / delete staff / change owner; stranger blocked; users can't call premium_consume. LOCKED.
- 2026-12-13 22:20 · (owner OK 22:11) Admin › 3.5 Login activity: AdminLoginGrouped.tsx (one row per Gmail, tap → last 20), rpc admin_login_summary (admin only), cron login-events-30d 21:15 UTC → login_events_cleanup deletes logins older than 30 days. Tested: stranger blocked, admin sees 7 Gmails. LOCKED.
- 2026-12-13 22:45 · (owner OK 22:35, mockup admin_menu_45_to_18_mockup) MAIN ADMIN MENU 45 bars → 18 (6 parts: Money · Customers & shops · myrosebd.com site · Team & send · App & health · Ads). AdminNav.tsx adminGroups; new views g_income, g_pay, g_prices, g_customers, g_shops, g_messages, g_visitors, g_site, g_team, g_send, g_health, g_release in AdminScreen.tsx = AdminMerged tabs of the old pages (customersEl, notifyEl, openCard for Motivation / Developer tools). Old view ids still render (AdminHome links). Checked on his PC 22:43 (all 18 bars + every tab open, no errors). LOCKED.
- 2026-12-13 23:00 · (owner OK 22:52, mockup admin_all_shop_reviews_tab_mockup) Admin › 2.2 Shops › All shop reviews: AdminShopReviews.tsx (4 numbers, chips, cards, NAIRA flag on top, OPEN SHOP, HIDE → owner notified). rpc admin_shop_reviews / admin_hide_review (admin only), _review_flag, store_reviews.admin_hidden(+_reason). Approve / reply stay with the shop owner. Tested in a rolled-back test: flag works, hide + owner notice, stranger blocked. LOCKED.
- 2026-12-13 23:10 · (owner OK 23:02, mockup rose_menu_16_to_4_mockup) ROSE menu: daily bars inside groups — Personal: MY DAY (Today · Reminders · Prayer times · My expenses · Read a paper · Scan & learn · My work); Student: MY DAY (Today · Reminders) + STUDY (Class routine · Scan & learn · Quiz me · Study timer); Business / admin: none of them. SETTINGS group (Connections · Voice & language · Phone control · Smart care · Privacy · App update). PcMenu.tsx dailyBars + 'grpd:' keys; RoseNav keeps 'grpd:' groups inside ROSE. Page ids unchanged (voice / links still open them).
- Dec 13 2026 11:45 PM (owner: "অফ থাকলে না ডাকলেও খুলে যাচ্ছে — নাম ধরে না ডাকা পর্যন্ত টোটাল স্টপ"): roseWake.ts — only a clear "রোজ" (0.6+) wakes ROSE; a call said twice counts only if both are 0.5+ within 4 s (room sound at 0.30–0.41 woke her before). LOCKED.
- Dec 14 2026 10:05 AM (owner OK, mockup rose_all_messages_inbox_mockup): INBOX extras — components/workspace/InboxExtras.tsx (WEBSITE CHAT in the same list, ROSE new-message line with 🔊, MIRA DRAFT under an opened message: COPY · OPEN app · website SEND · AGAIN), edge function mira-draft (reads the message with the caller's own token so RLS decides; shop's real data; priceGuard; 60/hour per user; table mira_drafts service-only), ROSE file roseFiles/inboxMira.ts. BusinessInbox.tsx only wires it. Nothing is sent by itself. LOCKED.
- Dec 14 2026 11:00 AM (owner OK): MIRA / ARIN SAY IT + BELL TAP — hooks/useInboxVoice.ts: MIRA's voice, where + who + what they wrote, website chat too (rose_chat in realtime, RLS rc_read; one line per visitor in 10 min). hooks/useOwnerAlerts.ts: a new order is said by ARIN in his voice (order no., name, items, total, place). DB: notifications.link + trigger biz_msg_notify (a new INBOX message → bell item 'inbox:<id>'). lib/notifyJump.ts + NotificationsSheet onPick: tap → shop admin › ORDERS (that order found) or › INBOX (that message open). Only fixed shapes; never an outside link. LOCKED.
- Dec 14 2026 11:30 AM (owner OK, step 4): PHONE PUSH — lib/pushBridge.ts registers the ROSE Android app's key (push_register, only the SHA-256 is stored in push_devices, no user can read it); ROSE 59 ShopPush.kt asks push_pull every minute while notification access is on and shows new orders / INBOX messages / website chats / approvals even when ROSE is closed (only that user's items, max every 20 s); a tap opens ROSE on that page (lib/notifyJump.ts). Also inbox_add_many never keeps login / reset / verification codes or app status lines. LOCKED.
- Dec 14 2026 11:20 AM (owner: "পিসিতে নিজের থেকে ওপেন হয়ে কথা বলতেছে"): lib/voiceIdle.ts — on the PC the voice goes QUIET by itself after 60 s of only listening (no talk), and 15 s after a "রোজ" wake if he says nothing (a wrong wake). Not during a PC job or while her video plays. The trace showed the voice had stayed open an hour after one wake, answering room talk. LOCKED.
- Dec 14 2026 11:35 AM (owner: "একটা একটা করে করো" — SEO items): api/_breadcrumb.js (BreadcrumbList Shop › Product on every product page, wired in _product_seo.js) and public/llms.txt (MY ROSE BD described for AI search like ChatGPT / Gemini; points to the live pricing page, no prices written; a shop's own address answers 404 via middleware). LOCKED.
- Dec 14 2026 11:45 AM (owner: "একজন চ্যাট ওইখানে পার্মানেন্ট ভাবে বসে দাও… শুধু কাস্টমারের সাথে কথা বলবে"): every published shop's website chat is answered by MIRA (rose-chat ai = chat_ai switch only; no longer only ROSE Business). MIRA only chats about the shop (products, prices, stock, delivery, how to order), sees no orders or customer data (old order → shop WhatsApp). public/demos/chatvoice.js: 🎤 in the chat box (phone's own speech-to-text, nothing recorded) and the reply read aloud after a voice turn. Labels "🌹 MIRA". Live test on shadsodai: right price, order question sent to WhatsApp. LOCKED.
- Dec 14 2026 12:55 PM (owner "হ্যাঁ… ফ্রি কী যেন শেষ না হয়"): rose-chat — a website-only shop (no ROSE Business / auto-pilot) gets MIRA's AI replies up to site_settings.shop_chat_ai_daily a day (30, Bangladesh day); after that the shop owner replies (INBOX). ROSE Business / auto-pilot shops: no limit. LOCKED.
- Dec 14 2026 1:15 PM (owner: "শুধু দোকান নিলে মিরা/জায়ান কেউ যাবে না… টোটাল বন্ধ… অটো মেসেজটা চালু করে দাও"): a website-only shop has NO AI in its chat (site_settings.shop_chat_ai_daily = 0). Its own AUTO REPLIES (table store_auto_replies, RLS owner / FULL / chat staff; store_auto_answer + store_auto_welcome service-only, plain word match, no AI, no cost) answer; anything else waits for the owner. Admin: 04 Messages › 4.1 Live Chat › AUTO REPLIES (components/workspace/ShopAutoReplies.tsx, shown only when store_ai_ready is false). ROSE Business / auto-pilot shops: MIRA as before (store_ai_ready now = Business OR auto-pilot). LOCKED.
- 2026-12-14 13:15 — SECURITY: server AI only for PAID (owner asked "কেউ লক ছাড়া চালু করতে পারবে কিনা"). server_ai_ok_user/store (service only), site_settings.shop_ai_free_slugs (admin list: iyabd, shad-sodai). Used by rose-chat v38 (store + chat-key path), mira-draft v3, shop-brain v9, _later_note_call, store_ai_ready. rose-chat demo path only our 25 demo ids, 200/h. Files: supabase/migrations/20261214_server_ai_paid_rule.sql, functions rose-chat, mira-draft, shop-brain.
- 2026-12-14 13:40 — BANGLA GUIDES (owner: "বাংলা… হাই রেংকিং… সার্চ দিলে সহজে পায়"): tools/seo_guides_bn.py (own file) → public/seo/blog.html + 5 blog-<slug>.html (Article+FAQ+Breadcrumb schema, same look as SEO pages). vercel.json /blog and /blog/:slug (myrosebd.com host only), sitemap.xml, llms.txt. No prices in guides.
- 2026-12-14 14:05 — BUSINESS LOCK (owner OK): 30 free days (trigger biz_start_trial on profiles → app_yearly_subs trial), then ROSE PREMIUM · YEARLY (5,000 Tk) or locked. can_use_business needs app_yearly_active (server). business_lock_state() RPC. App: lib/businessLock.ts + premium/BusinessLockCard.tsx; shop owner → full-screen card with only OPEN MY SHOP ADMIN (shop admin stays open); no shop → auto sign-out + card on login page. Voice/wake guarded (roseLocked in useTiyaLiveVoice.startVoice, usePremiumVoice.start, roseWake.startWake). YearlyPremiumCard shows contact + WHATSAPP until paid. Tested in rolled-back SQL (expired → locked, active → open, personal → never).
- 2026-12-14 14:25 — WEBSITE PLAN END (owner OK, shop_plan_expiry_mockup): 3 extra days (store_owner_active + StorePanel active), bell + phone push at 7/3/1 days and end day (cron website-expiry-reminders), ShopPlanBar.tsx (yellow/red line + RENEW → ShopPlanPage, NAIRA says it once a day), paused shop page in Bangla with the shop's WhatsApp (store-app.js + store_paused_info), ClosedShopOrders.tsx (owner finishes deliveries while paused), bell tap 'renew' → shop admin. Tested in rolled-back SQL.
- 2026-12-14 14:22 — WEBSITE PLAN END reminders now daily with exact days (৭, ৩, ২, ১, then red ⛔ grace ৩, ২, ১). Tested.
- 2026-12-14 14:45 — NEW WEBSITE PRICES (owner OK): STARTER 1m 1,500 · 3m 4,200 · 6m 7,800 · 9m 11,250 · 12m 14,400; BUSINESS 1m 3,000 · 3m 8,400 · 6m 15,600 · 9m 22,500 · 12m 28,800; LIFETIME 45,000 (website only). DB store_plan_totals + store_plan_prices, storePlans.ts, livePrices.ts, liveStorePrices.ts, whatsNew/yearlyPremium/voiceSystem notes, planConditions (12m = 20% off, ~27% with domain), mall + demos pages, seo pricing page (tools/seo_pages.py). Existing plans keep their dates. Also: security review — locked Business user cannot switch to Personal (trigger zz_biz_no_escape), anon revokes.
- 2026-12-14 15:05 — LIFETIME = 44,999 once (website 32,000 + domain & hosting 1 yr 7,999 + ROSE 1 yr 5,000); from year 2 domain & hosting 7,999/yr (website_access.hosting_until, same plan-end rules) + ROSE 5,000/yr optional. premium/LifetimeBreakdown.tsx (step-by-step Bangla breakdown + service terms: small fixes free for life, big change charged after agreeing) on /start, ROSE › MY PLAN, shop admin plan; premium/HostingRenew.tsx (YEARLY HOSTING · 7,999 TK); ShopPlanBar uses hosting_until for LIFETIME; conditions text fixed everywhere (renters just renew); STORE_DURATIONS offs 7/13/17/20%. IYABD hosting_until NULL (owner's own). Tested in rolled-back SQL.
- 2026-12-14 15:30 — SEO: homepage Organization schema = MY ROSE BD (alternateName ROSE), sameAs Facebook/YouTube/TikTok, contactPoint, founder MD YOUSUF KHAN, Kadamtali 1236.
- 2026-12-14 · SERVER AI MASTER SWITCH (owner: "টোটাল বন্ধ, দাম ঠিক হলে খুলব") · OFF = our AI keys spend nothing for anyone, admin too; token packages blocked; own-key users untouched · DB: site_settings server_ai_on, _server_ai_on(), ai_server_keys_vault + view ai_server_keys, set_server_ai_on() admin-only · supabase/migrations/20261214_server_ai_master_switch.sql
- 2026-12-14 · SERVER AI switch in admin (owner OK) · ☰ › Money › 1.3 Prices & AI keys › AI key & billing, first line · ServerAiSwitch.tsx (+1 line in AdminAiKeyPage.tsx) · user text for reason server_ai_off in src/lib/premium.ts tokenWords
- 2026-12-14 · SERVER AI switch also covers the old Supabase secret keys: supabase/functions/_shared/aiSwitch.ts (loadAiSwitch + envIfOn) wired into every function that reads GEMINI_API_KEY / GROQ_API_KEY (code ready in repo; goes live with each function's next deploy). Live now: cron jobs naira-check-daily, rose-knowledge-6h, rose-selftest-daily, rose-syllabus-weekly run only while the switch is ON. Paid/premium paths blocked in DB (premium_consume, server_ai_ok_*). Not yet deployed (tiny use): rose-chat demo chat, problem-report summary, admin tools (video/promo/guide/customer voice, fb-page, fb-ad-create, rose-brain). fb-webhook not touched (owner YES needed; its AI is behind premium_consume).
- 2026-12-14 · Own free key takes over by itself (owner OK) · SERVER AI OFF → every Gmail (admin too) runs on its own key from Settings › CONNECTIONS; Premium tokens used up → own key too; ON + tokens → server as before · src/lib/serverAiSwitch.ts (new), 2 lines in src/lib/premiumSwitch.ts, 1 line in App.tsx, ServerAiSwitch.tsx refreshes at once
- 2026-12-14 · Voice cost cut step 1 (owner: "আগে ভয়েসের খরচ কমাও, তারপর ৪০%") · Live trims old talk at 24k (was 48k) to 16k · real cost: text input $0.75, audio $3, output $12 per 1M (audio part from promptTokensDetails) · src/lib/clientApi.ts, src/lib/liveToken.ts, supabase/functions/rose-live-token (v11)
- 2026-12-14 · Bangla guides part 2 (owner: "বাংলা কি কি লিখতে হবে কমপ্লিট কর") · 5 more /blog guides (Facebook sales, product photos, pricing, delivery charge, repeat customers), now 10 · tools/seo_guides_bn.py (🔒 Dec 14 17:20 block), public/seo/blog-*.html, sitemap.xml, llms.txt · note docs/work-notes/2026-12-14-bangla-guides-2.md
- 2026-12-14 · Mobile speed + accessibility (owner: "মোবাইল একটা করে ফেলো") · PageSpeed mobile 69→99, a11y 82→96, LCP 7.1→1.1 s · main.tsx (async stores.js, site-page zoom), ShopPhoneRail.tsx (instant data, lighter preview photos, hidden links), index.html (Unsplash preconnect), VerifiedTick role=img, HomeV2/Landing role=main · note docs/work-notes/2026-12-14-mobile-speed.md
- 2026-12-14 · Header GET STARTED / OPEN ROSE button pink-600 (owner OK on contrast mockup) · Landing.tsx header · note docs/work-notes/2026-12-14-mobile-speed.md
- 2026-12-14 · Google feed fully automatic (owner: "১০০% অটোমেটিক") · api/_google_feed.js: g:shipping from the shop's delivery charge, emoji removed from titles/descriptions · note docs/work-notes/2026-12-14-google-shopping-auto.md
- 2026-12-14 · NAIRA MORNING REPORT (owner OK on mockup) · every shop owner, 07:57 Dhaka, one email, no switch · naira-morning (new function), _naira_morning rpc (service role only), cron naira-morning-daily, rose-alerts v12 shop 21:03 mail off · note docs/work-notes/2026-12-14-naira-morning-report.md
- 2026-12-14 · NOTIFY ME when back in stock (owner OK on mockup) · restock.js (product page, only out of stock), RestockRow.tsx (admin Products: N WAITING · SEND SMS, YES first), store_restock_wait + rpcs, store-customer-sms v7, NAIRA morning line · note docs/work-notes/2026-12-14-restock-notify.md
- 2026-12-14 · MIRA product descriptions (owner OK on mockup) · AUTO SEO WITH ROSE also fills EMPTY short/full description from real facts only (src/lib/miraDescribe.ts, StorePanel autoSeo block) · note docs/work-notes/2026-12-14-mira-descriptions.md
- 2026-12-14 · Shop /llms.txt for AI search (owner ok, idea 5) · api/_shop_llms.js, sitemap.js ?feed=llms, middleware.js shop /llms.txt rewrite, main llms → public/seo/llms-main.txt · note docs/work-notes/2026-12-14-shop-llms-faq.md
- 2026-12-14 · ZAYAN FACEBOOK POST after a new product (owner OK on mockup) · ZayanPostCard.tsx, StorePanel save/render lines, fb-page v22 action photo_post (owner + own shop photo + own Page only, YES first) · note docs/work-notes/2026-12-14-zayan-product-post.md
- 2026-12-14 · Product page video place (owner): YouTube videos after the first 2 photos, big picture = first photo; one tap plays / two taps YouTube kept · store-app.js gallery() · note docs/work-notes/2026-12-14-product-video-order.md
- 2026-12-14 · RECENTLY VIEWED row (owner OK on mockup) · public/demos/recent.js + 3 lines in store-app.js (home under banner, product page bottom), per phone only · note docs/work-notes/2026-12-14-recently-viewed.md
- 2026-12-14 · BING for every shop (owner) · bing-sync function + cron bing-sync-hourly, /BingSiteAuth.xml on every host (api/_bing_auth.js), secret BING_WEBMASTER_API_KEY set by the owner · note docs/work-notes/2026-12-14-bing-sync.md
- 2026-12-14 · Shop link NAME PLATE (owner OK on mockup) · src/lib/shopNamePlate.ts, StorePanel useEffect, api/shop.js og:image (home link) · note docs/work-notes/2026-12-14-name-plate.md · + og-plates server function + cron og-plates-hourly (every published shop, no admin opening needed)
- 2026-12-14 Link picture = shop's FIRST banner (og-plates v4, api/shop.js, shopNamePlate.ts off) — locked
- 2026-12-14 MIRA learns the owner's own replies (_shared/ownerStyle.ts, rose-chat v40) — locked
- 2026-12-14 21:10 Shop chat on the owner's own free key (owner_ai_keys + Vault, set_my_shop_ai_key, useShopKeySync.ts, rose-chat v41, owner-only key-finished notice) — locked
- 2026-12-14 21:35 /start OPEN IN CHROME in app browsers (inAppBrowser.ts, InAppBar.tsx, StartStorePage +4 lines) — locked
- 2026-12-14 21:50 /shops ad landing page (public/shops/index.html, vercel rewrites) — locked
- 2026-12-14 · Place / viral-spot Google search (voice find_place + chat) · src/lib/placeSearch.ts, clientApi.ts wiring · docs/work-notes/2026-12-14-place-search.md
- 2026-12-14/15 · New home page (owner's design) at www.myrosebd.com/ via middleware.js → public/home-new/index.html; token prices 359/839/1,679, top-ups 119/159 · note docs/work-notes/2026-12-14-home-new-preview.md
- 2026-12-15 · MIRA guards (prompt injection, secret/instruction leak) · _shared/promptGuard.ts + 3 lines in rose-chat (v42) · docs/work-notes/2026-12-15-prompt-guard.md
- 2026-12-15 · ROSE's diary about the admin (care with memory) · src/lib/adminJournal.ts, hooks/useAdminJournal.ts, table admin_journal (RLS own rows) · docs/work-notes/2026-12-15-admin-diary.md
- 2026-12-15 · ZAYAN/ARIN key rules (Business only; Premium tokens → server key; else own key) + NAIRA text check · _shared/agentKeys.ts, _shared/nairaCheck.ts, fb-ad-create v12, fb-page v24, migration 20261215_user_agent_keys · docs/work-notes/2026-12-15-agent-keys-naira.md
- 2026-12-15 · DELETE MY ACCOUNT in app (Play) · DeleteMyAccount.tsx, DeveloperPrivacyPages.tsx (1 line), edge fn delete-my-account v1, migration 20261215_delete_user_secrets, Play build hides ROSE Access tile, delete-account.html steps · docs/work-notes/2026-12-15-delete-my-account.md
- 2026-12-15 · My plan by mode (Personal/Student: ROSE TOKENS only, WEBSITE only if owned) · ROSE Business words (team turns it on, 18+, parent for under 18, only when asked) · unknown age locks GF Mode/Companion · MyPlans.tsx showBiz, PremiumPage.tsx, prompts.ts, App.tsx, roseFiles plansAndModes/personalMode/studentMode/premiumPlan · docs/work-notes/2026-12-15-plan-by-mode.md
- 2026-12-15 · Menu clean-up (no button twice): one ☀, no App update bar, Privacy without Mic/Policy bars, GUIDE · SET UP (Personal/Student), Scan & learn Student only, Student Notes·Writer·Tasks · PcMenu.tsx, RoseNav.tsx (noSun), SettingsHub.tsx, AboutLookPhonePages.tsx, DeveloperPrivacyPages.tsx, App.tsx, roseFiles/appSettings.ts · docs/work-notes/2026-12-15-menu-cleanup.md · docs/button-map.md
- 2026-12-15 · ROSE WHERE IS WHAT per user type (Personal/Student/Business/admin only their own; study help sums + handwriting; Business 5 agents) · roseFiles/whereIsWhat.ts, roseGuides.ts, scanLearn.ts · docs/work-notes/2026-12-15-where-is-what.md
- Dec 15 2026 11:40 AM (owner): MY ACCOUNT › SET A PASSWORD — both boxes have an eye button (show/hide) like the sign-in page (MyAccountPage.tsx). LOCKED.
- Dec 15 2026 20:40 (owner: "খরচ কমাও আর কয়েনটা বাড়াও ৪০%"): voice = 112 ROSE tokens a minute (was 80; DB premium_consume_own, rose_tokens_mirror, _tiya_grant_tokens; admin VOICE_TOKENS). Text stays 3. Live voice context trimmed sooner: 20k/15k (was 24k/16k, clientApi.ts). Measured Dec 15: ~$0.093 (~11.3 Tk) per billed voice minute. LOCKED.
- Dec 15 2026 20:55 (owner "1-2-3", AI-answer SEO): public/llms.txt for myrosebd.com (real prices/facts; update it when prices change); home FAQ +2 answers (shop price, fake orders) and FAQPage schema from the same visible list (src/components/site/homeFaqLd.ts). Shops' own /llms.txt + Q&A already live since Dec 14 (api/_shop_llms.js). LOCKED.
- Dec 15 2026 21:05 (owner "ok", Guardrails): MIRA's Inbox drafts (mira-draft v7) use the same prompt guard as the shop chat (GUARD_LINE, injection alert, secret/instruction stop). pgvector product search not built: biggest shop has 14 products and all 150 are already read — build when a shop passes ~150. LOCKED.
- Dec 15 2026 21:20 (owner OK on home-hero-mockup.jpg): www.myrosebd.com home (public/home-new/index.html) — new light hero top (.nh: real photo, Hind Siliguri + Poppins, one rose accent, rise-once animation); old hero kept in an HTML comment for undo; shop rail, stats and the rest unchanged. FAQ +2 answers and FAQPage schema from the same list. Mockup page public/mock/home-hero.html (noindex). LOCKED.
- Dec 15 2026 21:25 (owner OK, "আগেরটা রেখো"): home page light colours ON by default (html.lt CSS block, colours only, same layout). The old dark colours are kept: www.myrosebd.com/?dark=1 shows them; to switch back for everyone, change the one <script> line in public/home-new/index.html <head>. LOCKED.
- Dec 15 2026 21:30 (owner): home AI team cards show the 5 agents' own pictures (public/agents/sm/*.webp, 160px) instead of R/M/A/Z/N letters. LOCKED.
- Dec 15 2026 22:05 (owner OK): IRIS — owner-only 👁 IRIS button beside ADMIN (phone + PC), entrance, report page, iris-daily 3x/day, owner-only tables. Files: src/components/iris/*, supabase/functions/iris-daily. LOCKED.
- Dec 15 2026 22:15 (owner: "আরো ভয়ংকর"): IRIS entrance v2 = public/iris/entrance.html (full-screen canvas, ~7 s), opened by IrisEntrance.tsx. LOCKED.
- Dec 15 2026 22:25 (owner): ROSE knows IRIS (src/utils/roseFiles/irisForRose.ts, owner prompt only) and calls him: navigate_app tab "iris" → home + window event iris-call (tiyaNavigation.ts). LOCKED.
- Dec 15 2026 22:30 (owner PC test): his own words "আইরিসকে ডাকো" call IRIS directly (src/hooks/useIrisCall.ts, 1 line in App.tsx). LOCKED.
- Dec 15 2026 22:40 (owner): IRIS voice — iris-voice function (owner only; laugh voice Algenib, speech voice Algieba; clips kept in private bucket 'iris'), src/components/iris/irisVoice.ts; entrance plays the laugh, IRIS page reads the summary (🔊 / ■ in the header). LOCKED.
- Dec 15 2026 22:55 (owner): IRIS takes the chat after his entrance (logo, voice Algieba, persona src/lib/agentBrains/iris.ts, owner only via setIrisAllowed); "চলে যাও / রোজকে ডাকো" → ROSE back; laugh first, then IRIS speaks; 2nd tap while IRIS talks = report page. LOCKED.
- Dec 15 2026 23:10 (owner): IRIS called by voice/ROSE → his own full-screen stage (src/components/iris/IrisStage.tsx); tap on 👁 IRIS → chat (phone opens the chat page). IRIS also reads people's problems (anonymous 👎 votes, problem reports, failed AI calls → iris_reports.users) and international news. LOCKED.
- Dec 15 2026 23:10 (owner): IRIS stops talking the moment ROSE is called (stopIris on swap); no recorded greeting during a live voice talk (no double voice); ROSE comes back faster (300 ms). LOCKED.
- Dec 15 2026 23:15 (owner: "কোন রেকর্ড না, ন্যাচারাল"): IRIS speaks only with the LIVE voice (useIrisArrive starts/greets live as IRIS, voice Algieba like the team); recorded greeting and 🔊 removed. LOCKED.
- Dec 15 2026 23:30 (owner: "আরো ইন্টেলিজেন্ট"): iris-daily v4 — memory of his Yes/Later + already reported, llms.txt facts, GitHub rising projects, separate CHECK step; IRIS chat persona thinks step by step and checks with tools. LOCKED.
- Dec 15 2026 23:45 (owner OK): IRIS watches YouTube (supabase/functions/iris-watch, daily 7:43 Dhaka, iris_reports.videos) and 'Yes, do it' hands the idea to the lane agent as a team task (draft only, nothing live). LOCKED.
- Dec 16 2026 00:20 (owner: "নিজের থেকে আবার চালু হয়ে যাচ্ছে"): PC wake — tap on the orb that stops the voice puts the "রোজ" listener to sleep until his next orb tap; resting listener wakes only at 0.85+ (src/lib/roseWakeBridge.ts). LOCKED.
- Dec 16 2026 00:30 (owner: "ওদের ৫ জনকে আরো ইন্টেলিজেন্ট"): WORK_METHOD step 7 THINK DEEPER for all five; for the owner each teammate also gets IRIS's findings for her lane (irisForLane, owner only). LOCKED.
- 2026-12-16 · Home top window (text left, phone + desktop shop right) and light-mode OPEN SHOP/ADMIN CONNECTED fix · public/home-new/hero-window.{css,js}, public/home-new/index.html · note docs/work-notes/2026-12-16-home-top-window.md
- 2026-12-16 · Light-mode readability fixes on home (steps, OPEN SHOP, amber/green) + demo shop polish (letter-mark logos, line icons, no placeholder phones) · public/home-new/index.html, public/demos/polish.js, store-app.js trust2, shopfoot.js · note docs/work-notes/2026-12-16-site-check-and-shop-polish.md
- 2026-12-16 · Shop CATEGORY PAGES for Google (?c=, CollectionPage, sitemap, internal links) · api/_category_seo.js, api/shop.js, api/sitemap.js, store-app.js · note docs/work-notes/2026-12-16-category-pages-seo.md
- 2026-12-16 · ROSE/MY ROSE BD ads only in MY ROSE BD Ads (act_4679690045649759); ROSE ad in IYABD switched off · note docs/work-notes/2026-12-16-ads-account-switch.md
- 2026-12-16 · PC folder browsing like a person (look inside, numbered list, ask which) · src/utils/roseFiles/pcBrowse.ts, pcAgent.ts, pcFiles.ts · note docs/work-notes/2026-12-16-pc-browse-folders.md
- 2026-12-16 — 3 new demo shops (Dapper Club, ByteBuild, PowerTech Industrial) in stores.js + lists + agents (ourShops.ts); footer 'Made with ROSE' opens myrosebd.com; home 15/1,500 digits. Files: public/demos/stores.js, public/demos/img/powertech/, shopfoot.js, store-app.js, home-new/index.html, src/lib/agentBrains/ourShops.ts. Note: docs/work-notes/2026-12-16-three-new-demo-shops.md
- 2026-12-16 — Cart page (empty + with items, recommendations, bottom Checkout bar). Files: public/demos/cartplus.js, store-app.js cartPage/route, store.html. Note: docs/work-notes/2026-12-16-cart-page.md
- 2026-12-16 — Human-made look for demo shops: FoodBazaar done (humanlook.js + 1 line in store-app home()). Note: docs/work-notes/2026-12-16-human-look-demos.md
- 2026-12-16 — /about and /faq pages (SEO trust + AI answers). Files: public/seo/about.html, faq.html, vercel.json, sitemap.xml, seo footers, home footer. Note: docs/work-notes/2026-12-16-about-faq-seo.md
- 2026-12-16 — Blog: trade-license-korar-niyom (owner's points: home address works; rented = rent agreement, own house = electricity bill; agents for a small fee). Files: public/seo/blog-trade-license-korar-niyom.html, blog.html, sitemap.xml
- 2026-12-16 — 4 more blog guides (olpo-pujite-online-business, chatro-obosthay-online-business, facebook-page-bondho-hole-ki-korben, bkash-merchant-account-kholar-niyom); builder /tmp/mkblog.py pattern
- 2026-12-16 — SMART_WORK habits for all 6 agents (smartWork.ts → method.ts + iris.ts). Note: docs/work-notes/2026-12-16-smart-work-agents.md
- 2026-12-16 — NAIRA pre-check on MIRA drafts (mira-draft v8). Note: docs/work-notes/2026-12-16-naira-checks-mira-drafts.md
- 2026-12-16 — NAIRA badge in MIRA DRAFT box (ok / fixed / safe + reason line). Files: InboxExtras.tsx MiraDraft, mira-draft v9, DemoAdminPage mock. Mockup naira-badge-mockup.png
- 2026-12-16 — Shop SEO for every shop: title 60 / desc 160 (api/_seo_fit.js), one H1. Later list docs/seo/shop-seo-later.md
- 🔒 Dec 16 2026 — Shop About · Contact page for every shop (<shop>/about, aboutpage.js, api/_about_seo.js, rewrites about=1) and myrosebd.com/shops-live (api/_shops_live.js via shops-sitemap ?view=live). Note: docs/work-notes/2026-12-16-shop-about-and-live-shops.md
- 🔒 Dec 16 2026 — Shop chat double-send fix (store-app.js chatF; note 2026-12-16-shop-chat-double-send.md)
- 🔒 Dec 17 2026 — ROSE memory think-over / importance / talk style (rose-companion v12, _shared/companionPlus.ts, kinds insight+style). Note: docs/work-notes/2026-12-17-rose-memory-think-weight-style.md
- 🔒 Dec 17 2026 — Free first answers in shop chat (rose-chat v45, _shared/freeAnswers.ts, rose_chat.auto). Note: docs/work-notes/2026-12-17-free-first-answers.md
- 🔒 Dec 17 2026 — Agents INTENT layer (src/lib/agentBrains/intent.ts, wired in method.ts + iris.ts). Note: docs/work-notes/2026-12-17-agents-understand-intent.md
- Dec 17 2026 — MY ROSE BD inbox designs picker (_shared/shopPicker.ts + fb-webhook wiring) — in repo, deploy with Meta permission. Note: docs/work-notes/2026-12-17-myrosebd-inbox-designs.md
- Dec 17 2026 13:24 (owner OK on mockup Footer-logo-mockup): SHOP FOOTER on phones — logo + shop name in the LEFT corner (public/demos/shopfoot.js media query .sfz .row1 .bn align-self:flex-start); email, social logos, © and Made with ROSE stay centred; PC unchanged. All shops (demo + customer). shopfoot.js?v=5. LOCKED.
- Dec 17 2026 13:41 (owner OK on Mockup-1 + Mockup-2): DEMO STORE strip lighter/smaller (store.html .demo, demos only) · PRODUCT CARD (card2, every shop): "Save ৳X" chip when discounted, "💵 Cash on delivery" line unless the shop turned COD off (pay_numbers.off_cod), softer Add to cart button (light tint, shop colour border, no capitals). store-app.js?v=cat168. LOCKED.
- Dec 17 2026 14:50 (owner: pictures shrink by themselves, shops never slow): imgfit.js + api/_imgfit.js (linked photos resized: Unsplash/Pexels own resize, others via wsrv.nl with fallback), quick-page banner w=900 = app (one download), brand logo PNGs compressed (same look), footer logos lazy. LOCKED.
- 2026-12-17 16:10 · ROSE quiet unless called (owner: "নিজে নিজেই কথা বলে, অনেক কথা বলে"): roseWake.ts one call needs 0.7 (room sound woke her at 0.60–0.68); two calls 0.5+ in 4 s still wake. companionHuman.ts (rose-companion v15): hard answers max 3-4 short sentences; never answer TV / room talk. Note: docs/work-notes/2026-12-17-rose-quiet-unless-called.md. LOCKED.
- 2026-12-17 16:40 · Real shops skip demo-only humanlook.js (store.html loads it only without __SHOP_DATA). Note: docs/work-notes/2026-12-17-speed-round2-humanlook.md. LOCKED.
- 2026-12-17 18:40 · Local SEO district pages (/online-dokan + 12 cities, tools/seo/mkarea.py). Note: docs/work-notes/2026-12-17-local-seo-area-pages.md. LOCKED.
- 2026-12-17 20:10 · Admin › Customers: stage filter + tag, CONTACT · MESSAGE bar (CustomerReach.tsx), Users-page SEND NOTIFICATION moved here; admin-only RPCs. Note: docs/work-notes/2026-12-17-customers-contact-message.md. LOCKED.
- 2026-12-17 20:30 · New main-admin DASHBOARD (AdminDashboard.tsx + admin_dash), old AdminHome inside ব্যবসা card. Note: docs/work-notes/2026-12-17-new-admin-dashboard.md. LOCKED.
- 2026-12-17: IRIS report delivery (notification + mail) — supabase/functions/_shared/irisSend.ts, iris-daily/index.ts (v7)
- 2026-12-17: Smarter agents — IRIS watch list (_shared/irisWatch.ts) + news check fix (iris-daily v8), team-ideas memory of yes/no (v16), problem-report real pro models (v8), NAIRA weekly report (naira-weekly + _naira_weekly + cron). Note: docs/work-notes/2026-12-17-smarter-agents.md
- 2026-12-17: Logos (owner OK) — black rose on white: shop admin app (api/admin-manifest.js, name MY ROSE BD, /icons/shop-admin-*), Windows/Microsoft Store (desktop/msix/Assets, desktop/icon-rose-512.png), Play icon docs/play/ROSE-icon-512-rose.png. Red rose: website APK (ROSE 62).
- 2026-12-17: IRIS on PC — entrance portaled on top (IrisEntrance.tsx), called by ROSE/voice → stays on his floating stage, never the chat (IrisButton.tsx arrived). Note 2026-12-17-iris-floating-pc.md
- 2026-12-17: Menus — inner bars open by themselves (no double tap): src/lib/menuOpen.ts + RoseNav.tsx, PcMenu.tsx, PinkMenu.tsx

- 2026-12-18: Big shops light (first 60 full, rest lite + details on open) — api/_shop_lite.js, public/demos/litefill.js, api/shop.js, api/_store.js (PCOLS), store-app.js hook. cost_price never public (anon grant lock via cron lock-cost-price Dec 19 22:00 UTC). IRIS AI LAB (iris-daily v10, irisWatch.ts). Note: docs/work-notes/2026-12-18-big-shops-and-ai-lab.md · Team daily brief: team-ideas v17 + _shared/teamBrief.ts (each agent gets its lane news from IRIS, 48 h)
- 2026-12-18: AGENT UPGRADES — iris-upgrade (daily 20:43), agent_upgrades/agent_playbooks (owner-only), AgentUpgrades.tsx on IRIS stage + upgradeFloat.ts (IRIS floats in when new), playbook read by team-ideas/mira-draft/naira-check. Note: docs/work-notes/2026-12-18-agent-upgrades.md
- 2026-12-18: VERIFIED SHOP waiting text (owner) — explains the 6-month rule, shows the example tick, says photo/scanner buttons come by themselves (ShopVerify.tsx)
- 2026-12-18: Shop chat — upset customer → sorry first + owner alert; promise → owner reminder (rose-chat v47, _shared/moodAlert.ts); MIRA DRAFT customer memory (mira-draft v12, _shared/customerMemory.ts)
- 2026-12-18: INBOX HUB — InboxHub.tsx (bars, photos, customer card), BusinessInbox.tsx wiring, rpc inbox_customer + link_shop_visitor, store-app link lines. Note: docs/work-notes/2026-12-18-inbox-hub.md
- Dec 18 2026 13:30 (owner OK, Customers-page-mockup-v2): Admin › Customers — list row = Gmail photo, shop name + link or NO SHOP, MODE · ROSE PREMIUM / ROSE FREE tags; tap = the Gmail's OWN PAGE (CustomerPageTop.tsx: back, big photo, shop, WHATSAPP/EMAIL/CALL/OPEN ROSE, MODE PERSONAL/STUDENT/BUSINESS on top), numbered bars 01.. under it; WEBSITE · SHOP bar only for BUSINESS (or Business access / shop / website plan); back (on-screen or phone) returns to the list at that Gmail, lit up. Files: AdminCustomers.tsx, CustomerPageTop.tsx. LOCKED.
- Dec 18 2026 13:45 (owner OK, Payments-mockup-v2): 01 Money › 1.1 Income = ALL MONEY in one place (MoneyDashboard.tsx): cards ALL · SHOPS · ROSE PREMIUM · ROSE BUSINESS, big total + chart vs last year, 7 DAYS/30 DAYS/12 MONTHS/ALL, year picker, WHERE IT CAME FROM ring, TOP PAYING CUSTOMERS, EVERY YEAR, every payment, month statement day by day + ⬇ EXCEL (CSV), WAITING TO APPROVE → 1.2. Server: money_in book (triggers on premium_payments, store_payment_requests, website_access, app_yearly_payments) + admin_money() admin-only. Migration 20261218090000_money_in.sql. LOCKED.
- Dec 18 2026 14:10 (owner OK, Admin-menu-merge-mockup): main admin menu 18 bars → 14, 6 parts → 5 (AdminNav.tsx adminGroups). Money: 1.1 Money in (INCOME · TO APPROVE = shop / ROSE premium / ROSE business stacked (AdminStack.tsx) · BILLS; g_pay opens TO APPROVE), 1.2 Prices & gifts (GIFTS = gift codes + lifetime gift). Customers tabs: All customers · Website plans · Logins · Delete requests (Sign-ups tab removed: same list). INBOX (shops' inboxes · myrosebd.com chats). Visitors & ads: Visitors · Ads (campaigns, leads) · Tracking & pixels (myrosebd.com, other sites). Site settings + Other sites & Setup code. Team & app: Health & releases (+ beta, store readiness). Old view names still open. LOCKED.
- Dec 18 2026 14:30 (owner OK, PC-admin-customer-mockup): PC admin hides the ROSE chat box (kept mounted) while ADMIN is open, comes back on leaving (App.tsx pcAdminWide). Admin › Customers on a wide page = Gmail list left + ONLY the tapped Gmail's page right; page top = 4 tiles ROSE · SHOP · AI · TOTAL PAID, MODE, bars side by side and open, new 05 PAYMENTS, "Made with ROSE" switch in WEBSITE (admin_set_hide_rose). Phone keeps its own page (+ tiles, payments). Files: AdminCustomers.tsx, CustomerPageTop.tsx, CustomerMoney.tsx; RPC admin_customer_money (admin only). LOCKED.
- Dec 18 2026 14:40 (owner): Google Gmail photos load through the cached `avatar` edge function (src/lib/photoUrl.ts; used in UserAvatar, CustomerPageTop GmailPic, MoneyDashboard). Only lh3-6.googleusercontent.com passes. PC chat box also steps aside inside the shop admin (settingsPage 'workspace'). LOCKED.
- Dec 18 2026 15:00 (owner OK, Shop-payments-mockup-v2): shop admin › PAYMENTS = ShopMoney.tsx (own file; StorePanel PaymentsTab only wires it): method cards (ALL · bKash · Nagad · Rocket · Bank · COD, OFF faded), total + chart vs before (TODAY · 7 DAYS · THIS MONTH · YEAR), CHECK THESE with ✓ PAID / ADVANCE, HOW CUSTOMERS PAID ring, EVERY PAYMENT + EXCEL, month statement (received · COD with courier · returned), PAYMENT NUMBERS opens the old PaySetup. Light/dark by the admin's ☀/🌙 (inline colours), PC = 2 columns. Demo admin, customers' admin and ROSE's shop admin alike. LOCKED.
- Dec 18 2026 15:20 (owner: "নিজে নিজে কথা বলছে / অন হচ্ছে"): PC voice — (1) roomTalk.ts: after 25 s with no talk WITH her, a sentence without her name (or an agent name, or a "রোজ" wake in 6 s) gets no reply; two such in a row → QUIET MODE. (2) App.tsx onFront: window focus wakes the mic only after a rest made by her own video (not after QUIET / idle). (3) Tapping the floating ROSE ball (rose-bubble-talk) shows the chat box even inside ADMIN / the shop (chatPeek; a new page hides it again). Phone app unchanged. LOCKED.
- Dec 18 2026 16:00 (owner OK, Inbox-customer-mockup-v2): INBOX new look = InboxPro.tsx (own file; BusinessInbox.tsx only swaps InboxHub → InboxPro and marks a whole conversation seen; InboxHub.tsx kept unused). Head NEW · WAITING · BUYERS · TODAY, chips, one row per customer per channel, 🔥 BUYER / 😟 UPSET tags from their words, customer page (channels, ORDERS · BOUGHT · RETURN · SINCE, ALL HISTORY timeline across channels + orders, PHOTOS, ORDERS, LOOKED AT, MIRA draft `bare`), PC 3 / 4 panes, light/dark. Bell → exact chat (existing _biz_msg_notify + notifyJump). ROSE file bizInbox.ts updated. LOCKED.
- Dec 18 2026 16:40 (owner OK, Connect-channels-mockup-v2): INBOX › CONNECT ＋ = ConnectChannels.tsx (own file): ring n/7, cards WhatsApp · Facebook Page · Messenger · Instagram · YouTube (SOON) · Website chat · Email with status, account, steps, CONNECT / DISCONNECT / TEST / COPY ADDRESS. Status from my_channels() (owner only, no tokens). Facebook through Meta's own login (fb-page). Shown in shop admin INBOX, ROSE INBOX and main admin › INBOX › MY ROSE BD tab. INBOX gets YouTube + Comments chips; comments show only buying questions. The old CONNECT line in BusinessInbox is no longer shown. LOCKED.
- 2026-12-18 MIRA DRAFT cost rule (admin/server+tokens/own key, never ours free) — supabase/functions/mira-draft/index.ts — docs/work-notes/2026-12-18-mira-cost.md
- 2026-12-18 Real company logos everywhere (BrandLogo.tsx) + fast CONNECT (press/spin, cache, shimmer, scroll) + Facebook connect via one-time state & fb-return.html — src/components/brand/BrandLogo.tsx, ConnectChannels.tsx, BusinessInbox.tsx, InboxPro.tsx, TrackingPixels.tsx, lib/fbConnect.ts, public/fb-return.html, vercel.json, supabase/functions/fb-page (v28), table fb_connect_states — docs/work-notes/2026-12-18-logos-fast-connect.md
- 2026-12-18 INBOX tabs (MESSAGES/ORDERS/NO REPLY/COMMENTS/CALLS/UPSET) + CALL/WHATSAPP buttons — src/components/workspace/InboxTabs.tsx, InboxPro.tsx — docs/work-notes/2026-12-18-inbox-tabs-calls.md
- 2026-12-18 Main admin Customers › CONNECTIONS bar + list logos — src/components/admin/CustomerConnections.tsx, AdminCustomers.tsx, functions admin_customer_channels / admin_channels_summary — docs/work-notes/2026-12-18-admin-connections.md
- 2026-12-18 Main admin ☀️/🌙 everywhere + no ● Open chip + logos in tracking/business info — index.css, MoneyDashboard, PcMenu, AdminScreen, AdminNav, RoseNav, AdminAds, ConnectSites — docs/work-notes/2026-12-18-admin-light-dark.md
- 2026-12-18 · Business menu short bars + tabs; MY WEBSITE only when an own other website is connected (owner OK, Business-menu-mockup) · PcMenu.tsx (business part), ViewTabs.tsx, useOtherSite.ts, WorkspacePage.tsx ("tabs:" branch), SettingsHub.tsx · note docs/work-notes/2026-12-18-business-menu-tabs.md
- Dec 18 2026 (owner OK, Paste-details-mockup): PASTE FULL DETAILS in Add/Edit Product — lib/pasteDetails.ts (free split, no AI, never price/stock) + components/workspace/PasteDetails.tsx, one block in StorePanel above PRODUCT IMAGES. LOCKED.
- Dec 18 2026 22:25 (owner): Admin › Customers tags — ROSE PREMIUM / ROSE TRIAL · nD / ROSE FREE and WEBSITE / WEBSITE TRIAL · nD apart; ROSE free month never PAID. Files: AdminCustomers.tsx, CustomerReach.tsx. Note: docs/work-notes/2026-12-18-customer-trial-tags.md. LOCKED.
- Dec 18 2026 23:00 (owner): ROSE voice on Messenger/Instagram cards until Meta approval (lib/metaWaitVoice.ts, ConnectChannels.tsx); free-time-ending alert to the owner, 3 days before, once a day (hooks/useTrialEndAlerts.ts, App.tsx, RPC admin_trials_ending admin only). Note: docs/work-notes/2026-12-18-meta-wait-and-trial-alerts.md. LOCKED.
- Dec 18 2026 23:20 (owner: deep check): order stock guard (_order_stock_ok in place_store_order_v5, store-app.js v172), shopTool true 'done' + exact product name. Note: docs/work-notes/2026-12-18-order-deep-check.md. LOCKED.
- Dec 18 2026 23:40 (owner): ROSE website setup help — roseFiles/websiteHelp.ts, wired in websiteGuides.ts + roseGuides.ts (website_help). Note: docs/work-notes/2026-12-18-website-help.md. LOCKED.
- Dec 18 2026 23:25 (owner OK): ROSE explains team on phone + PC — roseFiles/teamPhonePc.ts, roseGuides.ts. Note: docs/work-notes/2026-12-18-team-phone-pc.md. LOCKED.
- Dec 18 2026 23:30 (owner): IRIS checks the 5 agents' work and proposes fixes (owner only) — _shared/irisTeam.ts, iris-daily v13. Note: docs/work-notes/2026-12-18-iris-team-check.md. LOCKED.
- Dec 18 2026 23:50 (owner): Pathao/RedX delivery status sync (store-courier v29), team learns lessons from the owner (agentBrains/learnFromBoss.ts), IRIS shown as RAFI. Note: docs/work-notes/2026-12-18-courier-sync-learning-rafi.md. LOCKED.
- Dec 19 2026: NAIRA send gate (_shared/sendCheck.ts, fb-webhook v30 nairaGate on Messenger + comments, Gemini 2048) and TRUTH_NOW for all six agents (src/lib/agentBrains/nowTruth.ts via agentTalk.ts). Note: docs/work-notes/2026-12-19-mira-live-test.md
- Dec 19 2026: LIFETIME 26,000 / +ROSE 31,000 ('lifetime_rose') / hosting 8,000 from year 2 — server functions + every price text. Note: docs/work-notes/2026-12-19-lifetime-26000.md
- Dec 19 2026: agent_lessons (NAIRA stops + owner's own answers → lessons in MIRA's prompt), fb-webhook v31. Note: docs/work-notes/2026-12-19-agent-lessons.md
- 2026-12-19 · MIRA nightly self-check (mira_golden, mira_selfcheck, _mira_selfcheck_start/_eval, crons 06:21/06:41 Dhaka, mira-test v5) · supabase/migrations/20261219_mira_selfcheck.sql · docs/work-notes/2026-12-19-mira-selfcheck.md
- 2026-12-19 · ORDER SHIELD one person, many numbers: strong phone check, rival fake orders, bad words stop, VPN → SMS code, block the whole person, how long (7/30/forever), SAME PHONE box in Check a customer + order EDIT › FRAUD CHECK · _shield_score, shield_person, shield_block_person, shield_block_for, store-shield v23, store-app.js (inbox173), landing.html, OrderShieldTab.tsx, ShieldPerson.tsx, ShieldLookup.tsx · docs/work-notes/2026-12-19-shield-person.md
- 2026-12-19 · Store admin home: OPEN ROSE button shows MY ROSE BD logo (black rose on white, /icons/shop-admin-192.png), same as 00 INSTALL ADMIN APP · StoreOwnerTop.tsx
- 2026-12-19 · Small ROSE icons → MY ROSE BD logo (PC menu, RoseNav, PageInbox, ShopDashboard, StorePanel ×3, order notification, shop footer); ROSE's face kept on home, chat, talking face, team office, homepage hero · docs/work-notes/2026-12-19-rose-small-logos.md
- 2026-12-19 · Homepage ROSE balls black with white rose (rings grey); Download › Android APK card: red ROSE AI icon + what the app does · public/home-new/index.html
- 2026-12-19 · Shop websites PC look: ACCOUNT two columns; the 5-button bottom bar stays on PC (owner 16:14, header links removed) · store.html, store-app.js (inbox175)
- 2026-12-19 · Shop welcome mail to every new shop owner (shop-welcome-run, _shop_welcome_list, stores.welcome_mail_at, cron every 5 min) · docs/work-notes/2026-12-19-shop-welcome-mail.md
- 2026-12-19 · Admin › Customers › Gmail page: phone + WhatsApp numbers shown as big CALL / WHATSAPP buttons (CustomerPageTop.tsx)
- 2026-12-19 16:40 — Shop welcome mail v3: login Gmail shown under the shop name (YOUR SHOP card). supabase/functions/shop-welcome-run/index.ts (v3)
- 2026-12-19 17:16 — Shop welcome mail v4: "ভিডিও দেখে শিখুন" card with the YouTube guide (https://youtu.be/KksP2x77a8Q). supabase/functions/shop-welcome-run/index.ts (v4)
- 2026-12-19 19:10 — Auth mails (password reset 6-digit code etc.) go through Supabase Send Email hook → public.auth_send_email_hook → edge fn auth-mail → Brevo from info@myrosebd.com. supabase/functions/auth-mail, supabase/migrations/20261219_auth_mail_hook.sql
- 2026-12-19 19:30 — Password rule everywhere a new password is set: 8+ chars, 2 kinds mixed, Bangla hint, green tick. src/components/auth/PasswordRule.tsx (wired in LoginScreen signup, ForgotPasswordFlow, StorePanel SiteProfile); Supabase min length 8
- 2026-12-19 19:45 — New login look (owner's Claude Design canvas): Log in / Create account + Forgot password share src/components/auth/AuthShell.tsx (☰·logo·ROSE header, ☀/🌙 via usePanelLight, rose orb, sharp red style). LoginScreen.tsx + ForgotPasswordFlow.tsx render only; sign-in logic unchanged
- 2026-12-19 — Create account / Forgot / OTP screens follow owner canvas (phone +880, terms tick, stepper, 8-digit OTP boxes; Supabase OTP length 8). Files: src/components/auth/AuthShell.tsx, LoginScreen.tsx, ForgotPasswordFlow.tsx. Note: docs/work-notes/2026-12-19-login-design.md
- 2026-12-19 — Menu look: ChatGPT-style square rows + red branch line for ROSE menu (Personal/Student/Business) and main admin. Files: src/components/nav/SettingsRow.tsx, desktop/RoseNav.tsx, admin/AdminNav.tsx. Note: docs/work-notes/2026-12-19-settings-rows.md
- 2026-12-19 — Product limit per shop (250 default, admin sets in 2.2 Shops). Files: src/hooks/useProductQuota.ts, src/components/admin/AdminProductLimit.tsx, StorePanel ProductsTab wiring, AdminWebsiteBuilderDemo row. DB: store_product_limits + trigger. Note: docs/work-notes/2026-12-19-product-limit.md
- 2026-12-19 — Admin 2.1 Customers page all open one column + 2.2 Shops cards/report/invoices. Files: AdminCustomers.tsx (PlanBar/Line/Switch look), AdminShopsPage.tsx (new), AdminWebsiteBuilderDemo.tsx (wire). DB: admin_shop_detail. Note: docs/work-notes/2026-12-19-admin-customers-shops.md
- 2026-12-19 — 4.1 Site studio readable light/dark + owner admin view (OwnerAdminPreview.tsx). Note: docs/work-notes/2026-12-19-site-studio-look.md
- 2026-12-19 — PC top bar + admin left menu square/compact (DesktopHub.tsx DesktopTopBar, IrisButton.tsx pc, PcMenu.tsx). Note: docs/work-notes/2026-12-19-pc-topbar-admin-menu.md
- 2026-12-19 — Admin 5.1/5.2/5.3 parts stacked open (AdminStacked.tsx). Note: docs/work-notes/2026-12-19-team-app-stacked.md
- 2026-12-19 — ROSE/agents have NO main-admin knowledge (adminSecret.ts; roseAdmin.ts deleted; brain rows removed). Note: docs/work-notes/2026-12-19-admin-secret.md
- 2026-12-19 — Admin 5.1 Team full page: 4 tiles + A/B/C/D rows (AdminTeamPage.tsx, AdminScreen.tsx g_team). Note: docs/work-notes/2026-12-19-team-51-page.md
- 2026-12-19 — PC home/office/chat/agent page white-black (monoTheme.ts, AgentOffice, AgentStage, DesktopHub, App) + square corners everywhere (styles/square.css). Note: docs/work-notes/2026-12-19-pc-mono-square.md
- 2026-12-19 — 3.2 ROSE & You (was Voice & language): RoseAndYouList.tsx + labels. Note: docs/work-notes/2026-12-19-rose-and-you.md
- 2026-12-19 — 3.3 Phone control new look (PhoneControlList.tsx). Note: docs/work-notes/2026-12-19-phone-control-look.md
- 2026-12-19 — 3.5 Privacy controls one page (PrivacyList.tsx). Note: docs/work-notes/2026-12-19-privacy-one-page.md
- 2026-12-19 — 3.6 About & guide one page (AboutGuideList.tsx). Note: docs/work-notes/2026-12-19-about-guide-one-page.md
- 2026-12-19 — public/app-return.html new look (Google sign-in return page, his rose logo, motion, white/black). Hand-off script unchanged.
- 2026-12-19 — 6.3 My plan one colour family (PlanLook.tsx, MyPlans Bar, PremiumPage, AccountCard). Note: docs/work-notes/2026-12-19-my-plan-look.md
- 2026-12-19 — Audit: rest of round corners squared + dark navy cards neutral (styles/square.css). Note: docs/work-notes/2026-12-19-pc-mono-square.md
- 2026-12-19 — 3.1 Connections key guide (KeyGuide.tsx). Note: docs/work-notes/2026-12-19-key-guide.md
- 2026-12-19 — 02 Chats new look (ChatsList.tsx). Note: docs/work-notes/2026-12-19-chats-page.md
- 2026-12-19 — 4.4 Writer & documents (WriterPro.tsx). Note: docs/work-notes/2026-12-19-writer-pro.md
- 2026-12-19 — /demos: admin phone picture = real shop admin look (shop colour, numbers, chart, orders) + shop blocks square (public/demos/index.html).
- 2026-12-19 — /demos picture viewer: tap a phone picture → big view, ‹ ›, zoom −/+/pinch/double-tap, drag, swipe, × (public/demos/index.html).
- Dec 20 2026: NEW PHONE HOME (owner OK on rose_new_home_2.png) — src/components/home/PhoneHome.tsx, App.tsx shows it instead of HomeScreen (old file kept). Rose logo tap = voice; talk goes into CHATS; agent calls unchanged; greeting by name letters (Bangla/English); QUICK + RECENT / TEAM TODAY by user type; square, white/black, red accent.
- Dec 20 2026: NEW CHAT (owner OK on rose_chat_demo.png / rose_chat_menu_demo.png) — src/components/chat/ChatKit.tsx (colors, ChatComposer ＋ · 🎤 · TALK/↑, ChatPlusSheet, ChatEmpty, PhoneTabs); ChatScreen.tsx restyled (☰ opens the ROSE menu, history, clear with DELETE/NO, live-talk strip, HOME·CHATS·TOOLS·ME tabs); PC corner chat DesktopRosePanel restyled with its own ☰ inside the chat (Chat history, Writer, ROSE & You, Call an agent, Report, Delete) — the PC left ☰ untouched; PC orb kept (owner Dec 7).
- Dec 20 2026 00:34 (owner): PC corner chat — round orb removed; TALK in the box = instant voice (END while on, mic mute button), 🎤 = speak to type. DesktopHub.tsx.
- Dec 20 2026 09:15 (owner OK "ওইভাবে তৈরি করো … আগে মোবাইল"): PHONE HOME v2 — one-line greeting, tall live stage (src/components/home/LiveAvatar.tsx) showing ROSE or the called agent (event 'rose-agent-stage'), plays public/avatars/<id>/{idle,listen,talk}.mp4 when present else the picture; PICKED FOR YOU (3 asks by user type, onAsk sends to chat); write box with ＋ · 🎤 · TALK/END. QUICK and TEAM TODAY left the home. PhoneHome.tsx, App.tsx (onAsk).
- Dec 20 2026 09:30 (owner): phone home is FULL SCREEN — ROSE (video loop) fills the screen; header, greeting, status, picks, write box and tabs sit on top in glass bars. First ROSE loops (idle/listen/talk, 6 s, made from tiya-home.jpg with a mouth-open warp) in public/avatars/rose/; replace with the Google Flow videos when the owner makes them.
- 2026-12-20 · Business inbox = business only: inbox_add_many also skips bank/bKash/Nagad money SMS and names in inbox_ignore (own other Pages, personal contacts); phone + webhook copies of one Messenger message merged (trigger inbox_merge_twin). Private rows removed with owner's YES. · supabase/migrations/20261220_inbox_business_only.sql
- 2026-12-20 10:15 · Phone home: videos crossfade (all 3 loaded), a screen touch never ends the talk · LiveAvatar.tsx, PhoneHome.tsx
- 2026-12-20 10:31 · ROSE home videos: matching set idle (back) / listen / talk · public/avatars/rose/*.mp4
- 2026-12-20 11:05 · Voice: new talk always un-mutes the mic; chat: Gmail photo beside his messages, reply-style pill removed · useTiyaLiveVoice.ts, ChatScreen.tsx, PhoneHome.tsx
- 2026-12-20 11:10 · RAFI stage: round globe, moves up when he talks, info cards below · src/components/iris/IrisStage.tsx, RafiGlobe.tsx
- 2026-12-20 11:22 · Voice steps 1+2: phone voiceIsolation, start-of-speech sensitivity by room noise · useTiyaLiveVoice.ts, clientApi.ts, roomNoise.ts
- 2026-12-20 11:50 · Voice: mic reopened when it gives zeros mid-talk; RAFI findings only when asked · useTiyaLiveVoice.ts, agentBrains/iris.ts
- 2026-12-20 12:00 · Owner-only trial of gemini-live-1 (fallback 3.8 Live) · useTiyaLiveVoice.ts, clientApi.ts
- 2026-12-20 13:05 — Typed chat on a free key waits 12 s per model (was 25 s); Personality row hidden for the owner only (ownKeyVoice.ts, RoseAndYouList.tsx, VoiceLanguagePage.tsx, App.tsx). Note: docs/work-notes/2026-12-20-chat-wait-owner-personality.md
- 2026-12-20 13:15 — Live talk reopens by itself when personality/emotion/length/language changes (useStyleRestart.ts, App.tsx); Voice model row removed for everyone (RoseAndYouList.tsx).
- 2026-12-20 13:30 — News LIVE VIEW (rose-news function, newsLive.ts, NewsLiveView.tsx, newsRule.ts, App.tsx wiring, prompts.ts line). Note: docs/work-notes/2026-12-20-news-live-view.md
- 2026-12-20 13:40 — Messenger one reply for messages sent together (_shared/msgBurst.ts, fb-webhook) + ড় match fix (_shared/shopPicker.ts). Code in repo, deploy from PC pending.
- 2026-12-20 14:00 — Demo shops more categories/products (public/demos/moreitems.js + script tags in 5 pages, humanlook.js Bangla-name fallback). Note: docs/work-notes/2026-12-20-demo-more-items.md
- 2026-12-20 14:05 — demo additions moved into the end of public/demos/stores.js (shown everywhere stores.js loads).
- 2026-12-20 14:25 — Demo shops: black sticky bar with red ADMIN PANEL button (public/demos/store.html, store-app.js). Note: docs/work-notes/2026-12-20-demo-admin-bar.md
- 2026-12-20 Shop admin ☰ menu in ROSE row design (ShopMenuRows.tsx, AdminNav icon map, AdminFrame in StorePanel.tsx) — owner OK shop_menu_rose_rows
- 2026-12-20 /demos picture rows: ‹ left arrow (shows after moving right) — public/demos/index.html
- 2026-12-20 /demos 4 more admin pictures (Orders+shield, Courier, Add product, Inbox) — public/demos/index.html more()
- 2026-12-20 SEO guide: /blog/ponner-description-lekhar-niyom (product description writing) — public/seo/blog-ponner-description-lekhar-niyom.html, blog.html, sitemap.xml (scheduled SEO run)
- 2026-12-20 MIRA human talk section in site_settings.sales_talk (live) + Messenger memory 16 lines (needs fb-webhook deploy)
- 2026-12-20 Admin 2.1 Customers four parts + ADMIN › on rows (CustomerTabs.tsx, AdminCustomers.tsx)
- 2026-12-20 Facebook sign-in button (shows when provider ON) + admin SIGNED IN WITH (FacebookSignIn.tsx, SignInWith.tsx, admin_customers providers)
- 2026-12-20 Install scope /app (ROSE + shop admin app) and shop-customer Facebook sign-in (manifest, admin-manifest.js, store-app.js)
- 2026-12-21 · RAFI red everywhere + seen on the phone home (RafiHomeStage.tsx, useRafiPhoneHome.ts, LiveAvatar.tsx, iris/*). Note: docs/work-notes/2026-12-21-rafi-red-phone-home.md. LOCKED.
- 2026-12-21 · Phone home: greeting, status line and write box removed; one big bouncing round ball = talk/stop (HomeBall.tsx, PhoneHome.tsx). Note: docs/work-notes/2026-12-21-home-ball.md. LOCKED.
- 2026-12-21 · Voice heard-text: Bangla hint retried after 12 h, Hindi letters → Bangla (txFix.ts, clientApi.ts). Note: docs/work-notes/2026-12-21-voice-bangla-text.md. LOCKED.
- 2026-12-21 · Voice language follows Settings › Language on every model (voiceLang.ts, clientApi.ts). Note: docs/work-notes/2026-12-21-voice-language-follows-setting.md. LOCKED.
- 2026-12-21 · RAFI globe without eye (data lines), globe hidden once cards show, upgrades tab only on phone, ROSE text pace = real voice pace (RafiGlobe, IrisStage, AgentUpgrades, captionPacer). Note: docs/work-notes/2026-12-21-rafi-stage-pacer.md. LOCKED.
- LOCKED (owner, Dec 21 2026 23:10) — SECURITY FIXES 1 + RAFI NIGHTLY GUARD: _shared/smsSender.ts (payment SMS only from bKash/Nagad/Rocket senders), store-payment-sms, payment-sms, fb-webhook prompt guard lines, ownerTalk.ts owner-code try limit, guide-bundle admin/job-key only, rose_helper_pair wrong-code limit, rafi_security_nightly + security_baseline, .github/dependabot.yml. Note: docs/work-notes/2026-12-21-security-fixes-1.md
- LOCKED (owner, Dec 22 2026) — SECURITY 2: _shared/emergencyStop.ts + fb-webhook STOP-ALL hooks; site_settings_read hides sales_talk*. Note: docs/work-notes/2026-12-22-security-2.md
- LOCKED (owner, Dec 22 2026) — MIRA customer card (_shared/customerCard.ts + one line in fb-webhook); voiceDiag prints counter. Note: docs/work-notes/2026-12-22-customer-card-and-mic-check.md
- LOCKED (owner, Dec 22 2026) — MIRA sureGate + agent_gaps + naira_gap_book + leadNudge (OFF until owner text). Note: docs/work-notes/2026-12-22-mira-sure-gate-gaps-nudge.md
- LOCKED (owner, Dec 22 2026) — COMPETITOR ADS · ARIN (SEE ADS, MY PAGE ADS, GET IDEAS + voice). Files: src/lib/adLibrary.ts, src/components/workspace/CompetitorAds.tsx, rpc my_fb_pages. Note: docs/work-notes/2026-12-22-competitor-ads.md
- LOCKED (owner, Dec 22 2026) — naira_shop_cro + zayan_shop_calendar weekly shop notes (cron). Note: docs/work-notes/2026-12-22-naira-cro-zayan-calendar.md
- LOCKED (owner, Dec 22 2026) — InboxAsks (YES/NO inside INBOX). Note: docs/work-notes/2026-12-22-inbox-one-place.md
- LOCKED (owner, Dec 22 2026) — RAFI split page + RafiBlocks 01–07. Note: docs/work-notes/2026-12-22-rafi-split-blocks.md
- LOCKED (owner, Dec 22 2026) — Admin 2.4 INBOX hub (AdminInboxHub.tsx) + MiraDraft light/dark. Note: docs/work-notes/2026-12-22-admin-inbox-hub.md
- LOCKED (owner, Dec 22 2026) — AgentGlobe + AgentStage bars + RAFI ball + pc-frame glow. Note: docs/work-notes/2026-12-22-agent-globe-stage.md
- 2026-12-22 · NEON PHONE HOME (owner OK, demo-10 + his reference picture): NeonHome.tsx replaces PhoneHome on the phone (App.tsx swap; PhoneHome kept). Logo public/brand/myrosebd-logo.jpg. Lines start at the middle of each box's right edge and meet at one point on the ball's edge; dots run on them. Note: docs/work-notes/2026-12-22-neon-phone-home.md. LOCKED.
- 2026-12-22 15:20 · Neon home rings turn with his voice; called agent's voice fix (no second mic tap on swap, speaker woken) · NeonHome.tsx, useTiyaLiveVoice.ts. LOCKED.
- 2026-12-22 · MY VOICE = one button, 10 s of normal talk (no lines); WHO KNOWS YOUR VOICE by user type; ROSE tells once about it when she mishears (roseFiles/myVoiceHelp.ts) · MyVoicePage.tsx, VoiceLanguagePage.tsx, prompts.ts, roseBrain.ts. Note: docs/work-notes/2026-12-22-my-voice-10sec.md. LOCKED.
- 2026-12-22 15:30 · NeonNav on every phone page (HOME · CHATS · TOOLS · ME); home double buttons removed (bottom mic, SETTINGS = ROSE settings open, personal INBOX = CHATS) · NeonNav.tsx, App.tsx, NeonHome.tsx. LOCKED.
- 2026-12-22 16:10 · CHATS bottom bar = NeonNav; home: NEWS over TASKS left, TALK lower right · ChatScreen.tsx, NeonHome.tsx. LOCKED.
- 2026-12-22 16:15 · NeonNav also on every Settings sub-page (TOOLS/Workspace etc.) · App.tsx. LOCKED.
- 2026-12-22 16:58 · Phone home: round mic beside TALK back (owner asked) · NeonHome.tsx. LOCKED.
- 2026-12-22 17:05 · NEON PC HOME (owner OK demo-5): NeonPcHome.tsx in the PC dashboard tab (DesktopDashboard kept) · App.tsx. Note: docs/work-notes/2026-12-22-neon-pc-home.md. LOCKED.
- 2026-12-22 17:15 · Called agent silent → words spoken by turnSpeak + voice_trace swap/no_audio (clientApi.ts); chat TALK button smaller red outline (ChatKit.tsx). LOCKED.
- 2026-12-22 17:20 · PC: admin sees 6 (RAFI last), ☰ in top bar with logo · ROSE, menu only when open, TEAM hides while menu open; teamOrder.ts knowledge · NeonPcHome.tsx, App.tsx, DesktopHub.tsx, prompts.ts. LOCKED.
- 2026-12-22 17:25 · PC home: 4 boxes sit at the left of the free room, longer lines (NeonPcHome bx). LOCKED.
- 2026-12-22 17:40 · Kind NO for every user/agent (roseFiles/kindRefusal.ts, _shared/kindRefusal.ts, rose-team v22). LOCKED.
- 2026-12-22 17:40 · Ball rim turns (BallRim.tsx, phone+PC); PC agent report on card tap (AgentReport.tsx); news greeting fix. LOCKED.
- 2026-12-22 17:58 · PC one ☰ + BACK straight home + menu closes on home (PcMenu.tsx, App.tsx deskHome). LOCKED.
- 2026-12-22 18:02 · PC top bar full width (☰ always far left); ☰ menu opens below it (DesktopHub.tsx header col-[1/-1], PcMenu row-start-2). LOCKED.
- 2026-12-22 18:10 · rose-team v23: every team job reads his lessons, his NOs, playbook and this week's news. LOCKED.
- 2026-12-22 19:45 · team-ideas v21: owner lessons in every run; admin gets website + security ideas (Google). LOCKED.
- 2026-12-23 15:30 · SEO guide: /blog/ponner-packaging-korar-niyom (public/seo/blog-ponner-packaging-korar-niyom.html, blog.html, sitemap.xml). LOCKED.
- 2026-12-24 18:50 · MY ROSE BD EDITING (/edit, owner: "সব জায়গায় সিকিউরিটি ভাবে লক কর") — whole public/edit is LOCKED: text panel, text effects + animations, fonts, auto captions, play bar, keyframes, linkage, scrub + timeline pictures (strip.js, player.js, timeline.js), ending (endcard.js, ending.js), move/resize (stagedrag.js), mark ✕ + ad (markad.js, AdminEditorAd.tsx), export. Change a part only when the owner asks for that part.
- 2026-12-24 18:50 · Editor security: index.html Content-Security-Policy (code only from our site; talks only to listed addresses — a new outside address must be added there), sticker animation code removed (stickerimg.js noCode), Gemini key sent in a header, never in an address (aikey.js). LOCKED.
- 2026-12-24 18:50 · MIRA learned from the ads' chats: _shared/leadTalk.ts (LEAD_TALK, isSellerSpam), wired in fb-webhook for MY ROSE BD's own page. LOCKED.
- 2026-12-24 18:50 · SHOP ADMIN BANNERS: one place only — the old top slot (AllShopsBanner.tsx, 3:1), pictures from shop_banners (admin-1..6.jpg). No banner on the Dashboard under the title. LOCKED.
- LOCKED Dec 24 2026 20:05 (owner) — agentBrains/shopCraft.ts (selling craft per lane, one line in agentTalk.ts) + naira_product_check weekly cron + miraDescribe benefit-first. Note: docs/work-notes/2026-12-24-shop-craft-product-check.md
- LOCKED Dec 24 2026 (owner OK 20:13) — shop DASHBOARD with 7 tabs + ADD: src/components/workspace/dash/*, AdminDashboard wrapper in StorePanel.tsx, table store_plans. The chosen tab stays rose text + thin line, never a filled block. RLS tested with two owners: other shops and visitors blocked. Note: docs/work-notes/2026-12-24-shop-dashboard-7.md
- LOCKED Dec 24 2026 21:40 (owner) — ROSE / team answer the Page's customers: customerInboxTool.ts (yes to exact text before sending) and MIRA sees customers' photos: _shared/miraEyes.ts in fb-webhook. Note: docs/work-notes/2026-12-24-rose-customer-inbox.md
- LOCKED Dec 24 2026 22:00 (owner) — ANSWER FIRST for every job (ackFirst.ts), team learns from customers' chats (chat-learn, chat_insights), approved-message outbox (ownerOutbox.ts). Note: docs/work-notes/2026-12-24-answer-first-and-learning.md
- LOCKED Dec 24 2026 (owner OK 21:43) — shop DASHBOARD first page = dash/MixHome.tsx + mixHome.css (Sales Overview, names under the rings, round corners); other pages open from it with ‹ Dashboard. Replaces the 7 tabs. Note: docs/work-notes/2026-12-24-shop-dashboard-mix.md
- LOCKED Dec 24 2026 — full check (locks, links, SEO): black-guard.js waits while ROSE talks; src/lib/seoTitle.ts (whole-word Google titles); real shops carry no demo bar; HSTS header. Note: docs/work-notes/2026-12-24-full-check.md
- LOCKED Dec 24 2026 22:40 — security 3: shop icons carry no code (ICO/CSSV + zz_clean_icon), _shared/jobGuard.ts on all timed jobs, chat/photo limits. Any NEW cron function must call fromOurTimer first. Note: docs/work-notes/2026-12-24-security-3.md
- LOCKED Dec 24 2026 23:20 (owner) — MIRA says the real Messenger name with স্যার / ম্যাডাম (_shared/whoIsIt.ts, table customer_people); team learns the questions people ask (chat-learn `asks`); demo payments (demoPay.ts); website pictures of the new admin. Note: docs/work-notes/2026-12-24-who-is-writing.md
- LOCKED Dec 24 2026 23:15 (owner OK 22:52, 22:57) — myrosebd.com/editor page (public/editor), big Editor banners with their own admin bar (homebanners.js, AdminEditorBanners.tsx, site_settings editor_banners), Incomplete orders computer look (IncompleteWide.tsx). Note: docs/work-notes/2026-12-24-editor-page-banners-incomplete.md
- LOCKED Dec 24 2026 23:25 (owner OK) — shop admin menu: no Reports / Visitors bars, 06 = Tracking & Pixels; full pages open from Dashboard (Money: EXPENSES, FULL REPORT; Visitors: FULL REPORT). Note: docs/work-notes/2026-12-24-reports-visitors-bars.md
- LOCKED Dec 24 2026 23:35 (owner OK) — homepage VIDEO EDITOR section: public/home-new/index.html #editor + editor.css + editor.js (React copy: HomeEditor.tsx), pictures public/editor/shots. The front phone's banner = first Editor banner from the main admin, changes by itself.
- LOCKED Dec 24 2026 23:58 (owner's recording 23:42, video 23:49) — Editor text panel (fontpanel.js, texttplgrid.js, fontlist.js, fonts/lib2), home video (homevideo.js, plays only while seen, no Supabase storage). Note: docs/work-notes/2026-12-24-editor-fonts-video.md
- LOCKED Dec 25 2026 01:00 (owner's 7 pictures 00:13) — Editor: Cover page (coverpage.js, cover.js), page after export (sharepage.js, exportscreen.js), corner buttons (handles.js, stagehandles.js), Ratio (ratiopanel.js), phone layout (css/studio.css), NO watermark, CSP without inline scripts (never add onclick="" or an inline script). Note: docs/work-notes/2026-12-25-editor-cover-export-layout.md
- LOCKED Dec 25 2026 01:00 (owner 00:43) — Editor playing: clock.js, player.js sync / loop, strip.js decoder release, timeline.js setAt. The video leads the clock; never seek a playing video to catch up. Note: docs/work-notes/2026-12-25-editor-smooth-play.md
- LOCKED Dec 25 2026 (owner 08:35) — SCREENSHOT said = done: shotRescue.ts, shotTool.ts (contact ways, reason in the chat). Note: docs/work-notes/2026-12-24-screenshot.md
- LOCKED Dec 25 2026 09:00 (owner 08:42) — FashionHub: three piece and saree first (stores.js end block, humanlook.js __hlFirst / __special). Note: docs/work-notes/2026-12-25-fashionhub-women-first.md
- LOCKED Dec 25 2026 09:55 (owner 08:50) — MIRA understands first and answers in the right language: _shared/ourMira.ts, replyLang.ts (chatLang), fb-webhook answerOurs / askOwner, mira-test, 21 self-check chats. Note: docs/work-notes/2026-12-25-mira-understands.md
- LOCKED Dec 25 2026 (owner 09:28 OK, mockup website-price-only) — WEBSITE PRICE ALONE: never ROSE's plan next to it; 1 SHOP / 3 SHOPS; per month + money saved; total only where it is bought. WebPriceTable.tsx, public/webprice.js. Replaces the plan names and ROSE add-on lines of Nov 28 / Dec 14 / Dec 19. Note: docs/work-notes/2026-12-25-website-price-separate.md
- LOCKED Dec 25 2026 (owner 09:21 OK, mockups easy-start-phone / easy-start-pc-dark) — SHOP WITH ONE GMAIL TAP: StartStorePage.tsx, EasyLogin.tsx, easyShop.ts, ownerdoor.js, FirstShopCard.tsx, go.html/go.js, welcome mail button. No form at sign-up; owner buttons only for the owner. Replaces the Nov 30 login card, Dec 3 no-Google form and Dec 13 ONE LINE on /start. Note: docs/work-notes/2026-12-25-easy-start.md
- LOCKED Dec 25 2026 09:45 (owner) — a customer who gives a number is asked to leave a WhatsApp voice message on 01719188777: _shared/leaveVoice.ts (ourMira, fb-webhook inbox + our page comments). Note: docs/work-notes/2026-12-25-mira-understands.md
- 🔒 Dec 25 2026 (owner 09:55): MIRA daily look 4× a day (scheduled task, docs/work-notes/mira-daily-look.md) · same tap twice = one answer (_shared/msgBurst.ts) · plain words, never "free website" (_shared/plainWords.ts). LOCKED except the daily look's own wording lines.
- LOCKED Dec 25 2026 12:00 (owner 10:35, 10:36) — Editor in English only (never add Bangla to its buttons, notes or messages) · Animation panel (animpanel.js, vanim.js, vanimdata.js, css/animpanel.css, img/models/train.jpg) · text templates (tpldraw.js, tplwords.js). Note: docs/work-notes/2026-12-25-editor-english-animation-templates.md
- LOCKED Dec 25 2026 12:30 (owner 11:04) — ALL Animation names: public/edit/js/vanimmore.js (1,482 in all with vanimdata.js). Never change an id (vi:/vo:/vc: + name), saved projects use it.
- LOCKED Dec 25 2026 12:10 (owner) — gallery photos reach the product form in older ROSE apps and the demo admin: src/lib/photoPick.ts + lines in ProductPhotos, StorePanel imgUrl, demoDb, autoUpdate, main.tsx. Note: docs/work-notes/2026-12-25-gallery-photos.md
- LOCKED Dec 25 2026 12:55 (owner 11:25) — Editor clip panel (Video · Audio · Speed · Animation · Adjust): public/edit/js/clippanel.js, panel*.js, maskpanel/maskstage, pui, grade, luts, masks, layerfx, speedcurve, stretch, audiogain, voicefilters, soundchain, autolook, geo + css/clippanel.css. Note: docs/work-notes/2026-12-25-editor-adjust-speed-audio-video.md
- LOCKED Dec 25 2026 13:10 (owner 12:43) — the 16 demo shop names (Khabarwala, Poshakmela, Bazarjhuri, Shobponno, Furniturebari, Oshudhghor, Printghor, Beautymela, Mobilebari, Islamic Shombhar, Boibari, Cakebari, Tourbondhu, Ghorighor, Computerhaat, Machinehaat). Keys and links stay the old ones (?s=fashionhub). Note: docs/work-notes/2026-12-25-demo-names-add-product.md
- LOCKED Dec 25 2026 13:10 (owner 12:43) — ADD / EDIT PRODUCT: src/components/workspace/ProductForm.tsx + product-form.css, per-kind boxes at the end of public/demos/stores.js (ROSE_KINDS[kind].form, ROSE_TYPES), product page reads specs._kind (store-app.js prodKind). Never rename a spec key: saved products use it.
- LOCKED Dec 25 2026 14:20 (owner 13:00, 13:16) — Editor Retouch (Face · Body · Hair · presets) and Relight, AI remove, AI movement, Camera tracking, Tracking, Remove flickers, Enhance quality, Smooth slow-mo: public/edit/js/{facefx,posefx,vfx,heal,clipmove,track,slowmo,panelmore,retouchpanel,retouchstage,retouchdata}.js, img/retouch, vendor/face, vendor/pose. Never rename a key of retouchdata.js (saved projects and presets use them). Note: docs/work-notes/2026-12-25-editor-soon-tools-retouch.md
- LOCKED Dec 25 2026 14:15 (owner 13:52) — Editor FAST EXPORT: public/edit/js/framereader.js + export.js. Never go back to seeking a <video> for every picture; the old way is only the fallback. Note: docs/work-notes/2026-12-25-editor-fast-export.md
- LOCKED Dec 25 2026 14:20 (owner 14:01) — Editor Filters › Adjust and Video quality: public/edit/js/filteradjust.js. Adjust inside Filters never opens another panel. Note: docs/work-notes/2026-12-25-editor-filters-adjust-quality.md
- LOCKED Dec 25 2026 14:50 (owner 14:29) — NEW SHOP LIVE AT ONCE: store-subdomain function, cron shop-address-run, trigger zz_shop_address_again, StorePanel line instead of GET MY ADDRESS. Note: docs/work-notes/2026-12-25-shop-live-at-once.md
- LOCKED Dec 25 2026 15:00 (owner 14:22, 14:29) — MORE KINDS IN EVERY SHOP: end of public/demos/stores.js (ROSE_KIND_TYPES + 14 kinds), ProductForm type row, _shared/shopRange.ts = src/lib/agentBrains/shopRange.ts (keep the same). Never rename a kind or a box key: saved products use them. Note: docs/work-notes/2026-12-25-every-shop-more-products.md
- LOCKED Dec 25 2026 (owner 14:50) — SAMPLE PRODUCTS of the new kinds in 15 demo shops: last block of public/demos/stores.js. Rows and categories marked 'x' are demo only. Note: docs/work-notes/2026-12-25-every-shop-more-products.md
- LOCKED Dec 25 2026 (owner 15:37) — FAST AND SAFE: supabase/migrations/20261225_fast_and_safe.sql (rules ask once per question; anon has no direct write rights), _shared/chatSense.ts. Never put is_store_public(store_id) back into a table rule. Note: docs/work-notes/2026-12-25-fast-and-safe.md
- LOCKED Dec 25 2026 (owner 16:20) — EDITOR ON THE COMPUTER: public/edit/js/desk*.js + css/desk.css (screen, library, timeline, keyboard, tools, export window). Phone screen stays timeline.js. Never rename the item fields hd, mt, lk, grp, tr, gap, sub. Paid AI stays SOON. Note: docs/work-notes/2026-12-25-editor-computer.md
- LOCKED Dec 25 2026 (owner 16:52) — Editor REDUCE NOISE: noisepanel.js, purevoice.js, purevoice-worker.js, vendor/voice. The panel holds one switch only, never add anything to it. Note: docs/work-notes/2026-12-25-editor-reduce-noise.md
- LOCKED Dec 25 2026 (owner 17:09) — Editor AUTO CAPTIONS sheet and listening: capsheet.js, capengine.js, caplang.js, capworker.js, css/capsheet.css. Rows and order as in his recording. Note: docs/work-notes/2026-12-25-editor-auto-captions.md
- 🔒 Dec 25 2026 17:31 — Editor: black at the start (theme0.js, app.js key mrbd-edit-look), smaller rows/bars (css/compact.css), Edit captions (js/capedit.js), Bangla speech model (js/capbangla.js). Note: docs/work-notes/2026-12-25-editor-auto-captions.md
- 🔒 Dec 25 2026 17:47 — Editor Templates page (tvpage.js, tvdata.js, tvbuild.js, tv.css, tv/), free music (tvmusic.js, musicpanel.js, music/), Auto Captions CC button and Voiceover. Note: docs/work-notes/2026-12-25-editor-templates-page.md
- 🔒 Dec 25 2026 18:16 — Editor phone timeline: press and move pieces (holdmove.js, timeline.js, playbar.css). Note: docs/work-notes/2026-12-25-editor-hold-move.md
- 🔒 Dec 25 2026 18:21 — Editor round shapes (css/round.css, last css file), 157 more templates (tvdata2.js, tvlooks2.js), Following with 8 series (tvpage.js, tvdata.js SERIES). Editor only; the rest of the site stays square. Note: docs/work-notes/2026-12-25-editor-round-and-more-templates.md
- 🔒 Dec 25 2026 18:52/18:57 — Editor templates: photo boxes (tvpick.js), finished-video page (tvready.js, ready.css), series page, own file name per export so it lands in the gallery without a question (sharepage.js), 66 CC0 tracks + tvtune.js. Islamic templates keep our own quiet music. Note: docs/work-notes/2026-12-25-editor-template-steps-music.md
- 🔒 Dec 25 2026 20:15 (owner OK) — ROSE app download count (AppCount.tsx, home-new/app-count.js, table app_downloads): real numbers only, shown from 100, one phone once, starts at 0. Homepage Android card = /android. Note: docs/work-notes/2026-12-25-app-download-count.md
- 🔒 Dec 25 2026 21:30 (owner 20:47) — Team practice: mira-practice, _shared/practicePeople.ts, _shared/steadyAnswers.ts, replyLang.ts (Banglish stays Bangla), agentBrains/fieldCraft.ts, table mira_practice, nightly timer. Note: docs/work-notes/2026-12-25-team-practice.md
- 🔒 Dec 25 2026 21:22 (owner) — Website plans in Messenger, step by step, live prices only: _shared/planTalk.ts, answerOurs in fb-webhook, business_rules point 10. Note: docs/work-notes/2026-12-25-website-plans-in-messenger.md
- 🔒 Dec 25 2026 21:34 (owner) — Website plans step by step in ROSE for the whole team: src/lib/planSteps.ts (= _shared/planTalk.ts), planAnswer.ts, one line in agentTalk.ts, plansGuide.ts, mira-draft. Note: docs/work-notes/2026-12-25-website-plans-in-messenger.md
- 🔒 Dec 25 2026 21:39 (owner) — Lifetime explained (who runs it, why 8,000 a year, free service): LIFETIME QUESTIONS in _shared/planTalk.ts + lifeCare in src/lib/planSteps.ts. Note: docs/work-notes/2026-12-25-website-plans-in-messenger.md
- 🔒 Dec 25 2026 21:46 (owner) — ROSE 65 on the website for all; the Play app has its own play_version (BetaShared.ts). Note: docs/work-notes/2026-12-25-rose-65-for-all.md
- 2026-12-25 🔒 Sign-in returns to the ROSE app that asked (two apps on one phone): src/lib/signInReturn.ts, LoginScreen.tsx redirect lines, public/app-return.html hand-off. Note: docs/work-notes/2026-12-25-sign-in-right-app.md
- 2026-12-25 🔒 Mic that gives nothing is noticed and opened again (src/lib/micGuard.ts, one call in useTiyaLiveVoice.ts). Note: docs/work-notes/2026-12-25-mic-gives-nothing.md
- ⛔ REPLACED Dec 27 2026 by ONE ROSE (last lines) · 2026-12-25 🔒 Phone ROSE (ছোট রোজ) and PC ROSE (বড় রোজ) have separate talks (src/lib/twoRoses.ts; App.tsx, clientApi.ts, prompts.ts call it). Note: docs/work-notes/2026-12-25-two-roses.md
- 2026-12-25 🔒 Coloured look (owner OK 23:25): own entry scene for each one, three colours each, RAFI without laugh; old look (NeonHome, NeonPcHome, AgentStage) stays and returns with "পুরাতন রূপে ফিরে আসো" · src/lib/roseLook.ts, src/components/look/*. Never delete the old look. Note: docs/work-notes/2026-12-25-coloured-look.md
- 2026-12-25 🔒 Each team member has three colours that nobody else has (roseLook.ts LOOK_COLORS, 18 in all; owner 23:46). Never give two members the same colour.
- 2026-12-26 🔒 TikTok Pixel on myrosebd.com (public/home-new/tiktok-pixel.js, used by the home page and sitePixel.ts; ID from admin Tracking & Pixels). PageView only, never in the app, admin or shops. Note: docs/work-notes/2026-12-26-tiktok-pixel.md
- 2026-12-26 🔒 MIRA: lessons from real chats (_shared/realChats26.ts) and one answer when a person writes one more line meanwhile. Note: docs/work-notes/2026-12-26-mira-real-chats.md
- 2026-12-26 01:55 🔒 (owner 01:01) — a shop's buyers get shop answers only, by kind of goods, never website talk: _shared/shopMira.ts (fb-webhook, rose-chat, mira-draft, mira-test). Note: docs/work-notes/2026-12-26-shop-buyers.md
- ⛔ REPLACED Dec 27 2026 by ONE ROSE (last lines) · 2026-12-26 08:00 🔒 (owner 07:33) — phone ROSE rings the PC ROSE: src/lib/roseCall.ts, src/components/RoseCallIn.tsx, table rose_calls (hooks: App.tsx, clientApi.ts, usePremiumVoice.ts, pcRoute.ts, twoRoses.ts). Note: docs/work-notes/2026-12-26-phone-calls-pc-rose.md
- 2026-12-26 08:00 🔒 (owner 07:33) — MIRA: lessons from the night's chats, help + number = one answer: _shared/realChats26.ts, fb-webhook. Note: docs/work-notes/2026-12-26-mira-real-chats.md
- 2026-12-26 08:05 🔒 (owner 07:45) — after the price MIRA asks what they sell, not which plan (_shared/planTalk.ts, business_rules point 10); the day-after reminder is OFF (lead_nudge_text empty). Note: docs/work-notes/2026-12-26-mira-real-chats.md
- 2026-12-26 08:20 🔒 (owner 07:49) — she is always heard after a job: src/lib/turnGate.ts, src/lib/commentAsked.ts, hooks in clientApi.ts, whenSheSpeaks in roseLook.ts, tone in ackFirst.ts. Never drop a turn that has no words of his. Note: docs/work-notes/2026-12-26-she-speaks-after-a-job.md
- 2026-12-26 09:00 🔒 (owner 08:27) — Messenger: free days and courage first, price last, answers to tap: _shared/tapTalk.ts. Note: docs/work-notes/2026-12-26-messenger-taps.md
- 2026-12-26 09:00 🔒 (owner 08:27) — the call to the PC ROSE is seen on the phone: src/components/RoseCallOut.tsx, roseCall.ts, RoseCallIn.tsx. Note: docs/work-notes/2026-12-26-phone-calls-pc-rose.md
- 2026-12-26 09:20 🔒 (owner 08:40) — editor: New video page (newpick.js), Audio bar and pages (audiopage.js, audio.css, sfxlist.js, sfx/). Note: docs/work-notes/2026-12-26-editor-new-video-audio.md
- 🔒 Dec 26 2026 · Notebook of old mistakes: `scripts/old-mistakes.mjs` runs before every build (package.json "build"); lines are only added, never removed. Note: docs/work-notes/2026-12-26-old-mistakes.md
- 2026-12-26 10:25 🔒 (owner 10:11, OK 10:20) — editor ME pages: public/edit/js/mepage.js, helptext.js, css/me.css, src/lib/editReturn.ts. Corners a little round, our red. Never show invented numbers or a paid plan there. Note: docs/work-notes/2026-12-26-editor-me-pages.md
- 🔒 Dec 26 2026 — IMPORT products from a website link / Excel (shop admin › Products): src/components/workspace/ImportProducts.tsx, src/lib/productImport.ts, src/lib/productSheet.ts, supabase/functions/product-import, _shared/productFinder.ts. Note: docs/work-notes/2026-12-26-import-products.md
- 🔒 Dec 26 2026 — MIRA's guide video answer: supabase/functions/_shared/guideVideo.ts (17:40: 7 short videos too, each only from its own public time)
- 🔒 Dec 26 2026 (owner OK 10:54) — ACCOUNTS page (3.7, was PAYMENTS): ShopAccounts.tsx + ShopMoney.tsx, store_report.discounts; TODAY'S WORK first on the Dashboard: dash/TodaysWork.tsx. Note: docs/work-notes/2026-12-26-accounts-todays-work.md
- 🔒 Dec 26 2026 11:22 (owner) — security on every upload: scripts/security-doors.mjs in the build, _walls_check() + cron walls-nightly in the database. Never remove a check. Note: docs/work-notes/2026-12-26-security-every-upload.md
- 2026-12-26 · Shop admin app: the name under the icon = the shop's own name (owner 11:59, replaces "name MY ROSE BD" of Dec 17); the icon stays the black rose · api/admin-manifest.js
- 🔒 2026-12-26 · Editor music: 1,289 free songs (CC0, public domain and our own) in Top Picks / Standard / Extra, js/musictier.js, music/SOURCES.json, lists draw 40 at a time (audiopage.js, musicpanel.js). A song is added only with its licence written in SOURCES.json. Note: docs/work-notes/2026-12-26-editor-music-library.md
- 🔒 2026-12-26 15:15 · Editor phone timeline look (css/tlphone.css, js/timeline.js), from the owner's picture. Note: docs/work-notes/2026-12-26-editor-phone-timeline-look.md
- 🔒 2026-12-26 15:25 · Editor stays light: musicinfo.js is loaded by the Sounds page only (audiopage.js), never import it at the start; no new song files inside public/edit/music until there is separate storage. Note: docs/work-notes/2026-12-26-editor-music-library.md
- 🔒 2026-12-26 15:42 · Editor lanes and effect pieces (js/lanes.js, js/fxpiece.js, holdmove.js, timeline.js, desktl.js). Never rename ly, fxs, fxk. Note: docs/work-notes/2026-12-26-editor-lanes-effect-pieces.md
- 🔒 2026-12-26 15:53 · Editor: keyframe curves (keycurve.js, curvepanel.js), several timelines (timelines.js), guides and scopes (guides.js), look presets, export of the chosen part, phone Select / Copy / Paste / Group (multi.js), css/deskmore.css. Never rename kf.e, P.lines, P.line. Note: docs/work-notes/2026-12-26-editor-curves-timelines-multi.md
- 🔒 2026-12-26 16:31 · Editor templates seen big (tvview.js), likes / comments / share / reports (tvsocial.js), profile (meprofile.js), left column on a computer (css/tv2.css), tables and functions ed_*. Numbers are always real, never invented; never open the ed_* tables. Note: docs/work-notes/2026-12-26-editor-templates-profile.md
- 🔒 2026-12-26 17:40 (owner 16:50) · Editor quick tools (js/quick.js, quickvideo.js, quicksound.js, quickimage.js, shorts.js, css/quick.css) and Library box (js/projectbox.js: search, Trash 30 days, duplicate, .mrbd file). deleteProject must keep asking listProjects(true), or media of a project in Trash is lost. Note: docs/work-notes/2026-12-26-editor-quick-tools-library.md
- 🔒 2026-12-26 17:45 (owner 17:26, 17:28) · Add Product: "What are you adding?" is one row to pull left and right in every shop (TypeRow.tsx, type-row.css); 7 men's and kids' shoes in the fashion demo (stores.js). Note: docs/work-notes/2026-12-26-shoes-and-type-row.md
- 🔒 2026-12-26 17:50 (owner 17:32-17:46) · SHOP FOOTER in every shop: two numbers side by side, two Gmails side by side, small official WhatsApp and Gmail logos, no boxes (public/demos/shopfoot.js v7; a Gmail always on one line). Note: docs/work-notes/2026-12-26-shop-footer-side-by-side.md
- 🔒 2026-12-26 18:10 · MIRA tries again every minute (20 min) when no AI answered; 👍 after our question = yes: supabase/functions/_shared/tryAgain.ts. Note: docs/work-notes/2026-12-26-mira-tries-again.md
- 🔒 2026-12-26 18:20 (owner 17:59) · Every shop page can be scrolled to its end above the bottom bar (body.nofoot: store-app.js + shopfoot.js v8). Never give main less room on pages without the footer. Note: docs/work-notes/2026-12-26-shop-page-end-hidden.md
- 🔒 2026-12-26 20:20 (owner 19:54) · A given number always gets the two clear steps for a WhatsApp voice, written by code: supabase/functions/_shared/leaveVoice.ts; set-up / 99-taka / "talk tomorrow" answers: _shared/realChats26.ts. Note: docs/work-notes/2026-12-26-mira-real-chats.md
- 🔒 2026-12-26 20:50 (owner 20:27) · ROSE'S EYES: src/lib/phoneEyes.ts, src/lib/shotFromPeek.ts, phoneAgent.ts picture + stuck + done check, App.tsx afterOpen, take_screenshot "see"; DB _forget_pc_screens. A picture of a screen is never stored. Note: docs/work-notes/2026-12-26-rose-eyes.md
- Dec 26 2026 21:45: MIRA/ROSE say plainly that MY ROSE BD runs no adverts or boosting for others; tradesmen sell work, not goods (supabase/functions/_shared/ourServices.ts, fieldCraft.ts). LOCKED.
- 🔒 2026-12-26 22:00 (owner 21:36) — ONLY WHAT HE SAID NOW: src/lib/freshAsk.ts, shotSend.ts (Send only after his yes), videoTopic.ts, roseCall.ts open line. Note: docs/work-notes/2026-12-26-only-what-he-said-now.md
- 🔒 2026-12-27 02:20 (owner 00:14 – 01:44, "সবগুলো ভালো করে চেক দিয়ে লাইভ করে দাও") · 16 DEMO SHOPS: places and names (Gadgetbari, Thalabati, Electrohaat new; Printghor stays; Islamic things in Boibari), 731 products, no people or hands in any picture (look at every new photo first), changing main banners, "যা যা তুলে বিক্রি করতে পারবেন", no made-up reviews. stores.js block "Dec 27 2026", humanlook.js, tour.html. The team's list = _shared/shopPicker.ts + shopRange.ts (= src/lib/agentBrains/shopRange.ts, keep the same). Note: docs/work-notes/2026-12-27-demo-shops-refilled.md
- 🔒 2026-12-27 02:20 (owner 01:09, 01:44) · ADD PRODUCT › 3 Category: CategoryWrite.tsx (write or tap, a new name is made at SAVE, never twice), also in Offers. demoSeed.ts: every product keeps its own choices in a new shop and in the demo admin.
- 🔒 2026-12-27 05:12 (owner 02:15, 02:17, 02:21) · ONE ROSE: oneRose.ts, phonePc.ts (the phone runs the whole PC through pcRoute.ts), pcLater.ts + table pc_later (timed shutdown), pcBattery.ts, careRule.ts, whereHeTalks.ts; freshAsk.ts customer-inbox guard; replyChain.ts opens the comments again after each reply job; prompts.ts gives a voice talk only the last 40 minutes. Never bring back a second ROSE or a call between them. Note: docs/work-notes/2026-12-27-one-rose.md
- 🔒 Dec 27 2026 · MIRA any kind of question (`supabase/functions/_shared/anyQuestion.ts`, golden rows any_*): never made-up weather/news, never human life claims, under 18 only with a guardian, no "no risk" promise.
- 🔒 Dec 27 2026 (owner 09:55) · SHE SAYS WHEN IT IS DONE + EYES ON THE PC: src/lib/jobDone.ts, pcEyes.ts, readWhole.ts (wired in ackFirst, clientApi, useTiyaLiveVoice, pcAgent, phoneEyes, shotTool). Pictures are never kept; key, password and money pages are not looked at. Note: docs/work-notes/2026-12-27-says-when-done-eyes-on-pc.md
- 🔒 Dec 27 2026 (owner 10:08) · ONE ORDER = ONE JOB, THEN THE RESULT: src/lib/sameJob.ts (clientApi, useTiyaLiveVoice); reply pace 5-8 s for everybody, never shorter (App.tsx). Note: docs/work-notes/2026-12-27-one-order-one-job.md
- 🔒 Dec 27 2026 (owner OK 10:25) · WORKING NOW card: src/lib/workNow.ts, src/components/WorkNowCard.tsx (LookHome, NeonHome, ChatScreen, DesktopRosePanel, PcThinking), public/pc-frame.html small text, ROSE 68 strip `note`. Only real steps; typed words and private pages are never shown; nothing is stored. Note: docs/work-notes/2026-12-27-working-now.md
- 🔒 Dec 27 2026 11:00 · NEW SHOP DOOR: rule stores_owner_insert uses _my_store_room() (never read a table inside its own rule); _new_shop_check() must be ok after every change of table rules; cron new-shop-watch; api/spa.js sends "/start।" to /start. Note: docs/work-notes/2026-12-27-new-shop-door.md
- 🔒 Dec 27 2026 11:25 (owner 10:52) · MIRA help steps, one part per reply: _shared/helpSteps.ts; key-empty notice: _shared/keyEmpty.ts (fb-webhook). Note: docs/work-notes/2026-12-27-help-steps-and-key.md
- 2026-12-27 12:20 · FREE KEY TAKES OVER + ROSE KNOWS WHICH KEY RUNS (owner 11:59): lib/freeTakesOver.ts, lib/whichKey.ts, cron server-ai-watch (_server_ai_watch / _server_ai_flip), site_settings server_ai_why. The switch goes OFF only by itself on 402 / refused key and comes ON by itself only when it went OFF by itself; OFF by the owner's hand stays OFF. Never say a key, never talk about keys to a shop's customers.
- 2026-12-27 12:45 · PAID AI KEY, ONE DOOR (owner 12:39): MAIN switch (SERVER AI) ON only from the owner's own Gmail and never by itself; then only Gmails he switched ON in CUSTOMERS; OFF = nobody, not Claude or the team. _shared/givenKey.ts, views ai_given_keys / ai_server_keys, triggers guard_main_ai_switch + guard_admin_ai, check in security-doors.mjs. Claude never probes or tests on this key, never reads the vault. Note: docs/work-notes/2026-12-27-paid-key-one-door.md
- 2026-12-27 13:20 · PREMIUM NEEDS SWITCH + TOKENS (owner 13:09): premium_consume_own / server_ai_ok_user, premiumSwitch.ts. 0 tokens or month over = off even with the switch ON, one message, own free key goes on. Replaces the Dec 1 rule "the switch alone is enough".
- 🔒 Dec 27 2026 · FREE KEY + PAID KEY CHECK · both Google key forms (AIza / AQ.) are accepted everywhere, key in the header; every fb-webhook message keeps its key in its own room; team jobs ask `_shared/keyRoom.ts`; tokens go back when no answer. Nobody, not even the server tools, may turn the MAIN switch ON. Files: _shared/keyRoom.ts, givenKey.ts, whoPays.ts, fb-webhook, rose-team, team-ideas, useShopKeySync.ts, geminiRest.ts.
- 🔒 Dec 27 2026 · OSHUDHGHOR HERBAL · kind `herbal` in stores.js, 3 categories, 18 products, no cure promised, licence / DAR box stays. Note: 2026-12-27-oshudhghor-herbal.md
- 🔒 Dec 27 2026 · ROSE CALL TEST · desktop/callhelper: one number at a time, he presses call himself, 9-21 h, 6 min, says she is an AI, no voice saved, key never written. Note: 2026-12-27-sim-call-mira.md
- 🔒 Dec 27 2026 · CALL MIRA · public/call, functions/mira-call, _shared/callBrain.ts, MiraCalls.tsx: free key only, limits in _mira_call_open, no voice kept, admins only. Note: 2026-12-27-call-mira.md
- 🔒 Dec 27 2026 · 1-YEAR OFFER (owner OK 15:07) · 50% on 12 months for 15 days, ends by itself, never added to the friend discount; every page and the server read store_plan_totals_now, the normal prices stay in store_plan_totals; only an admin can switch it. Note: 2026-12-27-year-offer.md
- 🔒 Dec 27 2026 · SEO guide: /blog/google-business-profile-kholar-niyom (Google Business Profile for shops) — public/seo/blog-google-business-profile-kholar-niyom.html, blog.html, sitemap.xml (scheduled SEO run). Note: 2026-12-27-seo-blog-google-business-profile.md
- 🔒 2026-12-27 16:30 · PLAN END: 3 extra days, a mail a day, then closed, nothing deleted; 1 month of silence → a note to the owner only (owner 16:02). plan-end-mail, _shared/planEndMail.ts, _plan_over, _plan_closed_watch, _plan_end_mail_list. Mail timer ON since 16:27 with his yes (16:23); the look and words are his OK (16:25 mockup). Note: docs/work-notes/2026-12-27-plan-end-mail.md
- 🔒 2026-12-27 16:10 · "how do I make a website / log in" → guide video 1 (_shared/guideVideo.ts)
- 🔒 2026-12-27 16:50 · asked to be shown / how it is done → our guide video always goes along, by code (_shared/giveVideo.ts, wired in ourMira.ts); golden test d_show_me
- 🔒 2026-12-27 17:00 · PC chat: when an answer fails, the reason stands in the chat in simple Bangla (src/lib/chatErrorLine.ts, effect in App.tsx after desktopMode)
- 🔒 2026-12-27 17:15 · ROSE's eyes on a free key: light Gemini models read the screen first, a model at its limit rests, names of the window when no picture can be read (pcVision.ts askPicture, pcAgent.ts think, pcEyes.ts seePc, geminiQuick.ts)
- 🔒 2026-12-27 17:25 · "স্ক্রিনে কী আছে" typed → looks at once and says it (src/lib/screenAsk.ts, first in /api/gemini/chat); chat never waits on a model at its limit (modelsNow)
- 🔒 2026-12-27 17:40 · PC jobs: a button not pressed by name is clicked by its place (pcPressBack.ts), Calculator types the whole sum, reading the screen asks a second model after 5 s (hedge.ts)
- 🔒 2026-12-27 17:46 · PC questions are answered only after a real look: pcRoute.ts → screenAsk.ts, looseJson.ts, asksFact in pcPressBack.ts / pcAgent.ts (never from her last reply, never a guessed newest file)
- 🔒 2026-12-27 18:30 (owner 18:16) · BILL: black rose logo, live discount (_store_bill_parts), SAMPLE bill (billSample.ts), "… এর বিলটা পাঠাও" sends at once (billSend.ts) · pc-bubble.html drags on every pull · note 2026-12-27-bill-logo-discount-send.md
- Dec 27 2026 18:34 · BILL DESIGN: the first design stays (owner). BILLED TO = company name + website + kind from the server (`_bill_site`, `api/_siteKind.js`); never the word SAMPLE; before payment UNPAID; bottom lines "Web Development Company". Files: api/invoice.js, api/_siteKind.js, 20261227_bill_website.sql.
- Dec 27 2026 19:00 · BILL GOES BY ITSELF: online payment → checked in the database (_bill_wrong) → buyer's Gmail (bill-auto, _shared/billMail.ts, 20261227_bill_auto_send.sql). Taken on / Valid until always from the real plan. Never send a bill that does not fit, never twice.
- Dec 27 2026 19:45 · NOT THE SAME AGAIN: src/lib/promptOnce.ts, src/lib/ourNews.ts, newsLive.ts ownTalk + stop when he says something else, scripts/talk-check.mjs in the build. "নতুন আপডেট আছে?" = our own numbers, never a newspaper search.
- 🔒 2026-12-27 19:55 (owner 19:40) · The small round ball moves on every pull, also a hard one: public/pc-bubble.html (setPosition, older app = Windows drag), capabilities/rose.json (needs Windows 1.8.9), phone BallTouch.kt (ROSE 68) · note 2026-12-27-ball-moves-on-every-pull.md
- 🔒 2026-12-27 20:58 (owner 20:26) · MIRA never silent on a photo (miraEyes.ts second round, askPhoto.ts), candy and birds go to the right shop, sampleAsk.ts · note mira-daily-look.md
- 🔒 2026-12-27 21:38 (owner 20:46) · right demo shop for 205 everyday goods: _shared/moreGoods.ts + scripts/goods-check.mjs (in the build), ourMira.ts sure hint and cut-off guard · note mira-daily-look.md
- 🔒 2026-12-27 22:12 (owner 21:01) · MIRA thinks before she answers: _shared/thinkWays.ts, freeFirst.ts · note 2026-12-27-mira-thinks-research.md
- 2026-12-27 21:55 (owner 21:24) · NAIRA READS MIRA'S REPLY before it goes on our own Page inbox: _shared/nairaReads.ts (own file), called only in ourMira.ts; free key, 9 s at most, busy or odd → MIRA's own line goes, a customer never waits. Code refuses a new link, an unknown amount, a cut or much longer line. Function uploads use a fixed Supabase CLI version (deploy-functions.yml). Note: docs/work-notes/mira-daily-look.md
- 2026-12-28 · ONE REMINDER SAID ONCE: src/lib/remindOnce.ts (saveItemTool, clientApi, usePremiumVoice, useOwnerAlerts); the same thing at the same time is kept once; no second AI round after saving. LOCKED. Note: docs/work-notes/2026-12-28-one-reminder-warm-team.md
- 2026-12-28 · HOW THE TEAM TALKS (owner 08:30): src/lib/heartTalk.ts (all members, agentPersona) and supabase/functions/_shared/heartTalk.ts (MIRA with customers). LOCKED.
- 2026-12-28 · OUR FIRST VIDEO (owner 08:40): giveVideo.ts gives it once whenever someone asks how, is about to open a shop, is stuck, or MIRA sends the start link; never under a word about illness or a death. LOCKED.
- 2026-12-28 · LINK CARDS (owner OK 09:07, mockup New-Link-Card-In-Comment.jpg): our links on Facebook / Messenger / WhatsApp show their own picture. / · /start · /pricing · /demos · /shops · /mall · area and blog pages = public/share/card-shop.jpg; every demo shop its own card (middleware.js + api/_demoCards.js + public/share/card-<key>.jpg). Only preview robots get the card page; people always get the shop. Page titles for Google unchanged. LOCKED.
- 2026-12-28 · NEW WELCOME MAIL (same OK, New-Mail-Design.jpg): supabase/functions/_shared/welcomeMail.ts + public/mail/*. The old look stays in shop-welcome-run (NEW_LOOK switch); customers get the new one only after the owner has seen the test mail. Drawings: scripts/share-cards/.
- 2026-12-28 10:45 · MIRA SMARTER, ROUND 6 (owner 09:26): _shared/remembers.ts (his problem first, the free days told once, the number asked when a call is promised, slips of the pen) and _shared/brainPick.ts (the good free Gemini, 20 answers a day, is kept for hard questions). LOCKED. Note: docs/work-notes/2026-12-28-team-smarter-round-6.md
- 2026-12-28 · NEXT-DAY REMINDER THAT FITS THE PERSON (owner's yes 10:03 to the exact line): _shared/nudgeText.ts + leadNudge.ts; text in businesses.lead_nudge_text with {পণ্য}. Only known goods, only yesterday's writers, 9:00-21:30, once a day, never after a number / a no / an illness. Off: lead_nudge_text = null. LOCKED. Note: docs/work-notes/2026-12-28-reminder-fits-person.md
- 2026-12-28 · STEP-BY-STEP HELP MAIL (owner 10:19): shop-steps-mail, _shared/shopSteps.ts, _shared/guideLink.ts, _shop_steps_due(), shop_step_notes, public/mail/step-*.jpg. One missing thing at a time with its own video. Timer only after his yes. LOCKED. Note: docs/work-notes/2026-12-28-shop-steps-mail.md
- 2026-12-28 · COPY MEMORY · BRING BACK (owner OK 10:36): src/lib/memoryCopy.ts, src/components/settings/MemoryCopyCard.tsx, rose_memory_import(). Only adds, only his own rows, no secrets in the file. LOCKED. Note: docs/work-notes/2026-12-28-copy-memory.md
- 2026-12-28 · ROSE SPEAKS FIRST, CAMERA ON (owner OK 10:36): src/lib/cameraFirst.ts + one call in App.tsx. Never with the camera off, never more often than its limits, never a stored picture. LOCKED. Note: docs/work-notes/2026-12-28-camera-speaks-first.md
- 2026-12-28 · ROSE DRAWS ON THE SCREEN (owner OK 10:46): src/lib/roseBoard.ts, src/components/board/*. No bar, no button; shop numbers only from the real rows, never from the AI. LOCKED. Note: docs/work-notes/2026-12-28-rose-draws.md
- 2026-12-28 · WHAT IS ON HIS SCREEN (owner 11:14): src/lib/onScreen.ts. "কেটে দাও / বন্ধ করো" closes the open chart, bill, news or shops first; the talk ends only when nothing is open or he names the line / talk. LOCKED. Note: docs/work-notes/2026-12-28-on-screen.md
- 2026-12-28 · SEVERAL PC JOBS IN ONE SENTENCE, CLOSE ALL APPS, MY TASKS (owner yes 11:23): src/lib/pcMany.ts, pcCloseAll.ts, myTasks.ts. Never Alt+F4 on ROSE or the bare desktop, never an answer to "save?", tasks only of his own user_id. LOCKED. Note: docs/work-notes/2026-12-28-several-jobs-close-all-my-tasks.md
- 🔒 2026-12-28 · SHE REMEMBERS THE WHOLE TALK, LETS HIM FINISH (owner 13:34): src/lib/liveWindow.ts, src/lib/talkGate.ts, scripts/memory-check.mjs, wiring in clientApi.ts, handoffNote.ts, hearingRule.ts, careRule.ts. Never a fixed window again. Note: docs/work-notes/2026-12-28-she-remembers-the-talk.md
- 🔒 2026-12-28 · SHE THINKS BEFORE BIG ANSWERS, LEARNS HIS WORDS AND HER MISTAKES (owner 13:57): src/lib/deepThink.ts, src/lib/liveShort.ts, supabase/functions/_shared/companionPlus.ts. think_deeply only thinks, never acts; own free key or pool, never the paid key. Note: docs/work-notes/2026-12-28-smarter-rose-research.md
- 🔒 2026-12-28 · SHOW ONCE (owner OK 14:12): src/lib/showOnce.ts, src/components/settings/ShowOnceReview.tsx, choice in MyRecipes.tsx, taught job first in phoneAgent.ts; phone: ShowOnce.kt (ROSE 69). Never what he wrote, no picture, no password or bank page. Note: docs/work-notes/2026-12-28-show-once.md
- 🔒 2026-12-28 · ARIN RUNS AND LOOKS AFTER ADS (owner 14:37): functions ads-care, _shared/adRules.ts, src/lib/manageAds.ts, src/utils/roseFiles/adsStrategy.ts, goal "messages" in fb-ad-create. No change and no start without a question and his yes; the timer only gives notes. Note: docs/work-notes/2026-12-28-arin-runs-ads.md
- 🔒 Dec 28 2026: ROSE looks in real sources — rose-research, _shared/researchSources.ts, src/lib/roseResearch.ts. Web search (Parallel / Exa) only for admins; addresses are fixed; the answer only from what was found.
- 🔒 Dec 28 2026 (owner 16:48, MY ROSE FASHION): public/fashion/* is our own shop front (retail + wholesale); the shop row stays under the SECOND admin account, never the one that owns the Facebook business; wholesale price is worked out by the DB trigger a_wholesale_price; WholesaleBox.tsx, allProducts.ts. No invented sold counts, stars or vouchers. Note: docs/work-notes/2026-12-28-my-rose-fashion-first-version.md Round corners (owner 17:36) are for this shop only. No footer: our details live on the account page and come from COMPANY INFO.
- 🔒 Dec 28 2026 (owner 17:45, 17:47, 17:49, MY ROSE FASHION): public/fashion/lang.js (whole shop Bangla/English), auth.js (login with our sign-in system, own pass mrf_tok, never ROSE's session), settings page; category tiles and banners show real product photos, never drawn clothes. Note: docs/work-notes/2026-12-28-my-rose-fashion-language-login.md
- 🔒 Dec 28 2026 (owner 18:10, 18:45, FASHION NETWORK): FashionNetwork.tsx, FashionYear.tsx, FashionRetail.tsx, FashionOwners.tsx, SellOurProducts.tsx, fashionParts.tsx, fashion-net.css; DB functions fashion_*, tables fashion_shops/orders/payouts/owners (nobody reads them directly). Money is counted only by the database; only the MAIN Gmail takes an owner out; a partner shop never sets packed/sent/delivered. Note: docs/work-notes/2026-12-28-my-rose-fashion-network.md
- LOCKED Dec 28 2026 22:44 (owner): PRODUCT PAGE of every shop (demo + customers, phone + PC) in MY ROSE FASHION order: public/demos/pdp2.js (own file, only moves what store-app.js drew), size table from public/fashion/sizes.js, colours by picture (specs._col, ColourBox in the product form). Note docs/work-notes/2026-12-28-shop-product-page.md
- LOCKED Dec 28 2026 22:55 (owner): SHOP ADMIN APP opens the shop admin on computers too, every shop (App.tsx open=store step, WrongGmail.tsx). Test before any change there: docs/work-notes/2026-12-28-admin-app-opens-rose.md

- Dec 28 2026 23:29 (owner): MY ROSE FASHION reseller flow: an order comes to us only when the partner confirms / presses SEND; only our courier takes it; the main Gmail (owner 1) is never removable. Files: FashionSend, FashionWeeks, FashionAddShop, FashionTeam, FashionShopCards, supabase fashion_send / fashion_access. LOCKED.
- Dec 28 2026 23:49 to 23:54 (owner): MY ROSE FASHION starts in English; review cards (words left, photos right) in every shop; adminLang.ts never touches what the shop wrote or what is printed. LOCKED.
- Dec 29 2026 00:04 (owner): SHOP DETAILS ticks and ✓ SAVED (SavedTick.tsx); SHOWROOM folds on click, never on pointerdown (ShopPlaces.tsx). LOCKED.
- Dec 29 2026 00:14 to 00:19 (owner): RETURNS, one system for every shop (returns.js, StoreReturns.tsx, store_returns); RESELLER bar only with our products in the shop (ResellerStart.tsx); SAVE colours from the real answer (saveFeel.ts); blue tick only by the main admin. LOCKED.
- 🔒 Dec 29 2026: silkzo.com = our fashion shop's front (middleware.js line, public/shop-in.html with its fixed list of OUR domains, authTo in store-app.js, home in fashion/auth.js) and the team mail (staff-invite, _shared/staffMail.ts, staff_invites). Never put a domain we do not hold ourselves on the shop-in list. Note: docs/work-notes/2026-12-29-silkzo-and-team-mail.md
- 🔒 Dec 29 2026 12:35: SILKZO banner height (last block of public/fashion/shop.css), topbar.js, app.webmanifest: change only on his word.
- 🔒 Dec 29 2026 17:20 (owner 15:53, 16:34): SHOP CHAT WITH VOICE: public/shopchat/*, public/fashion/chatdoor.js, functions/shop-talk, _shared/shopTalkBrain.ts, table shop_talks. An order goes only through the shop's real form after a clear yes that the page itself has heard; never let MIRA or the server place it alone; never on our paid key unless that owner was given AI. Note: docs/work-notes/2026-12-29-mira-talks-in-shop-chat.md
- 🔒 Dec 29 2026 17:30 (owner 17:19): A KEY BELONGS TO ONE GMAIL. src/hooks/useKeyOwner.ts (before useShopKeySync in App.tsx): another Gmail on the same phone / PC sees CONNECTIONS empty. shop-talk uses only the key the shop's own owner put in; never connect one person's key to another shop, account or demo, also not the main owner's to his own second shop. Note: docs/work-notes/2026-12-29-key-belongs-to-one-gmail.md
- 🔒 2026-12-29 17:45 (owner 17:16–17:35) · Shop chat in every shop: public/shopchat/*, chatdoor.js, shop-talk. Only the shop's own owners' keys; demo shops never call the server; order only after the buyer's yes; prices spoken in full words. UNPUBLISH asks first. Note: docs/work-notes/2026-12-29-shop-chat-in-every-shop.md
- 🔒 2026-12-29 17:37 (owner: "এটা লক করো … আমার পারমিশন ছাড়া") · SILKZO's open/closed state: Claude never closes, hides or unpublishes it without his word. Guarded in the database too since 18:22 (_silkzo_close_lock on stores.published and store_hidden: only a signed-in admin or the main owner); never take that guard out or work round it.
- 🔒 2026-12-29 17:50 (owner 17:43) · Shop admin app: its name follows the shop's name also after installing (index.html manifest line, api/admin-manifest.js ?i=, shop-admin.html). Note: 2026-12-29-admin-app-name-follows.md
- 🔒 2026-12-29 18:25 (owner 17:55, 18:12) · Shops' front page: search on the banner (demos/topsearch.js); 22 files packed into shop-a.js / shop-b.js by scripts/shop-pack.mjs (never edit those two). Note: 2026-12-29-shop-front-and-two-files.md
- 🔒 2026-12-29 18:35 (owner 18:12) · Visitor tables have an hourly limit in all (site_visit_log 5,000; log_store_visit 20,000 a shop); homepage phones load their pictures only when near. Note: 2026-12-29-shop-front-and-two-files.md
- 🔒 2026-12-29 18:40 (owner OK 18:36, Price-Words-Mockup) · Website prices in plain words: site/PlanWords.tsx on /start; the same words in WebPriceTable.tsx and public/webprice.js (change together). Prices only from the live tables. Note: 2026-12-29-prices-in-plain-words.md
- 🔒 2026-12-29 19:30 (owner 19:07, 19:08) · Shop voice: MIRA closes the line only when the buyer said in this talk that he is done; an old goodbye never goes into a new talk; comes back by herself when the net drops; street noise (public/shopchat/noise.js). Note: 2026-12-29-shop-voice-stays-on.md
- 🔒 2026-12-29 20:25 (owner OK 20:18, 20:23) · Search box on the banner: clear like water, low, one small light button, in SILKZO and every shop; the language is changed in the account, never beside the search. Note: 2026-12-29-search-clear-on-banner.md
- 🔒 2026-12-29 21:10 (owner OK 20:53) · MIRA CHECK in main admin › Team: rules only, no AI, main admins only. Files: MiraCheck.tsx, function mira_check, table mira_trace. Note: 2026-12-29-mira-check.md
- 🔒 2026-12-29 21:20 (owner OK 21:06) · CLEAR CACHE in every shop admin: ClearCache.tsx, api/_clear_cache.js, tag in api/shop.js, function store_clear_cache. Clears saved pages only. Note: 2026-12-29-clear-cache.md
- 🔒 2026-12-29 · api/ may hold at most 11 public files (names without _): with middleware.js that is 12, the limit of our free Vercel plan. A new one goes inside an old one.
- 🔒 2026-12-29 22:22 (owner 22:15) · A given number is asked for a voice right in Messenger, MIRA hears and answers, the owner gets the words and the number: _shared/leaveVoice.ts, helpSteps.ts, voiceKept.ts. Note: docs/work-notes/2026-12-29-voice-in-messenger.md
- 🔒 2026-12-29 22:31 (owner OK 22:29) · GAVE THEIR NUMBER list (WHATSAPP opens with the words written, HE sends; CALL; DONE): src/components/admin/MiraNumbers.tsx, database mira_numbers / mira_number_mark, main admins only, never sends by itself. Note: docs/work-notes/2026-12-29-voice-in-messenger.md
- 🔒 2026-12-29 23:00 (owner 22:51) · Shop MIRA answers in every language by herself and understands every district's Bangla; district speech only when asked: _shared/anyLang.ts. Never set a Bangla-only hearing hint in the shops. Note: docs/work-notes/2026-12-29-every-language.md
- 🔒 2026-12-29 23:05 (owner 23:04) · One message 2-3 h after a person goes quiet, three lines he approved, never changed without his yes: _shared/quietNudge.ts. Note: docs/work-notes/2026-12-29-quiet-nudge.md
- 🔒 2026-12-30 (owner 08:14) · HEAR RIGHT + SECOND LOOK: _shared/hearWords.ts, hearFirst.ts, secondLook.ts, src/lib/hearWords.ts; wired in shopTalkBrain, callBrain, shop-talk, mira-call, rose-stt, sttChoice.ts, ownKeyVoice.ts, clientApi.ts. Shops get words only, never a language; a buyer never waits more than 5 s for the check. Note: docs/work-notes/2026-12-30-hear-right-second-look.md
- 🔒 2026-12-30 (owner 08:32) · MIRA DOES NOT HEAR HERSELF in the shop voice chat: public/shopchat/echo.js (chat.js, chatdoor.js, door-store.js). Never play her straight into ac.destination again. Note: docs/work-notes/2026-12-30-mira-does-not-hear-herself.md
- 🔒 2026-12-30 (owner 08:33) · Messenger: second look for customers' shops (fb-webhook), voice notes heard with the word list (miraVoice.ts). Our own inbox: nairaReads.ts.
- 🔒 2026-12-30 (owner 08:40) · KEPT ANSWERS of the shops: _shared/keptAnswers.ts, table shop_answers (server only), shop-talk. Only general, checked answers; any change of the shop's facts = answered anew. CALL MIRA uses /shopchat/echo.js. Note: docs/work-notes/2026-12-30-kept-answers-call-mira.md
- 🔒 2026-12-30 (owner 09:16) · EVERY ORDER'S LATER NEWS to Facebook, TikTok, Google in every shop: _shared/adEvents.ts, real-sales, table store_order_marks (server only), store-track; SILKZO: public/fashion/pixels.js. Runs in Singapore (TikTok refuses India). Cancelled only for orders the platforms were told about. Note: docs/work-notes/2026-12-30-cancelled-orders-told.md
- 🔒 2026-12-30 (owner OK 09:58) · MAIN ADMIN FIRST PAGE (AdminBoard.tsx, AdminPeople.tsx, admin-board.css, admin_board) and MAIN ADMIN COLOURS (admin-clear.css: ☀ all white, 🌙 all black, every word readable). Note: docs/work-notes/2026-12-30-main-admin-clear.md
- 🔒 2026-12-30 (owner OK 10:51) · BARS ON TOP of every main admin page (AdminBars.tsx, AdminCustomersHome.tsx; AdminMerged and AdminStacked draw it): one row of bars, only the chosen part shown; 2.1 Customers = full width list, a Gmail opens its own page, Back = the same list. Note: docs/work-notes/2026-12-30-main-admin-clear.md
- 🔒 2026-12-30 (owner 10:56-10:59) · a Gmail's page in Admin › Customers split into bars + VIEW WEBSITE (visitor's view only, never his admin panel): AdminCustomers.tsx, AdminPeople.tsx, admin-board.css
- 🔒 2026-12-30 (owner 10:59) · NO SPARE WORDS in every shop's MIRA: _shared/shortTalk.ts (thanks once), used by shopTalkBrain.ts and shop-talk. Note: docs/work-notes/2026-12-30-mira-no-spare-words.md
- 🔒 2026-12-30 (owner 10:59) · 2.2 SHOPS: full width list, a shop's own page in bars, website seen only as a visitor, a shop's admin only by SUPPORT ID (AdminShopsPage.tsx); To approve (AdminStack.tsx), Income, AI key & billing in thin bars.
- 🔒 2026-12-30 (owner 11:52) · ONE PRESS opens the shop chat: press() in public/fashion/chatdoor.js and public/shopchat/door-store.js. Never back to a plain onclick. Files under /shopchat/ are kept 1 hour: raise V with every change. Note: docs/work-notes/2026-12-30-shop-chat-one-press.md
- 🔒 2026-12-30 (owner 11:57-12:08) · SHOP MEMORY + GMAIL REVIEWS: shop_memory, shop_memory_orders, _shop_memory, add_gmail_review, _shared/shopMemory.ts, public/shopchat/remember.js, chat.js. Never an address, phone or somebody's words to MIRA; never one person's things to another; answers to a known buyer are never kept for others; a review only with Google sign-in, a delivered order and the buyer's own words. Note: 2026-12-30-shop-memory-reviews.md
- 🔒 2026-12-30 (owner 12:08) · THE BUYER SPEAKS → MIRA IS QUIET: SHOPCHAT_BARGE (echo.js), hold/goOn/listen (chat.js). Note: 2026-12-30-mira-quiet-when-buyer-speaks.md
- 🔒 2026-12-30 (owner 12:20) · HE SPEAKS → SHE IS QUIET everywhere: CALL MIRA (public/call/call.js), ROSE on phone and PC (src/lib/bargeIn.ts in clientApi.gateNoise, only adds to the old bar). ONE SENTENCE IS NOT BEGUN TWICE: src/lib/sameStart.ts in useTiyaLiveVoice.ts.
- 🔒 2026-12-30 (owner 12:20) · AFTER COMMENT REPLIES SHE STAYS on the Facebook screen, says it once, waits for his order; "আবার করো" = the comments right there; ROSE's own page only when he says so (src/lib/stayThere.ts; replaces Dec 12 21:34).
- 🔒 Dec 30 2026 — VOICE LIMIT (owner OK 12:47): 3 voice talks a day without an order → voice off 24 h (browser + Gmail), 3 such days a week → until UNBLOCK in INBOX. Buyers who ordered are free, never by internet address, writing and the order button never close. _shop_voice, shop-talk, voicelimit.js, InboxVoice.tsx. Note: docs/work-notes/2026-12-30-voice-limit.md
- 🔒 Dec 30 2026 — THE SHOPS' MIRA THINKS (owner 12:49): sellerMind.ts, productEyes.ts (table product_sight), moretools.js: looks at the product's photo, finds an order by number + mobile, asks the shop's owner, budget search. Never says cloth, quality or original from a photo. Note: docs/work-notes/2026-12-30-mira-thinks.md
- 🔒 Dec 30 2026 — EDITOR (owner 13:12-13:19): new video = size of the first video (origWH), frame around the chosen video (clipframe.js), left cut without a jump (timeline.js), Crop page (croppage.js, cropgeo.js, crop.a), Reduce noise with the voice guard (voiceguard.js). Never rename P.origWH or crop.a. Note: docs/work-notes/2026-12-30-editor-size-frame-crop-voice.md
- 🔒 Dec 30 2026 — EDITOR (owner 13:29, 13:37): phone bars Volume / Speed / Effects / Beats / Animations (phonebars.js, beatpage.js, stylefx.js, stylepanel.js, phonebars.css), AI Lab page (ailab.js, ailab.css), Templates as two columns on the phone, New Year 2027 templates and songs (tvlooks27.js). Never rename vis.sty / vis.ai / bts or the template ids; new templates only at the END of the list. Notes: docs/work-notes/2026-12-30-editor-phone-bars.md, 2026-12-30-editor-ailab-new-year-2027.md
- 🔒 Dec 30 2026 14:1x — SHOPS: ownerTaught.ts + shop_taught: only general answers of the owner are kept, never a price, a person or a day; only the shop owner's own key judges. Note: docs/work-notes/2026-12-30-mira-owner-taught.md
- 🔒 Dec 30 2026 14:2x — EDITOR Resize page (owner 14:05): croppage.js, css/resize.css. The frame fills the place, the picture moves; never measure once at the start (ResizeObserver).
- 🔒 Dec 30 2026 — src/lib/importLeft.ts (IMPORT remembers what is still OFF) and productsOf() in allProducts.ts (never `.limit(5000)` for products: the database gives 1,000).
- 🔒 Dec 30 2026 14:3x — EDITOR: ownShape() in store.js (wide video fills the width), phone timeline 52 px a second with square pictures, Resize reads fingers from e.touches.
- 🔒 Dec 30 2026 14:4x — src/lib/micBack.ts (she never says 'your voice was cut' twice), src/lib/fbSheet.ts (Facebook's new list), EDITOR Resize: smaller stays smaller (crop below 0).
- 🔒 Dec 30 2026 15:1x — MIRA's price lists and four answers: supabase/functions/_shared/planCard.ts (amounts only from the live tables, a mark never reaches a person).
- 🔒 Dec 30 2026 15:10 (owner): PERSONAL / STUDENT = the neon home and ROSE alone, no team, no business tools (`src/lib/onlyRose.ts`). Never give them the coloured look or a team member again without his word.
- 🔒 Dec 30 2026 15:10 (owner): GOOGLE PLAY app, a message to a name: opened with the text, said once, he presses Send; never "পাঠাবো?" there (`src/lib/playSend.ts`).
- 🔒 Dec 30 2026 15:11 (owner): the website worries are answered the same in calls, drafts and the app (`supabase/functions/_shared/planWhy.ts`).
- 🔒 Dec 30 2026 15:22 (owner named it): ROSE 70 on the website for everybody. Note: docs/work-notes/2026-12-30-rose-70-for-all.md
- 🔒 Dec 30 2026 — SEO guide /blog/courier-service-bachai-korar-niyom (public/seo/blog-courier-service-bachai-korar-niyom.html, blog.html, sitemap.xml). Note: docs/work-notes/2026-12-30-seo-blog-courier-choice.md
- 2026-12-30 · 17:00 · NEVER A BLACK SCREEN: lib/freshCode.tsx stays round everything in main.tsx; replies go to the last comment (replyMore.ts); the whole ring is the voice button (LookBall look-ring); a what-if is no report (shopIntent WHAT_IF); stars only from real reviews; admin_money without the admins' own Gmails; CONNECTORS (AdminConnectors.tsx) and MIRA LEARNED (MiraLearned.tsx) (docs/work-notes/2026-12-30-laptop-typing-tests.md)
- 2026-12-30 · 17:45 · THREE OWNERS, each his own keys (ownerKeys.ts, OwnersBox.tsx, store_owner_seen); shops write on Groq, speak and take orders on Gemini (groqTalk.ts); greeting with the shop name; only kinds that have goods; no key button in the shops (docs/work-notes/2026-12-30-three-owners-gemini-groq.md)
- 🔒 2026-12-30 18:00 (owner 17:46) · ARIN'S TWO LISTS IN META: _shared/adLists.ts, _shared/adListsRun.ts (in ads-care), src/lib/adLists.ts, table ad_lists. Only a Pixel that Meta shows in the person's own ad account; makes lists only, never changes a running ad, never deletes; terms are accepted by the owner himself. Note: docs/work-notes/2026-12-30-arin-two-lists.md
- 🔒 2026-12-30 18:50 (owner 18:19) · PC TALK STAYS ON: talkClock.ts, roomTalk.ts, voiceIdle.ts, aboutAThing in quietMode.ts · ROSE ACCESS: public/pc-frame.html, pcWorkShow.ts · WORD AND EXCEL: src/lib/office/*, officeExpert.ts. A window / app word never ends the talk. Note: docs/work-notes/2026-12-30-pc-voice-access-office.md
- 🔒 2026-12-30 19:30 (owner 18:50) · ARIN THINKS: src/lib/adSums.ts, adThink.ts, manageAds.ts (why, step, target, end, undo), _shared/adFacts.ts, adTarget.ts, ads-care. No ad changes without his yes to the exact question. Note: docs/work-notes/2026-12-30-arin-thinks.md
- 🔒 2026-12-30 19:40 (owner 19:31) · IMPORT READS 6VALLEY SHOPS: _shared/finder6valley.ts, used by productFinder.ts. Note: docs/work-notes/2026-12-30-import-6valley.md
- 🔒 2026-12-30 20:05 (owner OK 19:44) · IMPORTED FROM (FIND NEW, REMOVE ALL): ImportedFrom.tsx, importSources.ts, product_sources, import_remove. Note: docs/work-notes/2026-12-30-imported-from.md
- 🔒 2026-12-30 20:05 (owner 19:51) · DOES META GET THE NEWS: _shared/signalRules.ts, signalRun.ts, manageAds signals. Changes only after his yes; no token leaves the server. Note: docs/work-notes/2026-12-30-meta-gets-news.md
- 🔒 2026-12-30 20:20 (owner 20:04, 20:05) · META GUIDE AND ORDER ADS: src/utils/roseFiles/metaSetup.ts, _shared/adOrders.ts, goal "orders" in fb-ad-create. Built PAUSED, start only after a second yes. IMPORT of our own shops: _shared/finderOurs.ts (never another customer's shop). Note: docs/work-notes/2026-12-30-meta-guide-and-order-ads.md
- 🔒 2026-12-30 21:05 (owner 20:52) · META DOMAIN CODE: _shared/domainCode.ts, domain_code in signalRun.ts and manageAds.ts, meta tag line in api/shop.js. Note: docs/work-notes/2026-12-30-meta-domain-code.md
- 🔒 2026-12-30 21:25 (owner 21:12) · A STRAY WORD NEVER ENDS A REPLY JOB: src/lib/jobWords.ts (orderOf, strayInJob, noNewLine). hearWords.ts holds names only, never plain words. Note: docs/work-notes/2026-12-30-stray-word-in-reply-job.md
- 🔒 2026-12-30 21:45 (owner OK 21:20) · Team › NEEDS YOU and SCORES: needsYou.ts, teamMark.ts, NeedsYou.tsx, TeamScores.tsx, needs-you.css, SQL needs_you / needs_you_set / team_scores / team_mark. DONE never writes to a customer; an ad only after the exact question and CONFIRM; scores only from real checks. Note: docs/work-notes/2026-12-30-needs-you-scores.md
- 🔒 2026-12-30 22:45 (owner 22:26, 22:27) · DEMO SHOP = REAL SHOP: one front page for both (store-app home() + public/demos/demoreal.js, strip text in store.html). Never give demos a look of their own again. Note: docs/work-notes/2026-12-30-demo-same-as-real-shop.md
- 🔒 2026-12-30 23:00 (owner 22:26, 22:39) · FOUR PICTURES IN ONE MESSAGE: _shared/shopGrid.ts, public/demo-shots; the swipe cards stay as the safety net. Demo shops never show made-up reviews, stars or sold numbers. Note: docs/work-notes/2026-12-30-four-pictures-in-one-message.md
- 🔒 2026-12-31 09:40 (owner 09:25) · WHOSE TIME ENDS: src/lib/planEndsAsk.ts asked first in lifeAnswer.ts; the free-days alert is written in the chat too (useTrialEndAlerts.ts); a call is never a job (agents.ts). Admin only, reads only. Note: docs/work-notes/2026-12-31-whose-time-ends.md
- 🔒 2026-12-31 (owner 09:36, 09:38) · ONE VOICE ONE ANSWER and WHOLE BUSINESS: src/lib/speakGap.ts (app notes never cut her voice), src/lib/businessKnow.ts, database business_facts() (each person only his own business; phone numbers never to the AI). Note: docs/work-notes/2026-12-31-one-voice-whole-business.md
- 🔒 2026-12-31 (owner 09:49, 09:51) · THE MIND THAT LOOKS BY ITSELF and THINKING card: src/lib/agentMind.ts (reads only, never sends or changes; only the owner account until his word), thinkCard in src/lib/workNow.ts, side MIND in WorkNowCard.tsx. Note: docs/work-notes/2026-12-31-mind-that-looks.md
- 🔒 2026-12-31 (owner 09:59) · THE MIND READS THE WHOLE SITE: src/lib/agentRead.ts (reads only, his own login, never email / phone / address / buyer names), mindFirst in deepThink.ts, database shop_visit_rows. Never widen the columns without looking at privacy.
- 🔒 2026-12-31 (owner 10:11) · THE MIND FOR EVERYBODY: roles in src/lib/agentMind.ts and `who` in src/lib/agentRead.ts. A Student / Personal user never gets a business list, a shop owner never another shop, never a list with email / phone / address. Try new words with scripts/mind-lab.test.mjs + live-lab before going live.
- 🔒 2026-12-31 (owner 10:39) · LESSON BOOK of the mind: src/lib/mindLessons.ts. Lessons are methods by kind of question, never ready answers; add, do not shorten; exam in live-lab before going live.
- 🔒 2026-12-31 (owner 10:56) · LESSON BOOK part 2: src/lib/mindLessonsLife.ts; written things on the screen (splitWritten); danger answered at once. Never a medicine dose, never a share / coin / app tip, helpline numbers only after looking them up.
- 🔒 2026-12-31 (owner 11:10) · EXAM ROOM (scripts/mind-exam, live-lab exam) and master() in agentMind.ts. After any change of the mind: pack, deploy live-lab, exam, compare with the database, only then main.
- 🔒 2026-12-31 (owner 11:30) · WHO IS CALLED COMES: src/lib/callComes.ts, setTalkAgent / keepTalkAgent / dropStaleAgent in agentTalk.ts. Never compare with the saved name alone: it can be hours old.
- 🔒 Dec 31 2026 11:34 (owner): A QUESTION ABOUT FACTS GOES TO THE MIND FIRST (`src/lib/mindTurn.ts`, wired in `clientApi.ts` toMind + typed chat; `businessKnow.ts` gaveUp). The quick voice may not answer business / own-things questions from its head. Lists `mails`, `logins`, `money_sms`, `messages` in `agentRead.ts`: `messages` = only the inbox of HIS OWN business (admin too), numbers and mail addresses in the words hidden, people counted not rows, copies counted once; `mails` never gives the address. After any change: exam in live-lab, compare with the database, only then main.
- 🔒 Dec 31 2026 12:20 (owner 11:59-12:07): RIGHT ANSWERS. `mindDoubt.ts` (a careful colleague on HIS OWN Groq key only names the fault, never writes the answer), `mindSkills.ts` (what the team can really do; change it whenever a job is added or taken away), own work / sample in `agentRead.ts` (`ownPicture`) and `shopSetup.ts`: sample products of a new shop are never called his. `fb-page` ads_report: one message / purchase is counted once (max, `messaging_conversation_started_7d`), never added up over Meta's names. The look order ("পুরানো রূপে যাও") is read until the sentence is whole.
- 🔒 Dec 31 2026 12:30 (owner): SHE IS NOT STOPPED BY HER OWN VOICE: `src/lib/falseStop.ts` in clientApi.gateNoise and useTiyaLiveVoice (hold_on / go_on). A sound over her makes her hold, only a voice that goes on in her silence stops her. A dead mic (zeros) never teaches the echo. App notes wait up to 60 s while she is heard (speakGap). `business_facts()` counts people by name and messages without copies.
- 🔒 Dec 31 2026 12:50 (owner 12:44): THE RIGHT PAGE FIRST: `src/lib/mindBook.ts` (his Bangla words → our own knowledge files, laid out before the first thought), files `orderJourney.ts`, `whatShopGets.ts`. A question "can you / who does it / what if" is answered from the book, never "that is the owner's job" from the head. When a feature changes, change its file. A shop owner never gets a page marked admin. The word "order" alone no longer brings today's order report into another question.
- 🔒 Dec 31 2026 13:05 · A TYPED QUESTION IS NOT LOST on reload: src/lib/pendingAsk.ts; typed questions with Premium ON go to the mind on his own key first (App.tsx).
- 🔒 Dec 31 2026 13:10 · THE CHECK DOES NOT KEEP HIM WAITING: teacher (master) and checker (mindDoubt) read at the same time in agentMind.ts; exam before any change.
- 🔒 Dec 31 2026 13:55 · THE MIND, EXAMS 13-18: priceFacts, peoplePer, shopLines, shopHow.ts, plainNames, DENIES / SENDS_AWAY, livePrices refresh. Exam in live-lab before any change.
- 🔒 Dec 31 2026 14:00 · STOPPED ONLY BY HIS WORDS, NO LONG SILENCE, CLOCK TIMES, GOODBYE: falseStop.ts, clientApi toMind / gateNoise, timeWords.ts, agentRead oldNames / from_time, mindTurn saysBye. His voice test first, then change.
- 🔒 Dec 31 2026 14:15 · AN OPEN ROSE LOADS NEW VERSIONS ITSELF: freshWhileOpen.ts (idle 90 s, nothing written, no sound, no editor), started by autoUpdate.ts.
- 🔒 Dec 31 2026 14:25 · EDITOR, A FILTER COVERS THE WHOLE CLIP, THE LINE GOES TO THE CUT: public/edit/js/fxpiece.js lay / spanAt, fxspan.js, timeline.js toEdge.
- 🔒 Dec 31 2026 15:00 · EDITOR ADJUST ON THE PHONE: looksheet.js / looksheet.css (one slider, three tabs, sheet under the play bar). Computer: filteradjust.js as before.
- 🔒 Dec 31 2026 15:00 · MIND: teacherLate (agentMind), stayed_away_counted + website sign-ins (agentRead).
- 🔒 Dec 31 2026 14:55 · EDITOR, PULLING THE EDGE: stripanchor.js, timeline.js edgeAt / trimming, desktl.js shiftL, white line over the video; freshedit.js + scripts/edit-version.mjs.
- 🔒 Dec 31 2026 15:40 · EDITOR EFFECTS AND VIDEO QUALITY: fxlook.js, bgfx.js, looksheet.js lookQuality, line after delete. Never a flat colour coat or hard contrast in an effect; never move the section numbers in ccfx.js.
- 🔒 Dec 31 2026 15:20 · APPS AND DOWNLOADS: use_counts, count_use, admin_use_counts, public/use-count.js, edit/js/usecount.js, AdminUse.tsx.
- 🔒 Dec 31 2026 (owner 15:06) · HOMEPAGE TEAM GUIDE (public/home-new/team-guide.js, .css) and THE BALL WEARS THE COLOUR OF THE ONE ON THE HOME (src/lib/ballColor.ts → pc-bubble.html, pc-frame.html; six members, three colours each) · note 2026-12-31-team-guide-ball-colour-shop-start.md
- 🔒 Dec 31 2026 (owner OK 15:20) · FIRST PRODUCTS card [NOT SHOWN since 23:47, owner: normal panel at once] for empty new shops: src/components/workspace/FirstProducts.tsx (samples only hidden, never deleted; SEND ON WHATSAPP) · note 2026-12-31-first-products-card.md
- 🔒 Dec 31 2026 (owner 15:25) · WHO SEES THE AD: adsTarget.ts (guide ads_target), manage_ads audience, _shared/adAudience.ts (names looked up at Meta, OR never AND, nothing invented; build PAUSED, start only after his yes) · note 2026-12-31-ad-target-brain.md
- 🔒 Dec 31 2026 (owner 16:11, 16:13) · BIG HAND, five steps for a new shop owner (public/demos/bighand.js, ownerdoor.js, shop-admin-hand.js, src/lib/bigHand.ts) and PRODUCTS › ADD MANY (AddMany.tsx) · note 2026-12-31-big-hand-add-many.md · Dec 31 22:12 (owner): replaced by the floating ring (bighand.js v2), see 2026-12-31-ring-and-app-card.md
- Dec 31 2026 20:41 (owner OK, Start-Page-Phone-Demo): /start = every demo shop inside a phone, real demo shop opens in a big phone on tap, Google and "১৫ দিন ফ্রি" under each, the Google button always hands over ITS design. Files: src/components/site/StartPhones.tsx, public/start-shots, StartStorePage.tsx (google, designs).
- Dec 31 2026 21:22 (owner): the category boxes on every shop's home look like SILKZO: picture alone in a rounded box, name small under it, room above, ONE row (public/demos/catpic.js); MIRA landing page and trust answers (_shared/landingTalk.ts, trustTalk.ts): only true facts, never a guarantee of sales, never "Meta approved".
- Dec 31 2026 21:27 (owner OK): FOR YOU row under the categories (public/demos/foryou.js): counts only on the customer's phone, red -% only for a real discount, one row; never bring "Recently viewed" back on the home beside it.
- Dec 31 2026 21:34 (owner): on /start the Google button under a design ALWAYS shows the list of Gmails, also when signed in; no shop without a Gmail chosen just now.
- Dec 31 2026 21:48 (owner OK): 00 INSTALL ADMIN APP shows only on a phone without the app and comes back when the app is deleted (src/lib/adminAppHere.ts). A live shop's first admin page has no UNPUBLISH, OPEN STORE, CLEAR CACHE; the first and last are in Settings › shop's name › Shop controls.
- Dec 31 2026 22:06 (owner): the ☰ list on a Gmail page in the main admin is solid and readable (src/components/admin/GmailMenu.tsx); its four actions are unchanged.
- Dec 31 2026 22:20 (owner): links from a shop into its admin use /shop-door, never /app (the ROSE Android app takes /app links over); a failed Google return from /start goes back to /start (src/lib/startAgain.ts); a deleted Gmail is signed out in the shops (public/demos/gone.js, only on "user_not_found").
- Dec 31 2026 22:35 (owner, his drawing): a new owner sees a floating ring and arrow (never a dark page or a card of words), and the admin app as an app card with one green Install (bighand.js v2, ownerdoor.js, shop-admin.html).
- 🔒 Dec 31 2026 22:46 (owner): /start shows the website's prices under all the phones (StartPrices.tsx); between the Gmail login and the new shop only the calm screen (StartMaking.tsx), never a price; the login card's prices open only on a tap. Note: docs/work-notes/2026-12-31-start-prices-calm-login.md
- 🔒 Dec 31 2026 23:19 (owner): a shop's admin has its own short login (ShopLogin.tsx: icon, shop's name, one Google button), never ROSE's big login page; from the install page Google opens at once. Note: 2026-12-31-shop-login-short.md
- 🔒 Dec 31 2026 23:21 (owner): prices on /start: old price struck through first, then the price, under it only the per cent (StartPrices.tsx).
- 🔒 Dec 31 2026 23:35 (owner): every shop's admin app has its own address /shop-app/<shop id> (admin-manifest.js, index.html, main.tsx, vercel.json), never /app again for a shop: Chrome installs only one app per address. Note: 2026-12-31-shop-app-own-address.md
- 🔒 Dec 31 2026 23:47 (owner): after shop name + WhatsApp number the NORMAL admin panel comes at once: no "এরপর যা করবেন" list, no first-products card. 23:45: the shop admin app opens with its icon and name, big files loaded beforehand (shop-app-files.ts, shop-boot.js). Note: 2026-12-31-shop-app-own-address.md
- 🔒 Dec 31 2026 23:55 (owner): TWO DOORS: /shop-app = a shop's admin, /app = ROSE; the address alone decides, never a memory on the phone; from one to the other only by a press (twoDoors.ts, index.html). INSTALL ADMIN APP never inside an installed app. Replaces the Dec 1 and Dec 4 automatic landings and the Dec 24 12-hour memory. Note: 2027-01-01-two-doors.md

- 🔒 Jan 1 2027 MIRA ONCE ONLY + SAME LETTERS + OWN NAME + NIGHT LINE (onceOnly.ts, sameLetters.ts, ownName.ts, nightHours.ts): one sample shop per person for the whole chat; the history keeps Bangla. /start ONE COMPUTER + ONE PHONE (StartScreens.tsx, public/start-pc). SHOP PRODUCTS NEWS (_shop_products_news, cron every 5 min): the shop's number only for our admins, a shop's team only its own shop. DOMAIN WORTH 1,500 Tk. Change only when the owner asks.
- 🔒 Jan 1 2027 SILKZO VERIFIED SIGN: fashion_start must keep 'verified' in its list of columns.
- 🔒 Jan 1 2027 01:57 (owner) VERIFIED SIGN = ROSE red #e11d48 everywhere (replaces the blue of Dec 29), never blue or green; opens after 1 month; NID, passport or driving licence; only the main admin approves.
- 🔒 Jan 1 2027 02:01 (owner: "এই কালার কখনো পরিবর্তন হবে না") VERIFIED SIGN COLOUR: scripts/verify-colour.mjs runs in every build; another colour = no build. Never take it out of the build and never change #e11d48. SHOPS NEED HELP (_shops_need_help): only our admins, once a shop.
- 🔒 Jan 1 2027 02:04 Shop admin first page: the Verified sign after the shop's name (StoreOwnerTop.tsx), only when verified. Admin header rose is black in light (index.css).
- 🔒 Jan 1 2027 02:35 MIRA FOCUS (_shared/focus.ts): price, safety and honesty rules are always read; only how / goods / ads / any chapters may be left out. Compare on the golden set (mira-test, whole:true) before any change.
- 🔒 Jan 1 2027 02:08 (owner) VERIFIED SIGN IN TWO PLACES for every verified shop: its website and after its name in its admin; verify-colour.mjs refuses a build without the admin one.
- 🔒 Jan 1 2027 10:40 CALL NAME (_shared/callName.ts): only the first real name, never a middle or half name (আব্দুর, উম্মে). SHORT PARAGRAPHS (_shared/airy.ts): changes no word.
- 🔒 Jan 1 2027 11:15 A NOTE PER PERSON (customer_notes, _shared/personNotes.ts): server only, five fields, never numbers / mails / passwords; one person's note is read only in that person's chat.
- 🔒 2027-01-01 12:54 (owner 12:46, his standing word of Dec 31 23:56) · MIRA: THE SAME LINE ONCE (_shared/saidBelow.ts) and ONE JOB WHEN THEY ASK TO BE SHOWN (_shared/oneHelp.ts), our own inbox only. Note: docs/work-notes/2027-01-01-team-teacher.md
- 2027-01-01 · TIKTOK PIXEL IN ALL SHOPS: TiktokAnalyticsObject and q._i[id]._u must stay in public/demos/store-app.js and public/fashion/pixels.js, else TikTok gets nothing
- 2027-01-01 · MIXED GOODS (mixedGoods.ts, one line in ourMira.ts): goods of 3+ kinds → one shop for all, the demo is only a sample
- 2027-01-01 15:02 (owner 15:00) · quietNudge.ts has a fourth approved line, goods; the other three unchanged, none changed without his yes
- 2027-01-01 · BANGLADESH AND WORLD GUIDE (src/utils/roseFiles/places, mindLessonsPlaces.ts): LOOK_RULE stays on top of every file; never a fee, hour or road number in them. Note: 2027-01-01-bangladesh-world-guide.md
- 2027-01-01 17:13 · HOW A GOOD SELLER TALKS (goodTalk.ts, chatMend.ts, GONE in nudgeText.ts): month price first when asked about after the free days; busy people are asked only for a time; no reminder after a refusal
- 2027-01-01 · ARIN TEACHES (arinTeaches.ts, mindLessonsOrders.ts): knowledge only, unlocks nothing; order lessons never for Student / Personal. Note: 2027-01-01-arin-teacher.md
- 2027-01-01 · THE LINE IS TAKEN UP AGAIN (quotaPause.ts, clientApi.tryHeal): own key only, twice in 3 minutes; never on a Premium token. Note: 2027-01-01-line-taken-up-again.md
- 2027-01-01 · ZAYAN TEACHES (zayanTeaches.ts, mindLessonsVideo.ts, _shared/nextVideo.ts): ideas from what was really watched, never an invented customer, sale or button. Note: 2027-01-01-zayan-teacher.md
- 2027-01-01 · NAIRA TEACHES (nairaTeaches.ts, mindLessonsCheck.ts): yes / no before any mark, 'not found' is not 'wrong'. Note: 2027-01-01-naira-teacher.md
- LOCKED 2027-01-01 · SHOP CHARTS (dash/ShopCharts.tsx, shopCharts.css): only real orders, never a sample number; one component for all shops. Note: 2027-01-01-shop-charts.md
- LOCKED 2027-01-01 · MAIN ADMIN DASHBOARD (MainDash.tsx, mainDash.css, AdminBoard.tsx): income never counts the admins' own Gmails; the six bars on top stay. Note: 2027-01-01-main-dashboard.md
- LOCKED 2027-01-01 · BACK KEEPS THE PLACE (src/lib/keepPlace.ts, used by AdminScreen / PinkMenu). Note: 2027-01-01-back-keeps-place.md
- LOCKED 2027-01-01 · SHOP DASHBOARD ROUND 2 (ShopSteps.tsx, MixHome.tsx, ShopCharts.tsx, .rose-adm dark = black). Only real numbers; no navy. Note: 2027-01-01-shop-charts.md
- LOCKED 2027-01-01 · 06 OPEN SHOP ADMIN: the only door into a customer's admin, only with the RS code he gives; stays one bar at the bottom. Note: 2027-01-01-open-shop-admin.md
- LOCKED 2027-01-01 · ONE GMAIL (src/lib/oneGmail.ts; MY DETAILS: only the owner's Gmail is called STORE OWNER). Note: 2027-01-01-one-gmail.md
- LOCKED 2027-01-01 · FEW WORDS (supabase/functions/_shared/fewWords.ts). Note: 2027-01-01-few-words.md
- LOCKED 2027-01-01 · BANNERS AT ONCE (src/lib/freshShop.ts; store-app.js adds no made-up banner). Note: 2027-01-01-banners-at-once.md
- LOCKED 2027-01-01 · GOOGLE LOGIN IN CHROME (src/lib/phoneBrowser.ts) and FACEBOOK BUTTON AWAY until it works. Note: 2027-01-01-google-login-chrome.md
- LOCKED 2027-01-01 · MINIMUM ORDER (MinOrder.tsx, minorder.js, _min_order_guard) and ONLY FILLED CATEGORIES in real shops. Note: 2027-01-01-minimum-order.md
- LOCKED 2027-01-01 · A SHOP'S LOGIN COMES BACK TO THE SHOP (LoginScreen webReturn). Note: 2027-01-01-shop-login-own-door.md
- LOCKED 2027-01-01 · MEDICINE IN ANY SHOP (store-app.js rxOf). Note: 2027-01-01-medicine-in-any-shop.md
- LOCKED 2027-01-01 · DASHBOARD CHARTS NEVER HIDDEN (ShopCharts.tsx); never sample numbers in a real shop. Note: 2027-01-01-empty-charts.md
- LOCKED 2027-01-01 · THE ADDRESS THAT OPENS (src/lib/shopSite.ts): a new link to a shop always goes through it. Note: 2027-01-01-address-that-opens.md
- LOCKED 2027-01-01 · PC BUTTON (src/lib/pcMode.ts, src/components/PcMode.tsx, _pc_ok, pc_line_*): only Business; while the phone talks the PC's mic is held OFF (holdMic in voiceMute.ts: nothing may lift it, no talk or "রোজ" starts there); her voice is ALWAYS heard on BOTH, phone and PC speaker; only the PC's mic is off (owner Jan 2 15:13; never make the phone silent again); src/lib/pcSpeaker.ts. Note: 2027-01-01-pc-button.md
- LOCKED 2027-01-01 · HIS FULL NAME ON HIS CV (src/lib/office/owner.ts) and SCROLL THE OPEN PAPER (pcTour.ts PAPER_WIN). Note: 2027-01-01-cv-full-name.md
- LOCKED 2027-01-01 · ONE LINE FOR A SMALL PC JOB (oneLine.ts), CLOSE YOUTUBE / COME HOME (pcComeHome.ts). Note: 2027-01-01-pc-double-talk.md
- LOCKED 2027-01-02 · HOSTINGER COPY (hosting/): three customer shops run on it; after every website change renew it (note 2027-01-01-hostinger-trial.md)
- 🔒 Jan 2 2027 06:50 (owner: "ডোমেইন বসাও"): modeststyleo.com = shop dokan-79236 (MODEST STYLEO), on the shop-in list and in authTo (the domain stands in our own Hostinger account; if it ever leaves that account, take it off both lists at once). hosting/server.mjs: redirects are no-store. Note: docs/work-notes/sections/13-hostinger.md
- 🔒 Jan 2 2027 08:45 (owner: SILKZO's icon opened MODEST STYLEO): EVERY SHOP ITS OWN LOGIN (src/lib/shopLogin.ts, WrongGmail.tsx, StorePanel load: this window's shop or nobody's, openRose.ts outside the installed app) and WHAT IS ON THE PHONE BELONGS TO ONE GMAIL (src/lib/dataOwner.ts, oneGmail.ts, storage.ts). Note: docs/work-notes/2027-01-02-own-login-per-shop.md
- 🔒 Jan 2 2027 10:30 (owner 10:09): ADD TO CART + BUY NOW look (public/demos/cartbtn.js) in every shop incl. SILKZO, the same pink everywhere, no shop with its own colour for these two (owner 10:26); only look and movement, never the order work. MIRA teaches when asked to be shown (showMe.ts). Notes: 2027-01-02-cart-button.md, 2027-01-02-mira-missed-chats.md
- 🔒 Jan 2 2027 11:30 (owner 11:07, 11:18): SIZE BUTTONS in every shop + SILKZO (public/demos/sizebtn.js): no black line, no size chosen for the customer, chart untouched. Note: 2027-01-02-size-buttons.md
- 🔒 Jan 2 2027 14:20 (owner 13:53): HIS OWN PLAN'S DATE (src/lib/myPlan.ts) + FREE-DAYS NEWS once a day for all devices, by the calendar day (useTrialEndAlerts.ts)
- LOCKED 2027-01-02 · WHICH AD RUNS NOW (src/lib/adsNow.ts: counted by the app, given to the mind) + A LETTER WITHOUT A SUBJECT IS ASKED FOR FIRST (src/lib/letterAsk.ts). Note: 2027-01-02-talk-1550.md
- LOCKED 2027-01-02 · NEW SHOPS 7 FREE DAYS (start_website_trial, TRIAL_DAYS; shops open before keep 15) · home page phone: two buttons in one line. Note: 2027-01-02-seven-free-days.md
- LOCKED 2027-01-02 · /demos ONE COMPUTER + ONE PHONE (public/demos/twoview.js, real pictures of public/start-pc). Note: 2027-01-02-demos-two-view.md
- LOCKED 2027-01-02 · THE TEAM WRITES RIGHT BANGLA (supabase/functions/_shared/spellRight.ts: wrong words mended by code; links, quotes and the shop's own words stay). Note: 2027-01-02-spell-right.md
- LOCKED 2027-01-02 · MIRA SELF-CHECK + PRACTICE ONLY ON HIS OWN FREE KEY, also while PAUSE AI is on (_mira_selfcheck_start, cron 52, mira-practice) · DAY OR MONTH (dayOrMonth.ts) · WHAT DO YOU SELL NOT AGAIN (focus.ts). Note: 2027-01-02-self-check-again.md
- LOCKED 2027-01-02 · OUR TEAM BUILDS IN AT MOST 2 DAYS (supabase/functions/_shared/teamDays.ts; a call time is still never promised)
- LOCKED 2027-01-02 · LOG OUT CLOSES ONLY THIS APP (scope local) · AN EMPTY KEY BOX NEVER CLEARS THE SERVER KEY BY ITSELF (useShopKeySync.ts). Note: 2027-01-02-two-apps-one-phone.md
- LOCKED 2027-01-02 · SIGN-IN RETURN PAGE IS rose-signin.html (never a name that begins with /app: both apps take those links)
- LOCKED 2027-01-02 · LOG OUT ONLY HERE (src/lib/logoutHere.ts): ROSE, each shop app, the PC and the other ROSE app never close each other
- LOCKED 2027-01-02 · A MESSAGE THAT CAME WHILE THE KEY WAS AWAY IS ANSWERED WHEN IT IS BACK (_shared/keyBack.ts, our own Page only)
- LOCKED 2027-01-02 · THE PRICE LAST (_shared/priceLast.ts): first what they get, the free days, one month at the end; all lengths only when asked; never hidden
- LOCKED 2027-01-02 · SHOP ADMIN MENU ORDER + BANNERS PAGE (BannersTab.tsx): every banner in Products › 2.3, Reviews in Orders
- LOCKED 2027-01-02 · 3 MONTHS FIRST in every price table (ThreeFirst.tsx + public/webprice.js together), 1 month stays, last and small; MIRA says the same (priceLast.ts)
- LOCKED 2027-01-02 · SOMEBODY WHO COMES BACK with his number here is phoned, never asked again (_shared/cameBack.ts)
- 🔒 2027-01-02 20:50 (owner 20:28) · A SHOP JOINS SILKZO WITH THE LINK: SilkzoJoin.tsx, fashion_join / fashion_join_info (only the shop's own owner, access stays false). Note: docs/work-notes/2027-01-02-silkzo-join-by-link.md
