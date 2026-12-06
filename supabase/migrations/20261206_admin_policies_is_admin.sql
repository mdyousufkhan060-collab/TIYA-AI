-- Dec 6 2026 (owner's admin check): these 4 policies called _is_admin_uid(), which signed-in users may not run
-- ("permission denied"), so the admin saw "Not run yet" in AI health, no AI calls, and the ROSE brain-file sync could
-- not write since Nov 30. They now use is_admin() (same admins table, signed-in users may run it).
drop policy if exists rose_selftest_admin_read on public.rose_selftest;
create policy rose_selftest_admin_read on public.rose_selftest for select using ((select public.is_admin()));
drop policy if exists ai_calls_admin_read on public.ai_calls;
create policy ai_calls_admin_read on public.ai_calls for select using ((select public.is_admin()));
drop policy if exists rbf_read on public.rose_brain_files;
create policy rbf_read on public.rose_brain_files for select to authenticated using (audience = 'all' or (select public.is_admin()));
drop policy if exists rbf_admin_write on public.rose_brain_files;
create policy rbf_admin_write on public.rose_brain_files for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
