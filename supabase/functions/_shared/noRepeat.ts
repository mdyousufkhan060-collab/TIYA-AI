// LOCKED (owner MD YOUSUF KHAN, Dec 8 2026 16:40, iyabd.com screenshot): the same line must not come again and again in
// one customer chat (e.g. "WhatsApp নম্বরে (…) যোগাযোগ করতে পারেন" under every reply). Used by the website live chat
// (rose-chat) and Messenger (fb-webhook). Own file.

export const NO_REPEAT =
  'Never repeat a sentence you already wrote earlier in this chat. Give the WhatsApp / phone number at most ONCE per chat, and only when it truly helps (they ask for it, or the shop must answer them).';

const norm = (s: string) => s.replace(/[\s‌‍।.!?,:;'"“”()\-–—]+/g, '').toLowerCase();

/** Removes from `reply` every sentence that was already said by ROSE / MIRA, and a second mention of a contact number. */
export function noRepeat(reply: string, earlier: string[], numbers: string[] = []): string {
  const r = String(reply || '').trim();
  if (!r || !earlier.length) return r;
  const old = earlier.join('\n');
  const oldSet = new Set(old.split(/(?<=[।.!?])\s+|\n+/).map(norm).filter((x) => x.length > 8));
  const digits = (s: string) => s.replace(/\D/g, '');
  const oldDigits = digits(old);
  const nums = numbers.map(digits).filter((n) => n.length >= 6 && oldDigits.includes(n));
  const parts = r.split(/(?<=[।.!?])\s+/);
  const kept = parts.filter((p) => {
    if (oldSet.has(norm(p))) return false;
    const d = digits(p);
    if (nums.some((n) => d.includes(n))) return false;
    return true;
  });
  if (kept.length === parts.length) return r; // 🔒 Dec 25 2026: nothing removed → keep the line breaks (easier to read)
  const out = kept.join(' ').trim();
  return out || r; // never send an empty message
}
