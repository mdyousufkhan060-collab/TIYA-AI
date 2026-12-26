/**
 * 🔒 Dec 27 2026 (owner MD YOUSUF KHAN 02:15: "দুইটা রোজ বাদ দাও, একটাই রাখো যেন মোবাইল থেকে পিসিতে কাজ করা যায়"): ONE ROSE.
 * She is the same ROSE on the phone and on the PC: one talk, one memory. There is no other ROSE to ring; whatever he wants on
 * the laptop she does herself from the phone (phonePc.ts → pcRoute.ts → his PC). The old names "ছোট রোজ / বড় রোজ" still work:
 * "বড় রোজকে বলো গান চালাতে" simply means "পিসিতে গান চালাও". Replaces twoRoses.ts, roseCall.ts, RoseCallIn.tsx, RoseCallOut.tsx.
 * Own file; App.tsx, clientApi.ts, pcRoute.ts, freshAsk.ts and prompts.ts only call it.
 */
export type RoseSide = 'phone' | 'pc';

export function roseSide(): RoseSide {
  try {
    if ((window as unknown as { TiyaNative?: unknown }).TiyaNative) return 'phone';
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'phone' : 'pc';
  } catch { return 'pc'; }
}

/** what is written to the cloud (never empty: an empty source made the whole save fail). The side is only a note of where it was said. */
export const cloudSource = (s: string | null | undefined): string => `${s === 'voice' ? 'voice' : 'chat'}:${roseSide()}`;
export const localSource = (s: string | null | undefined): 'voice' | 'chat' => (String(s || '').startsWith('voice') ? 'voice' : 'chat');

const RO = '(?:রোজা|রোজ|রোস|রস|rose|roz)';
const BO = '(?:ব(?:ড়|ড\\u09BC|র)ো?|ল্যাপটপের|পিসির|কম্পিউটারের|boro|big)';
const END = '(?![\\u0980-\\u09FFa-z])';
const N = (x: string) => x.normalize('NFC');
const BIG = new RegExp(`(?:^|\\s)${BO}\\s*${RO}(?:কে|ke|র কাছে)?${END}[\\s,।]*`, 'i');
const SMALL = new RegExp(`(?:^|\\s)(?:ছোটো?|choto|small)\\s*${RO}(?:কে|ke)?${END}[\\s,।]*`, 'i');
const RING = new RegExp(N(/^(?:একটা\s*|একটু\s*)?(?:ফোন|কল|call|phone)\s*(?:দিয়ে|দিয়ে|করে|দাও|দে|দেও|করো|কর|লাগাও|dao|koro)?(?:\s*(?:দিয়ে|দিয়ে|করে))?[\s,।.]*/.source), 'i');
const TELL = /^(?:বলো|বল|বলে দাও|জানাও|bolo)(?![\u0980-\u09FF])[\s,:।]*/i;
export const PC_WORDS = /পিসি|কম্পিউটার|ল্যাপটপ|(?<![a-z])pc(?![a-z])|computer|laptop/i;

/** "বড় রোজকে বলো গান চালাতে" → "পিসিতে গান চালাতে"; '' = he only called the old name; other sentences come back as they are */
export function plainAsk(text: string): string {
  const t = String(text || '').normalize('NFC').trim();
  if (BIG.test(t)) {
    const rest = t.replace(BIG, ' ').trim().replace(/^(?:(?:এই|ও|ওই|আচ্ছা|রোজ|তুমি|আমি|একটা তুমি)[\s,।]+)+/i, '').replace(RING, '').replace(RING, '').replace(TELL, '').trim();
    if (!rest || /^[।.!?,\s]*$/.test(rest)) return '';
    if (/^(?:আমার|তোমার) সাথে (?:একটু )?কথা/.test(rest)) return '';
    return PC_WORDS.test(rest) ? rest : `পিসিতে ${rest}`;
  }
  if (SMALL.test(t)) return t.replace(SMALL, ' ').trim();
  return t;
}

export function oneRoseRule(side: RoseSide = roseSide()): string {
  return `ONE ROSE: you are the one and only ROSE, on his phone and on his PC / laptop. It is one talk with one memory: what he told you on the other device you know too. Right now he talks with you on the ${side === 'phone' ? 'PHONE' : 'PC'}. There is no second ROSE: if he says "বড় রোজ" or "ছোট রোজ", he means you. Never say you will ring or ask another ROSE.${side === 'phone' ? ' FROM THE PHONE YOU RUN HIS WHOLE PC: when he names the laptop / PC / computer ("ল্যাপটপে গান চালাও", "পিসিতে Chrome খোলো", "পিসির চার্জ কত", "এক ঘণ্টা পরে পিসি বন্ধ করো") call pc_task at once with his whole wish in clear words, never a phone tool. If he just asked for something on the PC and goes on ("এবার থামাও", "পরেরটা দাও", "আওয়াজ কমাও"), it is still the PC. Without a PC word and with no PC job just before, it is the phone.' : ''}`;
}
