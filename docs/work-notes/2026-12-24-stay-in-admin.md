# Reopening keeps the website admin (Dec 24 2026)
Owner: inside the website admin, leaving and coming back opened ROSE's panel instead of the admin.
Why: /app?open=store is read once and the address becomes plain /app, so any reload (phone reloads the page after
switching apps, tab reopened, installed admin app restarted, PageHealth reload) opened ROSE's home.
Fix
- NEW src/lib/stayInAdmin.ts: stayInAdmin(storeId) remembers "admin open + which shop" on this device (12 h, refreshed
  every minute while open, only under /app); leftAdmin() forgets it; wasInAdmin() says so on the next start.
- StorePanel.tsx AdminFrame: 1 effect (mark on open, forget when the admin closes on purpose, e.g. OPEN ROSE).
- App.tsx openAfterLogin: if wasInAdmin() → 'store' (the existing open-store path opens that shop's admin).
Test: open admin in /app → switch apps / reload → admin opens again; OPEN ROSE → reload → ROSE home.
Undo: remove the effect line and the wasInAdmin line.
