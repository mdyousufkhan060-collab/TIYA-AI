-- 🔒 Dec 20 2026 (owner: "খালি বিজনেস ইনফরমেশন ছাড়া যেন এখানে কোন কিছু আর না উঠে")
-- The phone collector (inbox_add_many) keeps ONLY business messages:
--   no codes / OTPs (Dec 14), no Facebook/Meta/WhatsApp system senders (Dec 18),
--   NEW: no bank / bKash / Nagad money SMS, no names on the business's ignore list (own other Pages, family, personal contacts).
-- The same Messenger message caught by the phone AND by the Facebook webhook is kept once (webhook row wins, real name kept).

create table if not exists public.inbox_ignore (
  business_id uuid not null,
  name text not null,
  created_at timestamptz not null default now(),
  primary key (business_id, name)
);
alter table public.inbox_ignore enable row level security;
drop policy if exists inbox_ignore_own on public.inbox_ignore;
create policy inbox_ignore_own on public.inbox_ignore for all to authenticated
  using (business_id = public.my_business_id()) with check (business_id = public.my_business_id());

create or replace function public._inbox_is_money_sms(tx text) returns boolean language sql immutable set search_path to 'public' as $$
  select tx ~* '(\mcredited\M|\mdebited\M|\ma/c\M|a/c#|current balance|available balance|\mbalance\s*:|\mtrx\s*id\M|\mtxn\s*id\M|cash ?in|cash ?out|send money|received tk|bdt\s*[0-9][0-9,]*\.?[0-9]*\s*(credited|debited|received|sent))'
      or tx ~ '(জমা হয়েছে|ব্যালেন্স|ক্যাশ ইন|ক্যাশ আউট|সেন্ড মানি|ট্রানজেকশন আইডি)';
$$;

create or replace function public.inbox_add_many(p_items jsonb)
 returns integer language plpgsql security definer set search_path to 'public'
as $function$
declare bid uuid := public.my_business_id(); it jsonb; ch text; ext text; n int := 0; tx text; who text; who_n text; twin uuid;
begin
  if bid is null or p_items is null or jsonb_typeof(p_items) <> 'array' then return 0; end if;
  for it in select * from jsonb_array_elements(p_items) limit 100 loop
    ch := it->>'channel';
    if ch not in ('whatsapp', 'messenger') then continue; end if;
    tx := coalesce(trim(it->>'text'), '');
    who := coalesce(trim(it->>'who'), '');
    who_n := lower(regexp_replace(who, '[\s\u00a0]+', ' ', 'g'));
    if tx = '' then continue; end if;
    -- Dec 14 2026 (security): never keep login / reset / verification codes or OTPs
    if tx ~* '(\motp\M|one[- ]?time (pass|code)|verification code|verify code|security code|login code|reset code|password|confirmation code|ওটিপি|পাসওয়ার্ড|ভেরিফিকেশন কোড)'
       or tx ~* '\m[0-9]{4,8}\M.{0,40}(code|কোড)' or tx ~* '(code|কোড).{0,40}\m[0-9]{4,8}\M' then continue; end if;
    -- Dec 18 2026: anything sent BY Facebook / Meta / WhatsApp itself is not a customer
    if who_n ~* '^(facebook|meta|meta business suite|whatsapp|whatsapp business|your product is approved)$' then continue; end if;
    -- Dec 20 2026: bank / bKash / Nagad money messages are personal
    if public._inbox_is_money_sms(tx) then continue; end if;
    -- Dec 20 2026: names the owner keeps out (own other Pages, family, personal contacts); also "Page: Person: text" notifications
    if exists (select 1 from public.inbox_ignore g where g.business_id = bid
               and (lower(regexp_replace(g.name, '[\s\u00a0]+', ' ', 'g')) = who_n
                    or who_n like lower(g.name) || ':%')) then continue; end if;
    -- Dec 20 2026: the Facebook webhook already has this Messenger message → keep that one, give it the real name
    if ch = 'messenger' then
      select m.id into twin from public.business_messages m
       where m.business_id = bid and m.channel = 'messenger' and m.direction = 'in' and m.page_id is not null
         and m.body = left(tx, 2000) and m.created_at > now() - interval '15 minutes' limit 1;
      if twin is not null then
        update public.business_messages set customer_name = left(who, 120) where id = twin and coalesce(customer_name, 'Customer') = 'Customer' and who <> '';
        continue;
      end if;
    end if;
    ext := 'n:' || md5(ch || who || tx);
    if exists (select 1 from public.business_messages m where m.business_id = bid and m.ext_id = ext and m.created_at > now() - interval '2 days') then continue; end if;
    insert into public.business_messages(business_id, channel, direction, body, customer_name, ext_id, status, created_at)
    values (bid, ch, 'in', left(tx, 2000), left(coalesce(nullif(who, ''), 'Customer'), 120), ext, 'new',
            coalesce(to_timestamp(nullif(it->>'time', '')::double precision / 1000), now()));
    n := n + 1;
  end loop;
  return n;
end $function$;

-- webhook row arrives after the phone row → take the phone's real name and drop the phone copy
create or replace function public._inbox_merge_twin() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare t record;
begin
  if new.direction = 'in' and new.channel = 'messenger' and new.page_id is not null then
    select id, customer_name into t from public.business_messages m
     where m.business_id = new.business_id and m.channel = 'messenger' and m.direction = 'in' and m.page_id is null
       and m.ext_id like 'n:%' and m.body = new.body and m.created_at > now() - interval '15 minutes'
     order by m.created_at desc limit 1;
    if t.id is not null then
      if coalesce(new.customer_name, 'Customer') = 'Customer' and coalesce(t.customer_name, '') <> '' then new.customer_name := t.customer_name; end if;
      delete from public.business_messages where id = t.id;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists inbox_merge_twin on public.business_messages;
create trigger inbox_merge_twin before insert on public.business_messages for each row execute function public._inbox_merge_twin();
revoke all on function public._inbox_merge_twin() from public, anon, authenticated;
revoke all on function public._inbox_is_money_sms(text) from public, anon;
