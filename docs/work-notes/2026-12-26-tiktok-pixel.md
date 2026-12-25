# TikTok Pixel on myrosebd.com (Dec 26 2026, owner)
- TikTok Ads Manager account MY ROSE BD 7718095746184232966, Pixel "MY ROSE BD Pixel" DCNBBVBC77U2RQ0NMHOG. Automatic Advanced Matching OFF, enhanced data postback OFF, first-party cookies ON.
- ID lives in site_settings.site_pixel_tiktok (admin › Tracking & Pixels › TikTok). Public read, admin-only write.
- Before: the home page (public/home-new) had no TikTok code; src/lib/sitePixel.ts had a queue TikTok's script does not read.
- Now: public/home-new/tiktok-pixel.js (TikTok's base code), loaded by the home page and by sitePixel.ts. PageView only, 2 s after load. Never in the app, admin or customer shops.
- Privacy page names the TikTok Pixel.
- Test: open www.myrosebd.com, look for analytics.tiktok.com requests with sdkid; Events Manager shows PageView.
- Undo: empty the TikTok box in Tracking & Pixels (nothing loads).
- TikTok user verification: SMS to the phone does not arrive; use "Switch to email verification" (myrosebd.official).
