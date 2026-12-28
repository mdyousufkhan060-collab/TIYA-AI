/**
 * 🔒 Dec 28 2026 (owner MD YOUSUF KHAN 08:30: "কালকে রাতে ওকে একটা টাইম সেট করতে বলছিলাম … একই কথা কতবার বলছে আমাকে"). ONE REMINDER, SAID ONCE. Own file.
 * His log of Dec 27 23:41 (PC): one wish "কাল সকাল ১০টায় মনে করিয়ে দিও, আমার একটা কাজ আছে" → "ঠিক আছে", "ঠিক আছে … মনে করিয়ে দেব", saved, then
 * "দুঃখিত, ঠিক বুঝিনি" (the saved answer was read as unclear words), then the same reminder saved a second time from another sentence.
 *  - the same thing for the same time is kept one time only          - after saving she says it once, and nothing when she already said it
 *  - the spoken time is the way people say it (কাল সকাল ১০টায়)      - at the time she says his own words, once
 */
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const FILL = new Set(['আমার', 'আমাকে', 'আমি', 'একটা', 'একটু', 'টা', 'কথা', 'মনে', 'করিয়ে', 'করে', 'দিও', 'দিবে', 'দেবে', 'দিতে', 'হবে', 'আছে', 'the', 'a', 'my', 'me', 'to']);
const words = (s: string) => String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter((w) => w && !FILL.has(w));

/** "কাজ আছে" and "আমার একটা কাজ আছে" are one thing; "ওষুধ" and "মিটিং" at the same time are two */
export function sameThing(a: string, b: string): boolean {
  const x = words(a), y = words(b);
  if (!x.length || !y.length) return x.length === y.length;
  const [s, l] = x.length <= y.length ? [x, y] : [y, x];
  return s.every((w) => l.includes(w));
}
type Row = { id: string; title: string; remind_at: string | null };
/** the row already kept for this thing at this time (90 s), if there is one */
export const alreadyKept = (rows: Row[], title: string, at: Date): Row | undefined =>
  rows.find((r) => r.remind_at && Math.abs(new Date(r.remind_at).getTime() - at.getTime()) <= 90000 && sameThing(r.title, title));

const DAY = 864e5;
const ymd = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
/** আজ বিকেল ৪টায় · কাল সকাল ১০টায় · ৩ জানুয়ারি রাত ৯টা ৩০ মিনিটে */
export function niceWhen(d: Date, now = new Date()): string {
  const [h, m] = d.toLocaleTimeString('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit' }).split(':').map(Number);
  const part = h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকেল' : h < 20 ? 'সন্ধ্যা' : 'রাত';
  const day = ymd(d) === ymd(now) ? 'আজ' : ymd(d) === ymd(new Date(now.getTime() + DAY)) ? 'কাল' : d.toLocaleDateString('bn-BD', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long' });
  return `${day} ${part} ${bn(h % 12 || 12)}টা${m ? ` ${bn(m)} মিনিটে` : 'য়'}`;
}

type Saved = Record<string, unknown>;
/** turn voice: the one line she says after saving (no second AI round, so nothing can be misread) */
export function savedLine(r: Saved): string {
  if (!r.saved) return 'এটা এখন রাখতে পারলাম না, আরেকবার বলবে?';
  if (r.remind_at) return r.already ? `হ্যাঁ, মনে আছে, ${r.remind_at} বলব।` : `ঠিক আছে, ${r.remind_at} মনে করিয়ে দেব।`;
  return /NOTES/.test(String(r.where)) ? 'ঠিক আছে, নোটটা রেখে দিলাম।' : /CONTENT/.test(String(r.where)) ? 'ঠিক আছে, আইডিয়াটা রেখে দিলাম।' : 'ঠিক আছে, কাজটা লিখে রাখলাম।';
}
/** live voice: already told in this turn → the answer is taken in quietly; else she says it once */
export function savedForLive(r: Saved, saidThisTurn: boolean): Saved {
  if (r.saved && saidThisTurn) return { ...r, scheduling: 'SILENT', instruction: 'Saved, and you have already told him. Say nothing more about it.' };
  if (r.saved && r.already) return { ...r, instruction: 'This was already kept from before; nothing new was added. Say nothing about the reminder unless he asked for it just now; answer what he really said.' };
  if (r.saved) return { ...r, instruction: `Kept. Say exactly one short line, once: "${savedLine(r)}" Never add that you did not understand.` };
  return r;
}

const said = new Map<string, number>();
/** at the time: his own words, once ("" = this was said a moment ago, by the same app) */
export function reminderSpeech(body: string, now = Date.now()): string {
  const t = String(body || '').replace(/⏰/g, '').replace(/\s*·\s*শেষ সময়[\s\S]*$/u, '').replace(/[।.\s]+$/, '').trim();
  if (!t) return '';
  for (const [k, at] of said) { if (now - at > 5 * 60000) said.delete(k); else if (sameThing(k, t)) return ''; }
  said.set(t, now);
  return `মনে করিয়ে দিচ্ছি: ${t}।`;
}
