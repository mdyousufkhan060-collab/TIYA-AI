# How many downloaded the ROSE app (Dec 25 2026, 20:15, owner OK)
- **Shows** "120+ downloads" in the Android card of the homepage (#download), the React landing and /beta, only when the count is 100 or more (rounded down). Below that only the admin sees it: main admin › Beta & update › NEW DOWNLOADS FROM WEBSITE (today, 7 days, total).
- **Starts from 0.** The old table beta_downloads (40 rows) is almost only UPDATE taps inside ROSE, several from one phone within seconds; it is now called UPDATE TAPS in the admin.
- **DB:** app_downloads (RLS on, nobody reads it), count_app_download (one phone once, 15 a day from one network, 1000 an hour, no bots; the address is kept only as a code that changes daily), app_download_label (public, null under 100), admin_app_downloads (admin only). Checked with anon in a rolled-back test.
- **Files:** public/home-new/app-count.js, src/components/site/AppCount.tsx; one line each in Landing, BetaPage, BetaPages, home-new/index.html.
- **Also fixed:** the homepage gave ROSE 59; now /android, which vercel.json points to the released APK (62), so a new release needs no change here.
- **Not counted:** somebody opening myrosebd.com/android straight from a message, Play Store, Microsoft Store.
- **Undo:** revert the commit; the table can stay. Store updates: none.
