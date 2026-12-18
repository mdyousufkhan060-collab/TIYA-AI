# Dec 18 2026 — Big shops stay fast · buying price hidden · IRIS AI LAB

Owner asked: shops with 100–1000+ products must not get slow; IRIS should research free/stronger AI daily.

## 1. Big shops (api/_shop_lite.js, public/demos/litefill.js)
- Before: every shop page carried ALL products with ALL columns (~2.2 KB each). 1000 products ≈ 1.4 MB of data in the page.
- Now: first 60 products full; the rest "lite" (no long description, specs, videos, SEO text). 1000 products ≈ 0.29 MB (5× smaller).
- Opening a lite product fetches its details once (litefill.js → window.__liteFill, called at the top of product() in store-app.js) and redraws.
- Lists already show 20 cards then load more while scrolling; card photos are small copies with loading="lazy" (unchanged).
- Google's view (SSR in api/shop.js) still uses the full rows.
- Files: api/_shop_lite.js (new), api/shop.js (emb uses liteShop), api/_store.js (PCOLS column list), public/demos/litefill.js (new),
  public/demos/store-app.js (explicit columns in fallback fetch, `lite` flag, one hook line), store.html (script tag, v=lite170).

## 2. Buying price (cost_price) was public — fixed
- Anyone could read every shop's cost_price via the public key, and it was inside every shop page.
- Now never sent in pages (liteShop drops it). DB: cron job `lock-cost-price` on 2026-12-19 22:00 UTC runs
  public._lock_cost_price(): anon loses SELECT on store_products except the listed columns (cost_price not listed).
  Waited 2 days so stale cached pages with old select=* code expire first.
- A NEW public product column must be added to the anon grant AND to PCOLS (api/_store.js) and the list in store-app.js.
- Shop owners (authenticated) still see cost_price in their admin.

## 3. IRIS AI LAB (iris-daily v10, _shared/irisWatch.ts)
- 4 new watch topics (free AI models/free tiers, Gemini/Gemma/Groq/DeepSeek/Qwen releases, Bangla AI models, agent memory/RAG techniques).
- Prompt item g): 2–3 "AI LAB · " items each report — how we would use it and which agent it helps. Max news 6 → 8; mail shows 6.
- Checker never drops AI LAB items as "useless"; if it does, real-link ones come back.

## Test
- Shop: open iyabd.com — page has __SHOP_DATA, no "cost_price". With >60 products, open product #61+ → details appear after a moment.
- IRIS: net.http_post iris-daily {"slot":"now"} with x-cron-key → iris_reports latest row has "AI LAB · …" news.
## Undo
- Shop: revert commit "Big shops stay light"; DB: `select cron.unschedule('lock-cost-price')` before Dec 19 22:00 UTC, or after it `grant select on public.store_products to anon`.
- IRIS: redeploy previous iris-daily (v8) files from git history.

## 4. Team daily brief (team-ideas v17, _shared/teamBrief.ts) — owner 12:00
- Each agent now plans with this week's REAL news for its own lane, taken from IRIS's checked reports of the last 48 h:
  ARIN (courier rates, bKash/Nagad, card limits), ZAYAN (social media rules/trends), MIRA (customer-side news),
  ROSE admin job (Gemini news + AI LAB = how to make the team smarter for free). IRIS's name is never passed on.
- Read-only, server key inside the function. If IRIS has nothing, nothing is added (old behaviour).
- Test: team-ideas boot {"slot":"check"} → {"ok":true,"started":0}. Undo: remove the 4 `${brief(...)}` parts and the import.
