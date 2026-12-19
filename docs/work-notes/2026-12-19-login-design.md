# New login design (Dec 19 2026)
Owner asked to replace the login UI with his Claude Design canvas 69c16c02 (PC, phone light, phone dark).
- New src/components/auth/AuthShell.tsx: header (☰ menu: Home, Shop websites, Support WhatsApp; logo; ROSE; ☀/🌙 = usePanelLight so the panels follow), animated orb, layout (PC orb left + card right, phone orb on top), RedButton, colours.
- LoginScreen.tsx: same logic (Google, email/password, sign up with PasswordRule, Forgot); new form markup inside AuthShell. Old neon pictures no longer used here.
- ForgotPasswordFlow.tsx: same steps (send code, verify, new password); new markup inside AuthShell.
- Checked on the Vercel preview: PC dark/light, phone light/dark, Create account rule, Forgot screen.
- Undo: git revert the two commits on branch login-design.
