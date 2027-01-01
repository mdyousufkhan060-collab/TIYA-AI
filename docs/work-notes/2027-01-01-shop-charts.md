# FIVE MOVING CHARTS ON THE SHOP DASHBOARD (owner Jan 1 18:17 "পুরাটা খুব সুন্দর ভাবে তৈরি কর", 18:18 "কাস্টমারের দোকানে বসাও … সবগুলো ড্যাশবোর্ড সিম থাকবে")
From his reel of moving charts ("MS Templates", 15 React charts for sale): only the idea, our own drawing and colours.
Where: shop admin › Dashboard, under Revenue and Sales Goal: Now and Before, Product Mix, Order Journey, How They Pay (Side / Stacked / 100%), Where Buyers Live. Weekly / Monthly / Yearly above changes them too.
Same in customers' shops, Silkzo, demo admin and ROSE › Shop dashboard, because all use dash/MixHome.tsx. The main admin (AdminDashboard of AdminScreen) is another page and was not touched.
Files: dash/ShopCharts.tsx, dash/shopCharts.css (new); MixHome.tsx (import, idOf, one line); ShopDash.tsx (district in the order read). No new table, function or right; who may not see orders does not see them. No order in the period = the charts stay away.
Colours checked for colour-blind eyes (light and dark). Tested: 360 and 1440 px, three periods, light / dark, taps; nothing leaves a box.
Mended Jan 1: --ot and --b were names already used in mixHome.css ("Processing" turned grey for some 20 minutes); now --rest and --blu.
Undo: the ShopCharts line in MixHome.tsx.
