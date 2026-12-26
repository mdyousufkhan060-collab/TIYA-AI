-- 🔒 Dec 26 2026 16:31 (owner): editor templates: likes, saves, follows, comments, uses, reports. Every number is a real person.
-- All tables are closed to everybody (RLS on, no rule). The only doors are the ed_* functions below; each one asks who is calling.
create table if not exists public.ed_tpl (id text primary key, series text not null, likes int not null default 0, saves int not null default 0, uses int not null default 0, comments int not null default 0);
create table if not exists public.ed_people (user_id uuid primary key references auth.users(id) on delete cascade, name text not null, photo text not null default '', bio text not null default '', blocked boolean not null default false, created_at timestamptz not null default now());
create table if not exists public.ed_marks (user_id uuid not null references auth.users(id) on delete cascade, tpl text not null references public.ed_tpl(id), kind text not null check (kind in ('like','save')), is_on boolean not null default true, at timestamptz not null default now(), primary key (user_id, tpl, kind));
create index if not exists ed_marks_tpl on public.ed_marks(tpl, kind) where is_on;
create table if not exists public.ed_follows (user_id uuid not null references auth.users(id) on delete cascade, series text not null, is_on boolean not null default true, at timestamptz not null default now(), primary key (user_id, series));
create index if not exists ed_follows_series on public.ed_follows(series) where is_on;
create table if not exists public.ed_uses (tpl text not null references public.ed_tpl(id), who text not null, at timestamptz not null default now(), primary key (tpl, who));
create table if not exists public.ed_comments (id bigint generated always as identity primary key, tpl text not null references public.ed_tpl(id), user_id uuid not null references auth.users(id) on delete cascade, parent bigint references public.ed_comments(id) on delete cascade, body text not null, by_us boolean not null default false, likes int not null default 0, hidden text not null default '', at timestamptz not null default now());
create index if not exists ed_comments_tpl on public.ed_comments(tpl, id desc) where hidden = '';
create index if not exists ed_comments_user on public.ed_comments(user_id, at desc);
create table if not exists public.ed_comment_likes (user_id uuid not null references auth.users(id) on delete cascade, comment_id bigint not null references public.ed_comments(id) on delete cascade, is_on boolean not null default true, primary key (user_id, comment_id));
create table if not exists public.ed_reports (id bigint generated always as identity primary key, user_id uuid not null references auth.users(id) on delete cascade, tpl text, comment_id bigint references public.ed_comments(id) on delete cascade, reason text not null default '', done boolean not null default false, at timestamptz not null default now());
create unique index if not exists ed_reports_once on public.ed_reports(user_id, coalesce(comment_id, 0), coalesce(tpl, ''));
create table if not exists public.ed_salt (id int primary key check (id = 1), v text not null);
insert into public.ed_salt values (1, encode(extensions.gen_random_bytes(24), 'hex')) on conflict do nothing;
do $$ declare t text; begin foreach t in array array['ed_tpl','ed_people','ed_marks','ed_follows','ed_uses','ed_comments','ed_comment_likes','ed_reports','ed_salt'] loop execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from anon, authenticated', t); end loop; end $$;

-- who is calling: a signed-in person with a page of his own (name and photo from his login), or an error
create or replace function public._ed_me() returns uuid language plpgsql security definer set search_path to 'public' as $f$
declare u uuid := auth.uid(); m jsonb; n text; b boolean;
begin
  if u is null then raise exception 'sign_in'; end if;
  select blocked into b from ed_people where user_id = u; if b then raise exception 'blocked'; end if;
  if b is null then
    select coalesce(raw_user_meta_data, '{}'::jsonb) into m from auth.users where id = u; if m is null then raise exception 'sign_in'; end if;
    n := left(btrim(regexp_replace(coalesce(nullif(m->>'full_name',''), nullif(m->>'name',''), ''), '[<>[:cntrl:]]', '', 'g')), 40); if n = '' or n like '%@%' then n := 'User ' || left(replace(u::text,'-',''), 6); end if;
    insert into ed_people(user_id, name, photo) values (u, n, case when coalesce(m->>'avatar_url', m->>'picture', '') ~ '^https://lh[3-6]\.googleusercontent\.com/[A-Za-z0-9_/=.-]+$' then coalesce(m->>'avatar_url', m->>'picture') else '' end) on conflict do nothing;
  end if; return u;
end $f$;

-- everybody: the numbers; signed in: also his own marks
create or replace function public.ed_state() returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select jsonb_build_object(
    's', (select coalesce(jsonb_object_agg(id, jsonb_build_array(likes, saves, uses, comments)), '{}') from ed_tpl where likes + saves + uses + comments > 0),
    'f', (select coalesce(jsonb_object_agg(series, n), '{}') from (select series, count(*) n from ed_follows where is_on group by series) q),
    'me', case when auth.uid() is null then null else jsonb_build_object(
      'like', (select coalesce(jsonb_agg(tpl order by at), '[]') from ed_marks where user_id = auth.uid() and kind = 'like' and is_on),
      'save', (select coalesce(jsonb_agg(tpl order by at), '[]') from ed_marks where user_id = auth.uid() and kind = 'save' and is_on),
      'follow', (select coalesce(jsonb_agg(series), '[]') from ed_follows where user_id = auth.uid() and is_on),
      'comments', (select count(*) from ed_comments where user_id = auth.uid() and hidden = ''),
      'p', (select jsonb_build_object('n', name, 'p', photo, 'b', bio) from ed_people where user_id = auth.uid()),
      'admin', is_admin(), 'reports', case when is_admin() then (select count(*) from ed_reports where not done) else 0 end) end);
$f$;

create or replace function public.ed_mark(p_tpl text, p_kind text, p_on boolean) returns int language plpgsql security definer set search_path to 'public' as $f$
declare u uuid := _ed_me(); n int;
begin
  if p_kind not in ('like','save') or not exists(select 1 from ed_tpl where id = p_tpl) then raise exception 'not_found'; end if;
  insert into ed_marks(user_id, tpl, kind, is_on) values (u, p_tpl, p_kind, coalesce(p_on, true)) on conflict (user_id, tpl, kind) do update set is_on = excluded.is_on, at = now();
  select count(*) into n from ed_marks where tpl = p_tpl and kind = p_kind and is_on;
  if p_kind = 'like' then update ed_tpl set likes = n where id = p_tpl; else update ed_tpl set saves = n where id = p_tpl; end if; return n;
end $f$;

create or replace function public.ed_follow(p_series text, p_on boolean) returns int language plpgsql security definer set search_path to 'public' as $f$
declare u uuid := _ed_me();
begin
  if not exists(select 1 from ed_tpl where series = p_series) then raise exception 'not_found'; end if;
  insert into ed_follows(user_id, series, is_on) values (u, p_series, coalesce(p_on, true)) on conflict (user_id, series) do update set is_on = excluded.is_on, at = now();
  return (select count(*) from ed_follows where series = p_series and is_on);
end $f$;

-- "used by": one person counts once for one template. Without a login the internet address is only kept as a scrambled word.
create or replace function public.ed_use(p_tpl text) returns int language plpgsql security definer set search_path to 'public' as $f$
declare h json := nullif(current_setting('request.headers', true), '')::json; ip text; w text; n int;
begin
  if not exists(select 1 from ed_tpl where id = p_tpl) then raise exception 'not_found'; end if;
  ip := coalesce(h->>'cf-connecting-ip', btrim(split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1))); if auth.uid() is null and coalesce(ip, '') = '' then return 0; end if;
  w := coalesce(auth.uid()::text, encode(sha256(convert_to((select v from ed_salt where id = 1) || ip, 'utf8')), 'hex'));
  insert into ed_uses(tpl, who) values (p_tpl, w) on conflict do nothing; if found then update ed_tpl set uses = uses + 1 where id = p_tpl; end if;
  select uses into n from ed_tpl where id = p_tpl; return n;
end $f$;

create or replace function public.ed_comment_list(p_tpl text) returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'r', c.parent, 't', c.body, 'l', c.likes, 'd', c.at, 'us', c.by_us, 'n', p.name, 'p', p.photo, 'mine', c.user_id = auth.uid(), 'on', exists(select 1 from ed_comment_likes k where k.comment_id = c.id and k.user_id = auth.uid() and k.is_on)) order by c.id desc), '[]')
  from (select * from ed_comments where tpl = p_tpl and hidden = '' and (parent is null or exists(select 1 from ed_comments q where q.id = ed_comments.parent and q.hidden = '')) order by id desc limit 300) c join ed_people p on p.user_id = c.user_id and not p.blocked;
$f$;

create or replace function public.ed_comment_add(p_tpl text, p_body text, p_parent bigint default null) returns bigint language plpgsql security definer set search_path to 'public' as $f$
declare u uuid := _ed_me(); b text := btrim(regexp_replace(coalesce(p_body, ''), '[[:cntrl:]]', '', 'g')); par bigint := p_parent; i bigint; adm boolean := is_admin();
begin
  if not exists(select 1 from ed_tpl where id = p_tpl) then raise exception 'not_found'; end if;
  if b = '' or char_length(b) > 300 then raise exception 'length'; end if;
  if not adm then
    if b ~* '(https?:|www\.|t\.me/|wa\.me/|\.(com|net|org|xyz|info|shop|top|online|site|bd)\y)' then raise exception 'link'; end if;
    if b ~* '\y(fuck\w*|bitch\w*|bastard|motherf\w*|asshole|slut|whore|dick|pussy|porn\w*|sex|xxx|nude\w*|khanki\w*|magi|chod\w*|chud\w*|choda|madarchod|bokachoda|shuor|haramjada\w*|randi|bhosdi\w*|chutiya|gandu)\y' or b ~ '(খানকি|মাগি|মাগী|চোদ|চুদ|মাদারচোদ|বোকাচোদা|শুয়োর|শুয়োর|হারামজাদা|হারামি|জারজ|বেশ্যা|ধোন|ভোদা|গুদ|পর্ন|রেন্ডি|चूत|चोद|रंडी|भोसड)' then raise exception 'words'; end if;
    if exists(select 1 from ed_comments where user_id = u and at > now() - interval '6 seconds') or (select count(*) from ed_comments where user_id = u and at > now() - interval '1 day') >= 60 then raise exception 'slow'; end if;
    if exists(select 1 from ed_comments where user_id = u and tpl = p_tpl and body = b and at > now() - interval '1 day') then raise exception 'twice'; end if;
  end if;
  if par is not null then select coalesce(parent, id) into par from ed_comments where id = p_parent and tpl = p_tpl and hidden = ''; if par is null then raise exception 'not_found'; end if; end if;
  insert into ed_comments(tpl, user_id, parent, body, by_us) values (p_tpl, u, par, b, adm) returning id into i;
  update ed_tpl set comments = (select count(*) from ed_comments where tpl = p_tpl and hidden = '') where id = p_tpl; return i;
end $f$;

create or replace function public.ed_comment_like(p_id bigint, p_on boolean) returns int language plpgsql security definer set search_path to 'public' as $f$
declare u uuid := _ed_me(); n int;
begin
  if not exists(select 1 from ed_comments where id = p_id and hidden = '') then raise exception 'not_found'; end if;
  insert into ed_comment_likes(user_id, comment_id, is_on) values (u, p_id, coalesce(p_on, true)) on conflict (user_id, comment_id) do update set is_on = excluded.is_on;
  update ed_comments set likes = (select count(*) from ed_comment_likes where comment_id = p_id and is_on) where id = p_id returning likes into n; return n;
end $f$;

-- takes a comment away: its writer, or the owner of the site
create or replace function public.ed_comment_hide(p_id bigint) returns boolean language plpgsql security definer set search_path to 'public' as $f$
declare u uuid := _ed_me(); t text;
begin
  update ed_comments set hidden = case when user_id = u then 'self' else 'admin' end where id = p_id and hidden = '' and (user_id = u or is_admin()) returning tpl into t; if t is null then return false; end if;
  update ed_comments set hidden = 'parent' where parent = p_id and hidden = '';
  update ed_tpl set comments = (select count(*) from ed_comments where tpl = t and hidden = '') where id = t; return true;
end $f$;

-- three different people report a comment: it is out of sight until the owner has looked
create or replace function public.ed_report(p_tpl text, p_comment bigint, p_reason text) returns boolean language plpgsql security definer set search_path to 'public' as $f$
declare u uuid := _ed_me(); t text;
begin
  if (select count(*) from ed_reports where user_id = u and at > now() - interval '1 day') >= 20 then raise exception 'slow'; end if;
  if p_comment is not null then select tpl into t from ed_comments where id = p_comment and hidden = ''; else select id into t from ed_tpl where id = p_tpl; end if; if t is null then raise exception 'not_found'; end if;
  insert into ed_reports(user_id, tpl, comment_id, reason) values (u, t, p_comment, left(coalesce(p_reason, ''), 200)) on conflict do nothing;
  if p_comment is not null and (select count(distinct user_id) from ed_reports where comment_id = p_comment and not done) >= 3 then update ed_comments set hidden = 'reports' where id = p_comment and hidden = '' and not by_us; update ed_tpl set comments = (select count(*) from ed_comments where tpl = t and hidden = '') where id = t; end if; return true;
end $f$;

create or replace function public.ed_profile_set(p_name text, p_bio text) returns boolean language plpgsql security definer set search_path to 'public' as $f$
declare u uuid := _ed_me(); n text := btrim(regexp_replace(coalesce(p_name, ''), '[<>@[:cntrl:]]', '', 'g')); b text := btrim(regexp_replace(coalesce(p_bio, ''), '[<>[:cntrl:]]', ' ', 'g'));
begin
  if char_length(n) < 2 or char_length(n) > 40 or char_length(b) > 120 then raise exception 'length'; end if;
  if not is_admin() and n || ' ' || b ~* '(my\s*rose|rose\s*bd|rose\s*(shop|cinema|beat|love|fun|bangla|noor|studio)|admin|official|https?:|www\.|\.com)' then raise exception 'name'; end if;
  update ed_people set name = n, bio = b where user_id = u; return true;
end $f$;

create or replace function public.ed_reports_list() returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
begin if not is_admin() then raise exception 'not allowed'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'tpl', r.tpl, 'c', r.comment_id, 'why', r.reason, 'd', r.at, 't', c.body, 'h', c.hidden, 'n', p.name) order by r.id desc), '[]') from (select * from ed_reports where not done order by id desc limit 100) r left join ed_comments c on c.id = r.comment_id left join ed_people p on p.user_id = c.user_id);
end $f$;
-- keep = the comment is fine and comes back; remove = it goes; block = it goes and the writer cannot write again
create or replace function public.ed_report_done(p_id bigint, p_act text) returns boolean language plpgsql security definer set search_path to 'public' as $f$
declare c bigint; t text; w uuid;
begin if not is_admin() then raise exception 'not allowed'; end if; if p_act not in ('keep','remove','block') then raise exception 'not_found'; end if;
  select comment_id, tpl into c, t from ed_reports where id = p_id; if t is null then return false; end if;
  if c is null then update ed_reports set done = true where id = p_id; return true; end if;
  update ed_reports set done = true where comment_id = c; select user_id into w from ed_comments where id = c;
  if p_act = 'keep' then update ed_comments set hidden = '' where id = c and hidden = 'reports'; else update ed_comments set hidden = 'admin' where id = c and hidden <> 'self'; update ed_comments set hidden = 'parent' where parent = c and hidden = ''; end if;
  if p_act = 'block' and not exists(select 1 from auth.users x join admins a on a.email = lower(x.email) where x.id = w) then update ed_people set blocked = true where user_id = w; end if;
  update ed_tpl set comments = (select count(*) from ed_comments where tpl = t and hidden = '') where id = t; return true;
end $f$;

do $$ declare f text; begin
  foreach f in array array['_ed_me()','ed_state()','ed_mark(text,text,boolean)','ed_follow(text,boolean)','ed_use(text)','ed_comment_list(text)','ed_comment_add(text,text,bigint)','ed_comment_like(bigint,boolean)','ed_comment_hide(bigint)','ed_report(text,bigint,text)','ed_profile_set(text,text)','ed_reports_list()','ed_report_done(bigint,text)'] loop execute 'revoke all on function public.' || f || ' from public, anon, authenticated'; end loop;
  foreach f in array array['ed_state()','ed_use(text)','ed_comment_list(text)'] loop execute 'grant execute on function public.' || f || ' to anon, authenticated'; end loop;
  foreach f in array array['ed_mark(text,text,boolean)','ed_follow(text,boolean)','ed_comment_add(text,text,bigint)','ed_comment_like(bigint,boolean)','ed_comment_hide(bigint)','ed_report(text,bigint,text)','ed_profile_set(text,text)','ed_reports_list()','ed_report_done(bigint,text)'] loop execute 'grant execute on function public.' || f || ' to authenticated'; end loop;
end $$;

-- our own templates; a new one in tvdata.js needs its line here too
insert into public.ed_tpl(id, series) select 't' || x, s from (values ('shop', '001,002,004,006,007,008,009,010,011,012,014,015,016,017,196,197,198,199,200,202,293,294,295,296,297,298,299,300,319'), ('bangla', '003,005,013,030,046,068,073,081,087,094,095,101,104,110,116,123,132,139,144,154,155,156,167,173,181,201,220,234,241,242,249,250,258,259,265,272,278,286,292,301,302,303,304,322,323'), ('studio', '018,019,020,021,022,023,024,025,026,027,028,029,031,032,040,041,042,043,044,045,047,048,049,050,051,052,053,062,063,064,065,066,067,069,127,128,129,130,131,133,157,158,159,160,161,162,163,164,165,166,168,169,170,171,172,174,175,176,177,178,179,182,183,184,185,186,187,188,189,203,204,205,206,207,208,209,210,211,212,273,274,275,276,277,314,315,317,318,320,321'), ('cinema', '033,034,035,036,037,038,039,070,071,072,074,075,076,113,114,115,117,118,119,141,142,143,145,146,147,190,191,192,193,194,195,218,219,221,260,261,262,263,264,287,288,289,290,291,316'), ('beat', '054,055,056,057,058,059,060,061,134,135,136,137,138,140,213,214,215,216,217,279,280,281,282,283,284,285'), ('love', '077,078,079,080,082,083,091,092,093,096,097,120,121,122,124,125,126,222,223,224,225,226,227,235,236,237,238,239,240,266,267,268,269,270,271'), ('fun', '084,085,086,088,089,090,098,099,100,102,103,105,106,107,108,109,111,112,228,229,230,231,232,233,243,244,245,246,247,248,251,252,253,254,255,256,257'), ('noor', '148,149,150,151,152,153,180,305,306,307,308,309,310,311,312,313')) v(s, l), unnest(string_to_array(l, ',')) x on conflict do nothing;
