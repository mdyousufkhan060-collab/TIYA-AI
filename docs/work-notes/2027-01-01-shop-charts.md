# FIVE MOVING CHARTS ON THE SHOP DASHBOARD (owner Jan 1 18:17 "পুরাটা খুব সুন্দর ভাবে তৈরি কর", 18:18 "কাস্টমারের দোকানে বসাও … সবগুলো ড্যাশবোর্ড সিম থাকবে")
From his reel of moving charts ("MS Templates", 15 React charts for sale): only the idea, our own drawing and colours.
Where: shop admin › Dashboard, under Revenue and Sales Goal: Now and Before, Product Mix, Order Journey, How They Pay (Side / Stacked / 100%), Where Buyers Live. Weekly / Monthly / Yearly above changes them too.
Same in customers' shops, Silkzo, demo admin and ROSE › Shop dashboard, because all use dash/MixHome.tsx. The main admin (AdminDashboard of AdminScreen) is another page and was not touched.
Files: dash/ShopCharts.tsx, dash/shopCharts.css (new); MixHome.tsx (import, idOf, one line); ShopDash.tsx (district in the order read). No new table, function or right; who may not see orders does not see them. No order in the period = the charts stay away.
Colours checked for colour-blind eyes (light and dark). Tested: 360 and 1440 px, three periods, light / dark, taps; nothing leaves a box.
Mended Jan 1: --ot and --b were names already used in mixHome.css ("Processing" turned grey for some 20 minutes); now --rest and --blu.
Undo: the ShopCharts line in MixHome.tsx.

## Second round, same evening (owner 18:52 "ওটা তুমি এড কর … প্রত্যেকটা দোকানে")
- Today beside Weekly · Monthly · Yearly (MixHome spans, ShopCharts days): 3-hour bars, hour by hour against yesterday up to the same hour. Visitors of Today have no %: the server compares another part of yesterday.
- What They Did (ShopSteps.tsx, own file): store_visitor_stats.funnel, already sent before; seen only where the server gives the full numbers.
- Product Mix by category when the shop sells from two or more; otherwise by product, as before.
- Order Status taken into Order Journey (New / Processing boxes + View all). Nothing lost.
- Dark look of the shop admin: black, no blue (src/index.css, .rose-adm block; changes the lock of Dec 3 by his rule of Dec 19).
- Main admin: small lines and ↑↓% in the top cards (admin_board asked for twice the days; no % for Today, a year, or when almost nothing was there before).
Tested: demo admin 390 / 1280, four periods, both looks: nothing leaves a box, no errors. Undo: revert the commit.
