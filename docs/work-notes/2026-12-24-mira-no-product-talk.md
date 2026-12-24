# MIRA: "পণ্য কোথায় পাব / আমার কাছে পণ্য নাই" (Dec 24 2026)
Owner: customers call asking where to get products; they think MY ROSE BD sells goods.
- NEW supabase/functions/_shared/ourShopTalk.ts: NO_PRODUCT_BN (free first answer: we give the shop room + shelves, you
  bring goods; 1 collect products — wholesale market / supplier / own make / iyabd.com wholesale 30 pcs; 2 photos + prices;
  3 one-click order, ROSE confirms / courier / fake-order check; trust; 15 days free; what do you sell?) and OUR_SHOP_TALK
  (the same idea as a rule in MIRA's prompt for follow-up questions, answered in fresh words).
- ourAnswers.ts: "biz" answer uses NO_PRODUCT_BN; also catches "পণ্য/প্রোডাক্ট কোথায় পাব / কই পাব".
- fb-webhook/index.ts: OUR_SHOP_TALK added to MIRA's prompt for MY ROSE BD's own page (1 import + 1 line).
Deploy: GitHub workflow (supabase/deploy-list.txt). Undo: remove the two wiring lines.
