/**
 * 🔒 Dec 27 2026 (owner; his log of 26 Dec 23:29-23:31: "এক ঘণ্টা পরে পিসিটা শাটডাউন দিয়ে দিবা, অনুমতি লাগবে না" → she promised four times
 * and nothing was ever set). A timed PC job is kept on the server (table pc_later, his own row only) and really runs at its time, also when
 * the phone is closed. Only shut down / restart / sleep / lock, 30 seconds to 24 hours. Windows itself still counts 30 seconds before it goes
 * off, and "শাটডাউন বাতিল করো" stops it. Asked once, unless he says himself that no permission is needed. Own file; pcRoute.ts calls it first.
 */
import { inRoseDesktop } from '../components/desktop/DesktopAllow';
import { pcModeOn } from './pcMode'; // Jan 1 2027
import { supabase } from './supabase';

const NUM: Record<string, number> = { 'আধা': 0.5, 'আধ': 0.5, 'এক': 1, 'দেড়': 1.5, 'দুই': 2, 'দু': 2, 'আড়াই': 2.5, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'ছয়': 6, 'সাত': 7, 'আট': 8, 'নয়': 9, 'দশ': 10, 'পনেরো': 15, 'পনের': 15, 'বিশ': 20, 'পঁচিশ': 25, 'ত্রিশ': 30, 'তিরিশ': 30, 'চল্লিশ': 40, 'পঁয়তাল্লিশ': 45, 'পঞ্চাশ': 50, 'ষাট': 60, one: 1, two: 2, half: 0.5 };
const nfc = (s: string) => String(s || '').normalize('NFC');
const NUMN = Object.fromEntries(Object.entries(NUM).map(([k, v]) => [nfc(k), v]));
const digits = (s: string) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
const WORDS = Object.keys(NUMN).sort((a, b) => b.length - a.length).join('|');
const TIME = new RegExp(`(\\d+(?:\\.\\d+)?|${WORDS})\\s*(?:টা|টি)?\\s*(ঘন্টা|ঘণ্টা|hours?|মিনিট|minutes?|min|সেকেন্ড|seconds?|sec)`, 'gi');
const AFTER = '(পরে|পর|বাদে|later|after)';
/** Bangla ড় / য় can be written two ways: the patterns use the same form as the text */
const R = (re: RegExp) => new RegExp(re.source.normalize('NFC'), re.flags);
const PC = R(/পিসি|কম্পিউটার|ল্যাপটপ|(?<![a-z])pc(?![a-z])|computer|laptop/i);
const KIND: Array<[RegExp, string, string]> = [
  [/[শস]া[টড]\s?ডাউন|shut\s?down|বন্ধ/i, 'shutdown', 'বন্ধ হবে'],
  [/রিস্টার্ট|restart|রিবুট/i, 'restart', 'রিস্টার্ট হবে'],
  [/স্লিপ|sleep|ঘুম পাড়/i, 'sleep_pc', 'স্লিপে যাবে'],
  [/লক\s*(কর|দ|হ)|(?<![a-z])lock/i, 'lock_pc', 'লক হবে'],
];
const NO_ASK = R(/(অনুমতি|পারমিশন|permission|জিজ্ঞেস|জিজ্ঞাসা|শিওর|সিওর|sure|কনফার্ম).{0,25}(লাগবে না|লাগবেনা|দরকার নাই|দরকার নেই|হতে হবে না|করতে হবে না|করা লাগবে না|না করে)/i);
const CANCEL = R(/(শাটডাউন|সাটডাউন|shut\s?down|বন্ধ|রিস্টার্ট|টাইমার|সময়|সময়).{0,25}(বাতিল|ক্যান্সেল|cancel|তুলে|লাগবে না|করো না|কইরো না)/i);

const bn = (n: number, two = false) => (two ? String(n).padStart(2, '0') : String(n)).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
/** "রাত ৩:২৬", in Bangladesh time */
const bnTime = (t: Date) => {
  const d = new Date(t.getTime() + 6 * 3600000); const h = d.getUTCHours();
  const part = h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকাল' : h < 20 ? 'সন্ধ্যা' : 'রাত';
  return `${part} ${bn(h % 12 || 12)}:${bn(d.getUTCMinutes(), true)}`;
};

/** the seconds and the job in his words, or null when this is not a timed PC job */
export function parseLater(text: string): { kind: string; will: string; secs: number } | null {
  const t = digits(nfc(text));
  if (!new RegExp(AFTER, 'i').test(t)) return null;
  if (R(/গান|ভিডিও|ওয়াজ|নাটক|ট্যাব|chrome|ক্রোম|ইউটিউব|youtube|অ্যালার্ম|এলার্ম|দোকান|মোবাইল|লাইট|ফ্যান|মনে করি/i).test(t)) return null;
  // the PC must be meant: its name or the word shutdown; at the PC itself a short sentence is enough
  if (!PC.test(t) && !/[শস]া[টড]\s?ডাউন|shut\s?down/i.test(t) && !((inRoseDesktop() || pcModeOn()) && t.length <= 70)) return null;
  const k = KIND.find(([re]) => R(re).test(t));
  if (!k) return null;
  let secs = 0;
  for (const m of t.matchAll(TIME)) {
    const n = /^\d/.test(m[1]) ? Number(m[1]) : NUMN[nfc(m[1])] ?? 0;
    secs += n * (/ঘ|hour/i.test(m[2]) ? 3600 : /মিনিট|min/i.test(m[2]) ? 60 : 1);
  }
  if (secs < 30 || secs > 86400) return null;
  return { kind: k[1], will: k[2], secs: Math.round(secs) };
}

let waiting: { kind: string; will: string; secs: number; at: number } | null = null;
export const laterWaits = (): boolean => !!waiting && Date.now() - waiting.at < 120000;

async function setIt(j: { kind: string; will: string; secs: number }): Promise<string> {
  const { data, error } = await supabase.rpc('pc_later_set', { p_kind: j.kind, p_secs: j.secs });
  if (error || !data) return /no pc/.test(String(error?.message)) ? 'এই অ্যাকাউন্টে কোনো পিসি যুক্ত নেই, তাই সময় দেওয়া গেল না।' : 'সময়টা দেওয়া গেল না, আবার বলুন।';
  return `সময় দিয়ে রেখেছি: ${bnTime(new Date(String(data)))} টায় পিসি ${j.will} ✅ থামাতে চাইলে বলবেন "শাটডাউন বাতিল করো"।`;
}

/** her answer when his words were a timed PC job (or its yes / no / cancel); null = something else */
export async function pcLater(text: string): Promise<string | null> {
  const t = nfc(text).trim();
  if (laterWaits()) {
    const j = waiting!;
    if (/^(হ্যাঁ|হ্যা|হা|জি|জ্বি|হুম|ঠিক আছে|ওকে|ok|yes|করো|দাও|সেট কর)/i.test(t)) { waiting = null; return setIt(j); }
    if (/^(না|নাহ|থাক|no)(?![\u0980-\u09FF])/i.test(t) && !NO_ASK.test(t)) { waiting = null; return 'ঠিক আছে, সময় দিলাম না।'; }
  }
  const j = parseLater(t);
  if (j) {
    if (NO_ASK.test(t)) { waiting = null; return setIt(j); }
    waiting = { ...j, at: Date.now() };
    return `${bnTime(new Date(Date.now() + j.secs * 1000))} টায় পিসি ${j.will}, সময়টা দিয়ে রাখব? হ্যাঁ বললে দিয়ে রাখছি।`;
  }
  if (t.length <= 60 && CANCEL.test(t) && !/গান|ভিডিও/.test(t)) {
    waiting = null;
    const { data } = await supabase.rpc('pc_later_cancel');
    const { pcStep } = await import('./pcAgent');
    const s = await pcStep('cancel_shutdown', {}); // also stops the 30-second count of Windows
    return Number(data) > 0 || s?.status === 'done' ? 'পিসি বন্ধ হওয়া বাতিল করে দিয়েছি ✅' : 'এখন কোনো সময় দেওয়া নেই।';
  }
  return null;
}
