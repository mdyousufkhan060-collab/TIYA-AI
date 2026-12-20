/**
 * 🔒 Dec 20 2026 11:36 (owner MD YOUSUF KHAN: "ইউসুফ ভাই বলে … এটা কোথায় থেকে"): ROSE calls him only "ইউসুফ" (adminHeart.ts).
 * Her old replies with "ইউসুফ ভাই" were fed back to her as recent talk, so she kept copying them. This removes ভাই /
 * ভাইয়া / ভাইজান / বস / স্যার right after his name — in the talk she reads back and in new replies saved to the chat.
 */
export function cleanOwnerTitle(text: string): string {
  if (!text) return text;
  return text.replace(/(ইউসুফ|Yousuf|Yusuf)\s*(ভাইয়া|ভাইজান|ভাই|বাই|বস|স্যার|bhai|vai|boss|sir)(?=[\s,।!?]|$)/gi, '$1');
}

/**
 * Dec 20 2026 12:05 (owner screenshot "তোঁার"): the voice transcript sometimes puts the chandrabindu (ঁ) before a vowel
 * sign (া ি ী ু ূ ে ৈ ো ৌ), so the phone draws a broken dotted circle. The vowel sign goes first, then ঁ.
 */
export function fixBanglaMarks(text: string): string {
  if (!text) return text;
  const V = '\u09BE-\u09C4\u09C7\u09C8\u09CB\u09CC\u09D7';
  return text
    .replace(new RegExp(`([${V}])\u0981[${V}]`, 'g'), '$1\u0981') // two vowel signs around ঁ → keep the first
    .replace(new RegExp(`\u0981([${V}])`, 'g'), '$1\u0981'); // ঁ before a vowel sign → after it
}
