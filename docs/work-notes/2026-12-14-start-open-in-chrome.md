# /start: OPEN IN CHROME inside Facebook / Instagram app browsers — Dec 14 2026 21:35

Why: Meta ads sent ~440 phone visitors (Dec 11–14) to /start; nobody went further. Google blocks its login inside app
browsers (403 disallowed_useragent), and /start's main step is "Continue with Google".

What changed:
- `src/lib/inAppBrowser.ts` — inAppName(ua) (Facebook/Messenger/Instagram/TikTok/LINE), chromeLink(url) (Android intent
  to Chrome with browser fallback), openOutside(url).
- `src/components/site/InAppBar.tsx` — pink bar only in an app browser: Android OPEN IN CHROME; iPhone "••• › Open in
  browser" + COPY LINK. Keeps the chosen design (?d=).
- `StartStorePage.tsx` (+4 lines): bar under the title; google() opens Chrome first when inside an app browser.
Test: UA check in node (FB_IAB → Facebook, normal Chrome → none), deploy success. Owner to test from Facebook on his phone.
Undo: remove the 4 lines in StartStorePage.tsx.
Also: Meta ad "ROSE Shops Tour Video" (IYABD ad account) turned OFF by owner's YES, Dec 14 21:29.
