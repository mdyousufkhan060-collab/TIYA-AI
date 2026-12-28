-- MY ROSE FASHION · TEAM (owner, Dec 28 2026 23:25): seven places. Owners 4 (number 1 = the MAIN Gmail, nobody can take it out; only the MAIN Gmail adds or takes out the other three), one manager, one moderator, one support (every owner may add or take them out).
create or replace function public.fashion_owners_list() returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
begin
  if not _fashion_boss() then raise exception 'Not allowed'; end if;
  return jsonb_build_object('list', (select coalesce(jsonb_agg(jsonb_build_object('email', email, 'name', name, 'main', main, 'at', added_at, 'came', exists (select 1 from auth.users u join auth.identities i on i.user_id = u.id and i.provider = 'google' where lower(u.email) = o.email)) order by main desc, added_at), '[]') from fashion_owners o),
    'staff', (select coalesce(jsonb_agg(jsonb_build_object('email', st.email, 'name', coalesce(st.staff_name, ''), 'role', st.role, 'came', exists (select 1 from auth.users u where lower(u.email) = lower(st.email))) order by st.created_at), '[]') from store_staff st where st.store_id = _fashion_id() and st.role in ('manager', 'moderator', 'support') and not exists (select 1 from fashion_owners o where o.email = lower(st.email))),
    'me', lower(coalesce(auth.jwt()->>'email', '')), 'me_main', _fashion_main(), 'no_main', not exists (select 1 from fashion_owners where main), 'admin', is_admin(), 'max', 4);
end $function$;

create or replace function public.fashion_owner_add(p_email text, p_name text) returns void language plpgsql security definer set search_path to 'public' as $function$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if not _fashion_main() then raise exception 'Only the main Gmail can add an owner'; end if;
  if e !~ '^[^\s@]+@gmail\.com$' then raise exception 'Write a correct Gmail'; end if;
  perform pg_advisory_xact_lock(hashtext('fashion_owners'));
  if exists (select 1 from fashion_owners where email = e) then raise exception 'This Gmail is already an owner'; end if;
  if (select count(*) from fashion_owners) >= 4 then raise exception 'Four owners at most'; end if;
  perform _fashion_owner_in(e, p_name, false);
end $function$;

create or replace function public.fashion_owner_main(p_email text, p_name text) returns void language plpgsql security definer set search_path to 'public' as $function$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if e !~ '^[^\s@]+@gmail\.com$' then raise exception 'Write a correct Gmail'; end if;
  perform pg_advisory_xact_lock(hashtext('fashion_owners'));
  if exists (select 1 from fashion_owners where main) then if not _fashion_main() then raise exception 'Only the main owner can change the main Gmail'; end if;
  elsif not is_admin() then raise exception 'Admin only'; end if;
  if (select count(*) from fashion_owners where email <> e) >= 4 then raise exception 'Four owners at most'; end if;
  update fashion_owners set main = false where main and email <> e; perform _fashion_owner_in(e, p_name, true);
end $function$;

create function public.fashion_staff_add(p_role text, p_email text, p_name text) returns void language plpgsql security definer set search_path to 'public' as $function$
declare e text := lower(trim(coalesce(p_email, ''))); r text;
begin
  if not _fashion_boss() then raise exception 'Not allowed'; end if;
  if p_role is null or p_role not in ('manager', 'moderator', 'support') then raise exception 'Choose a role'; end if;
  if e !~ '^[^\s@]+@gmail\.com$' then raise exception 'Write a correct Gmail'; end if;
  perform pg_advisory_xact_lock(hashtext('fashion_owners'));
  if exists (select 1 from fashion_owners where email = e) or exists (select 1 from stores s join auth.users u on u.id = s.owner_id where s.id = _fashion_id() and lower(u.email) = e) then raise exception 'This Gmail is already an owner'; end if;
  select role into r from store_staff where store_id = _fashion_id() and lower(email) = e;
  if r is not null then raise exception 'This Gmail is already in the team (%)', r; end if;
  if exists (select 1 from store_staff where store_id = _fashion_id() and role = p_role) then raise exception 'Remove the first one, then add the new one'; end if;
  insert into store_staff(store_id, email, role, added_by, staff_name) values (_fashion_id(), e, p_role, auth.uid(), nullif(left(trim(coalesce(p_name, '')), 60), ''));
end $function$;

create function public.fashion_staff_remove(p_email text) returns void language plpgsql security definer set search_path to 'public' as $function$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if not _fashion_boss() then raise exception 'Not allowed'; end if;
  if exists (select 1 from fashion_owners where email = e) then raise exception 'An owner can be taken out only by the main Gmail'; end if;
  delete from store_staff where store_id = _fashion_id() and lower(email) = e and role in ('manager', 'moderator', 'support');
  if not found then raise exception 'Not found'; end if;
end $function$;
revoke all on function public.fashion_staff_add(text, text, text), public.fashion_staff_remove(text) from public, anon;
grant execute on function public.fashion_staff_add(text, text, text), public.fashion_staff_remove(text) to authenticated;
