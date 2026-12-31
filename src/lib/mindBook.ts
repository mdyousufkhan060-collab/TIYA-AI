/**
 * 🔒 THE MIND OPENS THE RIGHT PAGE FIRST (owner MD YOUSUF KHAN, Dec 31 2026 12:44: "তুমি একজন শিক্ষক হও ওদের জন্যে"). ROSE has more than 60 knowledge files, nearly all in English.
 * He asks in Bangla ("ঠিকানা ভুল দিলে কে ঠিক করবে"), the search looked for his Bangla words, found nothing, and the mind answered from its head: "that is the
 * owner's job". Now his question is put into the words of the files, every file is searched, and the best passages lie on the table BEFORE the first thought.
 * No model, no key, no cost, a few milliseconds. A page is picked by meaning-carrying words: a rare word counts more than a common one. Own file.
 */
import { allFiles } from '../utils/roseBrainFiles';
import { onlyRose } from './onlyRose';
import { livePrices } from '../utils/roseFiles/livePrices';
import { lastDay } from '../utils/yearOffer';

/** what people say → the words that stand in the files */
const WORDS: Array<[RegExp, string]> = [
  [/কুরিয়ার|কুরিয়তে|পার্সেল|ডেলিভারি/, 'courier parcel delivery steadfast pathao'], [/পাঠা|সেন্ড|বুক/, 'send book'], [/অর্ডার/, 'order orders'], [/ঠিকানা|এড্রেস|অ্যাড্রেস/, 'address thana district upazila'], [/থানা|জেলা|উপজেলা/, 'thana district upazila'],
  [/ভুল|কম দেয়|সংক্ষেপ|অসম্পূর্ণ/, 'wrong missing unclear short'], [/ভয়েস|মুখে|কথা বলে|ফোন দিয়ে/, 'voice talk say'], [/ফেরত|রিটার্ন|বদল/, 'return returns exchange'], [/ফোন ধরে না|ফেরত আস|নেয় না|রিসিভ করে না/, 'fake shield risk blocklist courier record advance'], [/ফেক|ভুয়া|প্রতারক|ব্লক/, 'fake shield block risk blocklist'],
  [/বিকাশ|নগদ|রকেট|পেমেন্ট|টাকা (নেব|নিব|আস)/, 'bkash nagad payment number trx'], [/ডোমেইন|নিজের নাম.*(ঠিকানা|সাইট)/, 'domain dns connect'], [/লোগো/, 'logo'], [/ব্যানার/, 'banner banners'], [/প্রোডাক্ট|পণ্য|আপলোড/, 'product products add'], [/ছবি/, 'photo picture image'],
  [/দাম|খরচ|কত টাকা|প্ল্যান|প্যাকেজ/, 'price plan plans month'], [/ফ্রি|ট্রায়াল|বিনামূল্যে/, 'free trial'], [/প্রিমিয়াম|টোকেন/, 'premium tokens'], [/মেয়াদ|শেষ হলে|বন্ধ হ/, 'expire ends plan renew'], [/কী|key|চাবি|জেমিনি|জেমিনাই/i, 'key gemini connections'],
  [/স্টাফ|কর্মচারী|ম্যানেজার|মডারেটর/, 'staff manager moderator role'], [/কুপন|ছাড়|ডিসকাউন্ট|অফার/, 'coupon discount offer'], [/রিভিউ/, 'review reviews'], [/ইনভয়েস|স্টিকার|মেমো|প্রিন্ট/, 'invoice sticker print'], [/এসএমএস|মেসেজ/, 'sms message'], [/হোয়াটসঅ্যাপ/, 'whatsapp'],
  [/মেসেঞ্জার|পেজ|কমেন্ট/, 'messenger page comment inbox'], [/অ্যাড|বিজ্ঞাপন|বুস্ট/, 'ads ad campaign facebook'], [/পিক্সেল/, 'pixel'], [/গুগল|সার্চ|র‌?্যাঙ্ক|এসইও/, 'google seo search'], [/ভিজিটর|কারা আসে/, 'visitors visitor'], [/হিসাব|লাভ|লস|খরচ/, 'accounts profit expenses'], [/স্টক/, 'stock'],
  [/ডিজাইন|থিম|সাজা/, 'design designs template studio'], [/কালার|রঙ/, 'colour color'], [/ডেমো|নমুনা/, 'demo sample shops'], [/খোল|বানা|তৈরি|নিব|নিতে চাই/, 'make build open start website'], [/পাবলিশ|চালু/, 'publish live'], [/(তোমাকে|রোজকে|রোজ).*(ব্যবহার|নিবে|নেবে)|(কাজ|হেল্প|সাহায্য)[^।?]{0,12}(পারো|পারবে|পারবা|করো)/, 'rose can business personal student now team mira arin zayan naira website'], [/সুবিধা|সুযোগ|কী কী পা|কি কি পা/, 'gives benefits what does business website shop'],
  [/লগইন|জিমেইল|পাসওয়ার্ড|একাউন্ট|অ্যাকাউন্ট/, 'gmail login account password'], [/অ্যাপ|এপিকে|ডাউনলোড|ইনস্টল/, 'app install apk update'], [/কম্পিউটার|ল্যাপটপ|পিসি/, 'pc computer'], [/রিমাইন্ডার|মনে করিয়ে/, 'reminder reminders tasks'], [/পরীক্ষা|পড়া|রুটিন|ক্লাস/, 'exam study routine class'], [/নামাজ/, 'prayer'],
  [/ভাষা|আঞ্চলিক/, 'language dialect'], [/ক্যামেরা/, 'camera'], [/টিম|এজেন্ট|মিরা|আরিন|জায়ান|নাইরা/, 'team mira arin zayan naira agent'], [/সমস্যা|কাজ করে না|হচ্ছে না/, 'problem fix help'], [/ব্যাকআপ/, 'backup'], [/ডিলিট|মুছ/, 'delete'], [/পাইকারি/, 'wholesale'], [/ক্যাটাগরি/, 'category categories'],
];
const tok = (t: string): string[] => t.toLowerCase().split(/[^a-z0-9\u0980-\u09ff]+/).filter((w) => w.length > 2);
type Page = { from: string; text: string; words: Set<string> };
let pages: Page[] | null = null; let rare = new Map<string, number>(); let forWho = '';
function open(admin: boolean): Page[] {
  const who = `${admin}${onlyRose()}`; if (pages && forWho === who) return pages;
  const out: Page[] = [];
  for (const f of allFiles()) {
    if (f.audience === 'admin' && !admin) continue;
    if (onlyRose() && !/^(app-settings|feature-tour|can-do|personal|student|plans|gmail|phone|daily|scan|reply|bank|rose-lang|beta|whats|community|voice-m|premium|my-rec|pc-)/.test(f.slug)) continue;
    let buf = ''; const put = () => { if (buf.trim().length > 40) out.push({ from: f.title, text: buf.trim(), words: new Set(tok(`${f.title} ${buf}`)) }); buf = ''; };
    for (const p of f.body.split(/\n+|(?<=[.।;])\s+(?=[A-Z0-9(])/)) { if (buf.length + p.length > 620) put(); buf += ` ${p}`; if (buf.length > 620) put(); }
    put();
  }
  const n = new Map<string, number>(); out.forEach((p) => p.words.forEach((w) => n.set(w, (n.get(w) || 0) + 1)));
  rare = new Map([...n].map(([w, c]) => [w, Math.log(1 + out.length / c)])); pages = out; forWho = who; return out;
}
/** his words and what they are called in the files (also for the guide search) */
export function inFileWords(q: string): string[] { const t = q.normalize('NFC'); return [...new Set([...tok(t), ...WORDS.filter(([re]) => re.test(t)).flatMap(([, w]) => w.split(' '))])]; }
export function findPages(q: string, admin: boolean, most = 7): string[] {
  const all = open(admin), w = inFileWords(q); if (!w.length) return [];
  const step = /কিভাবে|কীভাবে|কেমনে|কোথায়|কোন জায়গা|কি করব|কী করব|বসাব|বদলাব|যোগ/.test(q.normalize('NFC')); // he wants to do it: the steps count most
  const hit = all.map((p) => ({ p, s: w.reduce((s, x) => s + (p.words.has(x) ? rare.get(x) || 0 : 0), 0) / Math.sqrt(1 + p.words.size / 60) * (step && p.from === 'SHOP ADMIN, STEP BY STEP' ? 2 : 1) })).filter((x) => x.s > 3).sort((a, b) => b.s - a.s);
  const per = new Map<string, number>(), out: string[] = [];
  for (const { p } of hit) { const c = per.get(p.from) || 0; if (c >= 3) continue; per.set(p.from, c + 1); out.push(`[${p.from}] ${p.text}`); if (out.length >= most) break; }
  return out;
}
/** does he ask how something works, who does it, what one gets, where it is? then the pages are laid out before the first thought */
export const asksHow = (q: string): boolean => /ব্যবহার কর|ব্যবহার করবে|কিভাবে|কীভাবে|কেমনে|পারো|পারবা|পারবে|পারি|যায় কি|কে করে|কার কাজ|করতে হ(য়|বে)|করতে হয়|লাগে|কোথায়|কোন জায়গা|সুবিধা|সুযোগ|কি কি পা|কী কী পা|মানে কী|মানে কি|নিয়ম|তখন|যদি|দিলে|হলে কি|হলে কী|চেয়ে নে|রাখো|কেন|কি করব|কী করব|কি করবো|কী করবো|করণীয়|উপায়|বাঁচ/.test(q.normalize('NFC'));
/** 🔒 Dec 31 2026 13:20 (exam 13: "ওয়েবসাইটের দাম কত, এক বছর পরে কত" was answered with "look at the plan list yourself"): a question about OUR prices gets them, live, before the first thought */
export const asksPrice = (q: string): boolean => { const t = q.normalize('NFC'); return /দাম|কত|খরচ|ফ্রি|অফার|সস্তা|টাকা|পেমেন্ট|কমা/.test(t) && /ও?য়েব ?সাইট|ওয়েব ?সাইট|প্ল্যান|প্লান|প্যাকেজ|লাইফ ?টাইম|রিনিউ|দোকান (নি|নে|খু|বানা)|ডোমেইন|হোস্টিং/.test(t) && !/কার কার|কোন দোকানের|মেয়াদ (কবে|শেষ)|কবে শেষ/.test(t); };
const tk = (n: number) => `${Math.round(n).toLocaleString('en-US')} টাকা`;
/** renting and buying once are two different things, each with its own "what do I pay later". Mixed in one line, the 8,000 of the lifetime site was added to the yearly plan and forgotten at the lifetime one (exam 14) */
export function priceFacts(q: string): string {
  if (!asksPrice(q)) return ''; const { store: s, offer } = livePrices(), o = offer && +new Date(offer.ends_at) > Date.now() ? offer : null; if (!s['starter:1']) return '';
  const y = (p: string) => (o?.plans[p] ? `${tk(o.plans[p].now)} TODAY, because the 1-YEAR OFFER runs until ${lastDay(o.ends_at)} (this is the price to tell now; the offer must be named; normally ${tk(o.plans[p].was)})` : tk(s[`${p}:12`])), was = (p: string) => tk(o?.plans[p]?.was || s[`${p}:12`]);
  const list = (p: string) => [1, 3, 6, 9].map((n) => `${n} month${n > 1 ? 's' : ''} ${tk(s[`${p}:${n}`])}`).join(', ');
  return `OUR WEBSITE PRICES (live and complete; tell the numbers he asked for, never send him to look them up). Two different ways to have a website; never mix what is paid later:
A) PLAN FOR A TIME. First 15 days free. One shop: ${list('starter')}, 1 year ${y('starter')}. Three shops: ${list('business')}, 1 year ${y('business')}. WHAT IS PAID LATER: when the time is over he pays for the next time again: a year = ${was('starter')} (three shops ${was('business')}). Hosting is inside; there is NO 8,000 here. With 1 year an own .com is free for the first year (its normal price is 1,800 টাকা a year); with shorter plans an own domain is bought separately. The address name.myrosebd.com is always free. If he does not renew: a few days of warning, then the shop rests; nothing is deleted.
B) LIFETIME, bought once: ${tk(s.lifetime)}. WHAT IS PAID LATER: the website itself never again, BUT from the second year 8,000 টাকা every year for domain and hosting (the first year is free). So "do I pay every year?" = YES, 8,000 from year two.
Both: small fixes are free for life; a big change costs extra, agreed first. ROSE's own Premium is another thing and is not in these prices.`;
}
export function pagesFor(q: string, admin: boolean): string { const price = priceFacts(q); if (price) return price; if (!asksHow(q)) return ''; const l = findPages(q, admin); return l.length ? `PAGES OF OUR OWN BOOK that fit his question (how ROSE and the shops really work; where two pages differ, SHOP ADMIN STEP BY STEP, ORDER JOURNEY and WHAT THE TEAM REALLY DOES are the newest):\n${l.join('\n')}` : ''; }
