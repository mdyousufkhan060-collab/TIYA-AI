/**
 * 🔒 WHEN DID THEY LAST TALK (owner's PC, Dec 30 2026 18:19: "অনেক লাইনের কথা একসাথে বললে … এক উইন্ডো থেকে অন্য উইন্ডোতে যাওয়ার সময় … অফ হয়ে যায়").
 * Read in his voice log of 18:08 to 18:15: nothing broke and no line was cut. She went quiet BY HERSELF, twice, because his long sentences without her name counted as
 * "people in the room" (roomTalk.ts: 25 s after her last word; his own sentence takes 20 s and a Word job 30 s). One clock for that rule and for the rest-when-idle rule
 * (voiceIdle.ts, which only looked once a second and saw nothing while the window was behind another one). Own file, no imports.
 */
let at = 0;
/** a real exchange just now: she answered, he spoke to her, or a job of his ran */
export function touchTalk(): void { at = Date.now(); }
export const lastTalkAt = (): number => at;
/** about how long he needed to say it (Bangla speech is near 12 letters a second); his words arrive only when he is finished */
export const saidInMs = (words: string): number => Math.min(90_000, String(words || '').trim().length * 85);
/** words that are clearly said to her: "তুমি / আমাকে", an order, or something on the computer */
const FOR_HER = /(^|[\s,।!?])(তুমি|তোমা(র|কে|য়)|তুই|আমাকে|আমারে|আমার জন্য)(?=$|[\s,।!?])|(করো|করে দাও|করে দেও|দাও|দেও|দেখাও|খোলো|খুলো|খুলে|লেখো|লিখো|লিখে|বলো|বানাও|চালাও|সরাও|সরিয়ে|আনো|পাঠাও|খুঁজো|খোঁজো|পড়ো)(?=$|[\s,।!?])|উইন্ডো|উইনডো|অ্যাপ|পিসি|ল্যাপটপ|কম্পিউটার|স্ক্রিন|ওয়ার্ড|এক্সেল|ক্রোম|ফাইল|ফোল্ডার|window|word|excel|chrome|file/i;
export const saidToHer = (words: string): boolean => FOR_HER.test(String(words || '').normalize('NFC')) || FOR_HER.test(String(words || ''));
