# Dec 31 2026 22:12-22:35 · New owner's guide: a floating ring, and the admin app that looks like an app
Owner's drawing (22:12), demo sent (App-Install-Demo.mp4), "no change yet" 22:18 = build it.
- public/demos/bighand.js (v=2): no dark page, no card of words, no voice. A beating ring round the button, a floating arrow, three or four words. Gone after the press, or after 8 visits.
- ownerdoor.js: home → ring on Account; Account page → app card (icon, shop's name, green Install), not on a phone that has the app; admin button under it.
- shop-admin.html + shop-admin-hand.js (v=2): white app page: Install → "নামছে" bar → "✓ ফোনে নেমে গেছে" + Open. Pressed too early, it waits up to 4 s for Chrome and then asks by itself.
- src/lib/bigHand.ts: same ring on the shop's name and the first photos.
- Seen on test pages in light and dark, whole install played with a mock. Not on a real phone. Undo: git revert. Store update: none.
