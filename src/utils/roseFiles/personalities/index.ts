/**
 * PERSONALITIES (owner, Dec 1 2026 5:00 PM: "প্রত্যেকটা মোড চেঞ্জ করলে ওরকম ধরনের কথা বলতে হয় … আলাদা আলাদা ফাইল করবে")
 * One file per mode. prompts.ts puts the picked mode's whole block FIRST and LAST in the prompt for every user (not the
 * admin), so the mode is heard in every reply. LOCKED: change a mode only in its own file, only when the owner asks.
 */
import type { Personality } from '../../../types/tiya';
import { NORMAL } from './normal';
import { FRIENDLY } from './friendly';
import { PROFESSIONAL } from './professional';
import { FUNNY } from './funny';
import { COMPANION } from './companion';
import { GF_MODE } from './gfMode';
import { TEACHER } from './teacher';
import { DEVELOPER } from './developer';
import { HUNGRY } from './hungry';
import { NAUTANKI } from './nautanki';
import { CARING } from './caring';
import { CUSTOM } from './custom';

const RULES: Record<string, string> = {
  Normal: NORMAL,
  Friendly: FRIENDLY,
  Professional: PROFESSIONAL,
  Funny: FUNNY,
  Companion: COMPANION,
  'GF Mode': GF_MODE,
  Teacher: TEACHER,
  Developer: DEVELOPER,
  Hungry: HUNGRY,
  Nautanki: NAUTANKI,
  Caring: CARING,
  Custom: CUSTOM,
};

export function personalityRules(p: Personality | string): string {
  return RULES[p] || FRIENDLY;
}
