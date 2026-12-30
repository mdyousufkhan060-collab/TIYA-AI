# Dec 30 2026, 16:00-17:00 · the listed jobs + typing tests on his laptop
**Asked:** 16:02 do every listed job, test the typing ones on the laptop yourself, leave Imtiaz only the voice ones. 16:15 comment replies left some unanswered; tap on the picture = voice on / off. 16:00 when Imtiaz asks "what shall I test?": give him the voice tests one by one, fix each fault at once.

**Built**
- Comment replies: src/lib/replyMore.ts, App.tsx, replyChain.ts (up to 5 more rounds, honest count, speaks at the end, stays on Facebook). Android 71: OwnReplies.kt without "two per person" (checks pass; APK not built yet).
- Tap the ring: LookBall.tsx `look-ring`. Tested on the PC app: picture on, picture off.
- CONNECTORS: AdminConnectors.tsx + admin_connectors / admin_connector_set (is_admin inside, no anon). Seen in light and dark.
- MIRA LEARNED: workspace/MiraLearned.tsx in AdminInboxHub (shops) and BusinessInbox (shop without Business Profile).
- His Messenger answers: _shared/ownerWords.ts, read by chat-learn at night; fb-webhook NOT touched. Only "works" lessons on how he answers; money, numbers, links and names masked or refused.
- Six cosmetics in Poshakmela (own category, same pictures as Beautymela).
**Found by testing and fixed**
- Whole app black after a new version while it stood open → lib/freshCode.tsx (SafeScreen, one reload, RELOAD card). Tested with a missing file.
- "সেল না হলে কী হবে?" was read as a sales report (shopIntent WHAT_IF). A question never ends with only "ঠিক আছে" (twoMinds).
- PC chat stopped scrolling after 60 lines (DesktopHub). Order report short (adminOrderAsk.shortReport).
- Income 1,42,002 vs dashboard 32,997: admin_money leaves out the admins' own Gmails.
- Made-up stars on every shop's cards removed (store-app.js), two demo review blocks removed (humanlook.js).
- Photo ids without address: lib/photoSrc.ts (categories, Incomplete orders, landing pages, offers); landing.html `im()`.
- Back label in the shop admin named the page before the last one.
**Undo:** git revert of the commits of 16:15-16:50; SQL: the old admin_money has no `where`.
**Tests:** `_walls_check` {}, `_new_shop_check` ok, build and security doors pass.
