# Password rule (Dec 19 2026)
Owner OK on mockup password_rule_mockup.png.
- New file src/components/auth/PasswordRule.tsx: pwOk (8+ chars and 2 of A-Z/a-z/0-9/symbol), pwProblem (Bangla reason), PwTick, PasswordRule (hint, strength bar, 2 checks).
- Wired: LoginScreen (sign up only; sign in unchanged so old short passwords still log in), ForgotPasswordFlow new password (button disabled until ok), StorePanel SiteProfile PASSWORD.
- Supabase Auth: minimum password length 8 (dashboard, Sign In / Providers > Email).
- Undo: revert the three small wiring edits.
