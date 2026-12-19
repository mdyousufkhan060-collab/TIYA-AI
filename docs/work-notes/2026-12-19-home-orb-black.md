# Homepage ROSE ball is now black with a white rose; the APK card gets the red app icon (Dec 19 2026)
Owner: "লাল এর জায়গায় কালো, ভিতরে সাদা". The Download › Android APK card keeps ROSE's red picture and says what the app does.

## Changed
File: `public/home-new/index.html`.
- `.core` (Talk to ROSE ball and "ROSE is waiting for you" ball): the red gradient is now a black gradient. The rose stays white.
- `html.lt .core`: the glow is a dark shadow.
- `.orb span`: the rings are now grey instead of rose.
- `.pj div` (the small ball between the two halves): now black, with its light-mode shadow changed to match.
- Android APK card:
  - New red icon `.apkic`: a white rose on #e0244a, drawn with the /brand/rose-mark.png mask.
  - One line on what the app does.
- Untouched: Web app and Windows cards, and the header logo (white with a black rose).

## Undo
Revert the commit.
