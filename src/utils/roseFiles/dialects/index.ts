import type { DialectFile } from './types';
import { CHATTOGRAM } from './chattogram';
import { NOAKHALI } from './noakhali';
import { SYLHET } from './sylhet';
import { BARISHAL } from './barishal';
import { DHAKA } from './dhaka';
import { RAJSHAHI } from './rajshahi';
import { KHULNA } from './khulna';
import { RANGPUR } from './rangpur';
import { MYMENSINGH } from './mymensingh';
import { CUMILLA } from './cumilla';

/**
 * DIALECTS (owner, Dec 1 2026). LOCKED. Which dialect ROSE speaks NOW: a dialect he asked for by voice
 * ("চট্টগ্রামের ভাষায় বলো", saved by lib/talkStyle.ts) wins, else the one chosen in Settings. "শুদ্ধ ভাষায় বলো" or
 * Standard in Settings = none. Every reply gets the full dialect file (guide), from the first word, and ROSE's fixed
 * spoken lines are changed word by word (dialectize), so she never starts in শুদ্ধ and never slides into another district.
 */
export const DIALECT_FILES: DialectFile[] = [CHATTOGRAM, NOAKHALI, SYLHET, BARISHAL, DHAKA, RAJSHAHI, KHULNA, RANGPUR, MYMENSINGH, CUMILLA];

let settingsDialect = '';
export function setSettingsDialect(language: string, dialectId: string | undefined): void {
  settingsDialect = language === 'Bengali' && dialectId && dialectId !== 'Standard' ? dialectId : '';
}

function spokenLock(): { lang: string } | null {
  try {
    const s = JSON.parse(localStorage.getItem('rose_talk_style') || 'null');
    return s && typeof s.lang === 'string' && s.lang ? s : null;
  } catch {
    return null;
  }
}

/** the dialect file in use now, or null (standard Bangla / another language) */
export function currentDialect(): DialectFile | null {
  const lock = spokenLock();
  if (lock) return DIALECT_FILES.find((d) => lock.lang.includes(d.native)) || null;
  return DIALECT_FILES.find((d) => d.id === settingsDialect) || null;
}

export function dialectGuide(d: DialectFile): string {
  return [
    `DIALECT — ${d.name} (${d.native}). Speak it from the FIRST word of EVERY reply, voice and chat — greetings, short answers, work replies, everything. Never begin in শুদ্ধ বাংলা and never switch to another district's words. Your earlier replies in this chat may be in শুদ্ধ বাংলা or another dialect: those were mistakes, do not copy them.`,
    ...d.guide,
    // Dec 4 2026 23:41 (owner: "ভাষাগুলো সেম সেম লাগে"): a real local speaker, not শুদ্ধ with a few words changed
    'HOW TO SOUND REAL: think the sentence the way a person born there says it, then say it — do NOT take a শুদ্ধ sentence and change one or two words. Apply the SOUND RULES to every word, use the dialect ENDINGS on every verb, and put 2–3 dialect-only words in every sentence. Write the words exactly as spoken (the voice reads the spelling).',
    'Keep it clear and kind, like a loving local person; names of apps, numbers and English words stay as they are.',
  ].join('\n');
}

const EDGE = '\\s,।!?.\'"“”‘’()…:;-';
/** ROSE's fixed lines ("ঠিক আছে ইউসুফ, এখনই করছি…") in the dialect in use; unchanged when there is none */
export function dialectize(line: string): string {
  const d = currentDialect();
  if (!d || !line) return line;
  let out = line;
  // longer words first, so "এখনই" is not caught as "এখন"
  for (const [from, to] of [...d.swaps].sort((a, b) => b[0].length - a[0].length)) {
    out = out.replace(new RegExp(`(^|[${EDGE}])${from}(?=$|[${EDGE}])`, 'g'), `$1${to}`);
  }
  return out;
}
