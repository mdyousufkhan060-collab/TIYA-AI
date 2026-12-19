-- 🔒 Dec 19 2026 19:01 (owner): password reset code by Gmail. Supabase "Send Email" hook (Postgres function).
-- Auth calls this; it hands the mail to edge fn auth-mail (cron key) which sends via Brevo from info@myrosebd.com.
create or replace function public.auth_send_email_hook(event jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare k text;
begin
  select value into k from public.cron_keys where name = 'jobs';
  perform net.http_post(
    url := 'https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/auth-mail',
    body := jsonb_build_object(
      'email', event->'user'->>'email', 'new_email', event->'user'->>'new_email',
      'type', event->'email_data'->>'email_action_type',
      'token', event->'email_data'->>'token', 'token_hash', event->'email_data'->>'token_hash',
      'token_new', event->'email_data'->>'token_new', 'token_hash_new', event->'email_data'->>'token_hash_new',
      'redirect_to', event->'email_data'->>'redirect_to'),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-key', k),
    timeout_milliseconds := 15000);
  return '{}'::jsonb;
end $$;
revoke all on function public.auth_send_email_hook(jsonb) from public, anon, authenticated;
grant usage on schema public to supabase_auth_admin;
grant execute on function public.auth_send_email_hook(jsonb) to supabase_auth_admin;
