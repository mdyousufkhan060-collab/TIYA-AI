/**
 * 🔒 Dec 9 2026 21:45 (owner MD YOUSUF KHAN: "পার্মানেন্ট সমাধান করো"): ROSE's word rules that decide whether his words
 * are noise or a Page-video ask. NO imports, so scripts/voice-check.mjs tests them on his real logged sentences before
 * every Vercel build — a rule that breaks a real sentence stops the deploy instead of reaching him.
 * Add every new mis-heard sentence from the logs to scripts/voice-phrases.json. LOCKED.
 */

/** noise heard as words (a song or TV in the room) — never his real Bangla / English */
export function garbledText(heard: string): boolean {
  const h = String(heard || '');
  // a vowel letter after a vowel sign or itself ("ওো", "ওও"), or the same letter 3 times, never happens in real words
  return /[ািীুূৃৈোৌ][া-ৌ]/.test(h) || /[অ-ঔ][া-ৌ]/.test(h)
    || /([অ-ঔ])\1/.test(h) || /([^\s\d০-৯.,…!?।*-])\1\1/.test(h) // Dec 27 2026: 9,000 / ৯,০০০ / … are real words, not noise (his bill ask was thrown away)
    // Hindi, Urdu or other letters are the song or the TV — but the danda ।/॥ (U+0964/0965) is Bangla's own full stop
    || /[ऀ-ॣ०-ॿ؀-ۿ਀-૿஀-௿ఀ-ൿ]/.test(h);
}

/** true = these words are surely NOT "post / schedule a video on the Page" (songs, YouTube, or no Page word) */
export function notPagePost(t: string): boolean {
  if (/গান|song|ইউটিউব|youtube|ওয়াজ|ওয়াজ|গজল|নাটক|মুভি|সিনেমা/i.test(t)) return true;
  return !/সিডিউল|শিডিউল|schedule|পোস্ট|আপলোড/i.test(t) && !/পেজ|page|ফেসবুক|facebook|রিল|reel/i.test(t);
}

/** ROSE's own line promising a job right now ("…ছেড়ে দিচ্ছি", "…খুলে দিচ্ছি") */
export function promisesJob(said: string): boolean {
  return /(ছেড়ে|ছেড়ে|খুলে|বদলে|চালিয়ে|থামিয়ে|নিয়ে|দেখিয়ে|বন্ধ করে)\s*দিচ্ছি|করে দিচ্ছি|খুলছি|চালাচ্ছি|খোলা হচ্ছে/.test(String(said || ''));
}
