# New login design (Dec 19 2026)
Owner asked to replace the login UI with his Claude Design canvas 69c16c02 (PC, phone light, phone dark).
- New src/components/auth/AuthShell.tsx: header (☰ menu: Home, Shop websites, Support WhatsApp; logo; ROSE; ☀/🌙 = usePanelLight so the panels follow), animated orb, layout (PC orb left + card right, phone orb on top), RedButton, colours.
- LoginScreen.tsx: same logic (Google, email/password, sign up with PasswordRule, Forgot); new form markup inside AuthShell. Old neon pictures no longer used here.
- ForgotPasswordFlow.tsx: same steps (send code, verify, new password); new markup inside AuthShell.
- Checked on the Vercel preview: PC dark/light, phone light/dark, Create account rule, Forgot screen.
- Undo: git revert the two commits on branch login-design.

## Update — Create account, Forgot, OTP (owner's canvas 69c16c02 artboards Signup*/Forgot*/Otp*)
- AuthShell.tsx: optional `hero` (icon logo/lock/mail + title + sub on the PC left side), new `Stepper` (1 Email · 2 OTP · 3 Reset).
- LoginScreen.tsx (signup only): "Sign up with Google", Full name, Phone number (+880 box, saved as user metadata `phone`), "Passwords match" line, Terms + Privacy tick (required, links /terms.html, /privacy.html). Log in screen unchanged.
- ForgotPasswordFlow.tsx: hero per step, stepper, "Send OTP", 8 separate OTP boxes (paste fills all, auto-verify on 8th digit), "Resend code in 00:xx", "Change email", "Verify OTP".
- Supabase › Auth › Email › Email OTP length set back to 8 (design shows 8 digits).
- Test: /app → Create account; Log in → Forgot password? → any email → 8 boxes.
- Undo: revert the commit; set Email OTP length to 6 and OTP_LEN in ForgotPasswordFlow.tsx.
