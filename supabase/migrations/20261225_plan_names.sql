-- Dec 25 2026 (owner): the website plans are called 1 SHOP / 3 SHOPS. Only the words in the payment notification change.
do $x$ declare d text; begin
  select pg_get_functiondef(oid) into d from pg_proc where proname = '_approve_store_payment';
  if d like '%''BUSINESS PREMIUM''%' then execute replace(replace(d, '''BUSINESS PREMIUM''', '''3 SHOPS'''), '''PERSONAL · STUDENT''', '''1 SHOP'''); end if;
end $x$;
