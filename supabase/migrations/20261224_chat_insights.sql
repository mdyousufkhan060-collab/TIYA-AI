-- 🔒 Dec 24 2026 (owner): what the team learns from the customers' own messages (edge function chat-learn, nightly).
create table if not exists public.chat_insights (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  kind text not null check (kind in ('says','wants','stops','works','wrong')),
  text text not null check (char_length(text) <= 200),
  example text not null default '' check (char_length(example) <= 80),
  reply_hint text not null default '' check (char_length(reply_hint) <= 200),
  people int not null default 1,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  unique (business_id, text)
);
create table if not exists public.chat_learn_runs (
  id bigint generated always as identity primary key,
  business_id uuid not null references public.businesses(id) on delete cascade,
  until timestamptz not null, chats int, added int, again int, created_at timestamptz not null default now()
);
alter table public.chat_insights enable row level security;
alter table public.chat_learn_runs enable row level security;
revoke all on public.chat_insights, public.chat_learn_runs from anon, authenticated;
grant select on public.chat_insights to authenticated;
grant update (active) on public.chat_insights to authenticated;
drop policy if exists chat_insights_read on public.chat_insights;
create policy chat_insights_read on public.chat_insights for select to authenticated using (public.is_admin() or exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
drop policy if exists chat_insights_off on public.chat_insights;
create policy chat_insights_off on public.chat_insights for update to authenticated using (public.is_admin() or exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid())) with check (public.is_admin() or exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
select cron.schedule('chat-learn', '27 20 * * *', $c$select net.http_post(url:='https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/chat-learn', body:='{}'::jsonb, headers:=jsonb_build_object('Content-Type','application/json','x-cron-key',(select value from public.cron_keys where name='jobs')), timeout_milliseconds:=60000)$c$);
