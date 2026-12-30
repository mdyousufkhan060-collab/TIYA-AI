# Meta's domain code, put in by ARIN (owner Dec 30 20:52)
- He gives the line facebook-domain-verification (pasted or a picture) → manage_ads action domain_code → question with the code → after his yes it stands in stores.pixels.fb_verify → api/shop.js writes the meta tag into the head of every page of that shop (Meta needs it without JavaScript). The shop's saved pages are cleared at once (api/clear-cache with his login).
- Files: _shared/domainCode.ts (+test), signalRun.ts, ads-care, api/shop.js, api/_store.js, TrackingPixels.tsx (SAVE keeps the code), manageAds.ts, adsIntent.ts, metaSetup.ts step 6 (the way he was guided on Dec 30, step by step).
- iyabd.com itself: TXT record added in Hostinger DNS at 21:00 (added only, nothing replaced).
- SILKZO has its own front page: its code goes into DNS by us.
- Undo: git revert, ads-care in deploy-list.
- 21:02 (owner: where does the DNS go, can they do it): the DNS way for websites that are not ours is in metaSetup.ts step 6 too.
