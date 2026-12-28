-- Dec 28 2026 19:56 (owner): an order line can say "L · নীল" (size · colour). The extra price of the size must still be found.
create or replace function public._opt_extra(op jsonb, k text) returns numeric language sql immutable set search_path to 'public', 'extensions' as $function$
  select case when op ? k and (op->>k) ~ '^\d+(\.\d+)?$' then least((op->>k)::numeric, 1000000)
    when k like '% · %' and op ? split_part(k, ' · ', 1) and (op->>split_part(k, ' · ', 1)) ~ '^\d+(\.\d+)?$' then least((op->>split_part(k, ' · ', 1))::numeric, 1000000) else 0 end
$function$;
