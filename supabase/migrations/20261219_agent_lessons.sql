-- 🔒 Dec 19 2026 (owner: "ভুল করলেও যেন ওইখান থেকে শিখে যে ভবিষ্যতে এটা করা যাবে না"). LESSONS the team learns by itself:
--  1) NAIRA stopped a MIRA reply (business_approvals note starts "NAIRA মিরার উত্তর আটকেছে") → an AVOID lesson with the wrong text.
--  2) The owner answered a customer himself in PAGE INBOX (message status → owner_replied) → an EXAMPLE lesson: the
--     customer's words + the owner's own answer (his words are trusted, so it is active at once).
-- fb-webhook reads the newest active lessons of that business into MIRA's prompt (_shared/agentLessons.ts).
-- The owner gets a notification for each new lesson and can switch one off (active = false) — nothing is deleted.
create table if not exists public.agent_lessons (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  agent text not null default 'mira',
  kind text not null check (kind in ('avoid', 'example')),
  customer_text text,
  wrong_text text,
  right_text text,
  why text,
  source_id uuid,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists agent_lessons_source on public.agent_lessons(source_id, kind) where source_id is not null;
create index if not exists agent_lessons_biz on public.agent_lessons(business_id, active, created_at desc);
alter table public.agent_lessons enable row level security;
revoke all on public.agent_lessons from anon, authenticated;
grant select, update (active) on public.agent_lessons to authenticated;
drop policy if exists agent_lessons_owner_read on public.agent_lessons;
create policy agent_lessons_owner_read on public.agent_lessons for select to authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()) or public.is_admin());
drop policy if exists agent_lessons_owner_off on public.agent_lessons;
create policy agent_lessons_owner_off on public.agent_lessons for update to authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()) or public.is_admin())
  with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()) or public.is_admin());

-- 1) NAIRA stopped a reply
create or replace function public._lesson_from_naira() returns trigger language plpgsql security definer set search_path = public as $$
declare w text; why text; cust text; owner uuid;
begin
  if position('NAIRA মিরার উত্তর আটকেছে' in coalesce(new.message, '')) = 0 then return new; end if;
  why := substring(new.message from 'আটকেছে \(([^)]*)\)');
  w := substring(new.message from 'আটকেছে \([^)]*\): "(.*?)" —');
  select body into cust from public.business_messages where id = new.source_message_id;
  insert into public.agent_lessons(business_id, kind, customer_text, wrong_text, why, source_id)
  values (new.business_id, 'avoid', left(cust, 400), left(w, 400), left(why, 200), new.id)
  on conflict do nothing;
  select owner_id into owner from public.businesses where id = new.business_id;
  if owner is not null then
    insert into public.notifications(user_id, title, body) values (owner, 'ROSE · মিরা একটা ভুল থেকে শিখল',
      'নাইরা মিরার একটা উত্তর আটকেছে (' || coalesce(why, '') || ')। মিরা এখন থেকে এমন উত্তর দেবে না।');
  end if;
  return new;
end $$;
drop trigger if exists lesson_from_naira on public.business_approvals;
create trigger lesson_from_naira after insert on public.business_approvals for each row execute function public._lesson_from_naira();

-- 2) the owner answered himself
create or replace function public._lesson_from_owner() returns trigger language plpgsql security definer set search_path = public as $$
declare ans text; owner uuid;
begin
  if new.status <> 'owner_replied' or old.status = 'owner_replied' or new.direction <> 'in' then return new; end if;
  select body into ans from public.business_messages
   where business_id = new.business_id and channel = new.channel and direction = 'out' and ai_generated = false
     and created_at > now() - interval '5 minutes' and (sender_id = new.page_id or sender_id = new.sender_id)
   order by created_at desc limit 1;
  if coalesce(ans, '') = '' or coalesce(new.body, '') = '' then return new; end if;
  insert into public.agent_lessons(business_id, kind, customer_text, right_text, source_id)
  values (new.business_id, 'example', left(new.body, 400), left(ans, 600), new.id)
  on conflict do nothing;
  select owner_id into owner from public.businesses where id = new.business_id;
  if owner is not null then
    insert into public.notifications(user_id, title, body) values (owner, 'ROSE · মিরা আপনার উত্তর থেকে শিখল',
      'আপনি নিজে যে উত্তর দিলেন, মিরা মনে রাখল। এমন প্রশ্ন আবার এলে এভাবেই উত্তর দেবে।');
  end if;
  return new;
end $$;
drop trigger if exists lesson_from_owner on public.business_messages;
create trigger lesson_from_owner after update of status on public.business_messages for each row execute function public._lesson_from_owner();

revoke all on function public._lesson_from_naira() from public, anon, authenticated;
revoke all on function public._lesson_from_owner() from public, anon, authenticated;
