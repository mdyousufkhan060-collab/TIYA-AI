-- Dec 24 2026 (owner: "যেটা আমাদের জন্য ভালো হবে তুমি সেটা করো"): NAIRA's weekly product check. One notification to each published
-- shop's owner: which products need more photos / a real description / sizes, and which ones come back too often.
-- Only that shop's own data, no AI, no customer names or phones. Cron only; users cannot call it.
create or replace function public.naira_product_check() returns integer
language plpgsql security definer set search_path to 'public' as $function$
declare s record; r record; tot int; one int; nod int; nos int; lines text; n int := 0;
begin
  for s in select id, owner_id, name from stores where published and not coalesce(suspended,false) loop
    select count(*),
           count(*) filter (where coalesce(cardinality(p.images),0) < 2),
           count(*) filter (where length(trim(coalesce(p.description,''))) < 40),
           count(*) filter (where coalesce(cardinality(p.options),0) = 0
             and (coalesce(c.name,'') || ' ' || p.name) ~* '(shirt|polo|hoodie|hoddi|jeans|panjabi|kurti|borka|abaya|shoe|trouser|টি-?শার্ট|শার্ট|পোলো|হুডি|জিন্স|পাঞ্জাবি|কুর্তি|বোরকা|আবায়া|জুতা|ট্রাউজার)')
      into tot, one, nod, nos
      from store_products p left join store_categories c on c.id = p.category_id
     where p.store_id = s.id and p.active;
    if tot = 0 then continue; end if;
    lines := '';
    if one > 0 then
      lines := lines || E'\n• ' || _bn(one) || 'টা পণ্যে একটার বেশি ছবি নেই। সামনে, পেছনে, কাছ থেকে আর ব্যবহারের ছবি দিলে কাস্টমারের ভরসা বাড়ে।';
    end if;
    if nod > 0 then
      lines := lines || E'\n• ' || _bn(nod) || 'টা পণ্যে বিবরণ নেই বা খুব ছোট। PRODUCTS › EDIT › AUTO SEO WITH ROSE চাপলে MIRA লিখে দেবে, পড়ে SAVE দিন।';
    end if;
    if nos > 0 then
      lines := lines || E'\n• ' || _bn(nos) || 'টা পোশাক বা জুতায় সাইজ দেওয়া নেই। সাইজ না থাকলে কাস্টমারকে জিজ্ঞেস করতে হয়।';
    end if;
    if one + nod + nos > 0 then
      -- the ones people open most come first: fixing those pays back soonest
      select string_agg('"' || left(q.name, 45) || '"', ', ') into r from (
        select p.name from store_products p
          left join (select product_id::text pid, count(distinct visitor) seen from store_visits
                      where store_id = s.id and ev = 'product' and created_at > now() - interval '30 days' group by 1) v on v.pid = p.id::text
         where p.store_id = s.id and p.active
           and (coalesce(cardinality(p.images),0) < 2 or length(trim(coalesce(p.description,''))) < 40)
         order by coalesce(v.seen,0) desc, p.sort nulls last, p.created_at desc limit 3) q;
      if r.string_agg is not null then lines := lines || E'\nআগে এগুলো ঠিক করুন: ' || r.string_agg || '।'; end if;
    end if;
    for r in
      select it->>'name' pname, count(distinct x.id) done, count(distinct x.id) filter (where x.status = 'returned') back
        from store_orders x, jsonb_array_elements(case when jsonb_typeof(x.items) = 'array' then x.items else '[]'::jsonb end) it
       where x.store_id = s.id and x.created_at > now() - interval '60 days' and x.status in ('delivered','returned') and coalesce(it->>'name','') <> ''
       group by 1
      having count(distinct x.id) filter (where x.status = 'returned') >= 3
         and count(distinct x.id) filter (where x.status = 'returned') * 100 >= count(distinct x.id) * 30
       order by 3 desc limit 3
    loop
      lines := lines || E'\n• "' || left(r.pname, 45) || '" ' || _bn(r.done) || 'টার মধ্যে ' || _bn(r.back) || 'টা ফেরত এসেছে। ছবি, সাইজ আর লেখা আসল পণ্যের সাথে মেলে কি না দেখুন।';
    end loop;
    if lines = '' then continue; end if;
    insert into notifications(user_id, title, body)
      values (s.owner_id, '🔎 NAIRA · ' || s.name || ' — পণ্য ঠিক করার তালিকা', left('আপনার দোকানে ' || _bn(tot) || 'টা পণ্য আছে।' || lines, 1800));
    n := n + 1;
  end loop;
  return n;
end $function$;
revoke all on function public.naira_product_check() from public, anon, authenticated;
select cron.schedule('naira-product-check', '17 3 * * 2', 'select public.naira_product_check()'); -- Tuesday 09:17 Dhaka
