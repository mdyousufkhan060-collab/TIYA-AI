# Messenger: free answers for MY ROSE BD + ready questions on every Page (Dec 18 2026)

Owner: "ওয়েবসাইটের দাম কত, ওয়েবসাইট নিতে চাই, কিভাবে বিজনেস করবো … রোজকে মেসেজ না করতে হয়, টোকেন না যায় … কাস্টমারের পেজেও অটোমেটিক বসে যাবে".

## What changed (fb-webhook v26, verified file-by-file against the repo)
- `_shared/ourAnswers.ts` (new): MY ROSE BD's own inbox, no AI. Topics: price (website plans read live from MY ROSE BD's
  business_products, category "ওয়েবসাইট প্ল্যান" — never typed), want a website, service/details, start a business /
  no products (wholesale from our page), what is ROSE, free trial (15 days, from the running ad), greet, thanks.
  Bangla / Banglish / English. One topic + short message only; anything else → MIRA.
- `_shared/iceBreakers.ts` (new): 4 ready tap-questions set by itself on a connected Page's Messenger at its first message
  (shops: দাম / ডেলিভারি চার্জ / কিভাবে অর্ডার / ক্যাশ অন ডেলিভারি; MY ROSE BD: দাম / ওয়েবসাইট নিতে চাই / পণ্য ছাড়া
  ব্যবসা / ফ্রি), and subscribes messaging_postbacks. Taps (postbacks) are answered like the typed question.
- `_shared/whoPays.ts` (new): who pays for MIRA on a Page — admin page = server key · Premium = his tokens · else his own key.
- Migration fb_pages_ice_at: column ice_at + trigger that clears it when the token changes (reconnect sets them again).
- fb-webhook/verify.ts: the verify word moved to its own small file.
- Shops already get free answers from their own shop data (freeAnswers.ts) — nothing to type.
- MY ROSE BD page: ice breakers set now (result success) and subscribed to feed, messages, messaging_postbacks.

## Note for the owner
- Website prices in MY ROSE BD's PRODUCTS: Starter 1500, Pro 1999, Business 3000, Lifetime 26000 — the Dec 14 decision
  said Lifetime 44,999; ROSE answers whatever PRODUCTS says, so fix it there if needed.

## Undo
git revert; redeploy fb-webhook from the previous commit (inline index.ts — the reference upload is refused for it).
