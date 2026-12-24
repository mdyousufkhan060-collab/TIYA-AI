-- Dec 24 2026 security 3 (applied live): _clean_icon / _clean_icons triggers zz_clean_icon on store_categories.icon,
-- store_products.emoji, stores.logo; every cron job and _later_note_call send x-cron-key.
create or replace function public._clean_icon(t text) returns text language sql immutable set search_path = public as $$
  select case when t is null then null else left(regexp_replace(t, '[<>"''&`\\;(){}=/]', '', 'g'), 16) end $$;
-- triggers and the cron loop: see docs/work-notes/2026-12-24-security-3.md
