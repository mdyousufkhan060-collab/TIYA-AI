/**
 * 🔒 Dec 9 2026 17:20 (owner MD YOUSUF KHAN: "শুধু যেটা বলি সেটা বুঝে করো, মুখস্থ ট্যুর না"): the MAP of the shop admin —
 * every bar ROSE can open by its id (data-testid admin-go-{v}), which group (part) it sits in, and what it is for.
 * ROSE's AI reads this map to understand what he wants; the page opens the bar by its id (exact, no pixel guessing).
 * Same for free and paid Gemini keys (text only, tiny). Own file.
 */
export type AdminView = { v: string; part?: string; name: string; what: string };
export const ADMIN_VIEWS: AdminView[] = [
  { v: 'dashboard', name: '01 Dashboard', what: 'today orders, sales, customers, charts / ড্যাশবোর্ড, আজকের হিসাব' },
  { v: 'products', part: 'g_products', name: '2.1 Products', what: 'upload / edit products, price, stock, photos / পণ্য, প্রোডাক্ট' },
  { v: 'categories', part: 'g_products', name: '2.2 Categories', what: 'product categories / ক্যাটাগরি' },
  { v: 'banners', part: 'g_products', name: '2.3 Banners', what: 'all banners: main / home page, category, offer / ব্যানার' },
  { v: 'offers', part: 'g_products', name: '2.4 Offers', what: 'offers, coupons, discount / অফার, কুপন, ছাড়' },
  { v: 'orders', part: 'g_orders', name: '3.1 All orders', what: 'all orders list, today / 7 / 30 days / অর্ডার' },
  { v: 'shield', part: 'g_orders', name: '3.2 Order Shield', what: 'fake order block, risk score / ভুয়া অর্ডার, শিল্ড' },
  { v: 'print', part: 'g_orders', name: '3.3 Print', what: 'invoice & sticker print / প্রিন্ট, ইনভয়েস' },
  { v: 'delivery', part: 'g_orders', name: '3.4 Delivery', what: 'courier Steadfast / Pathao / RedX, delivery charge / কুরিয়ার, ডেলিভারি' },
  { v: 'customers', part: 'g_orders', name: '3.5 Customers', what: 'customer list / কাস্টমার' },
  { v: 'reviews', part: 'g_orders', name: 'Reviews', what: 'customer reviews / রিভিউ' },
  { v: 'payments', part: 'g_orders', name: 'Payments', what: 'bKash / payments / পেমেন্ট, বিকাশ' },
  { v: 'chat', part: 'g_messages', name: '4.1 Live chat', what: 'website live chat / লাইভ চ্যাট' },
  { v: 'inbox', part: 'g_messages', name: '4.2 Inbox', what: 'Facebook / WhatsApp inbox / মেসেজ, ইনবক্স' },
  { v: 'design', part: 'g_website', name: '5.1 Design', what: 'website design, tagline, colours / ডিজাইন' },
  { v: 'domain', part: 'g_website', name: '5.2 Domain', what: 'own domain connect / ডোমেইন' },
  { v: 'seo', part: 'g_website', name: '5.3 SEO', what: 'Google ranking, SEO / গুগল, এসইও' },
  { v: 'landing', part: 'g_website', name: '5.4 Landing pages', what: 'landing page for ads, one or more products / ল্যান্ডিং পেজ' },
  { v: 'reports', name: '01 Dashboard › Money › Full report', what: 'profit, sales reports / রিপোর্ট, লাভ' },
  { v: 'visitors', name: '01 Dashboard › Visitors › Full report', what: 'live visitors / ভিজিটর' },
  { v: 'pixels', name: '06 Tracking & Pixels', what: 'Facebook / TikTok / Google pixel / পিক্সেল' },
  { v: 'autopilot', part: 'g_rose', name: '7.1 Auto-pilot', what: 'ROSE automatic work / অটো-পাইলট' },
  { v: 'askrose', part: 'g_rose', name: '7.2 Ask ROSE', what: 'ask ROSE to change the website design' },
  { v: 'staff', name: '08 Staff', what: 'staff, team, roles / স্টাফ, কর্মী' },
  { v: 'support', name: '09 Support', what: 'help, plans / সাপোর্ট, প্ল্যান' },
];

/** in the admin page itself: open one bar by its id (its group first), back to the top; optional slow scroll */
export async function openAdminView(v: string, scroll = false): Promise<boolean> {
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;
  const view = ADMIN_VIEWS.find((x) => x.v === v);
  if (!view) return false;
  for (let t = 0; t < 20 && !q('[data-testid^="admin-go-"]'); t++) await wait(300);
  if (view.part && !q(`[data-testid="admin-kids-${view.part}"]`)) { q(`[data-testid="admin-part-${view.part}"]`)?.click(); await wait(600); }
  const b = q(`[data-testid="admin-go-${v}"]`);
  if (!b && (v === 'reports' || v === 'visitors')) { window.dispatchEvent(new CustomEvent('rose-store-tab', { detail: v })); await wait(900); return true; } // no bar of its own since Dec 24 2026
  if (!b) return false;
  b.click();
  b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  await wait(900);
  const body = q('.adm-body');
  body?.scrollTo({ top: 0 });
  if (scroll && body) {
    let stop = false;
    const halt = () => { stop = true; };
    ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach((e) => window.addEventListener(e, halt, { once: true, passive: true }));
    for (let k = 0; k < 8 && !stop; k++) {
      if (body.scrollTop + body.clientHeight >= body.scrollHeight - 4) break;
      body.scrollBy({ top: Math.round(body.clientHeight * 0.45), behavior: 'smooth' });
      await wait(1300);
    }
  }
  return true;
}
