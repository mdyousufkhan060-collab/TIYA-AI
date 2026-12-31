/**
 * 🔒 Dec 30 2026 15:10 (owner MD YOUSUF KHAN, picture of the neon home): "পার্সোনাল এবং স্টুডেন্ট যারা ব্যবহার করবে তারা এরকম ভাবে থাকতে পারবে, অন্য চেঞ্জ হবে না …
 * পার্সোনাল এবং স্টুডেন্টের ভিতর আমাদের অন্যগুলো চলে আসছে, এগুলো ঠিক করো". Personal and Student users have ROSE alone:
 * - always the neon home (phone and PC), no coloured look, no entry scenes;
 * - no MIRA / ARIN / ZAYAN / NAIRA, no customers' inbox, shop, bill, ads or PC tool in her hands, no team cards on the PC;
 * - TEAM opens ROSE's own page (her name, voice, ways) instead of our own work list.
 * Business users, shop owners, shop staff and the admin: nothing changes. App.tsx says who is signed in. Own file, no imports.
 */
const KEY = 'rose_only';
let now: boolean | null = null;
/** App: true = Personal or Student without a shop, false = everybody else, null = not known yet (the last answer of this device stays) */
export function setOnlyRose(v: boolean | null): void {
  if (v === null || v === now) return;
  const was = onlyRose(); now = v;
  try { if (v) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch { /* blocked storage */ }
  if (was !== v && typeof window !== 'undefined') window.setTimeout(() => window.dispatchEvent(new CustomEvent('rose-look', { detail: {} })), 0);
}
export function onlyRose(): boolean {
  if (now !== null) return now;
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}
const OUR_TOOLS = new Set(['shop_control', 'make_bill', 'business_look', 'customer_inbox', 'switch_speaker', 'change_look', 'ads_report', 'manage_ads', 'pc_control', 'pc_task']);
/** the tools she gets: for Personal / Student without the business ones */
export function myTools<T extends { name?: unknown }>(list: T[]): T[] { return onlyRose() ? list.filter((t) => !OUR_TOOLS.has(String(t?.name || ''))) : list; }
/** pages of a business that never open for them, also not by voice */
const OUR_PAGES = new Set(['team', 'team_ideas', 'needs_you', 'team_scores', 'page_inbox', 'biz_inbox', 'biz_ai', 'biz_dashboard', 'fb_ads', 'shop_analytics', 'visitors', 'customer_check', 'couriers', 'channels', 'orders', 'customers', 'products', 'expenses', 'faqs', 'discounts', 'approvals', 'biz_profile', 'grp_biz', 'grp_business', 'rose_info', 'biz_guide']);
export const ourPage = (sub: string | null | undefined): boolean => onlyRose() && OUR_PAGES.has(String(sub || ''));
/** last words of her instructions for them */
export const ONLY_ROSE_RULE = `\n\nTHIS USER HAS ROSE ALONE (beats everything above about a team): you are the one and only helper here. There is no MIRA, ARIN, ZAYAN, NAIRA or any other member for this user: never name them, never offer to call or send anybody, never say "আমার টিম". No shop, customers' inbox, orders, ads or bills here. Asked about a business: say in one line that ROSE Business is a separate plan. Asked to change your colour or look: say kindly that this look stays.\n`;
