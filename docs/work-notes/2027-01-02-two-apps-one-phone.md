# Two ROSE apps on one phone: signed out by itself, keys gone (owner Jan 2 2027 18:14)
**Seen in the sign-in log (Dhaka):** 18:01:10 LOG OUT of his main Gmail in the Play app → 18:01:52 the website APK found "session not found" and went out too. 18:05 the main Gmail signed in again in the app that never had its key → four seconds later the EMPTY box cleared the key on the server → a customer wrote at 18:06 and MIRA had no key. 18:07 the key came back.
**Two causes:**
1. LOG OUT was for ALL devices (supabase signOut without scope). Now `{ scope: 'local' }` in App.tsx, AccountCard.tsx, GoogleAccount.tsx. Every device at once is still possible for the owner: main admin › user › log out from all devices. Forgot password still ends everything.
2. useShopKeySync cleared the server's key whenever the box was empty. Now only when this Gmail really had a key in this app just before and took it out.
**Stays as it is:** each app keeps its own key box (a key never travels between apps); sign-in goes back to the app that asked (2026-12-25-sign-in-right-app.md).
Test: both apps with the same Gmail, LOG OUT in one, the other stays in. Undo: revert the commit.

## 18:17: two different Gmails, opening one app still pushed the other away
Both apps take every link that begins with www.myrosebd.com/app (AndroidManifest pathPrefix "/app", both in .well-known/assetlinks.json). The page after Google sign-in was **/app**-return.html, so Android could open it inside the wrong app before the page could name the right one.
Now: public/rose-signin.html (same page, name does not begin with /app), used by src/lib/signInReturn.ts. app-return.html stays for old open pages. If such a page is ever opened inside an app, that app goes back to its own home. Supabase accepts the address (tested with a dead link).
Open question for the owner: should a website link (/app…) from Facebook / WhatsApp / mail open the ROSE app or stay in Chrome? Today: the app. Needs assetlinks.json or a new APK.

## 18:20: LOG OUT in ROSE closed the installed shop app too
In one browser ROSE and the shop apps share one login. src/lib/logoutHere.ts (+ test): ROSE's LOG OUT moves the login to the shop apps of this browser (one place for all that shared it), a shop's LOG OUT gives only this shop an empty place. Moved, never copied. Used by App.tsx, AccountCard.tsx, GoogleAccount.tsx, StorePanel.tsx (shop LOG OUT). A shop app is known after it was opened once with the new version.
