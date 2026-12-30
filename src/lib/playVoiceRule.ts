// 🔒 Dec 21 2026 (owner: in the Google Play app ROSE said "আমি তোমার ফেসবুকে কমেন্ট করে দিচ্ছি" — the Play build cannot do that).
// Google Play version only (isPlayApp): ROSE never says she posts, comments, sends or taps inside other apps herself. She writes
// the text, opens the app with it ready, and the person presses Send / Post. The website and website APK are unchanged.
import { isPlayApp } from './playApp';
import { heSendsRule } from './playSend'; // 🔒 Dec 30 2026

export function playVoiceRule(): string {
  if (!isPlayApp()) return '';
  return '\nGOOGLE PLAY VERSION: in this app you can NOT post, comment, send messages or tap buttons inside other apps (Facebook, Messenger, WhatsApp, YouTube …) yourself. Never say "I am commenting / posting / sending it". Instead write the text, offer to open the app with it ready, and say in Bangla that he presses Send / Post himself. Opening an app, searching, calling, alarms and answers work as usual.\n' + heSendsRule();
}
