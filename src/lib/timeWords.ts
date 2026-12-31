/**
 * 🔒 FROM WHEN DOES HE MEAN (owner MD YOUSUF KHAN, Dec 31 2026 13:39: "কালকে 12:00 টা থেকে আজকে 1:39 এই পর্যন্ত কয়জনে মেসেজ দিয়েছে"). The lists knew whole days only, so
 * she counted from midnight (8) although he had said yesterday 12 o'clock (23). Now a clock time in his question is worked out here, and the lists take from_time.
 * "কাল রাত ১২টা" = the night between yesterday and today = today 00:00. "কাল ১২টা" without রাত / দুপুর can be both → both are counted and told. Own file.
 */
const num = (t: string) => Number(t.replace(/[০-৯]/g, (c) => String('০১২৩৪৫৬৭৮৯'.indexOf(c))));
const dayOf = (ms: number) => new Date(ms + 6 * 36e5).toISOString().slice(0, 10);
export function timeNote(q: string, now = Date.now()): string {
  const m = /(গতকাল|কালকে|কাল|গতকালকে|আজকে|আজ|পরশু)(?:কে)?\s*(রাত|দুপুর|সকাল|বিকাল|বিকেল|সন্ধ্যা|ভোর)?\s*([0-9০-৯]{1,2})(?:[:.]([0-9০-৯]{2}))?\s*টা[^।?\n]{0,6}\s*(থেকে|পর|হতে)/.exec(q.normalize('NFC'));
  if (!m) return '';
  const back = /পরশু/.test(m[1]) ? 2 : /আজ/.test(m[1]) ? 0 : 1, part = m[2] || ''; let h = num(m[3]); const min = m[4] ? num(m[4]) : 0;
  if (h > 23 || min > 59) return '';
  const at = (d: number, hh: number) => `from_day=${dayOf(now - d * 864e5)} from_time=${String(hh).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  if (h === 12 && part === 'রাত') return `TIME HE MEANS: "${m[0]}" = the night before the next day: ${at(back - 1 < 0 ? 0 : back - 1, 0)}, until now.`;
  if (h === 12 && !part && back > 0) return `TIME HE MEANS: "${m[0]}" can be noon or midnight. Ask the list BOTH ways in one go: (1) noon: ${at(back, 12)}; (2) midnight: ${at(back - 1, 0)}. Tell both in one breath, noon first: "কাল দুপুর ১২টা থেকে … জন, আর রাত ১২টা থেকে … জন".`;
  if (/দুপুর|বিকাল|বিকেল|সন্ধ্যা/.test(part) && h < 12 || part === 'রাত' && h >= 6 && h < 12) h += 12;
  else if (part === 'রাত' && h < 6) return `TIME HE MEANS: "${m[0]}" = ${at(Math.max(0, back - 1), h)}, until now.`;
  return `TIME HE MEANS: "${m[0]}" = ${at(back, h)}, until now. Give the list this from_time.`;
}
