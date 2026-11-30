/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026): when someone asks what ROSE gives / can do (for Personal, Student or
 * Business), the exact list goes RIGHT NEXT TO their question, so the answer uses ROSE's real features (never invented
 * ones like "phone settings" or "reading notifications"). Voice mis-hearings are understood too ("বিশেষজ্ঞ" = বিজনেস,
 * "ইস্টুডেন্ট" = স্টুডেন্ট, "পার্সনাল" = পার্সোনাল). One topic per file; the lists live in canDo.ts.
 */
import { CAN_DO_BUSINESS, CAN_DO_PERSONAL, CAN_DO_STUDENT } from './canDo';

const ASK = /কী করতে পার|কি করতে পার|কী কাজ|কি কাজ|কী করবে|কি করবে|কী লাভ|কি লাভ|করানো যায়|কাজে লাগ|উপকার|সুবিধা|সুবিদে|শুবিদে|শুভিদে|শুবিধা|সুভিধা|কি কি পাবে|কী কী পাবে|কি পাবে|কী পাবে|কেন নেবে|কেন নিবে|নিলে কি|নিলে কী|ব্যবহার কর|ভেয়াবার|বেভার|ভেবার|ইউজ কর|can you do|what do you do|what will .* get|benefit/i;
const BIZ = /বিজনেস|বিজনস|বিজ্ঞস|বিজনেজ|ভিজনেস|ভিজ্ঞস|বিশেষজ্ঞ|ব্যবসা|ব্যাবসা|দোকান|business/i;
const STU = /স্টুডেন্ট|ইস্টুডেন্ট|স্টুডেন|ইস্টুডেন|ছাত্র|ছাত্রী|পড়াশোনা|student/i;
const PER = /পার্সোনাল|পার্সনাল|পারসোনাল|পার্স্নাল|পার্সোনাল|ব্যক্তিগত|personal|নিজের জন্য/i;

export function canDoHint(input: string): string | null {
  const t = String(input || '');
  // the mic often breaks the words ("শুভি দে পাবে"): a mode word + পাবে / ব্যবহার / নিলে is enough
  const loose = /পাবে|পাবো|পাবেন|শুভি|সুবি|শুবি|ব্যবহার|বেভার|ভেবার|ভেয়াবার|নিতে চা|নিলে|করতে পারবে/i.test(t);
  if (!ASK.test(t) && !loose) return null;
  const parts: string[] = [];
  if (BIZ.test(t)) parts.push(CAN_DO_BUSINESS);
  if (STU.test(t)) parts.push(CAN_DO_STUDENT);
  if (PER.test(t)) parts.push(CAN_DO_PERSONAL);
  if (!parts.length) return null;
  return [
    'ANSWER THIS QUESTION FROM THESE LISTS ONLY (the real ROSE features). Say 4-6 of the points in your own warm spoken Bengali, one short line each, then ask which one to explain more. Never add things that are not in the list (no "phone settings", "reading notifications", "coding", "YouTube comments", "emailing files"). If the words came out oddly from the mic, "বিশেষজ্ঞ/ভিজ্ঞস" means Business, "ইস্টুডেন্ট" means Student. It is fine to use 5-7 short sentences for this answer.',
    ...parts,
  ].join('\n');
}
