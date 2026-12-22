/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 14:40): ROSE reads and runs the owner's shop website by voice / chat.
 * shop_control →
 *   summary (today / 7 / 30 days: orders, sales, new orders, low stock) · list_orders (by status)
 *   set_order_status (order number → confirmed / packed / shipped / delivered / cancelled / returned)
 *   set_price · set_stock (product by name) · publish (website on / off)
 * Every change needs the owner's YES first: without confirmed=true nothing changes and ROSE is told to ask.
 * Only the signed-in owner's own shop (RLS). Own file; clientApi / usePremiumVoice only pass it on.
 * Dec 7 2026 22:24 (owner OK): risky_ips (IPs with many numbers today) · block_ip (7 days, asks YES first) — ORDER SHIELD 08.
 */
import { shieldVerdict, type Recent } from './shieldVerdict';
import { supabase } from './supabase';

export function buildShopTool(): Record<string, unknown> {
  return {
    name: 'shop_control',
    description:
      'ADMIN: MY ROSE BD bills / invoices ("বিল তৈরি করো", "বিল দেখাও", "বিল পাঠাও") use action bill_make / bill_show / bill_send. ' +
      'The owner\'s own shop WEBSITE (myrosebd.com shop): read its numbers and run it. Use when he asks about his shop/website sales, orders, customers, stock ("আজ কত বিক্রি হলো", "নতুন অর্ডার কয়টা", "স্টক কত"), or for the whole order picture ("অর্ডারের কী অবস্থা", "আজকের রিপোর্ট": order_report), or delivered / returned parcels (delivery_status), or bKash/Nagad money (payments), or to SMS customers (customer_sms), or about incomplete orders ("অসম্পূর্ণ অর্ডার", "কারা অর্ডার করতে গিয়ে করেনি": incomplete), or to change an order\'s address / phone / discount (edit_order), or to send ALL ready orders to the courier ("সব কুরিয়ারে দাও": send_courier_all), or asks about the courier day ("আজ কয়টা কুরিয়ারে গেল", "কাল কোনগুলো যায়নি", "রাতে যে অর্ডার এসেছে ওগুলো গেছে?", "আজ কুরিয়ারে কী কী দিতে হবে": courier_day), or asks to confirm/ship/cancel an order, change a product price or stock, or turn the website on/off, or block an IP that sent orders from many numbers ("IP ব্লক করো" after ROSE warned him: call risky_ips, then block_ip), or check a customer before sending ("এই নাম্বারটা চেক করো", "১০৪৮ অর্ডারের কাস্টমার ভালো কিনা দেখো": check_customer), or send ONE website order to the courier ("১০৪৮ কুরিয়ারে পাঠাও": send_courier — first call without confirmed, say the check + district/thana and ask; after he says yes call again with confirmed=true; then read the customer message it returns and ask before sending it with trigger_phone_action whatsapp_message / messenger_message). For ANY change: first tell him exactly what will change and ask; call with confirmed=true only after he clearly says yes.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: { type: 'STRING', description: 'ADS RESEARCH (ARIN, anyone): competitor_ads (product = what to search, e.g. "হুডির বিজ্ঞাপন দেখাও": opens Bangladesh ads running now in Meta Ad Library) · my_page_ads ("আমার অ্যাড চলছে কিনা দেখাও": opens his own page\'s ads; shop = page name if he says one). ADMIN EMERGENCY ("সব থামাও", "অটো রিপ্লাই বন্ধ করো", "সব মেসেজ বন্ধ", "আবার চালু করো"): stop_all (stops ALL automatic Facebook/Messenger replies at once, no yes needed) · resume_all (needs his yes, confirmed=true) · stop_status. ADMIN ONLY bills of MY ROSE BD (ROSE Premium / website sold by the admin): bill_make (asks him every fact first — who, what, amount, HOW paid: bKash/Nagad/Cash/Bank/Card), bill_show (opens the A4 bill), bill_send (to the buyer Gmail, only after his yes), bill_list. Shop: setup_status (what is really done and left in setting up his shop — published, free address, own domain LIVE/WAITING, logo, products, payment numbers, delivery, courier; call it BEFORE teaching setup or when he asks what is left, so you never ask what you can see), order_report (everything about today\'s orders in one look — use for "অর্ডারের কী অবস্থা" / morning report), delivery_status (courier delivery: on the way / delivered / returned, synced now), payments (online bKash/Nagad orders whose money has not come, and money that came with no order), customer_sms (SMS to his own customers by order numbers from the shop\'s own SMS account; text + his yes first), incomplete (checkout started but never ordered: who to call), edit_order (change ONE order: fields = address/district/upazila/phone/customer_name/note/discount/delivery; asks first), send_courier_all (all confirmed orders to the courier at once: list + checks first, then his yes; skip = numbers to leave out), courier_day (the courier day book: what went to the courier today / yesterday, last send time, which orders are still to send — left from yesterday, came last night after the last send, came today — and which are not confirmed; use for any question about today\'s / yesterday\'s courier), brain (what ROSE learned about his shop: read it BEFORE writing any ad, post, product text or customer reply for his shop; learn = read the shop again now), summary, products (count, out of stock, best sellers), list_orders, set_order_status, set_price, set_stock, publish, risky_ips, block_ip check_customer (courier record of a phone number, or of an order\'s number) or send_courier (book ONE website order with the shop\'s courier: ROSE checks the buyer and finds district + thana from the address first)' },
        days: { type: 'NUMBER', description: 'For summary: 1 (today), 7, 30 or 90. Default 1' },
        status: { type: 'STRING', description: 'For list_orders: new, confirmed, packed, shipped, delivered, cancelled, returned, pending (= not delivered yet) or all. For set_order_status: the new status' },
        order_no: { type: 'NUMBER', description: 'For set_order_status: the order number, e.g. 1045. Use 0 with status confirmed to confirm ALL new orders' },
        product: { type: 'STRING', description: 'For set_price / set_stock: product name in his words' },
        value: { type: 'NUMBER', description: 'For set_price: new price in Taka. For set_stock: new stock count' },
        phone: { type: 'STRING', description: 'For check_customer: the 11-digit number. Empty + order_no = that order\'s number' },
        ip: { type: 'STRING', description: 'For block_ip: the IP from risky_ips. Empty = the riskiest IP today' },
        on: { type: 'BOOLEAN', description: 'For publish: true = website on, false = off' },
        fields: { type: 'OBJECT', description: 'For edit_order: only the fields to change', properties: { address: { type: 'STRING' }, district: { type: 'STRING' }, upazila: { type: 'STRING' }, phone: { type: 'STRING' }, customer_name: { type: 'STRING' }, note: { type: 'STRING' }, discount: { type: 'NUMBER' }, delivery: { type: 'NUMBER' } } },
        text: { type: 'STRING', description: 'For customer_sms: the exact SMS text he approved' },
        order_nos: { type: 'ARRAY', items: { type: 'NUMBER' }, description: 'For customer_sms: the orders whose customers get the SMS' },
        phones: { type: 'ARRAY', items: { type: 'STRING' }, description: 'For customer_sms: extra customer numbers (e.g. from incomplete)' },
        skip: { type: 'ARRAY', items: { type: 'NUMBER' }, description: 'For send_courier_all: order numbers to leave out' },
        courier: { type: 'STRING', description: 'For send_courier / send_courier_all: steadfast, pathao or redx — the courier HE named. Empty = ask him when the shop has more than one' },
        split: { type: 'ARRAY', description: 'For send_courier_all when he splits orders between couriers, e.g. "1021 আর 1022 Pathao-তে, বাকিগুলো Steadfast-এ" → [{courier:"pathao",order_nos:[1021,1022]}] and courier="steadfast" for the rest', items: { type: 'OBJECT', properties: { courier: { type: 'STRING' }, order_nos: { type: 'ARRAY', items: { type: 'NUMBER' } } } } },
        confirmed: { type: 'BOOLEAN', description: 'true ONLY after the owner said yes to this exact change' },
        shop: { type: 'STRING', description: 'ADMIN only: which shop (name or slug, e.g. IYABD, SHAD SODAI). Empty = every shop for reports' },
        bill_to: { type: 'STRING', description: 'ADMIN BILL: the buyer Gmail (empty = ROSE finds it from bill_name)' },
        bill_name: { type: 'STRING', description: 'ADMIN BILL: the buyer or shop name in his words, e.g. শাদ সদাই' },
        what: { type: 'STRING', description: 'ADMIN BILL: what was bought, e.g. "Website — Business plan · 12 months" or "ROSE Premium — Yearly plan"' },
        months: { type: 'NUMBER', description: 'ADMIN BILL: months of the plan' },
        amount: { type: 'NUMBER', description: 'ADMIN BILL: taka actually paid (from HIM, never guessed)' },
        full_price: { type: 'NUMBER', description: 'ADMIN BILL: the full price before discount (only if there was a discount)' },
        method: { type: 'STRING', description: 'ADMIN BILL: how he was paid — bkash, nagad, cash, bank, card (from HIM, never guessed)' },
        trx: { type: 'STRING', description: 'ADMIN BILL: transaction ID / bank reference' },
        paid_from: { type: 'STRING', description: 'ADMIN BILL: the number or bank it came from' },
        discount_note: { type: 'STRING', description: 'ADMIN BILL: how the discount came, e.g. "Coupon NEWYEAR · New Year offer"' },
        bill_no: { type: 'STRING', description: 'ADMIN BILL: bill number for bill_show / bill_send, e.g. INV-2026-0003 (empty = the newest)' },
      },
      required: ['action'],
    },
  };
}

const STATUSES = ['new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'];
const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;
// 🔒 Dec 13 2026 15:09 (owner OK, courier-mockup): ARIN picks the courier HE says — Steadfast, Pathao or RedX — and can split.
const CN: Record<string, string> = { steadfast: 'Steadfast', pathao: 'Pathao', redx: 'RedX' };
const normC = (c: unknown) => { const t = String(c || '').toLowerCase(); return /path|পাঠাও/.test(t) ? 'pathao' : /red\s*x|রেড/.test(t) ? 'redx' : /stead|স্টেড|স্টিড/.test(t) ? 'steadfast' : ''; };
async function shopCouriers(storeId: string): Promise<{ list: string[]; def: string }> {
  const { data } = await supabase.rpc('courier_status', { p_store: storeId });
  const rows = ((data as Array<{ courier: string; is_default: boolean }>) || []).filter((r) => CN[r.courier]);
  return { list: rows.map((r) => r.courier), def: (rows.find((r) => r.is_default) || rows[0])?.courier || '' };
}

export async function runShopTool(args: any): Promise<Record<string, unknown>> {
  // 🔒 Dec 12 2026 (owner): MY ROSE BD bills (admin only) — billTool.ts
  if (/^bill_/.test(String(args?.action || ''))) return (await import('./billTool')).runBillTool(args);
  // 🔒 Dec 22 2026 (owner): STOP-ALL switch for automatic customer messages — stopAll.ts (admin only)
  if (/^(stop_all|resume_all|stop_status)$/.test(String(args?.action || ''))) return (await import('./stopAll')).runStopAllVoice(args);
  if (/^(competitor_ads|my_page_ads)$/.test(String(args?.action || ''))) return { ok: true, message: await (await import('./adLibrary')).runAdLibraryVoice({ ...args, q: args?.product || args?.shop || '' }) }; // 🔒 Dec 22 2026
  try {
    const { data: u } = await supabase.auth.getUser();
    const uid = u?.user?.id;
    if (!uid) return { ok: false, instruction: 'Tell him to sign in first.' };
    let { data: shop } = await supabase.from('stores').select('id,name,published').eq('owner_id', uid).order('created_at').limit(1).maybeSingle();
    // 🔒 Dec 12 2026 (owner: ARIN said "no website" to the admin): the ADMIN owns no shop himself — he runs every ROSE shop.
    // He can name one (args.shop); a report with no name runs for every live shop, one block per shop.
    if (!shop || args?.__shopId || args?.shop) {
      const { data: adm } = await supabase.rpc('is_admin');
      if (adm === true) {
        const { data: all } = await supabase.from('stores').select('id,name,slug,published').eq('published', true).order('created_at');
        const list = (all || []) as Array<{ id: string; name: string; slug: string; published: boolean }>;
        const want = String(args?.shop || '').trim().toLowerCase().replace(/\s+/g, '');
        const pick = args?.__shopId ? list.find((x) => x.id === args.__shopId)
          : want ? list.find((x) => x.slug.replace(/-/g, '') === want.replace(/-/g, '') || (x.name || '').toLowerCase().replace(/\s+/g, '') === want || (x.name || '').toLowerCase().includes(want)) : undefined;
        if (pick) shop = { id: pick.id, name: pick.name, published: pick.published };
        else if (!want && !args?.__shopId) {
          const act0 = String(args?.action || 'summary').toLowerCase();
          const READ = ['order_report', 'summary', 'courier_day', 'delivery_status', 'payments', 'incomplete', 'products', 'list_orders', 'risky_ips'];
          if (!READ.includes(act0)) return { ok: false, instruction: `Ask him in one short Bengali line which shop: ${list.map((x) => x.name).join(', ')}. Then call again with shop.` };
          const shops: Array<{ shop: string; result: Record<string, unknown> }> = [];
          if (act0 === 'order_report') {
            // Dec 12 2026: fast for the admin — two small reads per shop (the full courier sync per shop was too slow for the live voice)
            const since = new Date(Math.floor((Date.now() + 216e5) / 864e5) * 864e5 - 216e5).toISOString();
            for (const x of list) {
              const [{ data: tn }, { data: op }] = await Promise.all([
                supabase.from('store_orders').select('total,status').eq('store_id', x.id).gte('created_at', since),
                supabase.from('store_orders').select('order_no,status,created_at').eq('store_id', x.id).in('status', ['new', 'confirmed', 'packed']).order('created_at').limit(30),
              ]);
              shops.push({ shop: x.name, result: { today_orders: (tn || []).length, open_orders: ((op as Array<{ order_no: number; status: string; created_at: string }>) || []).map((o) => ({ no: o.order_no, status: o.status, days_old: Math.floor((Date.now() - new Date(o.created_at).getTime()) / 864e5) })) } });
            }
          } else for (const x of list) shops.push({ shop: x.name, result: await runShopTool({ ...args, __shopId: x.id }) });
          // Dec 12 2026: one plain line per shop built here, so the open (unshipped) orders are never left out
          const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
          const lines = shops.map(({ shop: nm, result }) => {
            const r = result as { today_orders?: number; open_orders?: Array<{ no: number; status: string; days_old: number }> };
            if (!Array.isArray(r?.open_orders)) return '';
            const op = r.open_orders;
            const st: Record<string, string> = { new: 'কনফার্ম হয়নি', confirmed: 'কনফার্ম, পাঠানো হয়নি', packed: 'প্যাক করা, পাঠানো হয়নি' };
            return `${nm}: আজ ${bn(r.today_orders || 0)}টা নতুন অর্ডার; ` + (op.length ? `পাঠানো বাকি ${bn(op.length)}টা — ${op.slice(0, 3).map((o) => `#${o.no} (${st[o.status] || o.status}, ${bn(o.days_old)} দিন আগের)`).join(', ')}` : 'পাঠানো বাকি কোনো অর্ডার নেই');
          }).filter(Boolean);
          return { ok: true, admin: true, report_lines: lines, shops, instruction: lines.length ? `He is the ROSE admin. Say these lines first, exactly, then anything urgent from shops (courier / money): ${lines.join(' | ')}` : 'He is the ROSE admin: report each shop by its name, short, in Bengali.' };
        } else return { ok: false, instruction: `No live shop named "${args?.shop}". Shops: ${list.map((x) => x.name).join(', ')}.` };
      }
    }
    if (!shop) return { ok: false, instruction: 'He has no shop website yet. Tell him he can make one in SHOP DASHBOARD › CREATE MY WEBSITE.' };
    const act = String(args?.action || 'summary').toLowerCase();
    const ask = (what: string) => ({ ok: false, needs_yes: true, instruction: `Nothing changed yet. Ask him in one short Bengali line: "${what} — করব?" and call again with confirmed=true only if he says yes.` });

    // 🔒 Dec 9 2026 (owner OK "আমার দোকান শেখো"): what ROSE learned about his shop (shop-brain): brief, the shop's way of
    // talking, customer questions + answers, true ad angles, and what customers ask that the shop has not written yet
    if (act === 'brain' || act === 'learn') {
      let { data: b } = await supabase.from('store_brain').select('brief,facts,updated_at').eq('store_id', shop.id).maybeSingle();
      if (!b || act === 'learn') {
        await supabase.functions.invoke('shop-brain', { body: { store_id: shop.id } }).catch(() => null);
        ({ data: b } = await supabase.from('store_brain').select('brief,facts,updated_at').eq('store_id', shop.id).maybeSingle());
      }
      if (!b) return { ok: false, instruction: 'Say in one short Bengali line that ROSE could not read the shop just now; try again in a minute.' };
      const f = (b.facts || {}) as { ad_angles?: string[]; gaps?: string[] };
      return {
        ok: true, shop: shop.name, learned_at: b.updated_at, brain: b.brief, ad_angles: f.ad_angles || [], missing_info: f.gaps || [],
        instruction: 'Use this to write in THIS shop\'s own way (its words, tone, true prices and policies) — ads, posts, product text, customer replies. Never invent offers or prices. If he asked what you learned, say 3-5 short Bengali lines (what sells most, how customers talk, and the missing_info he should add).',
      };
    }

    if (act === 'setup_status') return (await import('./shopSetup')).shopSetupStatus(shop.id); // 🔒 Dec 18 2026: what is done / left in his shop
    if (act === 'summary') {
      const days = [1, 7, 30, 90].includes(Number(args?.days)) ? Number(args.days) : 1;
      const since = days === 1 ? new Date(new Date().setHours(0, 0, 0, 0)) : new Date(Date.now() - days * 864e5);
      const [{ data: o }, { data: p }, { count: fresh }] = await Promise.all([
        supabase.from('store_orders').select('total,status').eq('store_id', shop.id).gte('created_at', since.toISOString()).limit(5000),
        supabase.from('store_products').select('name,stock,active').eq('store_id', shop.id).limit(5000),
        supabase.from('store_orders').select('id', { count: 'exact', head: true }).eq('store_id', shop.id).eq('status', 'new'),
      ]);
      const rows = ((o as Array<{ total: number; status: string }>) || []).filter((x) => x.status !== 'cancelled');
      const low = ((p as Array<{ name: string; stock: number | null; active: boolean }>) || []).filter((x) => x.active && x.stock !== null && Number(x.stock) <= 3);
      return {
        ok: true, shop: shop.name, period: days === 1 ? 'today' : `last ${days} days`, orders: rows.length,
        sales: tk(rows.reduce((a, x) => a + Number(x.total || 0), 0)), new_orders_waiting: fresh || 0,
        low_stock: low.slice(0, 6).map((x) => `${x.name} (${x.stock})`), website: shop.published ? 'on' : 'off',
        instruction: 'Say these numbers in 1-2 short Bengali sentences.',
      };
    }
    // Dec 6 2026 12:48 (owner PC test: "দোকানে কয়টা পণ্য আছে আর সবচেয়ে বেশি বিক্রি কোনটা?" got the orders line):
    // products count, out of stock, and the best sellers of the last 30 days from the real orders
    if (act === 'products') {
      const since = new Date(Date.now() - 30 * 864e5).toISOString();
      const [{ data: p }, { data: o }] = await Promise.all([
        supabase.from('store_products').select('name,stock,active').eq('store_id', shop.id).limit(5000),
        supabase.from('store_orders').select('items,status').eq('store_id', shop.id).gte('created_at', since).limit(5000),
      ]);
      const prods = (p as Array<{ name: string; stock: number | null; active: boolean }>) || [];
      const sold = new Map<string, number>();
      for (const row of ((o as Array<{ items: unknown; status: string }>) || [])) {
        if (row.status === 'cancelled' || !Array.isArray(row.items)) continue;
        for (const it of row.items as Array<{ name?: string; q?: number }>) {
          const n = String(it?.name || '').split('|')[0].split('–')[0].trim();
          if (n) sold.set(n, (sold.get(n) || 0) + (Number(it?.q) || 1));
        }
      }
      const top = [...sold.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, q]) => `${n} (${q}টা)`);
      return {
        ok: true, shop: shop.name, products: prods.filter((x) => x.active).length, hidden: prods.filter((x) => !x.active).length,
        out_of_stock: prods.filter((x) => x.active && x.stock !== null && Number(x.stock) <= 0).map((x) => x.name).slice(0, 5),
        top_30_days: top, instruction: 'Say these in 1-2 short Bengali sentences.',
      };
    }
    if (act === 'list_orders') {
      const st = String(args?.status || 'new').toLowerCase();
      let q = supabase.from('store_orders').select('order_no,customer_name,total,status,payment_method,created_at').eq('store_id', shop.id).order('created_at', { ascending: false }).limit(10);
      if (st === 'pending') q = q.in('status', ['new', 'confirmed', 'packed', 'shipped']); // Dec 3 2026: not delivered yet
      else if (st !== 'all' && STATUSES.includes(st)) q = q.eq('status', st);
      const { data } = await q;
      return { ok: true, orders: ((data as any[]) || []).map((x) => `#${x.order_no} ${x.customer_name} ${tk(x.total)} ${x.status} ${String(x.payment_method).toUpperCase()}`), instruction: ((data as any[]) || []).length ? 'Read them briefly (number, name, Taka).' : 'Say there is no such order now.' };
    }
    // Dec 8 2026 12:50 (owner): full customer check for ROSE — counts + where-from + this buyer's orders + reports. Read-only.
    const checkPhone = async (ph: string) => {
      const [{ data, error }, det] = await Promise.all([
        supabase.functions.invoke('shield-lookup', { body: { store_id: shop.id, phone: ph } }),
        supabase.rpc('shield_lookup_detail', { p_store: shop.id, p_phone: ph }).then((x) => x, () => ({ data: null })),
      ]);
      if (error) return { ok: false as const, error: error.message };
      const r = (data || {}) as { courier?: { total?: number; delivered?: number; cancelled?: number; failed?: boolean }; couriers?: Record<string, { total?: number; delivered?: number; cancelled?: number }>; network?: { orders: number; delivered: number; returned: number; warned?: boolean }; shop?: { orders: number; delivered: number; returned: number; blocked?: boolean } };
      const cOk = !!r.courier && !r.courier.failed && (r.courier as { source?: string }).source !== 'none';
      // Dec 8 2026 (owner): other couriers from BD Courier count too
      const ex = Object.values(r.couriers || {}) as Array<{ delivered?: number; cancelled?: number }>;
      const exD = ex.reduce((a, x) => a + Number(x?.delivered || 0), 0), exC = ex.reduce((a, x) => a + Number(x?.cancelled || 0), 0);
      const d = (cOk ? Number(r.courier!.delivered || 0) : 0) + exD + Number(r.network?.delivered || 0) + Number(r.shop?.delivered || 0);
      const c = (cOk ? Number(r.courier!.cancelled || 0) : 0) + exC + Number(r.network?.returned || 0) + Number(r.shop?.returned || 0);
      const pct = d + c ? Math.round((d * 100) / (d + c)) : null;
      const dt = ((det as { data?: unknown })?.data || {}) as { name?: string; recent?: Recent; mine?: Array<Record<string, unknown>>; reports?: Array<Record<string, unknown>>; where?: Record<string, unknown> };
      return { ok: true as const, delivered: d, returned: c, success_pct: pct,
        // Dec 8 2026 17:26 (owner OK): same verdict as the screen — a fresh block / reports pull SAFE down (shieldVerdict.ts)
        ...(() => { const V = shieldVerdict(d, d + c, dt.recent, (dt.reports || []).length, dt.name); return { verdict: V.tag, warnings: [...V.why, ...(V.nameMismatch ? [V.nameMismatch] : [])] }; })(),
        steadfast: cOk ? { total: r.courier!.total, delivered: r.courier!.delivered, cancelled: r.courier!.cancelled } : 'not connected',
        other_couriers: r.couriers || null,
        rose_shops: r.network || null, your_shop: r.shop || null,
        blocked_here: !!r.shop?.blocked, reported_by_other_shop: !!r.network?.warned,
        name: dt.name || null, last_order_from: dt.where || null,
        orders_in_your_shop: (dt.mine || []).slice(0, 5), reports: (dt.reports || []).slice(0, 3) };
    };
    const SAY_CHECK = 'Say in 1–2 short Bengali lines: delivered and returned, success %, and SAFE (পাঠাতে পারেন) / CAREFUL (ফোন করে নিশ্চিত হোন) / RISK (অগ্রিম ছাড়া পাঠাবেন না) / NEW (আগে কোনো রেকর্ড নেই). Always say the warnings if there are any (a block today, reports, a name that does not match). Mention a block, a report by another shop, or many numbers from the same IP if true. Give more detail (courier-wise, where the order came from, his past orders) only if he asks. Never read the full phone number aloud. He can also see it himself: order EDIT › FRAUD CHECK.';
    // Dec 8 2026 12:45 (owner): CHECK A CUSTOMER by voice — the same check as ORDER SHIELD and the order's FRAUD CHECK
    if (act === 'check_customer') {
      let ph = String(args?.phone || '').replace(/\D/g, '').replace(/^88/, '');
      if (!/^01[3-9]\d{8}$/.test(ph) && Number(args?.order_no) > 0) {
        const { data: o } = await supabase.from('store_orders').select('phone').eq('store_id', shop.id).eq('order_no', Number(args.order_no)).maybeSingle();
        ph = String((o as { phone?: string } | null)?.phone || '');
      }
      if (!/^01[3-9]\d{8}$/.test(ph)) return { ok: false, instruction: 'Ask him for the 11-digit number or the order number.' };
      const res = await checkPhone(ph);
      return res.ok ? { ...res, instruction: SAY_CHECK } : res;
    }
    // 🔒 Dec 11 2026 (owner: "আজকে কয়টা কুরিয়ার আছে, কালকে কোনগুলো গেছে, রাতে যা এসেছে…"): the COURIER DAY BOOK.
    // Every order that got a tracking code has courier_sent_at (DB trigger). Days are Dhaka days. Read only.
    if (act === 'courier_day') {
      const DAY = 864e5, off = 6 * 36e5;
      const dayStart = (t: number) => Math.floor((t + off) / DAY) * DAY - off;
      const today = dayStart(Date.now()), yest = today - DAY;
      const since = new Date(today - 7 * DAY).toISOString();
      const { data: rows } = await supabase.from('store_orders').select('order_no,customer_name,status,total,courier,tracking,courier_sent_at,created_at,district')
        .eq('store_id', shop.id).or(`created_at.gte.${since},courier_sent_at.gte.${since},tracking.is.null`).order('created_at', { ascending: true }).limit(400);
      type R = { order_no: number; customer_name: string; status: string; total: number; courier: string | null; tracking: string | null; courier_sent_at: string | null; created_at: string; district: string | null };
      const all = (rows as R[]) || [];
      const ts = (x: string | null) => (x ? Date.parse(x) : 0);
      const sent = all.filter((o) => o.tracking && o.courier_sent_at);
      const sentToday = sent.filter((o) => ts(o.courier_sent_at) >= today);
      const sentYest = sent.filter((o) => ts(o.courier_sent_at) >= yest && ts(o.courier_sent_at) < today);
      const lastSend = sent.reduce((m, o) => Math.max(m, ts(o.courier_sent_at)), 0);
      const open = all.filter((o) => !o.tracking && !['cancelled', 'returned', 'delivered'].includes(o.status));
      const fmt = (t: number) => (t ? new Date(t).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }) : null);
      const tag = (o: R) => { const c = ts(o.created_at); return c < yest ? 'older' : c < today ? (lastSend && c > lastSend ? 'last_night_after_last_send' : 'yesterday') : 'today'; };
      const brief = (o: R) => ({ no: o.order_no, name: o.customer_name, status: o.status, total: o.total, came: fmt(ts(o.created_at)), when: tag(o), district: o.district });
      const waitConfirmed = open.filter((o) => o.status !== 'new');
      const waitNew = open.filter((o) => o.status === 'new');
      return { ok: true,
        sent_today: { count: sentToday.length, orders: sentToday.map((o) => ({ no: o.order_no, name: o.customer_name, courier: o.courier, tracking: o.tracking, at: fmt(ts(o.courier_sent_at)) })) },
        sent_yesterday: { count: sentYest.length, orders: sentYest.map((o) => o.order_no) },
        last_courier_send: fmt(lastSend),
        to_send_now: { count: waitConfirmed.length, orders: waitConfirmed.map(brief) },
        not_confirmed_yet: { count: waitNew.length, orders: waitNew.map(brief) },
        carried_over_from_before_today: open.filter((o) => ts(o.created_at) < today).length,
        came_after_last_send: lastSend ? open.filter((o) => ts(o.created_at) > lastSend).length : open.length,
        instruction: 'Tell him the courier day in 3–5 short Bengali lines, numbers first: আজ কয়টা গেছে (কোন কুরিয়ারে), কাল কয়টা গিয়েছিল, শেষ কখন পাঠানো হয়েছে, এখন পাঠানোর বাকি কয়টা (কোনগুলো কাল থেকে বাকি, কোনগুলো রাতে শেষ পাঠানোর পরে এসেছে, কোনগুলো আজ এসেছে), আর কয়টা এখনো কনফার্ম হয়নি. Name order numbers when 6 or fewer. Then offer the one next step (e.g. "বাকি Xটা কুরিয়ারে পাঠাবো?") — never send without his yes.' };
    }
    // 🔒 Dec 11 2026 — DELIVERY STATUS from the courier (Steadfast sync), then on the way / delivered / returned.
    if (act === 'delivery_status') {
      const sync = await supabase.functions.invoke('store-courier', { body: { action: 'sync', store_id: shop.id } }).catch(() => null);
      const changed = Number(((sync?.data || {}) as { changed?: number }).changed || 0);
      const since = new Date(Date.now() - 7 * 864e5).toISOString();
      const { data: rs } = await supabase.from('store_orders').select('order_no,customer_name,status,total,courier_sent_at,updated_at').eq('store_id', shop.id).not('tracking', 'is', null).gte('updated_at', since).limit(300);
      const r = (rs as Array<{ order_no: number; customer_name: string; status: string; total: number; updated_at: string }>) || [];
      const by = (st: string) => r.filter((o) => o.status === st);
      const onWay = r.filter((o) => ['packed', 'shipped'].includes(o.status)), del = by('delivered'), ret = by('returned');
      return { ok: true, updated_now: changed, on_the_way: onWay.length, delivered_7d: del.length, delivered_money_7d: del.reduce((a, o) => a + Number(o.total || 0), 0), returned_7d: ret.map((o) => ({ no: o.order_no, name: o.customer_name, total: o.total })),
        instruction: 'In 2–3 short Bengali lines: কয়টা পথে আছে, ৭ দিনে কয়টা ডেলিভারি হয়েছে (মোট টাকা), কয়টা রিটার্ন (order numbers + names if ≤5). If returns exist, suggest checking those buyers (check_customer) and calling them. Say how many changed just now from the courier.' };
    }
    // 🔒 Dec 11 2026 — PAYMENTS: bKash / Nagad money already matches orders by itself (TrxID SMS). This reads what is left.
    if (act === 'payments') {
      const since = new Date(Date.now() - 7 * 864e5).toISOString();
      const { data: wo } = await supabase.from('store_orders').select('order_no,customer_name,total,payment_method,trx_id,payment_status,paid_amount,status').eq('store_id', shop.id).gte('created_at', since).neq('payment_method', 'cod').limit(200);
      const online = (wo as Array<{ order_no: number; customer_name: string; total: number; payment_method: string; trx_id: string | null; payment_status: string | null; paid_amount: number | null; status: string }>) || [];
      const waiting = online.filter((o) => o.payment_status !== 'paid' && !['cancelled', 'returned'].includes(o.status));
      const { data: sm } = await supabase.from('store_payment_sms').select('method,trx_id,amount,received_at').eq('store_id', shop.id).is('order_id', null).gte('received_at', since).limit(50);
      const lonely = (sm as Array<{ method: string; trx_id: string; amount: number; received_at: string }>) || [];
      return { ok: true, paid_ok: online.length - waiting.length,
        waiting_or_partial: waiting.map((o) => ({ no: o.order_no, name: o.customer_name, total: o.total, paid: o.paid_amount || 0, method: o.payment_method, trx_given: !!o.trx_id, state: o.payment_status || 'none' })),
        money_without_order: lonely.map((x) => ({ method: x.method, amount: x.amount, trx: x.trx_id })),
        instruction: 'In 2–3 short Bengali lines: কয়টা অনলাইন পেমেন্ট মিলে গেছে, কয়টা টাকা আসেনি / কম এসেছে (order numbers, how much short), আর কোনো টাকা এসেছে কিন্তু অর্ডার নেই কিনা (method + amount). Never mark money as received yourself; matching is automatic from the payment SMS.' };
    }
    // 🔒 Dec 11 2026 — SMS to the shop's own customers through the shop's own SMS account (store-customer-sms). YES first.
    if (act === 'customer_sms') {
      const text = String(args?.text || '').trim();
      let phones = ((args?.phones as string[]) || []).map(String);
      const nos = ((args?.order_nos as number[]) || []).map(Number).filter(Boolean);
      if (nos.length) {
        const { data: os } = await supabase.from('store_orders').select('phone').eq('store_id', shop.id).in('order_no', nos);
        phones = phones.concat(((os as Array<{ phone: string }>) || []).map((x) => x.phone));
      }
      phones = Array.from(new Set(phones.map((x) => x.replace(/\D/g, '').slice(-11)).filter((x) => /^01[3-9]\d{8}$/.test(x))));
      if (!phones.length) return { ok: false, instruction: 'Ask which order numbers (or customers) to send the SMS to.' };
      if (!text || text.length > 320) return { ok: false, instruction: 'Write the SMS text first (Bangla, short, ≤ 320 letters, with the shop name) and read it to him.' };
      if (args?.confirmed !== true) return { ok: false, needs_yes: true, count: phones.length, instruction: `Nothing sent yet. Read him the exact SMS: "${text}" and say it goes to ${phones.length} customer(s) from the shop's own SMS account. Ask "পাঠাবো?" Call again with confirmed=true and the same text only after his clear yes.` };
      const { data: r, error } = await supabase.functions.invoke('store-customer-sms', { body: { store_id: shop.id, phones, text } });
      const rr = (r || {}) as { ok?: boolean; sent?: number; failed?: Array<{ to: string; why: string }>; error?: string };
      if (error || !rr.ok) return { ok: false, instruction: `Say the SMS could not go: ${rr.error || error?.message || 'unknown'}. If no SMS account is saved, it is set in ORDER SHIELD › SMS account.` };
      return { ok: true, sent: rr.sent, failed: rr.failed, instruction: `Say in one line: ${rr.sent}টা SMS গেছে${rr.failed?.length ? `, ${rr.failed.length}টা যায়নি` : ''}.` };
    }
    // 🔒 Dec 11 2026 — MORNING ORDER REPORT: one look at everything for today (also when he asks "আজকের অর্ডারের অবস্থা").
    if (act === 'order_report') {
      const parts = await Promise.all(['courier_day', 'incomplete', 'payments', 'delivery_status'].map((a) => runShopTool({ action: a, __shopId: args?.__shopId }).catch(() => ({ ok: false }))));
      const [courier, incomplete, payments, delivery] = parts as Array<Record<string, unknown>>;
      const { data: tn } = await supabase.from('store_orders').select('total,status').eq('store_id', shop.id).gte('created_at', new Date(Math.floor((Date.now() + 216e5) / 864e5) * 864e5 - 216e5).toISOString());
      const today = (tn as Array<{ total: number; status: string }>) || [];
      // Dec 12 2026: orders still waiting from ANY day (an old unconfirmed order was missed)
      const { data: op } = await supabase.from('store_orders').select('order_no,status,customer_name,created_at').eq('store_id', shop.id).in('status', ['new', 'confirmed', 'packed']).order('created_at').limit(30);
      const openOrders = ((op as Array<{ order_no: number; status: string; customer_name: string; created_at: string }>) || []).map((o) => ({ no: o.order_no, status: o.status, name: o.customer_name, days_old: Math.floor((Date.now() - new Date(o.created_at).getTime()) / 864e5) }));
      return { ok: true, today_orders: today.length, open_orders: openOrders, today_sales: today.filter((o) => !['cancelled'].includes(o.status)).reduce((a, o) => a + Number(o.total || 0), 0),
        courier: { ...courier, instruction: undefined }, incomplete: { count: (incomplete as { count?: number }).count || 0 }, payments: { ...payments, instruction: undefined }, delivery: { ...delivery, instruction: undefined },
        instruction: 'Give him the ORDER REPORT in 5–7 short Bengali lines, most urgent first (open_orders = still not shipped from ANY day: say how many and the oldest by number and days): আজ কয়টা অর্ডার ও কত টাকা; কুরিয়ারে পাঠানো বাকি কয়টা (কাল/রাত/আজ); কনফার্ম বাকি; অসম্পূর্ণ অর্ডার (ফোন করার মতো); টাকা না আসা অনলাইন অর্ডার; পথে / ডেলিভারি / রিটার্ন. End with ONE next step he can say yes to.' };
    }
    // 🔒 Dec 11 2026 (owner: website orders fully handled by the team, no Facebook needed) — INCOMPLETE ORDERS:
    // a mobile was typed at checkout but the order was never placed (store_checkout_drafts). Read only.
    if (act === 'incomplete') {
      const { data: d } = await supabase.from('store_checkout_drafts').select('phone,name,district,items,total,updated_at').eq('store_id', shop.id).order('updated_at', { ascending: false }).limit(60);
      const drafts = (d as Array<{ phone: string; name: string; district: string; items: Array<{ name: string; q: number }>; total: number; updated_at: string }>) || [];
      if (!drafts.length) return { ok: true, count: 0, instruction: 'Say there is no incomplete order now.' };
      const phones = Array.from(new Set(drafts.map((x) => String(x.phone || '').replace(/\D/g, '').slice(-11)).filter(Boolean)));
      const { data: later } = await supabase.from('store_orders').select('phone,created_at').eq('store_id', shop.id).gte('created_at', new Date(Date.now() - 14 * 864e5).toISOString());
      const placed = new Set(((later as Array<{ phone: string }>) || []).map((x) => String(x.phone || '').replace(/\D/g, '').slice(-11)));
      const list = drafts.map((x) => { const ph = String(x.phone || '').replace(/\D/g, '').slice(-11); return { name: x.name || null, phone_last4: ph.slice(-4), phone: ph, district: x.district || null, items: (x.items || []).map((i) => `${i.name}×${i.q}`).join(', '), total: x.total, when: new Date(x.updated_at).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }), ordered_later: placed.has(ph) }; });
      const todo = list.filter((x) => !x.ordered_later);
      return { ok: true, count: todo.length, already_ordered_later: list.length - todo.length, to_call: todo.slice(0, 15),
        instruction: `Say in 2–3 short Bengali lines: ${todo.length}টা অসম্পূর্ণ অর্ডার আছে যারা পরে আর অর্ডার করেনি (name, what they wanted, total, when — up to 5; say only the last 4 digits of a phone). Suggest calling them first; offer to write a short polite reminder SMS/WhatsApp text and send only after his yes. They are in ORDERS › 3.2 INCOMPLETE ORDERS too.` };
    }
    // 🔒 Dec 11 2026 — EDIT ONE ORDER (address, district, thana, phone, name, note, discount, delivery). Not after the courier took it.
    if (act === 'edit_order') {
      const no = Number(args?.order_no) || 0;
      if (!no) return { ok: false, instruction: 'Ask which order number to change.' };
      const { data: o } = await supabase.from('store_orders').select('id,order_no,customer_name,phone,address,district,upazila,note,subtotal,delivery,discount,total,tracking,status').eq('store_id', shop.id).eq('order_no', no).maybeSingle();
      const ord = o as Record<string, any> | null;
      if (!ord) return { ok: false, instruction: `Say order #${no} was not found in his shop.` };
      if (ord.tracking) return { ok: false, instruction: `Say #${no} is already with the courier (tracking ${ord.tracking}), so it cannot be changed here — change it in the courier's panel.` };
      const ch: Record<string, unknown> = {};
      const f = (args?.fields || {}) as Record<string, unknown>;
      for (const k of ['address', 'district', 'upazila', 'customer_name', 'note']) if (typeof f[k] === 'string' && String(f[k]).trim()) ch[k] = String(f[k]).trim().slice(0, 300);
      if (typeof f.phone === 'string') { const ph = f.phone.replace(/\D/g, '').replace(/^88/, ''); if (!/^01[3-9]\d{8}$/.test(ph)) return { ok: false, instruction: 'Say the new phone number is not a valid 11-digit number and ask again.' }; ch.phone = ph; }
      for (const k of ['discount', 'delivery']) if (f[k] !== undefined && Number.isFinite(Number(f[k])) && Number(f[k]) >= 0) ch[k] = Math.round(Number(f[k]));
      if (!Object.keys(ch).length) return { ok: false, instruction: 'Ask what to change: ঠিকানা, জেলা, থানা, ফোন, নাম, নোট, ছাড় না ডেলিভারি চার্জ।' };
      if ('discount' in ch || 'delivery' in ch) ch.total = Number(ord.subtotal || 0) + Number(ch.delivery ?? ord.delivery ?? 0) - Number(ch.discount ?? ord.discount ?? 0);
      const what = Object.entries(ch).filter(([k]) => k !== 'total').map(([k, v]) => `${k}: ${String(ord[k] ?? '—')} → ${v}`).join('; ') + ('total' in ch ? `; মোট: ${ord.total} → ${ch.total}` : '');
      if (args?.confirmed !== true) return { ok: false, needs_yes: true, change: what, instruction: `Nothing changed yet. Read him this change for #${no} in short Bengali (${what}) and ask "ঠিক আছে, বদলাবো?" Call again with confirmed=true and the same fields only if he says yes.` };
      const { error } = await supabase.from('store_orders').update({ ...ch, updated_at: new Date().toISOString() }).eq('id', ord.id);
      return error ? { ok: false, error: error.message } : { ok: true, done: `#${no} changed: ${what}` };
    }
    // 🔒 Dec 11 2026 — SEND ALL READY ORDERS to the courier at once (confirmed / packed, no tracking yet). First a list with
    // each buyer's check, then his YES, then one by one (an order the courier refuses is reported, the rest go on).
    if (act === 'send_courier_all') {
      const { data: rs } = await supabase.from('store_orders').select('id,order_no,customer_name,phone,address,district,upazila,status,total').eq('store_id', shop.id).in('status', ['confirmed', 'packed']).is('tracking', null).order('created_at').limit(40);
      const ready = (rs as Array<{ id: string; order_no: number; customer_name: string; phone: string; address: string | null; district: string | null; upazila: string | null; status: string; total: number }>) || [];
      if (!ready.length) return { ok: true, instruction: 'Say there is no confirmed order waiting for the courier (new orders must be confirmed first).' };
      const cs = await shopCouriers(shop.id);
      if (!cs.list.length) return { ok: false, instruction: 'Say no courier is connected yet: Orders › DELIVERY & COURIER › COURIERS (Steadfast, Pathao or RedX).' };
      const splitMap = new Map<number, string>();
      for (const g of ((args?.split as Array<{ courier?: string; order_nos?: number[] }>) || [])) for (const n of g.order_nos || []) { const c = normC(g.courier); if (c) splitMap.set(Number(n), c); }
      const rest = normC(args?.courier) || (cs.list.length === 1 ? cs.list[0] : '');
      const courierOf = (no: number) => splitMap.get(no) || rest;
      const bad = [...new Set([...splitMap.values(), rest].filter((c) => c && !cs.list.includes(c)))];
      if (bad.length) return { ok: false, instruction: `Say ${bad.map((c) => CN[c]).join(', ')} is not connected in his shop; connected: ${cs.list.map((c) => CN[c]).join(', ')}. Ask which to use.` };
      if (args?.confirmed !== true) {
        // fast: 5 buyers checked at the same time (owner: "কাজ করতে যেন এত সময় না নেয়")
        const one = async (o: typeof ready[number]) => {
          const ph = String(o.phone || '').replace(/\D/g, '').replace(/^88/, '');
          const chk = /^01[3-9]\d{8}$/.test(ph) ? await checkPhone(ph).catch(() => null) : null;
          let place = o.district || '';
          if (!place && o.address) { const { data: g } = await supabase.rpc('bd_guess_place', { p_address: o.address }); place = ((g || {}) as { district?: string }).district || ''; }
          return { no: o.order_no, name: o.customer_name, total: o.total, place: place || 'জেলা বোঝা যায়নি', verdict: chk && chk.ok ? (chk as { verdict?: string }).verdict : 'unknown' } as Record<string, unknown>;
        };
        const rows = [] as Array<Record<string, unknown>>;
        const list = ready.slice(0, 25);
        for (let i = 0; i < list.length; i += 5) rows.push(...(await Promise.all(list.slice(i, i + 5).map(one))));
        const risky = rows.filter((r) => r.verdict === 'RISK' || r.verdict === 'CAREFUL').map((r) => r.no);
        return { ok: false, needs_yes: true, count: ready.length, orders: rows, risky,
          instruction: `Nothing sent yet. Tell him in 2–3 short Bengali lines: ${ready.length}টা কনফার্ম অর্ডার কুরিয়ারের জন্য তৈরি; name the risky ones (${risky.join(', ') || 'নেই'}) and any with no district. ${ready.every((o) => courierOf(o.order_no)) ? `Read him the plan: ${[...new Set(ready.map((o) => courierOf(o.order_no)))].map((c) => `${CN[c]} → ${ready.filter((o) => courierOf(o.order_no) === c).map((o) => '#' + o.order_no).join(', ')}`).join('; ')}. Ask: "এভাবে পাঠাবো${risky.length ? ', নাকি ঝুঁকিরগুলো বাদ দিয়ে' : ''}?"` : `The shop has ${cs.list.length} couriers (${cs.list.map((c) => CN[c]).join(', ')}). Ask: "কোন কুরিয়ারে পাঠাবো? সব একটায়, নাকি ভাগ করে দেবেন?" — he may split by order numbers.`} Then call again with confirmed=true, courier (and split for his groups, skip for the ones left out) only after his clear yes to that exact plan.` };
      }
      const skip = new Set(((args?.skip as number[]) || []).map(Number));
      if (ready.some((o) => !skip.has(o.order_no) && !courierOf(o.order_no))) return { ok: false, instruction: `Nothing sent. Ask which courier (${cs.list.map((c) => CN[c]).join(', ')}) — all in one, or split by order numbers.` };
      const sentOk: Array<{ no: number; tracking: string; courier: string }> = [], failed: Array<{ no: number; why: string }> = [];
      const sendOne = async (o: typeof ready[number]) => {
        if (!o.district && o.address) {
          const { data: g } = await supabase.rpc('bd_guess_place', { p_address: o.address });
          const gg = (g || {}) as { district?: string | null; upazila?: string | null };
          if (gg.district) await supabase.from('store_orders').update({ district: gg.district, upazila: gg.upazila || null, place_auto: gg.upazila ? 'sure' : 'district' }).eq('id', o.id);
        }
        const c = courierOf(o.order_no);
        const { data: b, error } = await supabase.functions.invoke('store-courier', { body: { order_id: o.id, courier: c } });
        const r = (b || {}) as { ok?: boolean; tracking?: string; error?: string };
        if (!error && r.ok && r.tracking) sentOk.push({ no: o.order_no, tracking: r.tracking, courier: CN[c] }); else failed.push({ no: o.order_no, why: r.error || error?.message || 'courier refused' });
      };
      const go = ready.filter((x) => !skip.has(x.order_no));
      for (let i = 0; i < go.length; i += 4) await Promise.all(go.slice(i, i + 4).map(sendOne)); // 4 at a time
      return { ok: true, sent: sentOk, failed, skipped: Array.from(skip),
        instruction: `Say in 1–2 Bengali lines: ${[...new Set(sentOk.map((x) => x.courier))].map((c) => `${sentOk.filter((x) => x.courier === c).length}টা ${c}-এ`).join(', ') || '০টা'} গেছে${failed.length ? `, ${failed.length}টা যায়নি (${failed.map((f) => `#${f.no}: ${f.why}`).join('; ')})` : ''}. Offer to send the customers their tracking SMS/messages — only after his yes.` };
    }
    // Dec 8 2026 14:10 (owner): send ONE website order to the courier. Before asking YES, ROSE checks the buyer and finds the
    // district + thana from the full address (RPC bd_guess_place). After booking it gives a customer message with the
    // tracking code; ROSE reads it to the owner and sends it on WhatsApp / Messenger only after his YES.
    if (act === 'send_courier') {
      const no = Number(args?.order_no) || 0;
      if (!no) return { ok: false, instruction: 'Ask which order number to send.' };
      const { data: o } = await supabase.from('store_orders').select('id,order_no,customer_name,phone,address,district,upazila,tracking,courier,status,total').eq('store_id', shop.id).eq('order_no', no).maybeSingle();
      const ord = o as { id: string; order_no: number; customer_name: string; phone: string; address: string | null; district: string | null; upazila: string | null; tracking: string | null; courier: string | null; status: string; total: number } | null;
      if (!ord) return { ok: false, instruction: `Say order #${no} was not found in his shop.` };
      if (ord.tracking) return { ok: false, instruction: `Say order #${no} is already with ${ord.courier || 'the courier'} (tracking ${ord.tracking}).` };
      if (['cancelled', 'returned', 'delivered'].includes(ord.status)) return { ok: false, instruction: `Say order #${no} is ${ord.status}, so it cannot be sent.` };
      let district = ord.district || '', upazila = ord.upazila || '', found = false;
      if (!district && ord.address) {
        const { data: g } = await supabase.rpc('bd_guess_place', { p_address: ord.address });
        const gg = (g || {}) as { district?: string | null; upazila?: string | null };
        if (gg.district) { district = gg.district; upazila = gg.upazila || ''; found = true; }
      }
      const ph = String(ord.phone || '').replace(/\D/g, '').replace(/^88/, '');
      const cs1 = await shopCouriers(shop.id);
      if (!cs1.list.length) return { ok: false, instruction: 'Say no courier is connected yet: Orders › DELIVERY & COURIER › COURIERS.' };
      const cc = normC(args?.courier) || (cs1.list.length === 1 ? cs1.list[0] : '');
      if (cc && !cs1.list.includes(cc)) return { ok: false, instruction: `Say ${CN[cc]} is not connected; connected: ${cs1.list.map((c) => CN[c]).join(', ')}.` };
      if (!cc) return { ok: false, instruction: `Nothing sent. Ask which courier for #${no}: ${cs1.list.map((c) => CN[c]).join(', ')}. Then call again with courier.` };
      if (args?.confirmed !== true) {
        const chk = /^01[3-9]\d{8}$/.test(ph) ? await checkPhone(ph).catch(() => null) : null;
        const place = district ? `${upazila ? upazila + ', ' : ''}${district}` : 'জেলা/থানা বোঝা যায়নি';
        return { ok: false, needs_yes: true, order_no: no, customer: ord.customer_name, district: district || null, upazila: upazila || null, place_found_by_rose: found, customer_check: chk && chk.ok ? chk : null,
          instruction: `Nothing sent yet. In 1–2 short Bengali lines tell him: the buyer's check (${SAY_CHECK}) and the place (${place}${found ? ', ঠিকানা থেকে ROSE খুঁজে পেয়েছে' : ''}${upazila ? '' : '; থানা পরিষ্কার নয় — চাইলে কাস্টমারকে ফোন করে জেনে নিন'}). Then ask: "#${no} (${ord.customer_name}) ${CN[cc]}-এ পাঠাবো?" Call again with confirmed=true only if he clearly says yes.` };
      }
      if (found) await supabase.from('store_orders').update({ district, upazila: upazila || null, place_auto: upazila ? 'sure' : 'district' }).eq('id', ord.id);
      const { data: b, error } = await supabase.functions.invoke('store-courier', { body: { order_id: ord.id, courier: cc } });
      const res = (b || {}) as { ok?: boolean; tracking?: string; error?: string; cod?: number };
      if (error || !res.ok || !res.tracking) return { ok: false, instruction: `Say it could not be sent: ${res.error || error?.message || 'the courier did not accept it'}.` };
      const msg = `আসসালামু আলাইকুম ${ord.customer_name}, ${shop.name}-এ আপনার অর্ডার #${no} ${CN[cc]} কুরিয়ারে পাঠানো হয়েছে। ট্র্যাকিং কোড: ${res.tracking}। পার্সেল এলে ${res.cod ? `${res.cod} টাকা দিয়ে ` : ''}বুঝে নেবেন। ধন্যবাদ।`;
      return { ok: true, done: `order #${no} sent to ${CN[cc]}`, tracking: res.tracking, customer_phone: ph, customer_message: msg,
        instruction: `Say in one Bengali line that #${no} went to ${CN[cc]} with tracking ${res.tracking}. Then read him this customer message exactly: "${msg}" and ask "কাস্টমারকে SMS-এ পাঠাবো (দোকানের নিজের SMS), নাকি WhatsApp-এ?" Send it only after he says yes: SMS = shop_control customer_sms (order_nos [${no}], this exact text, confirmed=true); WhatsApp = trigger_phone_action whatsapp_message (contact ${ph}, this exact text). Never send it without his yes.` };
    }
    if (act === 'set_order_status') {
      const st = String(args?.status || '').toLowerCase();
      if (!STATUSES.includes(st)) return { ok: false, instruction: 'Ask which status: confirmed, packed, shipped, delivered, cancelled or returned.' };
      const no = Number(args?.order_no) || 0;
      if (!no) {
        if (st !== 'confirmed') return { ok: false, instruction: 'Ask for the order number.' };
        const { count } = await supabase.from('store_orders').select('id', { count: 'exact', head: true }).eq('store_id', shop.id).eq('status', 'new');
        if (!count) return { ok: true, instruction: 'Say there is no new order waiting.' };
        if (args?.confirmed !== true) return ask(`${count}টা নতুন অর্ডার কনফার্ম`);
        const { data: up, error } = await supabase.from('store_orders').update({ status: 'confirmed', updated_at: new Date().toISOString() }).eq('store_id', shop.id).eq('status', 'new').select('id');
        // 🔒 Dec 18 2026: say "done" only for rows that really changed (a blocked change used to sound like success)
        return error ? { ok: false, error: error.message } : !up?.length ? { ok: false, instruction: 'Say nothing changed: this account may not have the right to change these orders.' } : { ok: true, done: `${up.length} new orders confirmed` };
      }
      const { data: o } = await supabase.from('store_orders').select('id,status,customer_name,phone').eq('store_id', shop.id).eq('order_no', no).maybeSingle();
      if (!o) return { ok: false, instruction: `Say order #${no} was not found in his shop.` };
      if (args?.confirmed !== true) {
        // Dec 8 2026 12:50 (owner): before CONFIRM, ROSE checks the buyer and tells him; he can also look himself (EDIT › FRAUD CHECK)
        const ph = String((o as { phone?: string }).phone || '').replace(/\D/g, '').replace(/^88/, '');
        if (st === 'confirmed' && /^01[3-9]\d{8}$/.test(ph)) {
          const chk = await checkPhone(ph).catch(() => null);
          if (chk && chk.ok) return { ...ask(`#${no} (${o.customer_name}) অর্ডার CONFIRMED`), customer_check: chk, instruction: `Nothing changed yet. First tell him this buyer's check (${SAY_CHECK}) Then ask in one short Bengali line: "#${no} (${o.customer_name}) অর্ডার কনফার্ম করব?" and call again with confirmed=true only if he says yes.` };
        }
        return ask(`#${no} (${o.customer_name}) অর্ডার ${st.toUpperCase()}`);
      }
      const { data: up, error } = await supabase.from('store_orders').update({ status: st, updated_at: new Date().toISOString() }).eq('id', o.id).select('id');
      return error ? { ok: false, error: error.message } : !up?.length ? { ok: false, instruction: `Say #${no} did not change: this account may not have the right to change it.` } : { ok: true, done: `order #${no} is now ${st}` };
    }
    if (act === 'set_price' || act === 'set_stock') {
      const name = String(args?.product || '').trim();
      const val = Number(args?.value);
      if (!name || !Number.isFinite(val) || val < 0) return { ok: false, instruction: 'Ask which product and the new number.' };
      const { data: ps } = await supabase.from('store_products').select('id,name,price,stock').eq('store_id', shop.id).ilike('name', `%${name}%`).limit(5);
      const list = (ps as Array<{ id: string; name: string; price: number; stock: number | null }>) || [];
      if (!list.length) return { ok: false, instruction: `Say no product named "${name}" was found.` };
      const exact = list.filter((x) => x.name.trim().toLowerCase() === name.toLowerCase()); // 🔒 Dec 18 2026: the exact name wins
      if (list.length > 1 && exact.length !== 1) return { ok: false, instruction: `Ask which one: ${list.map((x) => x.name).join(', ')}.` };
      const p = exact.length === 1 ? exact[0] : list[0];
      const what = act === 'set_price' ? `${p.name}-এর দাম ${tk(p.price)} থেকে ${tk(val)}` : `${p.name}-এর স্টক ${p.stock ?? '-'} থেকে ${Math.round(val)}`;
      if (args?.confirmed !== true) return ask(what);
      const patch = act === 'set_price' ? { price: val } : { stock: Math.round(val) };
      const { data: up, error } = await supabase.from('store_products').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', p.id).select('id');
      return error ? { ok: false, error: error.message } : !up?.length ? { ok: false, instruction: 'Say nothing changed: this account may not have the right to change this product.' } : { ok: true, done: what };
    }
    if (act === 'publish') {
      const on = args?.on !== false;
      if (args?.confirmed !== true) return ask(on ? 'ওয়েবসাইট চালু' : 'ওয়েবসাইট বন্ধ (কাস্টমার আর দেখতে পাবে না)');
      const { error } = await supabase.from('stores').update({ published: on, updated_at: new Date().toISOString() }).eq('id', shop.id);
      return error ? { ok: false, error: error.message } : { ok: true, done: on ? 'website is on' : 'website is off' };
    }
    // Dec 7 2026 22:24 (owner OK): ORDER SHIELD 08 ONE IP, MANY NUMBERS
    if (act === 'risky_ips' || act === 'block_ip') {
      const { data: ips, error } = await supabase.rpc('shield_risky_ips', { p_store: shop.id });
      if (error) return { ok: false, error: error.message };
      const list = (ips as Array<{ ip: string; numbers: number; tries: number; blocked: boolean }>) || [];
      if (act === 'risky_ips') return { ok: true, ips: list, instruction: list.length ? 'Say in one short Bengali line how many numbers came from the top IP and whether it is blocked. Do not read the full IP aloud unless asked.' : 'Say: আজ কোনো IP থেকে অনেক নম্বরে অর্ডার আসেনি।' };
      const ip = String(args?.ip || '').trim() || list.find((x) => !x.blocked)?.ip || '';
      if (!ip) return { ok: false, instruction: 'Say: এখন ব্লক করার মতো কোনো IP নেই।' };
      const row = list.find((x) => x.ip === ip);
      if (args?.confirmed !== true) return ask(`যে IP থেকে ${row?.numbers ?? 'অনেকগুলো'}টা নম্বরে অর্ডার এসেছে, সেটা ৭ দিনের জন্য ব্লক`);
      const { error: e2 } = await supabase.rpc('shield_block_ip', { p_store: shop.id, p_ip: ip, p_days: 7 });
      return e2 ? { ok: false, error: e2.message } : { ok: true, done: 'IP blocked for 7 days (ORDER SHIELD › BLOCK LIST)' };
    }
    return { ok: false, instruction: 'Unknown shop action.' };
  } catch (e) {
    return { ok: false, error: String((e as Error)?.message || e).slice(0, 200) };
  }
}
