-- 🔒 Dec 25 2026 (owner 20:47): whole practice conversations of MIRA with made-up customers, judged by NAIRA (function mira-practice). Only the server reads it.
create table if not exists public.mira_practice (id bigint generated always as identity primary key, at timestamptz not null default now(), who text not null, chat jsonb not null, fails text[] not null default '{}', detail jsonb, action text);
alter table public.mira_practice enable row level security;
revoke all on public.mira_practice from anon, authenticated;
