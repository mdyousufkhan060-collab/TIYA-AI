# Password reset code by Gmail (Dec 19 2026)

Problem: "Error sending recovery email". Supabase custom SMTP was smtp.hostinger.com port 65002 (wrong; fixed to 465),
then "535 Authentication failed": user no-reply@myrosebd.com has no Hostinger mailbox (only info@myrosebd.com exists).

Fix (no password needed):
- Auth › Auth Hooks › Send Email hook (Postgres) = public.auth_send_email_hook(event jsonb).
  It net.http_post's the email data to edge fn auth-mail with x-cron-key (cron_keys 'jobs').
  Execute granted only to supabase_auth_admin; revoked from public/anon/authenticated.
- Edge fn auth-mail (verify_jwt off, cron key only) sends via Brevo (BREVO_API_KEY, MAIL_FROM) a Bangla mail
  with the 6-digit code ({{token}}); non-recovery types also get a verify link. Logs to email_logs kind auth_<type>.
- The app (src/components/auth/ForgotPasswordFlow.tsx) already does resetPasswordForEmail + verifyOtp(type recovery).
- While the hook is on, Supabase email templates are not used (Reset Password template was also changed to a code mail).

Test: POST /auth/v1/recover for md.yousuf.khan060@gmail.com → 200, Brevo 201.
Undo: Auth Hooks › Send Email hook › disable (SMTP settings then apply again).
