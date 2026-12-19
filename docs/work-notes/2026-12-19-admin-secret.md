# ROSE does not know the main admin panel (owner Dec 19 2026 21:16)
- Removed: src/utils/roseFiles/roseAdmin.ts (ADMIN guide), WHERE_ADMIN map (whereIsWhat.ts), WHATS_NEW_ADMIN and SITE_STUDIO from ROSE's chat parts (roseGuides.ts) and from brain files (roseBrainFiles.ts); whats_new tool returns the user version for everyone; site_studio guide returns ''.
- Server: deleted rose_brain_files rows rose-admin, whats-new-admin, site-studio (owner asked to wipe it from ROSE's memory).
- New src/utils/roseFiles/adminSecret.ts (ADMIN_SECRET): ROSE and the agents say they do not know the main admin panel; customers' shop admin help stays.
- storeBuilder.ts: Support ID line no longer names the admin bar.
- Site studio's own design prompts (STUDIO_SYSTEM / ADMIN_STUDIO_SYSTEM) stay — they run only inside the studio tool, not in ROSE's chat.
Undo: git revert; re-sync brain files.
