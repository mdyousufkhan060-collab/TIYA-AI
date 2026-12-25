# Why the screenshot did not work, and today's chats checked (owner Dec 25 2026 20:25)
**Screenshot:** system_logs voice_trace, all tries: "app 62 … needs ROSE 65". His phone still had ROSE 62; the web part and the rescue ran as planned. No code change. ROSE-65.apk (same signing key as 62, checked) sent to him in the chat; it is NOT on the website and not given to all users.
- Google Play build: no ROSE Access, so only ROSE's own pages can be pictured there. PC: needs ROSE for Windows 1.8.8 (not built).
- Editor › Record › Screen (computer) tested by really recording 5 s in Chrome: works.
**MIRA:** all wrong answers of Dec 25 were before the 15:37 update; no customer wrote after 15:18. 4 new daily tests from real chats: e_msgr_call, e_yes_how, e_later, e_reseller_app (table mira_golden, 40 in all). 40 run: 39 right; the 1 "wrong" was the checker's own mistake ("টাকা পাঠানো লাগবে না" read as asking for money) → `_mira_selfcheck_eval` regex `পাঠান(?!ো)`.
- Wait until net._http_response has the row before `_mira_selfcheck_eval()`; too early writes "no answer" and sends him a notice.
**Undo:** `update mira_golden set active=false where k like 'e\_%'`.
**Store update:** Play AAB 65 and Windows 1.8.8 still wait for the owner.
