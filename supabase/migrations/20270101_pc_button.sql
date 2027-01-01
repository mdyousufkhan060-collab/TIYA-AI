-- 🔒 Jan 1 2027 (owner 22:38: only Business, never Student / Personal; 22:47 "রেডি কর"): the PC button on the phone.
-- _pc_ok(): the same rule as src/lib/bizAccess.ts, now held by the server too.
create or replace function public._pc_ok() returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (
    public.is_admin()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.account_mode = 'business' and p.business_access is distinct from false)
    or exists (select 1 from public.stores s where s.owner_id = auth.uid()));
$$;
revoke all on function public._pc_ok() from public, anon;
grant execute on function public._pc_ok() to authenticated;
-- a job for a PC: besides the old own-row rule, only Business may put one
create policy pc_commands_business_only on public.pc_commands as restrictive for insert to authenticated with check ((select public._pc_ok()));
-- the private line between his phone and his own PC ("pc:<his id>"): nobody else can join, hear or speak
create policy pc_line_hear on realtime.messages for select to authenticated using (extension = 'broadcast' and (select realtime.topic()) = 'pc:' || (select auth.uid())::text and (select public._pc_ok()));
create policy pc_line_speak on realtime.messages for insert to authenticated with check (extension = 'broadcast' and (select realtime.topic()) = 'pc:' || (select auth.uid())::text and (select public._pc_ok()));
