/**
 * 🔒 Dec 27 2026 17:30 (test on the owner's laptop: "ক্যালকুলেটর খুলে ১২৫ গুণ ৪৮" → the button "One" was seen, but pressing it by name failed twice and
 * she gave up). When pressing by NAME fails and exactly that name stands in the list just read, the same thing is clicked by its place at once.
 * Asking before Send / Delete / Pay stays where it was: ROSE for Windows checks every click itself. Own file; pcAgent.ts calls it.
 */
type E = { i: number; type: string; name: string };
export function placeOf(els: E[], name: string): number | null {
  const n = name.trim().toLowerCase();
  if (!n) return null;
  const hit = els.filter((e) => e.name.trim().toLowerCase() === n && !/^(window|text|document|pane|group)$/i.test(e.type));
  return hit.length === 1 ? hit[0].i : null;
}
/** a question about what is on the PC (which, how many, newest …), not an order to save or write */
export const asksFact = (t: string): boolean => /কোনটা|কোনগুলো|কয়টা|কয়টা|কতগুলো|কতটা|কত\s|কী কী|কি কি|আছে কি|which|how many|newest|latest|what/i.test(t) && !/সেভ|save|লিখে|লেখো|লিখ|write|মোছ|ডিলিট|delete/i.test(t);
export const CALC_WAY = `
- Calculator: never press the digits one by one. {"do":"key","keys":"{ESC}"} once, then {"do":"type","i":-1,"text":"125*48="} (whole sum, English digits, * / + -), then read the Display name in the list and say the result with {"do":"done","say":"..."}.
- list_folder gives NAMES only, in A-Z order: no dates, no sizes. The last name is NOT the newest. For newest / oldest / biggest / "আজকের ফাইল": open that folder with open_path (File Explorer), LOOK at the "Date modified" / "Size" column or the groups "Today", "Yesterday", and answer only from what you see there. Not visible → say honestly that the dates cannot be seen. Never guess a file.`;
