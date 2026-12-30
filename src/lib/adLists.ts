/**
 * 🔒 Dec 30 2026 (owner 17:46): ARIN'S TWO LISTS by voice or chat (manage_ads action "lists"). The server (ads-care) makes what is missing in the person's own ad account
 * from his own Pixel and says how many people are in. Free, no ad is touched, so no question is needed. Own file.
 */
type Rec = Record<string, unknown>;
type L = { shop: string; kind: 'looked' | 'cancelled'; ok: boolean; people: number | null; made: boolean; problem?: string; link?: string };
const bn = (x: unknown) => String(x).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
export function listsLine(ls: L[]): string {
  const one = (x: L) => `${x.shop} · ${x.kind === 'looked' ? 'দেখেছে, কেনেনি' : 'বাতিল বা ফেরত দিয়েছে'}: ${!x.ok ? (x.link ? `বানানো যায়নি। Meta-র একটা শর্তে আপনার নিজের রাজি হওয়া লাগবে: ${x.link}` : `বানানো যায়নি। Facebook বলেছে: ${x.problem || ''}`) : x.made ? 'বানিয়েছি, Meta এখন মানুষ গুনছে।' : x.people ? `আছে, কমপক্ষে ${bn(x.people)} জন।` : 'আছে, এখনো মানুষ খুব কম।'}`;
  return `${ls.map(one).join('\n')}\nকোনো অ্যাড বদলাইনি, খরচও নেই।`;
}
export async function runAdLists(call: (fn: string, body: Rec) => Promise<any>): Promise<Rec> {
  const r = await call('ads-care', { action: 'lists' });
  if (!r?.ok) return { ok: false, result: r?.message || 'এখন করা গেল না।', instruction: 'Say this honestly in one or two short Bengali lines.' };
  return { ok: true, result: listsLine(r.lists as L[]), instruction: 'Say it in short, warm spoken Bangla; never read a link aloud, say it is in the chat.' };
}
