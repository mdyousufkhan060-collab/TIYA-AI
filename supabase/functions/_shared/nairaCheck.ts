// 🔒 Dec 15 2026 (owner OK): NAIRA CHECKS ZAYAN'S / ARIN'S TEXT before the owner sees it for his YES.
// Code, not a prompt: a caption or ad text may not carry a money amount the brief / shop data does not have (when the
// writer had only the brief), a phone number that is not in the brief, or any key / token. A text with a problem is
// written again with the next try; the owner still says YES to the exact text before anything goes out. Own file.
import { wrongMoney } from './priceGuard.ts';
import { replyProblem } from './promptGuard.ts';

const toEn = (s: string) => String(s || '').replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
const phones = (s: string) => (toEn(s).match(/(?:\+?88)?01[3-9]\d{8}/g) || []).map((p) => p.replace(/^\+?88/, ''));

/** '' = fine; otherwise what NAIRA stopped */
export function nairaProblem(text: string, brief: string, checkMoney = true): string {
  if (replyProblem(text) === 'secret') return 'secret';
  if (checkMoney && wrongMoney(text, brief).length) return 'price';
  const known = new Set(phones(brief));
  if (phones(text).some((p) => !known.has(p))) return 'phone';
  return '';
}
