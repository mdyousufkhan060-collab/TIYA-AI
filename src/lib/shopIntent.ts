/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 3 2026 8:19 PM — his PC test): typed shop questions and "open my shop's … page"
 * work every time, without waiting for the AI to pick a tool.
 *  - detectShopAsk: "গত ৭ দিনে কত বিক্রি", "নতুন অর্ডারগুলো দেখাও", "কোন অর্ডার ডেলিভারি হয়নি" → shop_control args
 *  - detectStoreOpen: "অর্ডার পেজ খোলো", "Order Shield খোলো", "প্ল্যান কিনতে চাই, পেজটা খোলো" → shop admin tab
 *  - shopPlainLine: a plain Bengali line from the shop result when the AI gives no words
 * "কীভাবে / কোথায়" questions are never opened (ROSE answers them in words).
 * Own file; clientApi.ts uses it.
 */
const toAscii = (s: string) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
import { shortReport } from './adminOrderAsk'; // 🔒 Dec 30 2026
/** 🔒 Dec 30 2026 (typed test on his laptop: "সেল না হলে কী হবে?" was taken for "show the sales" and got only "ঠিক আছে।"): a what-if is a question to talk about, not a report */
const WHAT_IF = /না হলে|নাহলে|হলে কী|হলে কি|যদি|কী হবে|কি হবে|বাড়াব|বাড়াব|বাড়ানো|বাড়ানো|উপায়|উপায়|what if/i;
const HOW = /(কীভাবে|কিভাবে|কি ভাবে|কোথায়|কোথায়|কেন|how|where|why)/i;

export function detectShopAsk(raw: string): Record<string, unknown> | null {
  const t = toAscii(raw.toLowerCase());
  if (HOW.test(t) || WHAT_IF.test(raw)) return null;
  if (/রিসার্চ|গবেষণা|research|নিয়ম|নিয়ম|আইন|ভ্যাট|ট্যাক্স|বাংলাদেশে/.test(t)) return null; // 🔒 Dec 28 2026 (test): a question about the world, not about his shop
  if (/(করো|করে দাও|কর\b|বানাও|বদলাও|কনফার্ম|confirm)/.test(t)) return null; // changes go through the AI (asks YES first)
  const shopWord = /(দোকান|ওয়েবসাইট|ওয়েবসাইট|শপ|shop|website|অর্ডার|order|বিক্রি|সেল|sale|হিসাব|স্টক)/.test(t);
  if (!shopWord) return null;
  // Dec 6 2026 12:48: products / best sellers
  if (/(পণ্য|প্রোডাক্ট|product|আইটেম|item)/.test(t) && /(কয়টা|কয়টা|কতগুলো|কত|সবচেয়ে বেশি|সবচেয়ে বেশি|বেশি বিক্রি|বেস্ট|best|টপ|top|স্টক শেষ|স্টক নেই)/.test(t)) return { action: 'products' };
  // list of orders by status
  if (/অর্ডার|order/.test(t) && /(দেখাও|দেখা|লিস্ট|list|কোনগুলো|কোন গুলো|কোনটা|কোন অর্ডার|কারা|গুলো)/.test(t)) {
    let status = 'new';
    if (/(ডেলিভারি হয়নি|ডেলিভারি হয়নি|ডেলিভারি হয় নি|ডেলিভারি বাকি|পেন্ডিং|pending|এখনো যায়নি|এখনো যায়নি)/.test(t)) status = 'pending';
    else if (/(বাতিল|ক্যানসেল|cancel)/.test(t)) status = 'cancelled';
    else if (/(ফেরত|রিটার্ন|return)/.test(t)) status = 'returned';
    else if (/(ডেলিভারি হয়েছে|ডেলিভারি হয়েছে|ডেলিভারড|delivered)/.test(t)) status = 'delivered';
    else if (/(প্যাক|packed)/.test(t)) status = 'packed';
    else if (/(শিপ|পাঠানো|shipped)/.test(t)) status = 'shipped';
    else if (/(কনফার্মড|confirmed)/.test(t)) status = 'confirmed';
    else if (/(সব|all|সবগুলো)/.test(t) && !/নতুন/.test(t)) status = 'all';
    return { action: 'list_orders', status };
  }
  // numbers: sales / orders / account
  if (/(বিক্রি|সেল|sale|হিসাব|কয়টা অর্ডার|কয়টা অর্ডার|কতগুলো অর্ডার|অর্ডার কয়টা|অর্ডার কয়টা|কত অর্ডার|কত টাকা|স্টক কেমন|সারাংশ|summary)/.test(t)) {
    let days = 1;
    if (/(90|নব্বই|৩ মাস|3 মাস|তিন মাস)/.test(t)) days = 90;
    else if (/(30|ত্রিশ|মাসে|এই মাস|গত মাস|১ মাস|এক মাস|month)/.test(t)) days = 30;
    else if (/(\b7\b|7 দিন|সাত|সপ্তাহ|week)/.test(t)) days = 7;
    return { action: 'summary', days };
  }
  return null;
}

const TABS: Array<[RegExp, string, string]> = [
  [/(order shield|অর্ডার শিল্ড|শিল্ড|ভুয়া অর্ডার)/i, 'shield', 'Order Shield'],
  [/(ইনভয়েস|ইনভয়েস|স্টিকার|invoice|sticker|প্রিন্ট)/i, 'print', 'Invoice & Sticker'],
  [/(অর্ডার|order)/i, 'orders', 'Orders'],
  [/(প্রোডাক্ট|পণ্য|product)/i, 'products', 'Products'],
  [/(ক্যাটাগরি|ক্যাটেগরি|category)/i, 'categories', 'Categories'],
  [/(কাস্টমার|গ্রাহক|customer)/i, 'customers', 'Customers'],
  [/(প্ল্যান|প্লান|plan|পেমেন্ট করব|রিনিউ)/i, 'plan', 'Plan & Payment'],
  [/(স্টাফ|staff)/i, 'staff', 'Staff'],
  [/(ডোমেইন|ডোমেন|domain)/i, 'domain', 'Domain'],
  [/(পেমেন্ট|বিকাশ সেট|payment)/i, 'payments', 'Payments'],
  [/(কুরিয়ার|ডেলিভারি চার্জ|courier|delivery)/i, 'delivery', 'Delivery & Courier'],
  [/(রিপোর্ট|লাভ|report)/i, 'reports', 'Reports'],
  [/(অফার|কুপন|offer|coupon)/i, 'offers', 'Offers & Coupons'],
  [/(রিভিউ|review)/i, 'reviews', 'Reviews'],
  [/(\bseo\b|এসইও)/i, 'seo', 'SEO'],
  [/(পিক্সেল|ট্র্যাকিং|pixel|tracking)/i, 'pixels', 'Tracking & Pixels'],
  [/(ভিজিটর|visitor)/i, 'visitors', 'Visitors'],
  [/(অটো.?পাইলট|auto.?pilot)/i, 'autopilot', 'Auto-pilot'],
  [/(ব্যানার|banner)/i, 'banners', 'Banners'],
  [/(ডিজাইন|homepage|design)/i, 'design', 'Design & Colour'],
  [/(লাইভ চ্যাট|live chat)/i, 'chat', 'Live Chat'],
  [/(ড্যাশবোর্ড|dashboard)/i, 'dashboard', 'Dashboard'],
];
export const STORE_TABS = TABS.map((x) => x[1]);

export function detectStoreOpen(raw: string): { tab: string; label: string } | null {
  const t = raw.toLowerCase();
  if (HOW.test(t)) return null;
  if (!/(খোলো|খুলো|খুলে দাও|খোল\b|ওপেন|open|নিয়ে যাও|নিয়ে যাও|দেখাও পেজ|পেজে যাও|পেজটা)/.test(t)) return null;
  if (/(ফেসবুক|ইউটিউব|youtube|facebook|হোয়াটসঅ্যাপ|whatsapp|ইনস্টাগ্রাম|ক্রোম|chrome|গুগল)/.test(t)) return null; // phone / PC apps
  for (const [re, tab, label] of TABS) if (re.test(t)) {
    // words that also name ROSE pages need a shop word with them
    if (['chat', 'dashboard', 'design', 'banners', 'reports', 'customers', 'orders', 'products', 'plan'].includes(tab) && !/(দোকান|ওয়েবসাইট|ওয়েবসাইট|শপ|shop|website|সাইট)/.test(t) && !/(অর্ডার পেজ|প্ল্যান কিন|প্ল্যান নিত|প্লান কিন)/.test(t) && tab !== 'orders') continue;
    return { tab, label };
  }
  return null;
}

// Dec 8 2026 13:00 (owner): customer check in plain Bangla (check_customer, and the check before CONFIRM)
function checkLine(c: Record<string, unknown>): string {
  const bn = (x: unknown) => String(x).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  const v = String(c.verdict || '');
  if (v === 'NEW') return 'এই নাম্বারে আগে কোনো পার্সেলের রেকর্ড নেই (নতুন কাস্টমার)।';
  const say = v === 'SAFE' ? 'পাঠাতে পারেন' : v === 'CAREFUL' ? 'ফোন করে নিশ্চিত হয়ে পাঠান' : 'অগ্রিম ছাড়া পাঠাবেন না';
  const extra = `${c.blocked_here ? ' আপনার দোকানে নাম্বারটা ব্লক করা।' : ''}${c.reported_by_other_shop ? ' অন্য দোকান রিপোর্ট করেছে।' : ''}`;
  return `ডেলিভারি ${bn(c.delivered)}টা, ফেরত ${bn(c.returned)}টা — সফলতা ${bn(c.success_pct)}% (${v}), ${say}।${extra}`;
}

export function shopPlainLine(r: Record<string, unknown>): string {
  if (r && r.customer_check && typeof r.customer_check === 'object') return `${checkLine(r.customer_check as Record<string, unknown>)} অর্ডারটা কনফার্ম করব?`;
  if (r && r.ok !== false && r.verdict !== undefined) return checkLine(r);
  if (!r || r.ok === false) return String(r?.instruction || 'দুঃখিত, দোকানের তথ্য আনা গেল না।').replace(/^Say /, '');
  if (Array.isArray(r.report_lines) && r.report_lines.length) return shortReport(r.report_lines as string[]); // the main admin: every shop
  if (r.products !== undefined) {
    const bn = (x: unknown) => String(x).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
    const top = Array.isArray(r.top_30_days) && (r.top_30_days as string[]).length ? ` গত ৩০ দিনে সবচেয়ে বেশি বিক্রি: ${bn((r.top_30_days as string[]).join(', '))}।` : ' গত ৩০ দিনে কোনো বিক্রি হয়নি।';
    const out = Array.isArray(r.out_of_stock) && (r.out_of_stock as string[]).length ? ` স্টক শেষ: ${(r.out_of_stock as string[]).join(', ')}।` : '';
    return `${r.shop ? `${r.shop}: ` : ''}দোকানে ${bn(r.products)}টা পণ্য চালু আছে${Number(r.hidden) ? ` (${bn(r.hidden)}টা লুকানো)` : ''}।${top}${out}`;
  }
  if (Array.isArray(r.orders)) return (r.orders as string[]).length ? `অর্ডারগুলো:\n${(r.orders as string[]).join('\n')}` : 'এই ধরনের কোনো অর্ডার নেই।';
  if (r.sales !== undefined) {
    const bn = (x: unknown) => String(x).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
    const when = r.period === 'today' ? 'আজ' : `গত ${bn(String(r.period).replace(/\D/g, ''))} দিনে`;
    const low = Array.isArray(r.low_stock) && (r.low_stock as string[]).length ? ` স্টক কম: ${(r.low_stock as string[]).join(', ')}।` : '';
    return `${r.shop ? `${r.shop}: ` : ''}${when} ${bn(r.orders)}টা অর্ডার, বিক্রি ${bn(r.sales)}। নতুন অর্ডার অপেক্ষায় ${bn(r.new_orders_waiting)}টা।${low} ওয়েবসাইট ${r.website === 'on' ? 'চালু' : 'বন্ধ'}।`;
  }
  return r.done ? 'হয়ে গেছে।' : 'ঠিক আছে।';
}
