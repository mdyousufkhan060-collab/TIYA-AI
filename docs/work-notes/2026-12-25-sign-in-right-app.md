# Sign-in goes back to the ROSE app that asked (Dec 25 2026)
Owner 21:51: signs in, swipes ROSE away, opens it, it asks to sign in again.
- Cause (API logs 21:41–21:53 Dhaka): while one ROSE app showed the login page (/auth/v1/settings) another ROSE app was signed in and polling
  at the same moment = two apps on the phone (ROSE AI com.myrosebd.rose, ROSE com.myrosebd.rose.play). Both answer
  com.myrosebd.rose://auth, so each new sign-in went to the other app.
- NOT the cause: late localStorage writes. Old build kept the login after kill -9 from 0.5 s after signing in (lost only at 0 s).
- Fix: src/lib/signInReturn.ts (?app=play|web from TiyaNative.store()), LoginScreen.tsx uses it for Google and Facebook,
  public/app-return.html opens intent://auth…;package=<that app>. Only these two packages; anything else = old link.
  Also safer: another app cannot take the sign-in link when the package is named.
- Supabase redirect list already accepts ?app=… (tested). No new APK.
- Test: phone with both apps, sign in from each, swipe away, open again.
- Undo: revert the commit.
