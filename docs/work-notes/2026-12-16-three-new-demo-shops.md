# 3 new demo shops + footer link + home digits (Dec 16 2026)

Owner OK 13:10 ("এগুলো ঠিক আছে").

## What changed
- Dapper Club (dapperclub), ByteBuild (bytebuild), PowerTech Industrial (powertech) moved from `public/demos/stores-new.js` into the bottom of `public/demos/stores.js` (stores-new.js is no longer loaded, kept for history).
- PowerTech VFD photos are our own drawings: `public/demos/img/powertech/*.svg` (full https links, because ROSE_IMG only passes full links through).
- Listed in: /demos (icons watch/chip/bolt), /shops, home-new SHOPS row ("16 SHOPS"), HomeDoors, HomeV2 text, shopShow.ts, AdminWebsiteBuilderDemo, api/_store.js DEMOS (subdomains), StorePanel RESERVED_SLUGS, SEO page text.
- Agents: new `src/lib/agentBrains/ourShops.ts` (OUR_SHOPS) added to WORK_METHOD (ROSE, MIRA, ARIN, ZAYAN, NAIRA) and to irisPersona (IRIS). roseShops.ts + storeBuilder.ts list them too.
- Shop footer "Made with ROSE" (shopfoot.js, store-app.js) now opens www.myrosebd.com in a new tab (no contact pop-up). The main-admin switch per Gmail ("Made with ROSE" in the footer, AdminWebsiteAccessPage; RPC admin_set_hide_rose, admin-only) still hides it.
- Home hero: "15 দিন" and "1,500" written in Poppins digits (Hind Siliguri's ১ looked like ৯).

## Test
- www.myrosebd.com/demos/store.html?s=powertech → 14 inverters with drawings.
- /demos and home shop row show 16 shops.
- Any shop footer → Made with ROSE → myrosebd.com opens.

## Undo
- Remove the appended block at the bottom of stores.js; revert the list lines; delete ourShops.ts and its two imports.
- Update 13:25: owner wants Bangla digits on Bangla text. Home, tour.html, guide/apk.html now load Noto Sans Bengali digits only (Google Fonts text= subset) before Hind Siliguri, so ১৫ / ১,৫০০ read clearly. Poppins digit spans removed.
