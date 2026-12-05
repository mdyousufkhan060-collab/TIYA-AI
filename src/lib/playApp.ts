/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 5 2026, Google Play prep): true only inside the ROSE app installed from Google Play
 * (Android "play" build, bridge TiyaNative.store()). Play's rules: no buying inside the app outside Google Play
 * Billing, no Accessibility agent that plans and does many steps by itself. The website and the website APK are unchanged.
 */
export function isPlayApp(): boolean {
  try { return (window as unknown as { TiyaNative?: { store?: () => string } }).TiyaNative?.store?.() === 'play'; } catch { return false; }
}
export const PLAY_NO_BUY = 'Google Play অ্যাপ থেকে প্ল্যান কেনা যায় না।';
