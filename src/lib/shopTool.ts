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
      'The owner\'s own shop WEBSITE (myrosebd.com shop): read its numbers and run it. Use when he asks about his shop/website sales, orders, customers, stock ("আজ কত বিক্রি হলো", "নতুন অর্ডার কয়টা", "স্টক কত"), or asks about the courier day ("আজ কয়টা কুরিয়ারে গেল", "কাল কোনগুলো যায়নি", "রাতে যে অর্ডার এসেছে ওগুলো গেছে?", "আজ কুরিয়ারে কী কী দিতে হবে": courier_day), or asks to confirm/ship/cancel an order, change a product price or stock, or turn the website on/off, or block an IP that sent orders from many numbers ("IP ব্লক করো" after ROSE warned him: call risky_ips, then block_ip), or check a customer before sending ("এই নাম্বারটা চেক করো", "১০৪৮ অর্ডারের কাস্টমার ভালো কিনা দেখো": check_customer), or send ONE website order to the courier ("১০৪৮ কুরিয়ারে পাঠাও": send_courier — first call without confirmed, say the check + district/thana and ask; after he says yes call again with confirmed=true; then read the customer message it returns and ask before sending it with trigger_phone_action whatsapp_message / messenger_message). For ANY change: first tell him exactly what will change and ask; call with confirmed=true only after he clearly says yes.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: { type: 'STRING', description: 'courier_day (the courier day book: what went to the courier today / yesterday, last send time, which orders are still to send — left from yesterday, came last night after the last send, came today — and which are not confirmed; use for any question about today\'s / yesterday\'s courier), brain (what ROSE learned about his shop: read it BEFORE writing any ad, post, product text or customer reply for his shop; learn = read the shop again now), summary, products (count, out of stock, best sellers), list_orders, set_order_status, set_price, set_stock, publish, risky_ips, block_ip check_customer (courier record of a phone number, or of an order\'s number) or send_courier (book ONE website order with the shop\'s courier: ROSE checks the buyer and finds district + thana from the address first)' },
        days: { type: 'NUMBER', description: 'For summary: 1 (today), 7, 30 or 90. Default 1' },
        status: { type: 'STRING', description: 'For list_orders: new, confirmed, packed, shipped, delivered, cancelled, returned, pending (= not delivered yet) or all. For set_order_status: the new status' },
        order_no: { type: 'NUMBER', description: 'For set_order_status: the order number, e.g. 1045. Use 0 with status confirmed to confirm ALL new orders' },
        product: { type: 'STRING', description: 'For set_price / set_stock: product name in his words' },
        value: { type: 'NUMBER', description: 'For set_price: new price in Taka. For set_stock: new stock count' },
        phone: { type: 'STRING', description: 'For check_customer: the 11-digit number. Empty + order_no = that order\'s number' },
        ip: { type: 'STRING', description: 'For block_ip: the IP from risky_ips. Empty = the riskiest IP today' },
        on: { type: 'BOOLEAN', description: 'For publish: true = website on, false = off' },
        confirmed: { type: 'BOOLEAN', description: 'true ONLY after the owner said yes to this exact change' },
      },
      required: ['action'],
    },
  };
}

const STATUSES = ['new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'];
const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;

export async function runShopTool(args: any): Promise<Record<string, unknown>> {
  try {
    const { data: u } = await supabase.auth.getUser();
    const uid = u?.user?.id;
    if (!uid) return { ok: false, instruction: 'Tell him to sign in first.' };
    const { data: shop } = await supabase.from('stores').select('id,name,published').eq('owner_id', uid).order('created_at').limit(1).maybeSingle();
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
      if (args?.confirmed !== true) {
        const chk = /^01[3-9]\d{8}$/.test(ph) ? await checkPhone(ph).catch(() => null) : null;
        const place = district ? `${upazila ? upazila + ', ' : ''}${district}` : 'জেলা/থানা বোঝা যায়নি';
        return { ok: false, needs_yes: true, order_no: no, customer: ord.customer_name, district: district || null, upazila: upazila || null, place_found_by_rose: found, customer_check: chk && chk.ok ? chk : null,
          instruction: `Nothing sent yet. In 1–2 short Bengali lines tell him: the buyer's check (${SAY_CHECK}) and the place (${place}${found ? ', ঠিকানা থেকে ROSE খুঁজে পেয়েছে' : ''}${upazila ? '' : '; থানা পরিষ্কার নয় — চাইলে কাস্টমারকে ফোন করে জেনে নিন'}). Then ask: "#${no} (${ord.customer_name}) Steadfast-এ পাঠাবো?" Call again with confirmed=true only if he clearly says yes.` };
      }
      if (found) await supabase.from('store_orders').update({ district, upazila: upazila || null, place_auto: upazila ? 'sure' : 'district' }).eq('id', ord.id);
      const { data: b, error } = await supabase.functions.invoke('store-courier', { body: { order_id: ord.id, courier: 'steadfast' } });
      const res = (b || {}) as { ok?: boolean; tracking?: string; error?: string; cod?: number };
      if (error || !res.ok || !res.tracking) return { ok: false, instruction: `Say it could not be sent: ${res.error || error?.message || 'the courier did not accept it'}.` };
      const msg = `আসসালামু আলাইকুম ${ord.customer_name}, ${shop.name}-এ আপনার অর্ডার #${no} Steadfast কুরিয়ারে পাঠানো হয়েছে। ট্র্যাকিং কোড: ${res.tracking}। পার্সেল এলে ${res.cod ? `${res.cod} টাকা দিয়ে ` : ''}বুঝে নেবেন। ধন্যবাদ।`;
      return { ok: true, done: `order #${no} sent to Steadfast`, tracking: res.tracking, customer_phone: ph, customer_message: msg,
        instruction: `Say in one Bengali line that #${no} went to Steadfast with tracking ${res.tracking}. Then read him this customer message exactly: "${msg}" and ask "কাস্টমারকে WhatsApp-এ পাঠাবো, নাকি Messenger-এ?" Send it only after he says yes, with trigger_phone_action (whatsapp_message or messenger_message, contact ${ph}, this exact text). Never send it without his yes.` };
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
        const { error } = await supabase.from('store_orders').update({ status: 'confirmed', updated_at: new Date().toISOString() }).eq('store_id', shop.id).eq('status', 'new');
        return error ? { ok: false, error: error.message } : { ok: true, done: `${count} new orders confirmed` };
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
      const { error } = await supabase.from('store_orders').update({ status: st, updated_at: new Date().toISOString() }).eq('id', o.id);
      return error ? { ok: false, error: error.message } : { ok: true, done: `order #${no} is now ${st}` };
    }
    if (act === 'set_price' || act === 'set_stock') {
      const name = String(args?.product || '').trim();
      const val = Number(args?.value);
      if (!name || !Number.isFinite(val) || val < 0) return { ok: false, instruction: 'Ask which product and the new number.' };
      const { data: ps } = await supabase.from('store_products').select('id,name,price,stock').eq('store_id', shop.id).ilike('name', `%${name}%`).limit(5);
      const list = (ps as Array<{ id: string; name: string; price: number; stock: number | null }>) || [];
      if (!list.length) return { ok: false, instruction: `Say no product named "${name}" was found.` };
      if (list.length > 1) return { ok: false, instruction: `Ask which one: ${list.map((x) => x.name).join(', ')}.` };
      const p = list[0];
      const what = act === 'set_price' ? `${p.name}-এর দাম ${tk(p.price)} থেকে ${tk(val)}` : `${p.name}-এর স্টক ${p.stock ?? '-'} থেকে ${Math.round(val)}`;
      if (args?.confirmed !== true) return ask(what);
      const patch = act === 'set_price' ? { price: val } : { stock: Math.round(val) };
      const { error } = await supabase.from('store_products').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', p.id);
      return error ? { ok: false, error: error.message } : { ok: true, done: what };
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
