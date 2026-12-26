# Editor: ME pages (owner, Dec 26 2026 10:11, 8 pictures: "এরকম ভাবেই আমাদের থিমে, কোনা হালকা রাউন্ড, আমাদের কালার")
- js/mepage.js (pages), js/helptext.js (guides, questions), css/me.css; small hooks in app.js (meInit, mePop, meDraw, endingOff) and index.html.
- Sign in = the MY ROSE BD account of the same site; src/lib/editReturn.ts brings him back to /edit/#me after /app?open=edit (15 minutes).
- Only name, email and picture are read from the login on this device. The help chat answers on the device, sends nothing; else WhatsApp / Messenger.
- Settings: dark mode and install button are the old ones, borrowed; new: Add default ending (mrbd-edit-ending).
- Tested on phone and PC size, light and dark: every page, back, switches, a name with < > in it. Not tested: the real Google sign-in and return.
- State: built and committed on the local branch editor-me only. NOT live until the owner says OK to the pictures.
