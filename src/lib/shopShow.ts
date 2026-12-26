/**
 * 🔒 SHOP SHOWCASE (owner MD YOUSUF KHAN, Dec 10 2026 17:10 + 19:36 "এগুলো শেষ করো"): "আমাদের দোকানগুলো দেখাও" → our 13
 * demo shops float in one by one on a big card (real photo, name, kind), the one talking says a line about each;
 * "পরেরটা / আগেরটা / ফ্যাশনেরটা দেখাও" moves, "ভিজিট করো" opens that shop's site, "এই ডিজাইনটা নেব" opens /start,
 * "বন্ধ করো" closes. The AI decides by meaning (show_shops tool), not by word lists. Phone and PC alike. Own file.
 */
export type Shop = { key: string; icon: string; name: string; kind: string; kindBn: string; photo: string; url: string };
const U = (p: string) => (p.startsWith('http') ? p : `https://images.unsplash.com/${p}?auto=format&fit=crop&q=70&w=900`);
const S = (key: string, icon: string, name: string, kind: string, kindBn: string, photo: string, url?: string): Shop =>
  ({ key, icon, name, kind, kindBn, photo: U(photo), url: url || `https://www.myrosebd.com/demos/store.html?s=${key}` });
export const SHOPS: Shop[] = [
  S('foodbazaar', '🍔', 'Khabarwala', 'Food', 'খাবার', 'photo-1568901346375-23c9450c58cd'),
  S('fashionhub', '👕', 'Poshakmela', 'Fashion', 'পোশাক', 'photo-1713621181744-44c07e82f088'),
  S('sotadari', '🛒', 'Bazarjhuri', 'Grocery', 'বাজার / গ্রোসারি', 'photo-1488459716781-31db52582fe9'),
  S('shopshotoi', '🛍️', 'Shobponno', 'Market', 'সব কিছুর মার্কেটপ্লেস', 'photo-1788458131906-d0878ba5fa4d'),
  S('homenest', '🛋️', 'Furniturebari', 'Furniture', 'ফার্নিচার', 'photo-1583847268964-b28dc8f51f92'),
  S('medicare', '💊', 'Oshudhghor', 'Pharmacy', 'ফার্মেসি', 'photo-1607874963930-2edecc67a25a'),
  S('thalabati', '🍽️', 'Thalabati', 'Cups, plates & jars', 'কাপ, প্লেট, মাটির জিনিস', 'photo-1551051828-9ef7b1303a05'),
  S('glowbeauty', '💄', 'Beautymela', 'Beauty', 'বিউটি ও কসমেটিকস', 'photo-1596462502278-27bfdc403348'),
  S('gadgetzone', '📱', 'Mobilebari', 'Electronics', 'গ্যাজেট', 'photo-1783890848515-c0dc28b25ef2'),
  S('noorislamic', '🕌', 'Islamic Shombhar', 'Islamic', 'ইসলামিক পণ্য', 'photo-1587617425953-9075d28b8c46'),
  S('boighor', '📚', 'Boibari', 'Books', 'বই', 'photo-1495446815901-a7297e633e8d'),
  S('cakehouse', '🎂', 'Cakebari', 'Cake & Gifts', 'কেক ও গিফট', 'photo-1606983340126-99ab4feaa64a'),
  S('dapperclub', '⌚', 'Ghorighor', 'Watches & Accessories', 'ঘড়ি, চশমা ও মানিব্যাগ', 'photo-1524805444758-089113d48a6d'),
  S('bytebuild', '🖥️', 'Computerhaat', 'Computer Parts', 'কম্পিউটার পার্টস ও মনিটর', 'photo-1587302912306-cf1ed9c33146'),
  S('powertech', '⚡', 'Machinehaat', 'Industrial', 'ইনভার্টার, PLC ও কারখানার যন্ত্রাংশ', 'photo-1636986056375-184676d8ca14'),
  S('tour', '✈️', 'Tourbondhu', 'Tours & Travel', 'ট্যুর ও ট্রাভেল', 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/coxsbazar.jpg', 'https://www.myrosebd.com/demos/tour.html'),
];

let at: number | null = null;
export const shopNow = () => at;
export function setShop(i: number | null) {
  at = i === null ? null : ((i % SHOPS.length) + SHOPS.length) % SHOPS.length;
  try { window.dispatchEvent(new CustomEvent('rose-shop-show', { detail: { i: at } })); } catch { /* ignore */ }
}
export function openShopUrl(url: string) {
  try { window.open(url, '_blank', 'noopener'); } catch { /* ignore */ }
}

function find(name: string): number {
  const n = String(name || '').toLowerCase();
  if (!n) return -1;
  return SHOPS.findIndex((s) => [s.key, s.name, s.kind, s.kindBn].some((x) => x.toLowerCase().includes(n) || n.includes(x.toLowerCase())));
}
const line = (s: Shop, i: number) => `${i + 1}/${SHOPS.length}: ${s.name} — ${s.kindBn} (${s.kind}) demo shop, live at ${s.url}`;

export function buildShowShopsTool(): Record<string, unknown> {
  return {
    name: 'show_shops',
    description: 'Shows OUR ready demo shops (13 website designs on myrosebd.com) on his screen as big floating cards, one at a time. Use it whenever he (or a customer) wants to see our shops / websites / designs, wants the next or previous one, a certain kind ("ফ্যাশনেরটা", "কেকের দোকান"), to visit / open the shown shop\'s site, to take this design for their own shop, or to close the show. Understand the meaning in any wording. After each call say one or two warm spoken lines about the shop on screen (what it sells, that orders, courier and admin are ready) and ask if he wants the next one.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: { type: 'STRING', enum: ['start', 'next', 'prev', 'goto', 'visit', 'use_design', 'close'], description: 'start = show the first; goto = the one named; visit = open the shown shop site; use_design = open the page to start their own shop with this design' },
        name: { type: 'STRING', description: 'for goto: the shop name or kind, e.g. "fashion", "কেক", "boighor"' },
      },
      required: ['action'],
    },
  };
}

export function runShowShops(args: any): Record<string, unknown> {
  const a = String(args?.action || 'start');
  if (a === 'close') { setShop(null); return { ok: true, instruction: 'The shops show is closed. Say one short line.' }; }
  if (a === 'visit' || a === 'use_design') {
    const i = at ?? 0;
    const s = SHOPS[i];
    openShopUrl(a === 'visit' ? s.url : `https://www.myrosebd.com/start?d=${s.key}`);
    return { ok: true, opened: a === 'visit' ? s.url : 'start page with this design', instruction: a === 'visit' ? `${s.name}'s site is opening now. Say so in one line.` : `The page to start his own shop with the ${s.name} design is opening (15 days free). Say so in one line.` };
  }
  let i = at ?? -1;
  if (a === 'start') i = 0;
  else if (a === 'next') i = i + 1;
  else if (a === 'prev') i = i - 1;
  else if (a === 'goto') { const f = find(args?.name); if (f < 0) return { ok: false, instruction: `No demo shop like "${args?.name}". Our shops: ${SHOPS.map((s) => s.name + ' (' + s.kindBn + ')').join(', ')}. Ask which one.` }; i = f; }
  setShop(i);
  const n = at ?? 0;
  return { ok: true, showing: line(SHOPS[n], n), instruction: 'It is on his screen now. Say one or two warm lines about it, then ask if he wants the next one or to visit it.' };
}
