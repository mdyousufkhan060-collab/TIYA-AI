# Dec 14 2026 — earlier jobs of the day (short notes)

## Server AI only for paid users (before the master switch)
DB `server_ai_ok_user(uuid)` (admin / paid_until > now / website_access plan business) and `server_ai_ok_store(uuid)`
(owner passes, or slug in site_settings `shop_ai_free_slugs` = iyabd, shad-sodai). store_ai_ready uses it.
Edge: shop-brain v9, mira-draft v3, rose-chat v38 (store path → server_ai_ok_store, chat-key → server_ai_ok_user,
demo → only the 25 DEMO_IDS from public/demos/stores.js, max 200/hour).

## Business lock (owner OK)
DB: `_biz_admin`, trigger `biz_start_trial` (new Business → 30-day app_yearly trial), can_use_business needs
app_yearly_active, RPC `business_lock_state()`, trigger `zz_biz_no_escape` (locked Business can't switch to personal).
App: src/lib/businessLock.ts, src/components/premium/BusinessLockCard.tsx, bizLock effect in App.tsx (shop owner →
full-screen card with only OPEN MY SHOP ADMIN; no shop → sign-out + card on login page). Voice guards in
useTiyaLiveVoice.startVoice, usePremiumVoice.start, roseWake.startWake. Personal/Student never locked.
Gifts: SHAD SODAI app_yearly + website to 2027-12-14; IYABD app_yearly to 2027-12-02, website lifetime (2099).

## Website plan end
store_owner_active = ends_at + 3 days (LIFETIME also hosting_until + 3). Table website_expiry_notes, function
_website_expiry_reminders(), cron website-expiry-reminders (11 3 * * *): 7, 3, 2, 1 days, then red ⛔ 3, 2, 1.
store_paused_info (anon, paused shops only) → Bangla paused page in public/demos/store-app.js.
App: ShopPlanBar.tsx (yellow/red line + RENEW, NAIRA speaks once a day), ClosedShopOrders.tsx (DELIVERED/RETURNED
while paused), StorePanel grace, notifyJump 'renew'.

## New prices + LIFETIME yearly hosting
Starter 1,500/4,200/7,800/11,250/14,400 · Business 3,000/8,400/15,600/22,500/28,800 · LIFETIME 44,999
(= shop 32,000 + hosting 7,999 + ROSE 5,000). Places: store_plan_totals/prices (DB), storePlans.ts, livePrices.ts,
liveStorePrices.ts, planConditions.ts, notes, mall + demos index.html, tools/seo_pages.py.
website_access.hosting_until; site_settings lifetime_hosting_yearly = 7999; 'hosting' plan in store_plan_price,
submit_store_payment, _approve_store_payment (+1 year). LifetimeBreakdown.tsx, HostingRenew.tsx.
Migrations: supabase/migrations/20261214_*.sql.

## SEO
tools/seo_guides_bn.py → public/seo/blog.html + 5 guides; vercel.json /blog rewrites; sitemap + llms.txt; IndexNow 202.
index.html Organization schema (MY ROSE BD, sameAs, contact, founder, Kadamtali 1236).
Search Console (myrosebd.com): 30 clicks / 3 weeks, 22 indexed, 56 not (42 noindex on purpose), sitemaps OK.

## Google / Meta / Play (owner's accounts — notes only)
- Google Business Profile: still disabled; appeal waits for real photos (paper sign + holding no., trade license, desk).
- Merchant Center "My Rose BD" 5932336163 on myrosebd.official@gmail.com (open from the main Chrome with
  authuser=myrosebd.official@gmail.com): country Bangladesh + customer service saved; products/shipping/returns wait
  for the Shop builder (advanced account) approval.
- Meta Business Verification: Start verification blocked until the Meta One trial ends (Dec 15). Trade license PDF:
  E:\Trade License Notaization. Developer app MY ROSE BD live, 0 required actions.
- Play Console (md.yousuf.khan060, Personal): identity re-submitted with the owner's own ID card — In review.
  Contact/developer phone now +8801719188777 (can be verified only after identity passes).
