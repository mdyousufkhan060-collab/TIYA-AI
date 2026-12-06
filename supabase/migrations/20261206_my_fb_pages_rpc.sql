create or replace function public.my_fb_pages()
returns table(page_id text, name text)
language sql security definer set search_path = public stable
as $$ select p.page_id::text, p.name::text from public.fb_pages p where p.user_id = auth.uid() order by p.name $$;
revoke all on function public.my_fb_pages() from public, anon;
grant execute on function public.my_fb_pages() to authenticated;
