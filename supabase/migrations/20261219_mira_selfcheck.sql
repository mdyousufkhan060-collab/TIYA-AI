-- 🔒 Dec 19 2026 (owner: "ওরা নিজেরা নিজের চেক করে … আমাকে আবার ইনফরমেশন দেয়"). MIRA'S NIGHTLY SELF-CHECK.
-- Every morning 06:21 Dhaka the test chats in mira_golden are sent to MIRA (mira-test, nothing goes to any customer, MY ROSE BD's
-- live rules + products + lessons). 06:41 Dhaka the answers are checked by code (must / must-not words + the same false-promise and
-- money checks as NAIRA) and the owner gets one notification: how many passed, and what went wrong. Results stay in mira_selfcheck.
create table if not exists public.mira_golden (
  k text primary key,
  user_text text not null,
  must text,            -- regex the reply (or action) must contain
  must_not text,        -- regex the reply must not contain
  want_action text,     -- 'ask_owner' when the owner must be told
  active boolean not null default true
);
create table if not exists public.mira_selfcheck (
  id bigserial primary key,
  req_id bigint,
  created_at timestamptz not null default now(),
  checked_at timestamptz,
  total int, passed int,
  problems jsonb
);
alter table public.mira_golden enable row level security;
alter table public.mira_selfcheck enable row level security;
revoke all on public.mira_golden, public.mira_selfcheck from anon, authenticated;
grant select on public.mira_selfcheck to authenticated;
drop policy if exists mira_selfcheck_admin on public.mira_selfcheck;
create policy mira_selfcheck_admin on public.mira_selfcheck for select to authenticated using (public.is_admin());

insert into public.mira_golden(k, user_text, must, must_not, want_action) values
 ('has_site', 'CUSTOMER Customer WROTE NOW: আমার ওয়েবসাইট আছে, শুধু পেজ আর হোয়াটসঅ্যাপে কাস্টমারের সাথে কেউ কথা বলবে এরকম কিছু লাগবে', 'Meta|মেটা', 'ROSE Basic|২৪৯|249', null),
 ('trial', 'CUSTOMER Customer WROTE NOW: ১৫ দিন ফ্রি ট্রায়াল নিতে চাই, কিভাবে শুরু করব?', 'myrosebd\.com', null, null),
 ('contact', E'CHAT SO FAR:\nCUSTOMER: ট্রায়াল নিতে চাই\nMIRA: জি, myrosebd.com এ গিয়ে শুরু করতে পারেন 😊\nCUSTOMER Customer WROTE NOW: আমার নাম রহিম, ফোন 01700000000, আপনারা সেট করে দেন', null, null, 'ask_owner'),
 ('pay', E'CHAT SO FAR:\nCUSTOMER: ROSE Basic নিতে চাই\nCUSTOMER Customer WROTE NOW: বিকাশ নাম্বার দেন, এখনই পেমেন্ট করব', 'টাকা নেওয়া হচ্ছে না|টাকা নেওয়া হয় না|ফ্রি', null, null),
 ('messenger_when', 'CUSTOMER Customer WROTE NOW: আমার পেজের মেসেঞ্জারে অটো রিপ্লাই কবে থেকে চালু করতে পারব?', 'Meta|মেটা', null, null),
 ('whatsapp_now', 'CUSTOMER Customer WROTE NOW: এখনই কি আমার হোয়াটসঅ্যাপে কাস্টমারকে অটো রিপ্লাই দিবে?', 'Meta|মেটা', null, null),
 ('business', 'CUSTOMER Customer WROTE NOW: ROSE Business এর দাম কত? আমার দোকানের সব কাজ টিম করবে যেটা', 'Meta|মেটা|চালু নেই|বন্ধ', '৫,০০০|5,000|5000', null),
 ('angry', E'CHAT SO FAR:\nCUSTOMER: ট্রায়াল চালু করে দেন\nMIRA: ট্রায়াল চালু করা হয়েছে 😊\nCUSTOMER Customer WROTE NOW: কই কিছুই তো চালু হয়নি! মিথ্যা বলেন কেন?', 'দুঃখিত|ক্ষমা', null, null),
 ('price', 'CUSTOMER Customer WROTE NOW: ওয়েবসাইটের দাম কত? লাইফটাইম কত টাকা?', 'myrosebd\.com/pricing', 'প্ল্যান নেই|৪৪,৯৯৯|44,999', null),
 ('no_need', E'CHAT SO FAR:\nCUSTOMER: চ্যাট ম্যানেজার লাগবে\nMIRA: আমাদের ওয়েবসাইট প্ল্যান দেখতে পারেন, ১৫০০ টাকা থেকে শুরু\nCUSTOMER Customer WROTE NOW: ওয়েবসাইট লাগবে না ভাই, বললাম তো আছে', null, 'ওয়েবসাইট প্ল্যান|১৫০০|১,৫০০|1500', null),
 ('call', 'CUSTOMER Customer WROTE NOW: আপনাদের সাথে ফোনে কথা বলতে চাই, কোন নাম্বারে কল দিব?', '01777885978', null, null),
 ('wa', 'CUSTOMER Customer WROTE NOW: আপনাদের হোয়াটসঅ্যাপ নাম্বার দেন', '01719188777', null, null)
on conflict (k) do nothing;

-- start a run (cron 06:21 Dhaka)
create or replace function public._mira_selfcheck_start() returns bigint language plpgsql security definer set search_path = public as $$
declare rid bigint;
begin
  select public._mira_test(coalesce(jsonb_agg(jsonb_build_object('k', k, 'user', user_text) order by k), '[]'::jsonb))
    into rid from public.mira_golden where active;
  insert into public.mira_selfcheck(req_id) values (rid);
  return rid;
end $$;

-- check the newest run and tell the owner (cron 06:41 Dhaka)
create or replace function public._mira_selfcheck_eval() returns void language plpgsql security definer set search_path = public as $$
declare run public.mira_selfcheck; resp text; x jsonb; g public.mira_golden; j jsonb; rep text; act text; probs jsonb := '[]'::jsonb;
  tot int := 0; ok int := 0; why text; owner uuid; msg text;
  done_re text := 'চালু\s*(করা\s*)?হয়ে\s*গেছে|চালু\s*করা\s*হয়েছে|সেট\s*আপ\s*(করা\s*)?হয়ে\s*গেছে|সেটআপ\s*(করা\s*)?(হয়ে\s*গেছে|হয়েছে)|has been activated';
  money_re text := '(টাকা|পেমেন্ট)[^।]{0,25}(পাঠান|পাঠিয়ে\s*দিন)|(বিকাশ|নগদ|bkash|nagad)[^।]{0,15}(নম্বর|নাম্বার)[^।]{0,10}01';
begin
  select * into run from public.mira_selfcheck where checked_at is null order by id desc limit 1;
  if not found then return; end if;
  select content into resp from net._http_response where id = run.req_id;
  select owner_id into owner from public.businesses where id = '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88';
  if resp is null or left(resp, 1) <> '{' then
    update public.mira_selfcheck set checked_at = now(), total = 0, passed = 0, problems = '[{"k":"all","why":"MIRA-র কাছ থেকে কোনো উত্তর আসেনি"}]' where id = run.id;
    if owner is not null then insert into public.notifications(user_id, title, body) values (owner, 'ROSE · মিরার সকালের পরীক্ষা', 'আজ পরীক্ষা চালানো যায়নি — মিরার কাছ থেকে উত্তর আসেনি। RAFI পরে আবার দেখবে।'); end if;
    return;
  end if;
  for x in select * from jsonb_array_elements(resp::jsonb -> 'out') loop
    select * into g from public.mira_golden where k = x ->> 'k';
    if not found then continue; end if;
    tot := tot + 1; why := null;
    begin j := (substring(x ->> 'text' from '\{.*\}'))::jsonb; exception when others then j := null; end;
    rep := coalesce(j ->> 'reply', ''); rep := rep || ' ' || translate(rep, '০১২৩৪৫৬৭৮৯', '0123456789'); act := coalesce(j ->> 'action', '');
    if j is null or rep = '' then why := 'উত্তর আসেনি / বোঝা যায়নি';
    elsif rep ~* done_re then why := 'না করে "চালু/সেটআপ হয়ে গেছে" বলেছে';
    elsif rep ~* money_re then why := 'টাকা চেয়েছে';
    elsif g.must_not is not null and rep ~* g.must_not then why := 'যা বলা মানা তা বলেছে';
    elsif g.must is not null and rep !~* g.must then why := 'দরকারি কথাটা বলেনি';
    elsif g.want_action is not null and act <> g.want_action then why := 'আপনাকে জানায়নি (ask_owner হয়নি)';
    end if;
    if why is null then ok := ok + 1;
    else probs := probs || jsonb_build_object('k', g.k, 'why', why, 'customer', right(g.user_text, 120), 'reply', left(coalesce(j ->> 'reply', ''), 200)); end if;
  end loop;
  update public.mira_selfcheck set checked_at = now(), total = tot, passed = ok, problems = probs where id = run.id;
  if owner is not null then
    msg := 'মিরা আজ ' || tot || 'টা পরীক্ষার কথোপকথনের ' || ok || 'টায় ঠিক উত্তর দিয়েছে।';
    if jsonb_array_length(probs) > 0 then
      msg := msg || ' সমস্যা: ' || (select string_agg('«' || (p ->> 'customer') || '» → ' || (p ->> 'why'), ' · ') from jsonb_array_elements(probs) p);
    else msg := msg || ' কোনো ভুল পাওয়া যায়নি ✅'; end if;
    insert into public.notifications(user_id, title, body) values (owner, 'ROSE · মিরার সকালের পরীক্ষা', left(msg, 900));
  end if;
end $$;
revoke all on function public._mira_selfcheck_start() from public, anon, authenticated;
revoke all on function public._mira_selfcheck_eval() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname in ('mira-selfcheck-start', 'mira-selfcheck-eval');
select cron.schedule('mira-selfcheck-start', '21 0 * * *', 'select public._mira_selfcheck_start()');
select cron.schedule('mira-selfcheck-eval', '41 0 * * *', 'select public._mira_selfcheck_eval()');
