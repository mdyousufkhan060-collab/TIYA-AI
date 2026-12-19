# Product limit per shop (owner Dec 19 2026)
- Default 250 products per shop; the main admin raises/lowers it per shop.
- DB (migration store_product_limit): table public.store_product_limits (RLS on, no policies, no grants); _store_product_limit(); trigger store_products_limit (BEFORE INSERT on store_products, advisory lock per store) raises 'PRODUCT_LIMIT: …'; store_product_quota(store) → {used,limit,left} for owner or admin; admin_set_product_limit(store, n) admin only (_is_admin_uid).
- Web: src/hooks/useProductQuota.ts (quota + Bangla message); StorePanel ProductsTab uses min(plan limit, shop limit) and shows "Products n / limit · x left"; admin control src/components/admin/AdminProductLimit.tsx inside Admin › 2.2 Shops (AdminWebsiteBuilderDemo.tsx, each store row).
- Security: owners can't change their own limit (no table access; admin-only function). Shop staff (non-owner) can't read quota, the DB still enforces.
- Test: rolled-back test with limit 5 on a 20-product shop → BLOCKED.
- Undo: drop trigger store_products_limit on store_products; revert the web commit.
- Android: none (web). Microsoft Store: none.
