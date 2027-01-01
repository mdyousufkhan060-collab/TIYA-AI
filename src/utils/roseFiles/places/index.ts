/**
 * 🔒 THE GUIDE OF BANGLADESH AND THE WORLD (owner MD YOUSUF KHAN, Jan 1 2027 15:06). Four files, one topic each, and the one that fits goes right next to his question
 * (typed chat and step voice); the live voice reads it with read_rose_guide, the mind through its guide look. No network, nothing stored. Own folder.
 */
import { BD_MAP } from './bdMap';
import { BD_MARKETS } from './bdMarkets';
import { BD_OFFICES } from './bdOffices';
import { WORLD_GUIDE } from './worldGuide';
export type PlaceTopic = 'bd_map' | 'bd_offices' | 'bd_markets' | 'world_guide';
export const PLACE_FILES: Record<PlaceTopic, { title: string; about: string; body: string }> = {
  bd_map: { title: 'Map of Bangladesh: 64 districts and what each is known for', about: 'Bangladesh: divisions, 64 districts, what each is famous for (food, fruit, craft, sights), seasons', body: BD_MAP },
  bd_offices: { title: 'Which government office in Bangladesh does what, websites and helplines', about: 'which Bangladesh government office for passport, NID, birth certificate, land, trade licence, driving licence, allowance, hospital, complaint; websites, helplines', body: BD_OFFICES },
  bd_markets: { title: 'Which market in Bangladesh sells what (wholesale and retail)', about: 'which market in Dhaka and other cities sells what, wholesale places for resellers', body: BD_MARKETS },
  world_guide: { title: 'The world: visa, work and study abroad, embassies, emergency numbers, where to look up international questions', about: 'international: visa, work / study abroad, embassy, trouble abroad, money from abroad, import, hajj, emergency numbers, how to answer world questions', body: WORLD_GUIDE },
};
const nf = (s: string) => String(s || '').normalize('NFC');
const rx = (s: string) => new RegExp(nf(s), 'iu');
const E = '(?![\\p{L}\\p{M}])', B = '(?<![\\p{L}\\p{M}])';
/** questions about ROSE's own pages or his own shop are never for these files */
const OURS = rx('সেটিং|বাটন|অ্যাপের|অ্যাডমিন|এডমিন|রোজের|আমার (দোকান|অর্ডার|ওয়েবসাইট|পেজ|অ্যাড|কাস্টমার)|myrosebd|কাস্টমার|অর্ডার(গুলো|টা)? ');
const ASK = rx('কোথায়|কিসের|কার|কোথা|কই|কোন|কি(ভাবে)?' + E + '|কী(ভাবে)?' + E + '|কেমনে|কত|কেন|করব|করবো|করতে|লাগে|লাগবে|যাব|পাব|পাওয়া|যায়|জানতে|বলো|বলেন|বল' + E + '|নম্বর|ঠিকানা|নিয়ম|where|how|which|what|\\?');
const WORLD = rx('ভিসা|বিদেশ|প্রবাস|দূতাবাস|এম্বাসি|এমবাসি|হাইকমিশন|বিএমইটি|bmet|visa|embassy|abroad|স্কলারশিপ|scholarship|ইমিগ্রেশন|ওমরা|হজ' + E + '|রেমিট্যান্স|হুন্ডি|(সৌদি|দুবাই|কাতার|ওমান|কুয়েত|মালয়েশিয়া|সিঙ্গাপুর|ইতালি|ইউরোপ|আমেরিকা|কানাডা|লন্ডন|অস্ট্রেলিয়া|জাপান|কোরিয়া|ভারত|ইন্ডিয়া|থাইল্যান্ড|চীন|পর্তুগাল|রোমানিয়া)[^।?]{0,30}(যেতে|যাব|যাওয়া|কাজ|চাকরি|পড়|খরচ|নম্বর|পুলিশ|অ্যাম্বুলেন্স)');
const OFFICE = rx('পাসপোর্ট|এনআইডি|ভোটার আইডি|জাতীয় পরিচয়|জন্ম ?(নিবন্ধন|সনদ)|মৃত্যু (নিবন্ধন|সনদ)|নামজারি|খতিয়ান|পর্চা|খাজনা|দলিল|ভূমি অফিস|সাব ?-?রেজিস্ট্রি|ট্রেড লাইসেন্স|ড্রাইভিং লাইসেন্স|বিআরটিএ|brta|টিন সার্টিফিকেট|ই-?টিন|আয়কর|ভ্যাট অফিস|পুলিশ ক্লিয়ারেন্স|জিডি' + E + '|ওয়ারিশ|নাগরিকত্ব|কাবিননামা|কাজী অফিস|(বয়স্ক|বিধবা|প্রতিবন্ধী) ভাতা|সরকারি (অফিস|হাসপাতাল|সেবা)|ডিসি অফিস|ইউনিয়ন পরিষদ|উপজেলা|পৌরসভা|সিটি কর্পোরেশন|হেল্পলাইন|হটলাইন|জরুরি নম্বর|ভোক্তা অধিকার|দুদক|লিগ্যাল এইড|ট্রেডমার্ক|বিএসটিআই|passport|nid' + E + '|birth certificate|trade licen|driving licen');
const MARKET = rx('পাইকারি|পাইকারী|হোলসেল|wholesale|কোন মার্কেট|কোন বাজার|(মার্কেট|বাজার|হাট)[^।?]{0,20}(কোথায়|কোন|কই)|(কোথায়|কোথা থেকে|কই)[^।?]{0,30}(কিনব|কিনবো|কেনা যায়|পাওয়া যায়|সস্তা|কম দামে)|(পাওয়া যায়|কিনব|সস্তা)[^।?]{0,15}(কোথায়|কই)');
const MAP = rx('(কোন|কোথাকার|কোন কোন) জেলা|জেলা[^।?]{0,25}(বিখ্যাত|কী কী|কি কি|কয়টা|কতটা)|কিসের জন্য বিখ্যাত|বিখ্যাত (খাবার|মিষ্টি|জিনিস|জায়গা)|কোন বিভাগ|বিভাগ(ে|ের)? (কয়টা|কয়টি|কোন জেলা)|জিআই পণ্য|(বাংলাদেশ)[^।?]{0,25}(কোথায়|জেলা|বিভাগ|উপজেলা)|' + B + '(আম|লিচু|দই|ইলিশ|রসমালাই|মধু|গুড়|শুঁটকি|চা)(ের|র)?' + E + '[^।?]{0,25}(কোথাকার|কোন জেলা)');

/** the file that fits his question, or '' */
export function placeTopic(text: string): PlaceTopic | '' {
  const t = nf(text).trim();
  if (t.length < 8 || t.length > 900 || !ASK.test(t) || OURS.test(t)) return '';
  if (WORLD.test(t)) return 'world_guide';
  if (OFFICE.test(t)) return 'bd_offices';
  if (MAP.test(t)) return 'bd_map';
  return MARKET.test(t) ? 'bd_markets' : '';
}
const NOW = rx('আজ|এখন|এখনো|দাম|কত টাকা|খরচ|ফি' + E + '|ঠিকানা|খোলা|বন্ধ|কয়টা|সময়|নম্বর|নাম্বার|নিয়ম|লাগে|লাগবে|কত দিন|কতদিন|latest|price|address');
/** the guide for a question whose answer changes: it must be looked up in real sources ('' = the file is enough) */
export function placeLook(text: string): string {
  const k = placeTopic(text);
  return k && (k === 'bd_offices' || k === 'world_guide' || NOW.test(nf(text))) ? PLACE_FILES[k].body : '';
}
/** goes right next to his question (like canDoHint) */
export function placeHint(text: string): string {
  const k = placeTopic(text);
  return k ? `GUIDE FOR THIS QUESTION (use it, never read it out; say only what fits his question, in 3 to 6 short Bangla sentences):\n${PLACE_FILES[k].body}` : '';
}
