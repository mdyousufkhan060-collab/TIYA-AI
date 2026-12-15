# DELETE MY ACCOUNT in the app (Dec 15 2026, owner OK — mockup rose_delete_account_mockup)

Google Play needs an in-app account delete. Where: Settings › 06 PRIVACY CONTROLS › ACCOUNT & DATA DELETE ›
DELETE MY ACCOUNT → type DELETE → DELETE FOREVER.

## Files
- `src/components/settings/DeleteMyAccount.tsx` (new) — the button + confirm box; on success clears local storage, signs out, goes to /.
- `src/components/settings/DeveloperPrivacyPages.tsx` — the useless "OPEN MY ACCOUNT" button replaced by `<DeleteMyAccount />` (1 import + 1 line, text line updated).
- `supabase/functions/delete-my-account/index.ts` (new, verify_jwt) — user from the token only; admin emails refused;
  records the request in `account_deletion_requests` (email), deletes his Vault keys (`_delete_user_secrets`), his
  files in reel-uploads/<uid> and store-media/<his store ids>, then `auth.admin.deleteUser` — every public table with
  his user_id cascades (checked: all FKs to auth.users are ON DELETE CASCADE except logs = SET NULL).
- Migration `20261215_delete_user_secrets.sql` — EXECUTE only service_role.
- `src/components/settings/AboutLookPhonePages.tsx` — Play build (app sends access_available=false) hides the ROSE Access tile.
- `public/delete-account.html` — steps now point to the real place.

## Security
- No body user id; JWT required (401 without login, tested). Needs the typed word DELETE. Admin cannot be deleted here.

## Test
- Make a throw-away Gmail account, open the page, type DELETE → signed out; account gone in Supabase Auth.

## Undo
- Put back the OPEN MY ACCOUNT button (git history), delete the function from Supabase (owner's OK).
