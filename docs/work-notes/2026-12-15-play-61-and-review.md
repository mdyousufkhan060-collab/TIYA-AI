# Dec 15 2026 — ROSE 61 on Google Play + sent for review

## What changed
- Android repo (ROSE): `app/src/play/res/values/strings.xml` → Play build name under the icon = "ROSE".
  Website APK keeps "ROSE AI" (`app/src/main/res/values/strings.xml`). versionCode/Name 61. LOCKED.
- Web (TIYA-AI): MY ACCOUNT › SET A PASSWORD has eye show/hide on both boxes (`MyAccountPage.tsx`). LOCKED.
- Play Console: AAB 61 (signed, playRelease, built in Android Studio from master 68da82e) published to
  Internal testing; Closed testing - Alpha release set to 61; 15 changes sent for Google review (owner's yes).
- Supabase `tutorial_videos`: new row "ROSE AI সেটআপ গাইড — ইনস্টল, ফ্রি চাবি, ভয়েস"
  (https://youtube.com/shorts/uGm22hXldSQ, audience setup, sort 0). Old video stays at sort 1.
- Owner turned SERVER AI ON for the review period (reviewer Gmail yousuf60679 uses the server Gemini key;
  ai_gemini/ai_groq true, 100000 tokens). Prepaid balance ~$7.22, auto-reload off.

## How to test
- Play internal test link → Update → icon name "ROSE", version 61.
- Settings › HOW TO SET UP → new video first.

## How to undo
- Name: change `app/src/play/res/values/strings.xml`, bump version, new AAB.
- Video: 👑 ADMIN › App & health › Admin guide › TUTORIAL VIDEOS → turn the row off.
- SERVER AI: 👑 ADMIN › Prices & AI keys › AI key & billing › SERVER AI OFF (after review passes).

## Still open
- Website APK still 58 on myrosebd.com; APK 61 ("ROSE AI") goes out only when the owner says so.
- After review passes: closed-test join link + Bangla tester message; 14 days; then production; SERVER AI OFF.

## 16:50 — Website APK 61 released (owner named 61)
- Built webRelease APK 61 in Android Studio (com.myrosebd.rose, name "ROSE AI", same signing key as 58).
- `public/apk/rose-61.apk`, vercel.json `/android` → rose-61.apk (commit ee19474, Vercel success).
- site_settings: beta_version 61, apk_url + beta_apk_url → rose-61.apk (in-app update notice).
- Undo: point `/android` and the three site_settings back to rose-58.apk / 58.

## Dec 16 2026 00:05 — Windows 1.8.6.0 submitted
- Partner Center › ROSE - Bangla AI Assistant › Start update (Submission 9) › Packages: owner uploaded ROSE-1.8.6.0.msixbundle
  (62.4 MB, Validated; 1.8.3.0 replaced) › Save › Submit for certification. Status: "Update in certification".

## Dec 17 2026 23:10 — Website APK 62 released (owner: "ওয়েবসাইটে দিয়ে দাও")
- ROSE 62 webRelease built in Android Studio (same key rose-key.jks / alias rose), red rose icon, wake 0.7.
- `public/apk/rose-62.apk`, vercel.json `/android` → rose-62.apk; site_settings beta_version 62, apk_url + beta_apk_url → rose-62.apk.
- Undo: point `/android` and the three site_settings back to rose-61.apk / 61.
