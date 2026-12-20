/**
 * 🔒 Dec 20 2026 11:36 (owner MD YOUSUF KHAN: "ইউসুফ ভাই বলে … এটা কোথায় থেকে"): ROSE calls him only "ইউসুফ" (adminHeart.ts).
 * Her old replies with "ইউসুফ ভাই" were fed back to her as recent talk, so she kept copying them. This removes ভাই /
 * ভাইয়া / ভাইজান / বস / স্যার right after his name — in the talk she reads back and in new replies saved to the chat.
 */
export function cleanOwnerTitle(text: string): string {
  if (!text) return text;
  return text.replace(/(ইউসুফ|Yousuf|Yusuf)\s*(ভাইয়া|ভাইজান|ভাই|বাই|বস|স্যার|bhai|vai|boss|sir)(?=[\s,।!?]|$)/gi, '$1');
}
