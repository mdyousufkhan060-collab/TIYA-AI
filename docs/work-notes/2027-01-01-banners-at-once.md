# BANNERS: only the shop's own, and at once (owner Jan 1 19:47)
Seen in a new food shop: old sample banners and an empty place after he had changed them. Three causes, for every shop:
1. A banner with no photo and no words was saved and shown as an empty place → never saved, never shown.
2. A shop with one own banner got a made-up second one ("Best Quality, Best Price") → taken out. A shop with none still gets its name.
3. The kept copy of the page showed the old banners for a few minutes → SAVE in 5.1 throws this shop's kept pages away by itself (src/lib/freshShop.ts, the door of CLEAR CACHE).
Files: public/demos/store-app.js, StorePanel.tsx (DesignTab save), freshShop.ts. Undo: revert the commit.
Also found: Vercel allows 50 addresses in the project, all used: every new shop's <name>.myrosebd.com fails since today (moriomfood, dokan-18667). He said yes (19:46) to take out 8 old ones without a shop: dokan-66214, 30565, 37080, 37064, 11867, 43441, 57982, 58634. No tool for it: Vercel page, sign-in needed.
