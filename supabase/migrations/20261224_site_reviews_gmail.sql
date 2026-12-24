-- NOT APPLIED YET (Dec 24 2026 23:00: the confirmation could not be shown to the owner). Reviews only after Gmail sign-in,
-- name and photo come from Google, what the review is about, a notification to the admin.
alter table public.site_reviews add column if not exists about text not null default 'rose';
alter table public.site_reviews drop constraint if exists site_reviews_about_check;
alter table public.site_reviews add constraint site_reviews_about_check check (about in ('editor','website','rose'));
create or replace function public.site_reviews_guard() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare g jsonb;
begin
  if not is_admin() then
    if tg_op = 'UPDATE' then new.reply := old.reply; new.user_id := old.user_id; new.created_at := old.created_at; else new.reply := null; new.created_at := now(); end if;
    new.approved := false;
    select identity_data into g from auth.identities where user_id = new.user_id and provider = 'google' order by last_sign_in_at desc nulls last limit 1;
    if g is null then raise exception 'google sign-in needed'; end if;
    new.name := left(coalesce(nullif(trim(g->>'full_name'),''), nullif(trim(g->>'name'),''), 'Google user'), 60);
    if length(new.name) < 2 then new.name := 'Google user'; end if;
    new.photo := case when coalesce(g->>'avatar_url', g->>'picture','') ~ '^https://[a-z0-9.-]+\.googleusercontent\.com/' then coalesce(g->>'avatar_url', g->>'picture') end;
    new.body := trim(new.body);
  end if;
  new.updated_at := now();
  return new;
end $$;
create or replace function public.site_reviews_tell() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  insert into notifications(user_id,title,body) select u.id, 'নতুন রিভিউ · '||new.stars||' তারা', new.name||': '||left(new.body,160)||' · SITE REVIEWS থেকে APPROVE করুন' from admins a join auth.users u on lower(u.email)=lower(a.email);
  return null;
end $$;
drop trigger if exists site_reviews_tell on public.site_reviews;
create trigger site_reviews_tell after insert on public.site_reviews for each row execute function public.site_reviews_tell();
revoke all on public.site_reviews from anon; grant select on public.site_reviews to anon;
revoke truncate, references, trigger on public.site_reviews from authenticated;
revoke execute on function public.site_reviews_guard() from public, anon, authenticated;
revoke execute on function public.site_reviews_tell() from public, anon, authenticated;
