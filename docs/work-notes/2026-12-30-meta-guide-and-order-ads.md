# The whole way from a shop to Meta, and an ad for orders (owner Dec 30 20:04, 20:05)
- Guide, own file: src/utils/roseFiles/metaSetup.ts (read_rose_guide meta_setup): what goes to Meta, what ARIN does, what only the owner can do with the link of each step.
- signalRules.ts: every trouble now carries its link; the line also counts confirmed, delivered, cancelled.
- New ad goal "orders": _shared/adOrders.ts (+test), fb-ad-create (plan, campaign OUTCOME_SALES, ad set OFFSITE_CONVERSIONS with the shop's Pixel, button SHOP_NOW to the shop), manageAds.ts, adThink.ts. Under 10 orders in 28 days Meta is told to look for people who begin an order or fill the cart, and he is told so. Meta got nothing in 28 days → no ad.
- NOT tried on the real account (would make a PAUSED ad there): first time with his yes.
- IMPORT, same hour: iyabd.com gave "cannot be read" because our own shops are drawn in the browser. _shared/finderOurs.ts reads them from our table: 20 products of IYABD for SHAD SODAI (find only). Another customer's shop is refused.
- Undo: git revert; ads-care, fb-ad-create, product-import in deploy-list.
