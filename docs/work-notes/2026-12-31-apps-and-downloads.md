# Main admin: Apps and downloads (Dec 31 2026 15:10)
Asked: the editor app's downloads were counted nowhere. Found: only the ROSE app (since Dec 12) was counted, and the new home page (since Dec 14) told nobody that a visitor came.
- Table `use_counts` + `count_use` (anyone, only 7 fixed kinds, bots out, limits) + `admin_use_counts` (main admins only). Migration 20261231_use_counts.sql.
- Counting: `public/use-count.js` (home page, /editor, shop-admin.html), `public/edit/js/usecount.js` (opened, installed, video made).
- Shown: `src/components/admin/AdminUse.tsx`, DASHBOARD of the main admin.
- Install = the browser's "installed" message, or the app opened from the home screen (iPhone gives no message). Old installs come in when they are opened again.
- Not countable from here: Google Play and Microsoft Store.
Safety: nobody can read or write the table directly; a shop owner gets "Admin only" (tried). No name, no address kept.
Undo: remove <AdminUse />, the script tags and the import in edit/js/editor.js.
