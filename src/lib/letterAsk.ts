/**
 * 🔒 A LETTER WITHOUT A SUBJECT IS ASKED FOR FIRST (owner MD YOUSUF KHAN, Jan 2 2027 15:53: "কি কি ভুল করছে"). 15:52 he said "পিসিতে একটা লেটার তৈরি করো" and nothing more: she made an application out
 * of her own head and opened it. Now one short question comes first: to whom, and about what. With a subject, or "ওটা দিয়ে / খালি ফরম্যাট", it is written at once as before. Own file; pcDocs.ts asks it.
 */
const nf = (t: string) => String(t || '').normalize('NFC');
const PAPER = new RegExp(nf('লেটার|চিঠি|দরখাস্ত|আবেদন ?পত্র|আবেদন|\\bletter\\b|\\bapplication\\b'), 'i');
const OTHER = new RegExp(nf('কভার|cover|সিভি|\\bcv\\b|ফরম্যাট|ফরমেট|নমুনা|খালি|format|sample|blank|template'), 'i');
/** words that say nothing about what the letter is for */
const EMPTY = new RegExp(`^(?:${nf('আমি|আমার|আমাকে|আমাদের|জন্য|তুমি|আপনি|একটা|একটি|এখন|এবার|আচ্ছা|ঠিক|আছে|রোজ|ইউসুফ|পিসি|পিসিতে|পিসির|কম্পিউটারে|ল্যাপটপে|ওয়ার্ড|ওয়ার্ডে|ওয়ার্ড-এ|মাইক্রোসফট|নোটপ্যাডে|ফাইল|ডকুমেন্ট|নতুন|সুন্দর|করে|সুন্দর করে|ভালো|লেটার|লেটারটা|লেটারটি|চিঠি|চিঠিটা|দরখাস্ত|আবেদন|আবেদনপত্র|পত্র|তৈরি|তৈরী|বানাও|বানান|বানিয়ে|লিখো|লেখো|লিখে|লিখুন|করো|কর|করুন|দাও|দেও|দিন|দিয়ো|খুলে|খোলো|এবং|আর|প্লিজ')}|a|an|the|one|letter|application|write|create|make|draft|new|please|for|me|user|in|on|my|pc|computer|word|microsoft|document|file|and|open|it)$`, 'i');

/** he asked for a letter or an application and did not say what about */
export function bareLetter(task: string): boolean {
  const t = nf(task); if (!PAPER.test(t) || OTHER.test(t)) return false;
  return !t.replace(/[।,.!?"'“”‘’():;]+/g, ' ').split(/\s+/).filter(Boolean).some((w) => !EMPTY.test(w));
}
export const ASK_LETTER = 'চিঠিটা এখনো লিখিনি। কার কাছে যাবে আর কী বিষয়ে, এটুকু বলুন, তারপর লিখে দিচ্ছি। [App note for ROSE: nothing was written or opened on the PC. Ask him only this, in one short line. When he answers, call pc_task again with "চিঠি লিখে দাও: " and everything he said.]';
