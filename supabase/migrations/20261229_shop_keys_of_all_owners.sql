-- Applied live Dec 29 2026 as migration "shop_keys_of_all_owners" (owner 17:23): _store_owner_ai_keys gives the original owner's key first, then the co-owner's
-- (store_staff role 'full', not suspended); set_my_shop_ai_key also takes a key from such a co-owner (_may_give_shop_key). Managers, moderators, support: never.
-- service_role only. The full text is in supabase_migrations.schema_migrations.
select 1;
