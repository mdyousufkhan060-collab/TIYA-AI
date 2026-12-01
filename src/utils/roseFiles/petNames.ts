/**
 * PET NAMES (owner, Dec 1 2026 4:26 PM) — own file. LOCKED.
 * "শুধুমাত্র এডমিনের সাথে এই ধরনের আচরণ করবে … অন্য জিমেইল … যেই বাটনডা সিলেক্ট করবে ওই বাটন অনুযায়ী":
 * sweet names (সোনা, জান, বাবু…) are for the admin, or for a user who picked Companion / GF Mode or emotion level
 * High / Very affectionate. prompts.ts sets the switch every time it builds the prompt; the voice reply is cleaned here
 * as a last guard, so a sweet name never slips out for anyone else.
 */
let allowed = true;
export function setPetNamesAllowed(v: boolean): void {
  allowed = v;
}
const NAMES = '(সোনা|সোনামণি|জান|জানু|বাবু|কলিজা|ময়না|লক্ষ্মী|প্রিয়|প্রিয়তম|প্রিয়তমা)';
export function cleanPetNames(text: string): string {
  if (allowed || !text) return text;
  return text
    .replace(new RegExp(`[,،]\\s*(আমার\\s*)?${NAMES}(?=[!।?,\\s]|$)`, 'g'), '')
    .replace(new RegExp(`(^|[\\s])(আমার\\s*)?${NAMES}\\s*,\\s*`, 'g'), '$1')
    .replace(/\s+([!।?])/g, '$1')
    .trim();
}
