import { supabase } from '../../lib/supabase';
import { RANGE_RULE, SHOP_RANGE } from '../../lib/agentBrains/shopRange'; // 🔒 Dec 25 2026

/**
 * ROSE file: OUR SHOPS (everyone). Two lists ROSE keeps apart:
 * 1 OUR DESIGNS: the 16 demo shops on myrosebd.com (these are "our shops / our websites" when people ask).
 * 2 SHOPS USING ROSE: real customers' shops, filled AUTOMATICALLY from the database every 10 minutes (name, what
 *   they sell, link). They belong to those customers: mention them, open one only when asked.
 * LOCKED (owner, Nov 29 2026 8:30 AM). Do not change unless the owner asks.
 */
const DEMOS: Array<[string, string, string]> = [
  ['foodbazaar', 'Khabarwala', 'restaurant food: burger, pizza, fried chicken, biryani, drinks, desserts'],
  ['fashionhub', 'Poshakmela', 'clothes: T-shirts, polo, shirts, hoodies, jeans'],
  ['sotadari', 'Bazarjhuri', 'grocery: vegetables, fruits, daily groceries'],
  ['shopshotoi', 'Shobponno', 'general shop: audio, watches, computers, home & living, beauty'],
  ['homenest', 'Furniturebari', 'furniture: sofas, dining, chairs, office, decor'],
  ['medicare', 'Oshudhghor', 'online pharmacy: medicine, OTC, vitamins, personal care, devices'],
  ['thalabati', 'Thalabati', 'household things: cups, saucers, plates, bowls, glasses, jugs, glass and plastic jars, bottles, trays, spoons, clay pots and plates, showpieces, wall pictures, vases, home decor'],
  ['glowbeauty', 'Beautymela', 'cosmetics: makeup, skincare, hair care, fragrance, body care'],
  ['gadgetzone', 'Mobilebari', 'electronics: phones, earbuds, smart watches, power banks, speakers, chargers'],
  ['noorislamic', 'Islamic Shombhar', 'Islamic items: attar, prayer mats, tasbih, Islamic books, hijab & abaya, gift sets'],
  ['boighor', 'Boibari', 'books: novels, academic, self-help, children, English books, stationery'],
  ['cakehouse', 'Cakebari', 'cakes & gifts: birthday cakes, cupcakes, cookies, chocolates, flowers, gift boxes'],
  ['dapperclub', 'Ghorighor', 'watches, sunglasses, wallets, smart watches, gift sets'],
  ['bytebuild', 'Computerhaat', 'computer parts: processors, motherboards, RAM, SSD/HDD, graphics cards, casings, monitors'],
  ['powertech', 'Machinehaat', 'factory automation for garment & textile: VFD inverters (Delta, Danfoss, Siemens, INVT, Mitsubishi, Schneider), PLC, HMI, servo motors, sewing machine servo & control box, IGBT & boards, panels & sensors'],
  ['tour', 'Tourbondhu', 'tours & travel agency: tour packages in Bangladesh and abroad, bookings, visa help'],
];

type Shop = { id: string; name: string; slug: string; tagline: string; published: boolean; suspended: boolean; sells: string };
let shops: Shop[] = [];
let at = 0;
let loading = false;

async function load() {
  if (loading) return;
  loading = true;
  try {
    const { data } = await supabase.from('stores').select('id,name,slug,tagline,published,suspended,created_at').order('created_at', { ascending: false }).limit(80);
    const list = (data as Array<Record<string, unknown>>) || [];
    const ids = list.map((s) => String(s.id));
    const { data: cats } = ids.length ? await supabase.from('store_categories').select('store_id,name').in('store_id', ids).limit(600) : { data: [] };
    const by: Record<string, string[]> = {};
    for (const c of (cats as Array<{ store_id: string; name: string }>) || []) (by[c.store_id] ||= []).push(c.name);
    shops = list.map((s) => ({
      id: String(s.id), name: String(s.name || ''), slug: String(s.slug || ''), tagline: String(s.tagline || ''),
      published: !!s.published, suspended: !!s.suspended, sells: (by[String(s.id)] || []).slice(0, 6).join(', '),
    }));
    at = Date.now();
  } catch {
    /* keep the last list */
  } finally {
    loading = false;
  }
}

/** void load() on import, so the first answer already has the list */
void load();

export function roseShopsFile(isAdmin: boolean): string {
  if (Date.now() - at > 10 * 60 * 1000) void load();
  const live = shops.filter((s) => (isAdmin ? true : s.published && !s.suspended));
  const real = live.length
    ? live.map((s) => `- ${s.name}${s.sells ? ' · sells ' + s.sells : s.tagline ? ' · ' + s.tagline : ''} · https://${s.slug}.myrosebd.com/${isAdmin && (!s.published || s.suspended) ? ' · ' + (s.suspended ? 'SUSPENDED' : 'NOT PUBLISHED') : ''}`).join('\n')
    : '- (none yet, or the list is still loading)';
  return [
    'OUR SHOPS AND WEBSITES (ROSE / myrosebd.com):',
    '1 OUR DESIGNS: the 16 ready shop websites we built to show what ROSE makes. When anyone asks "তোমাদের কি কি দোকান / ওয়েবসাইট আছে", "দোকানগুলো দেখাও", "ওয়েবসাইটগুলো দেখাও", these are the answer: say there are 13 designs, name them short (what each sells), then open https://www.myrosebd.com/demos/ (all designs together) and follow SITE TOUR. To show one: https://<key>.myrosebd.com/',
    ...DEMOS.map(([k, n, w]) => `- ${n} (${k}) · ${w}${SHOP_RANGE[k] ? ` · can also sell: ${SHOP_RANGE[k]}` : ''}`),
    RANGE_RULE,
    '2 SHOPS USING ROSE (real customers who took our website; this list updates by itself): these shops belong to their owners. Never open them as "our" shop. After showing our designs you may say e.g. "আমাদের ওয়েবসাইট নিয়ে এখন <name> ব্যবহার করছেন, তাঁরা <what they sell> বিক্রি করেন; চাইলে সেখানে গিয়ে দেখতে পারেন।" Open one only when the person asks to see it ("দেখাও", "নিয়ে যাও"), then follow SITE TOUR and show how it is arranged.',
    real,
    'Anyone can get a shop like these: https://www.myrosebd.com/start (15-day free trial).',
  ].join('\n');
}
