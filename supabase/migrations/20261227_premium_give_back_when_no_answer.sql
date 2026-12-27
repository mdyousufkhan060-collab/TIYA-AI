-- the AI gave no answer (busy, key out of money): the tokens that were taken for it go back, and the watcher looks at the key now. Applied live Dec 27 2026.
do $m$
declare f text := pg_get_functiondef('public.premium_consume_own(uuid,text)'::regprocedure);
  a text := 'return json_build_object(''ok'', true, ''tokens_left'', k, ''voice_left'', k / 112, ''text_left'', k / 3, ''gemini'', pr.ai_gemini is true, ''groq'', pr.ai_groq is true);
end';
begin
  if position(a in f) = 0 then raise exception 'text not found'; end if;
  f := replace(f, a, 'return json_build_object(''ok'', true, ''took'', cost, ''tokens_left'', k, ''voice_left'', k / 112, ''text_left'', k / 3, ''gemini'', pr.ai_gemini is true, ''groq'', pr.ai_groq is true);
end');
  execute f;
end $m$;
create or replace function public._premium_give_back(p_user uuid, p_tokens int, p_kind text) returns void language plpgsql security definer set search_path = public as $$
begin
  update server_ai_watch set urgent = true where id = 1;
  if p_user is null or coalesce(p_tokens, 0) <= 0 or p_tokens > 112 + 2 then return; end if;
  perform set_config('tiya.bypass', 'on', true);
  update profiles set premium_tokens = coalesce(premium_tokens, 0) + p_tokens,
    tokens_used_voice = greatest(0, coalesce(tokens_used_voice, 0) - case when p_kind = 'voice' then p_tokens else 0 end),
    tokens_used_text = greatest(0, coalesce(tokens_used_text, 0) - case when p_kind = 'voice' then 0 else p_tokens end) where id = p_user;
  delete from notifications where user_id = p_user and title = 'ROSE টোকেন শেষ' and created_at > now() - interval '2 minutes';
end $$;
revoke all on function public._premium_give_back(uuid, int, text), public.premium_consume_own(uuid, text) from public, anon, authenticated;
grant execute on function public._premium_give_back(uuid, int, text), public.premium_consume_own(uuid, text) to service_role;
