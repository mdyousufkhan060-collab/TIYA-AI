/**
 * 🔒 A QUESTION ABOUT FACTS GOES TO THE MIND FIRST (owner MD YOUSUF KHAN, Dec 31 2026 11:34: "আমি কথা বলেছি … প্রত্যেকটা তথ্য ও জানে না"). His real talk 11:31-11:33: eight
 * questions (which shops do not run, did yesterday's one sign in with Gmail, did the mail with the video reach him, who wrote from the advert, from what time are
 * the 31 messages). The quick voice answered every one in under a second from its head: "দেখতে পাচ্ছি না". It never called its mind although it was told to.
 * So the APP decides now: his words ask for a fact of the business or of his own things → what the quick voice begins is not heard, the mind looks
 * (THINKING on the screen), she says one short line, then the found answer. Orders, calls, songs, feelings and small talk stay as quick as before.
 * And when she still says "দেখতে পাচ্ছি না" → the mind looks after all (gaveUp). Own file; clientApi.ts asks it.
 */
import { onlyRose } from './onlyRose';
const nf = (t: string) => String(t || '').normalize('NFC');
const BIZ = /দোকান|ওয়েবসাইট|ওয়েব ?সাইট|সাইট|শপ|অর্ডার|কাস্টমার|গ্রাহক|ভিজিটর|বিক্রি|সেল|মেইল|ইমেইল|একাউন্ট|অ্যাকাউন্ট|লগ ?ইন|জিমেইল|মেসেজ|ম্যাসেজ|অ্যাড|এড(?![\u0980-\u09FF])|এডে|বিজ্ঞাপন|পণ্য|প্রোডাক্ট|স্টক|বিল|টাকা|পেমেন্ট|মেয়াদ|ট্রায়াল|কুরিয়ার|পার্সেল|রিটার্ন|রিভিউ|পেজ|টিম|ব্যবসা|লাভ|লস|খরচ|ডোমেইন|ডকুমেন্ট|কাগজ|লাইসেন্স|কুপন|অফার|সমস্যা|প্রিমিয়াম|প্ল্যান|কুরিয়তে|কুরিয়ার|এড্রেস|অ্যাড্রেস|ঠিকানা|এজেন্ট|ব্যানার|লোগো|আপলোড|ক্যাটাগরি/;
const OWN = /পরীক্ষা|রুটিন|ক্লাস|নোট|মনে রাখতে|কাজ|খরচ|টাকা|রিমাইন্ডার|নোটিফিকেশন|একাউন্ট|অ্যাকাউন্ট|মেয়াদ|প্ল্যান|নম্বর পে/;
const ASK = /কত|কয়|কয়টা|(^|\s)কে(\s|$|উ)|কারা|কার(\s|ে|$)|কাকে|কাদের|কোন|কখন|কবে|কেন|কোথায়|কোথা|কেমন|অবস্থা|(কি|কী)(\s|$|\?)|কিনা|কি না|হয়েছে|গেছে|আছে|নিয়েছে|দিয়েছে|দিছে|নিছে|আসছে|কিভাবে|কীভাবে|বলো|বল(\s|$)|দেখো|পারো না|পারবা|উত্তর|জানাও|জানতে|হিসাব|রিপোর্ট|তালিকা|লিস্ট|\?/;
const JOB = /খোলো|খুলে|ওপেন|চালাও|চালু করো|বন্ধ করো|থামাও|পাঠাও|পাঠিয়ে দাও|কল (দাও|করো)|লিখে দাও|লিখো|লেখো|রিপ্লাই|(কাস্টমার|কমেন্ট|মেসেজ)\S* .*উত্তর দাও|ডেকে|ডাকো|স্ক্রিনশট|বাড়াও|কমাও|যোগ করো|বদলাও|মুছ|ডিলিট|বানাও|বানিয়ে|তৈরি করো|কনফার্ম করো|বিলটা|সেভ করো|মনে রাখো|মনে করিয়ে|গান|ভিডিওটা চালা|স্ক্রল|আবহাওয়া|খবর/;
const FOLLOW = /সেটা|ওটা|এটা|ওইটা|তাদের|ওদের|ওর(\s|$)|তার(\s|$)|কি কি|কোন কোন|আর কে|আরেকটা|কয়টা|কখন|কবে|কেন|দেখে (আমাকে )?বলো|ঠিক করে/;
let lastMind = 0;
/** 🔒 Dec 31 2026 13:41: "ঠিক আছে, তুমি এখন রাখতে পারো" was looked up ("মিলিয়ে দেখি") instead of ending the talk: goodbye is for the quick voice (end_talk) */
export const saysBye = (heard: string): boolean => /(^|\s)(রাখতে পার(ো|েন|ো তুমি)?|রাখো|রাখেন|রাখছি|রাখি|রাখলাম|রেখে দাও|রেখে দেও|কেটে দাও|যেতে পারো|থাকো)\s*(এখন|এবার|তাহলে|তুমি)?\s*[।.!]*\s*$|পরে কথা (হবে|বল)|আজ(কে)?র? ?(মতো|মতন|এই পর্যন্ত|এ পর্যন্ত)|বিদায়|(খোদা|আল্লাহ) হাফেজ/.test(nf(heard).trim()) && !/মনে রাখো|সেভ|লিখে রাখ|নোট|\?/.test(nf(heard)) && nf(heard).trim().split(/\s+/).length <= 12;
/** what ROSE is good for, why people should use her: from our own pages, not from the head (13:37: "আমাদের এই বিশেষ বন্ধন তো আছেই" to "why would people use you") */
const ABOUT = /(মানুষ|কাস্টমার|দোকানদার|ব্যবসায়ী|কেউ)[^।?]{0,30}(তোমাকে|রোজকে|তোমাদের)[^।?]{0,20}(ব্যবহার|নিবে|নেবে|কিনবে)|(তোমাকে|রোজকে)[^।?]{0,20}(মানুষ|মানুষে|কেউ)[^।?]{0,20}(ব্যবহার|নিবে|নেবে)|(কি কি|কী কী|কি|কী) (কাজ|হেল্প|সাহায্য)[^।?]{0,12}(পারো|পারবে|পারবা|করো)/;
/** his words ask for something that has to be looked up */
export function asksFact(heard: string, now = Date.now()): boolean {
  const t = nf(heard).trim(), n = t.split(/\s+/).length;
  if (n < 3 || t.length < 10 || JOB.test(t) || saysBye(t)) return false;
  if (ABOUT.test(t)) return true;
  if ((onlyRose() ? OWN : BIZ).test(t) && ASK.test(t)) return true;
  return now - lastMind < 120000 && (FOLLOW.test(t) || (ASK.test(t) && n <= 9)); // the next question about the same thing
}
export const mindAsked = (now = Date.now()): void => { lastMind = now; };
/** she says she cannot see it although nothing was looked up */
export const gaveUp = (said: string): boolean => /(দেখতে|চেক করতে|বলতে|জানতে|বের করতে|দেখার)\s*(কোনো |আর )?(পাচ্ছি না|পারছি না|পারব না|পারবো না|সুযোগ নেই|উপায় নেই)|(তথ্য|বিষয়টা?) (আমার কাছে )?(নেই|নাই)|জানা নেই/.test(nf(said));
/** what she says while the mind looks, not the same each time */
const WAIT = ['একটু দেখে বলছি।', 'দাঁড়াও, খুঁজে দেখছি।', 'এক মিনিট, মিলিয়ে দেখি।', 'দেখছি, একটু থাকো।'];
let w = 0;
export const waitNote = (): string => `[App note, not his words] The app is looking up the real answer for him now. Say ONLY this one short line, nothing else, guess nothing: "${WAIT[w++ % WAIT.length]}"`;
/** still looking after ten seconds: he must not sit in silence */
export const stillNote = (): string => '[App note, not his words] The app is still looking, it takes a little longer. Say ONLY this one short line, nothing else, guess nothing: "এখনো মিলিয়ে দেখছি, আর একটু।"';
export const mindNote = (q: string, a: string): string => `[App result, not his words] He asked: "${q.slice(0, 300)}". This was really looked up and checked just now. Forget what you were about to say about it. Say this answer to him now in your own warm, clean standard spoken Bangla (শুদ্ধ চলিত: নিবে, পাবে, জন্য, থেকে; never থন, লাইগা, নিবো, পাইবো, কইয়েন unless he himself asked for a dialect), calling him the same way all through (তুমি or আপনি; no new word for him such as দোস্ত or বন্ধু when your rules give his name), at most 5 sentences unless he asked for everything, every name, number and date in it, nothing added, no "দেখছি":\n${a}`;
