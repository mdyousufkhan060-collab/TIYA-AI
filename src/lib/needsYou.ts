/**
 * 🔒 Team › NEEDS YOU (owner OK Dec 30 2026 21:20). One card for one person or one ad.
 * - people: database needs_you() / needs_you_set(). YES / NO = MIRA writes the answer to the customer (as before in INBOX); DONE = nobody is written to.
 * - ads: ARIN's advice from ads-care "review". An ad changes only after the exact question ("ask") and his CONFIRM ("do"); the server holds the same rule.
 * LATER and an ad's NO only hide the card on this device. Own file, no screen here.
 */
import { supabase } from './supabase';
import { teamMark } from './teamMark';

export type Person = { k: string; name: string | null; ch: string | null; said: string | null; note: string | null; kind: string | null; pct: number | null; at: string; n: number; ord: boolean; num: string | null };
export type AdCard = { ad_id: string; name: string; say: string; do: 'pause' | 'budget'; budget?: number };

const HELP = /কল|ফোন|সাহায্য|সহযোগিতা|সাজা|দেখি|বুঝি|সেট\s?আপ|যোগাযোগ|নম্বর|কথা বলতে|\bcall|help|phone|contact|set\s?up/i;
/** call = he waits for a person · yesno = a real question that MIRA answers after his word */
export function cardKind(p: Pick<Person, 'kind' | 'num' | 'note' | 'ord'>): 'call' | 'yesno' {
  if (p.ord || (p.kind && p.kind !== 'other')) return 'yesno';
  return p.num || HELP.test(String(p.note || '').normalize('NFC')) ? 'call' : 'yesno';
}
type Review = { ad_id: string; name: string; advice: string; new_budget?: number; say: string };
/** only what can be done with one yes */
export const adCards = (ads: Review[]): AdCard[] => ads.flatMap((a): AdCard[] => (a.advice === 'stop' ? [{ ad_id: a.ad_id, name: a.name, say: a.say, do: 'pause' }]
  : (a.advice === 'lower' || a.advice === 'raise') && Number(a.new_budget) > 0 ? [{ ad_id: a.ad_id, name: a.name, say: a.say, do: 'budget', budget: a.new_budget }] : []));

export async function loadPeople(): Promise<Person[] | null> {
  const { data, error } = await supabase.rpc('needs_you');
  return error || !Array.isArray(data) ? null : (data as Person[]);
}
export async function setPerson(k: string, what: 'yes' | 'no' | 'done' | 'undo'): Promise<boolean> {
  const { data, error } = await supabase.rpc('needs_you_set', { p_key: k, p_what: what });
  return !error && Number(data) > 0;
}
const care = async (body: Record<string, unknown>): Promise<Record<string, any>> => { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { data, error } = await supabase.functions.invoke('ads-care', { body });
  if (!error) return data || {};
  try { return await (error as unknown as { context: Response }).context.json(); } catch { return { ok: false, message: 'Facebook-এর সার্ভার উত্তর দেয়নি।' }; }
};
/** no connected Facebook or no advice → no card, no error on the screen */
export async function loadAds(): Promise<AdCard[]> {
  const r = await care({ action: 'review' }).catch(() => ({ ok: false }) as Record<string, any>); // eslint-disable-line @typescript-eslint/no-explicit-any
  return r.ok && Array.isArray(r.ads) ? adCards(r.ads as Review[]) : [];
}
export const askAd = (a: AdCard) => care({ action: 'ask', ad_id: a.ad_id, do: a.do, ...(a.budget ? { budget: a.budget } : {}) });
export async function doAd(id: string): Promise<{ ok: boolean; message: string }> {
  const r = await care({ action: 'do', id, confirm: 'YES' });
  teamMark('arin', Boolean(r.ok), 'অ্যাড বদলানো');
  return { ok: Boolean(r.ok), message: String(r.message || (r.ok ? 'হয়ে গেছে।' : 'হয়নি, একটু পরে আবার চেষ্টা করুন।')) };
}

const HID = 'rose_needs_hidden';
const hid = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(HID) || '{}') as Record<string, number>; } catch { return {}; } };
/** key = person or ad; days = how long */
export function hide(key: string, days: number, now = Date.now()): void {
  const h = Object.fromEntries(Object.entries(hid()).filter(([, t]) => t > now)); h[key] = now + days * 864e5;
  try { localStorage.setItem(HID, JSON.stringify(h)); } catch { /* shown again next time */ }
}
export const hidden = (key: string, now = Date.now()): boolean => (hid()[key] || 0) > now;
