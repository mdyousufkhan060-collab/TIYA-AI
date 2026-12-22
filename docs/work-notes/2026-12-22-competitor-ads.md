# COMPETITOR ADS · ARIN — Dec 22 2026 (owner OK on mockup, place = bottom of META BUSINESS & ADS)

Where: bottom of MetaAdsBox, so the same in ROSE › FACEBOOK · ADS, shop admin › MARKETING › TRACKING & PIXELS, main admin › Ads › Campaigns.
Shows even without a Facebook connection.

- SEE ADS: opens Meta's public Ad Library (country BD, active) for the typed product (`src/lib/adLibrary.ts` adLibraryUrl).
  Why not the API: Meta's Ad Library API returns commercial ads only if they reached the EU, and Meta shows no spend for
  commercial ads — so ROSE only opens the public page. No scraping, no key, no cost.
- MY PAGE ADS: opens the user's own page in Ad Library. Page ids come from rpc `my_fb_pages()` (security definer, own rows,
  page_id + name only, authenticated only). fb_pages itself stays closed (RLS, no policies — it holds tokens).
- GET IDEAS: user pastes an ad they liked → MIRA 3 new ad lines + ZAYAN one 8–10 s video idea, via thinkLong (user's own
  key first). Prompt forbids copying words/brand and inventing prices ([দাম] placeholder). Nothing is posted or spent.
- Voice: shopTool actions competitor_ads (product) and my_page_ads (shop = page name).

Files: src/lib/adLibrary.ts, src/components/workspace/CompetitorAds.tsx; wiring 2 lines in MetaAdsBox.tsx, 2 in shopTool.ts.
Test: open any of the 3 places → type "hoodie" → SEE ADS. Undo: remove the CompetitorAds line in MetaAdsBox and the shopTool line.
