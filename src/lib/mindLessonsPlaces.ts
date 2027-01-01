/**
 * 🔒 LESSON BOOK, PART 3: WHERE, WHICH OFFICE, ABROAD (owner MD YOUSUF KHAN, Jan 1 2027 15:06: "কোন জায়গায় কি পাওয়া যায় … সরকারি অফিস কোন জায়গায় … যেন মুখস্ত কোন কিছু না বলে").
 * Method only; the files are src/utils/roseFiles/places. Used by mindLessons.ts.
 */
import type { Lesson } from './mindLessons';
const ALL: Lesson['for'] = ['admin', 'business', 'student', 'personal'];
export const PLACE_LESSONS: Lesson[] = [
  { for: ALL, kind: 'WHICH OFFICE, which paper, which helpline (passport, NID, land, licence, allowance, hospital)', how: 'Read the guide bd_offices for the right office, then the web for what changes: fee, papers, days, address, hours, with the day it is from. Say: where (online first), what to take with him, the one thing that mostly goes wrong. Only the official site or the office takes money. Not found → the office, its website and its helpline, never a made-up address or fee.' },
  { for: ALL, kind: 'WHERE IS IT SOLD, which market, which district is known for it', how: 'Read bd_markets or bd_map, then the web when he wants a price, a shop, a closed day or "now". One best place for his need, one nearer to him, and how to buy well there. For somebody who will sell it again: wholesale place, first small lot, what to check.' },
  { for: ALL, kind: 'ABROAD and THE WORLD (visa, work, study, embassy, a country, world news)', how: 'Read world_guide for the right official place, then look up the rule of today on the web; rules of visas change, so always say as of when. Nobody can promise a visa or a job; say it when he speaks of an agency. Danger there → that country\'s emergency number and +8809610102030. News of war or election: what is confirmed, by whom, what is not yet.' },
];
