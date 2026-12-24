# What needs a new Play Store / Microsoft Store build — running list (owner, Dec 18 2026)

How the apps get changes:
- Play app (com.myrosebd.rose.play) and the website APK open https://www.myrosebd.com/app inside the app (MainActivity
  HOME_URL). Microsoft Store / Windows app (desktop/web/index.html) opens the same page. So every change to the website,
  ROSE's knowledge files, agents, admin pages and Supabase reaches all three apps by itself — NO store upload needed.
- A new build is needed ONLY for Android-native (Kotlin) or Windows-native (Tauri / Python helper) changes, a new
  permission, a new app icon, or a Play listing change (text / pictures — done in Play Console, no build).

## Dec 18 2026 — all web / server, no build needed
| Change | Play | Microsoft Store |
|---|---|---|
| OPEN STORE preview for draft shops, admin-app bar logo | live | live |
| Customers list: ROSE TRIAL / WEBSITE TRIAL tags | live | live |
| ROSE voice on Messenger/Instagram cards (wait for Meta) | live | live |
| Free-time-ending alert to the owner | live | live |
| Order stock guard, ROSE says "done" only when done | live | live |
| ROSE website setup help + setup_status + mood reading | live | live |
| Team on phone + PC explanation | live | live |
| IRIS checks the 5 agents' work (server) | live | live |
| Pathao / RedX delivery status sync (server) | live | live |
| Team learns lessons from the owner | live | live |
| IRIS renamed RAFI | live | live |

## Dec 19 2026 — all web / server, no build needed
| Change | Play | Microsoft Store |
|---|---|---|
| MIRA truth rules, numbers, Lifetime price (data) | live | live |
| NAIRA checks every MIRA auto reply before it goes out (server) | live | live |
| All six agents: say only what is true now (TRUTH_NOW) | live | live |
| LIFETIME 26,000 / with ROSE 31,000 / hosting 8,000 everywhere | live | live |
| MIRA learns from stopped replies + owner's own answers (server) | live | live |


## Waiting (owner's word needed)
- Play listing icon → black rose (Play Console › Store listing, no build) — when he says "পাতার ছবি বদলাও".
- Play 62 in closed testing review; 8 more opted-in testers needed, then 14 days.

## Rules to remember for the Play build
- Play forbids Accessibility that lets an app act by itself (policy, Jan 2026): the Play build has no RoseAccessService
  (play/AndroidManifest.xml). Keep it that way. Web APK keeps it.
- From Jan 27 2027 AppFunctions must follow Play policy (no deceiving agents, no bypassing security).
| 2026-12-19 | MIRA nightly self-check (server only) | No Play / Microsoft Store update needed |
| 2026-12-19 | Order Shield: one person, many numbers (web + server) | No Play / Microsoft Store update needed (web pages) |
| 2026-12-19 | OPEN ROSE button logo (web) | No store update needed |
| 2026-12-19 | Small ROSE icons → MY ROSE BD logo (web) | No store update needed |
| 2026-12-19 | Homepage ball colour + APK card (web) | No store update needed |
| 2026-12-19 | Shop websites PC account look (web) | No store update needed |
| 2026-12-19 | Shop welcome mail (server) | No store update needed |
| 2026-12-19 | Password rule + reset code mail (web/server) | No store update needed |
| 2026-12-19 | New login look (web, shows in the apps too) | No store update needed |
| 2026-12-19 | Create account / Forgot / OTP new look (web) | No store update needed (web login loads from myrosebd.com) |
| 2026-12-19 | Menu look (ChatGPT-style rows) — web, also inside the Android app | No Play update needed (app loads myrosebd.com/app); no Microsoft Store update needed |
| 2026-12-19 | Product limit per shop (web + database) | No Play / Microsoft Store update needed |
| 2026-12-19 | Admin Customers + Shops new look (web) | No Play / Microsoft Store update needed |
| 2026-12-19 | Site studio new look (web) | No Play / Microsoft Store update needed |
| 2026-12-19 | PC top bar + admin menu new look (web) | No Play / Microsoft Store update needed |
| 2026-12-19 | Admin Team & app stacked parts (web) | No Play / Microsoft Store update needed |
- 2026-12-19 — Admin 5.1 Team page (tiles + rows): web only, no store update needed.
- 2026-12-19 — PC white/black + square corners: web only (Android/Windows apps load the website), no store update.
- 2026-12-19 — 3.2 ROSE & You page: web only, no store update.
- 2026-12-19 — 3.3 Phone control look: web only (the Android app loads the website), no store update.
- 2026-12-19 — 3.5 Privacy one page: web only, no store update.
- 2026-12-19 — 3.6 About & guide: web only, no store update.
- 2026-12-19 — app-return.html look: web only, no store update.
- 2026-12-19 — My plan look: web only, no store update.
- 2026-12-19 — Key guide: web only, no store update.
- 2026-12-19 — Chats page: web only, no store update.
- 2026-12-19 — Writer: web only, no store update.
- 2026-12-19 — /demos admin picture: web only, no store update.
- Dec 20 2026 new phone home (PhoneHome.tsx): web only, no store update needed.
- Dec 20 2026 new chat (phone + PC corner): web only.
- Dec 20 2026 — Store pictures: Play listing (6 new phone screenshots, black-rose icon, new feature graphic) sent for Google review; Microsoft listing (3 new PC screenshots, black-rose poster/box/tiles) submitted for certification. No new app build. Copies: E:\ROSE Studio\Play Store\20-Dec-2026, E:\ROSE Studio\Microsoft Store\20-Dec-2026.
- Dec 20 2026 phone home v2 (live stage): web only.
- Dec 20 2026 13:05 — typed chat 12 s per model + owner Personality row hidden: web only, no store update.
- Dec 20 2026 13:15 — personality applies at once in voice + Voice model row removed: web only, no store update (Play users get it on next app open).
- Dec 20 2026 13:30 — News LIVE VIEW: web only now. LATER (needs store builds): Google's own page inside ROSE → Android (WebView, Play Store) + PC helper screen view (Microsoft Store).
- Dec 20 2026 14:00 — demo shops more items: web only.
- Dec 20 2026 14:25 — demo ADMIN PANEL bar: web only.
- 2026-12-20 Shop admin ☰ menu new row design — web only (Vercel). Android: no new APK needed (loads the website). Microsoft Store: none.
- 2026-12-20 /demos left arrow + 4 admin pictures — web only, no store update.
- 2026-12-20 Admin Customers four parts — web only (admin), no store update.
- 2026-12-20 Facebook sign-in — web only; Android app loads the site, no new APK. Microsoft Store: none.
- 2026-12-20 Install scope /app + shop Facebook sign-in — web only, no APK/Store update.
- Dec 24 2026 screenshot by voice — ANDROID: needs ROSE 65 (also carries 63 + 64). WINDOWS: needs 1.8.8 (also carries 1.8.7). The menu change is web only.
- Dec 24 2026 Editor fonts + home video + grey buttons: web only.
