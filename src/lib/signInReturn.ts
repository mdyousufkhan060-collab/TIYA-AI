/**
 * 🔒 Dec 25 2026 (owner MD YOUSUF KHAN 21:51: he signs in, swipes ROSE away, opens it, and it asks to sign in again).
 * Two ROSE apps can be on one phone: ROSE AI (website APK) and ROSE (Google Play). Both answer com.myrosebd.rose://auth,
 * so a sign-in started in one could land in the other, and the first one kept asking.
 * Now the app that asks says its name (?app=play / ?app=web); public/app-return.html opens exactly that app.
 * 🔒 Jan 2 2027 18:17 (owner: opening one app pushed the other away): the page is now rose-signin.html. app-return.html begins with /app, and both apps
 * take every /app… link (AndroidManifest pathPrefix), so Android could hand the sign-in of one app to the other before the page could choose.
 */
export function appSignInReturn(): string {
  const base = 'https://www.myrosebd.com/rose-signin.html';
  try {
    const s = (window as unknown as { TiyaNative?: { store?: () => string } }).TiyaNative?.store?.();
    return s === 'play' || s === 'web' ? `${base}?app=${s}` : base; // a very old app says nothing → as before
  } catch { return base; }
}
