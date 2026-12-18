-- 🔒 Dec 18 2026 (owner MD YOUSUF KHAN OK + "অটোমেটিক ভাসবে"): AGENT UPGRADES.
-- IRIS researches how each team agent (MIRA, ARIN, ZAYAN, NAIRA, ROSE) can get better, and proposes ONE upgrade per agent.
-- Nothing changes without the owner's YES. kind 'skill' = new lines in that agent's PLAYBOOK (applied at once, UNDO back);
-- kind 'code' = a ready request for the developer (nothing applied automatically).
-- Owner only (RLS _iris_is_owner()); only the server (service role) inserts proposals.
create table if not exists public.agent_upgrades (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  agent text not null check (agent in ('mira','arin','zayan','naira','rose')),
  title text not null,
  now_text text, change_text text, how_text text, learned_text text, risk_text text,
  links jsonb not null default '[]'::jsonb,
  kind text not null default 'skill' check (kind in ('skill','code')),
  rules jsonb not null default '[]'::jsonb,      -- lines added to the playbook (skill)
  dev_request text,                             -- ready English request for the developer (code)
  status text not null default 'new' check (status in ('new','yes','later','no','undone')),
  decided_at timestamptz,
  playbook_id uuid
);
create index if not exists agent_upgrades_status_idx on public.agent_upgrades (status, created_at desc);
alter table public.agent_upgrades enable row level security;
drop policy if exists au_owner_read on public.agent_upgrades;
create policy au_owner_read on public.agent_upgrades for select to authenticated using (public._iris_is_owner());
revoke all on public.agent_upgrades from anon;
revoke insert, update, delete on public.agent_upgrades from authenticated;

create table if not exists public.agent_playbooks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  agent text not null check (agent in ('mira','arin','zayan','naira','rose')),
  version int not null,
  rules jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  upgrade_id uuid
);
create unique index if not exists agent_playbooks_one_active on public.agent_playbooks (agent) where active;
alter table public.agent_playbooks enable row level security;
drop policy if exists ap_owner_read on public.agent_playbooks;
create policy ap_owner_read on public.agent_playbooks for select to authenticated using (public._iris_is_owner());
revoke all on public.agent_playbooks from anon;
revoke insert, update, delete on public.agent_playbooks from authenticated;

-- YES / LATER / NO. A YES on a skill upgrade makes a new playbook version (old lines + new lines, max 14 lines).
create or replace function public.agent_upgrade_decide(p_id uuid, p_choice text)
returns text language plpgsql security definer set search_path = public as $$
declare u agent_upgrades; cur agent_playbooks; nv int; newrules jsonb; pid uuid;
begin
  if not public._iris_is_owner() then return 'not_owner'; end if;
  if p_choice not in ('yes','later','no') then return 'bad_choice'; end if;
  select * into u from agent_upgrades where id = p_id for update;
  if not found then return 'not_found'; end if;
  if u.status not in ('new','later') then return 'already'; end if;
  if p_choice = 'yes' and u.kind = 'skill' and jsonb_array_length(u.rules) > 0 then
    select * into cur from agent_playbooks where agent = u.agent and active;
    nv := coalesce((select max(version) from agent_playbooks where agent = u.agent), 0) + 1;
    -- the newest 14 lines, kept oldest first
    select coalesce(jsonb_agg(x order by n), '[]'::jsonb) into newrules from (
      select x, n from (select x, n from jsonb_array_elements(coalesce(cur.rules, '[]'::jsonb)) with ordinality t(x, n)
                        union all select x, 1000 + n from jsonb_array_elements(u.rules) with ordinality t(x, n)) a
      order by n desc limit 14) b;
    update agent_playbooks set active = false where agent = u.agent and active;
    insert into agent_playbooks (agent, version, rules, active, upgrade_id) values (u.agent, nv, newrules, true, u.id) returning id into pid;
    update agent_upgrades set status = 'yes', decided_at = now(), playbook_id = pid where id = p_id;
    return 'applied';
  end if;
  update agent_upgrades set status = p_choice, decided_at = now() where id = p_id;
  return p_choice;
end $$;

-- UNDO a skill upgrade: its playbook version is switched off and the version before it comes back.
create or replace function public.agent_upgrade_undo(p_id uuid)
returns text language plpgsql security definer set search_path = public as $$
declare u agent_upgrades; prev uuid;
begin
  if not public._iris_is_owner() then return 'not_owner'; end if;
  select * into u from agent_upgrades where id = p_id for update;
  if not found or u.status <> 'yes' or u.playbook_id is null then return 'nothing'; end if;
  if not exists (select 1 from agent_playbooks where id = u.playbook_id and active) then return 'not_latest'; end if;
  update agent_playbooks set active = false where id = u.playbook_id;
  select p.id into prev from agent_playbooks p left join agent_upgrades x on x.id = p.upgrade_id
   where p.agent = u.agent and p.id <> u.playbook_id and p.version < (select version from agent_playbooks where id = u.playbook_id)
     and (x.id is null or x.status = 'yes') order by p.version desc limit 1;
  if prev is not null then update agent_playbooks set active = true where id = prev; end if;
  update agent_upgrades set status = 'undone', decided_at = now() where id = p_id;
  return 'undone';
end $$;

revoke all on function public.agent_upgrade_decide(uuid, text) from public, anon;
revoke all on function public.agent_upgrade_undo(uuid) from public, anon;
grant execute on function public.agent_upgrade_decide(uuid, text) to authenticated;
grant execute on function public.agent_upgrade_undo(uuid) to authenticated;
