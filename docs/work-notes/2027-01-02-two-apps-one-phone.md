# Two ROSE apps on one phone: signed out by itself, keys gone (owner Jan 2 2027 18:14)
**Seen in the sign-in log (Dhaka):** 18:01:10 LOG OUT of his main Gmail in the Play app → 18:01:52 the website APK found "session not found" and went out too. 18:05 the main Gmail signed in again in the app that never had its key → four seconds later the EMPTY box cleared the key on the server → a customer wrote at 18:06 and MIRA had no key. 18:07 the key came back.
**Two causes:**
1. LOG OUT was for ALL devices (supabase signOut without scope). Now `{ scope: 'local' }` in App.tsx, AccountCard.tsx, GoogleAccount.tsx. Every device at once is still possible for the owner: main admin › user › log out from all devices. Forgot password still ends everything.
2. useShopKeySync cleared the server's key whenever the box was empty. Now only when this Gmail really had a key in this app just before and took it out.
**Stays as it is:** each app keeps its own key box (a key never travels between apps); sign-in goes back to the app that asked (2026-12-25-sign-in-right-app.md).
Test: both apps with the same Gmail, LOG OUT in one, the other stays in. Undo: revert the commit.
