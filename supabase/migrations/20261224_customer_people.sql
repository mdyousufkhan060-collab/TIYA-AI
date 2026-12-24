-- Dec 24 2026 (owner 22:33): who we are talking with on Messenger: real profile name, Sir / Madam, the name to call. Server only.
create table if not exists public.customer_people (
  page_id text not null, sender_id text not null, name text not null,
  gender text not null default 'unsure' check (gender in ('man','woman','unsure')),
  call_bn text not null default '', updated_at timestamptz not null default now(),
  primary key (page_id, sender_id));
alter table public.customer_people enable row level security;
revoke all on public.customer_people from anon, authenticated;
alter table public.chat_insights drop constraint if exists chat_insights_kind_check;
alter table public.chat_insights add constraint chat_insights_kind_check check (kind in ('asks','says','wants','stops','works','wrong'));
