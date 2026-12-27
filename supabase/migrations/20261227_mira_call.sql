-- Applied live Dec 27 2026 as migration "mira_call". Table public.mira_calls (RLS: admins read, admins change only status), _mira_call_open(who) and
-- _mira_call_save(id, secret, seconds, talk, who, end), both service_role only. The full text is in supabase_migrations.schema_migrations.
select 1;
