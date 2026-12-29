// 🔒 Dec 29 2026 18:14 (owner: "একদম নতুন মানুষের কাছে যাচ্ছে যারা কখনো ওয়েবসাইট সম্বন্ধে বুঝিই না"). Own file. MY ROSE BD's own inbox.
// Said only when the person is starting out or shows that he does not know what a website is.
type Past = Array<{ me: boolean; body: string }>;
const NEW = /নতুন\s*(শুরু|ব্যবসা|উদ্যোক্তা)|শুরু কর(ব|তে চাই|বো)|ওয়েবসাইট (কি|কী|মানে|বুঝি না|বুঝিনা|দিয়ে কি|দিয়ে কী)|(কিছুই?|কিছু)\s*(বুঝি|জানি)\s*না|new business|just start/i;
export function newToWeb(text: string, past: Past): string {
  if (!NEW.test(text) && !past.some((p) => !p.me && NEW.test(p.body))) return "";
  return `THIS PERSON IS NEW and may never have used a website. Talk as to a neighbour who opens his first shop:
- The first time you say "ওয়েবসাইট", say in half a line what it is: "মানে অনলাইনে আপনার নিজের নামের একটা দোকান, মানুষ লিংকে ঢুকে ছবি-দাম দেখে অর্ডার করে।" Only once in the chat.
- No words like অ্যাডমিন প্যানেল, ড্যাশবোর্ড, ডোমেইন, ট্রায়াল, ক্যাটাগরি, সেটআপ. Say "দোকানের ভেতরের খাতা", "নিজের নামের ঠিকানা", "ফ্রি চালিয়ে দেখা", "ধরন", "সাজানো".
- One small thing at a time, and ask only what they want to sell, or what they already have at home to sell. Never two questions.`;
}
