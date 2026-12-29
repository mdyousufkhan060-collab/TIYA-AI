# The admin app's name follows the shop's name (owner, Dec 29 2026 17:43)
- Cause: the installed app opens /app, and that page carried ROSE's own install file, so Chrome never saw the shop's new name.
- index.html: opened from the shop app (from=adminapp & store=<id>) → the install file is /api/admin-manifest?s=<slug of the install day>&i=<shop id>. shop-admin.html keeps that slug on install. api/admin-manifest.js finds the shop by id; not public → 404 (name stays).
- Chrome looks about once a day when the app is opened; newer Chrome asks the person ("Review app update"). At once: uninstall, then install again. iPhone: always remove and add again.
- Test: node test in the note's commit; live: /app?open=store&store=<id>&from=adminapp → link[rel=manifest]. Undo: revert. Store update: none.
