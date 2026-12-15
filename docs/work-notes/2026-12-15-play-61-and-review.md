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
