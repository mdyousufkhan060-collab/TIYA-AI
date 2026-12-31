/**
 * 🔒 ASK THE WHOLE SITE ANYTHING (owner MD YOUSUF KHAN, Dec 31 2026 09:59: "পুরোটা সাইট ওদের কাছে … কবে আসতেছে, কয় তারিখে আসতেছে, কখন বন্ধ হচ্ছে … কোনো কিছুই বলতে পারে না").
 * 09:58 he asked "কে কবে দোকান নিয়েছে": no tool held those dates, so she could not know. Now the thinking mind (agentMind.ts) reads the site's own lists itself:
 * it chooses the list, the conditions, the order and how to count. Read only, with HIS OWN login: the database rules decide what he may see (the ROSE
 * admin all shops, a shop owner only his own). Never in here: emails, phone numbers, addresses, birth dates, buyers' names, passwords, keys, tokens, other
 * people's talks. Own file.
 */
import { supabase } from './supabase';

type Row = Record<string, unknown>;
type List = { say: string; cols: string; from?: string; time?: string; load?: () => Promise<Row[]> };
const S = 'store_id', U = 'user_id';
export const LISTS: Record<string, List> = {
  shops: { say: 'every shop: when it was taken / opened, owner, open or closed, domain, plan, plan start and end, products, orders', cols: 'shop,owner,taken_on,open,domain,plan,plan_start,plan_end,days_left,products,orders,last_order,online_shop,verified', time: 'taken_on', load: shops },
  plans: { say: 'website plans and free days, also of people who have not made a shop', cols: 'person,shop,plan,months,start,end,amount,given_on', time: 'start', load: plans },
  accounts: { say: 'people with a ROSE account', cols: 'full_name,account_mode,plan,paid_until,business_access,is_blocked,created_at,last_seen_at,tokens_used_voice,tokens_used_text', from: 'profiles', time: 'created_at' },
  orders: { say: 'orders of the shops', cols: `${S},order_no,district,items,total,delivery,discount,status,payment_method,payment_status,paid_amount,courier,created_at,updated_at,courier_sent_at`, from: 'store_orders', time: 'created_at' },
  products: { say: 'products of the shops', cols: `${S},name,price,old_price,cost_price,stock,active,on_offer,created_at,updated_at`, from: 'store_products', time: 'created_at' },
  left_orders: { say: 'people who began an order and did not finish', cols: `${S},district,items,total,created_at,updated_at`, from: 'store_checkout_drafts', time: 'updated_at' },
  reviews: { say: 'product reviews', cols: `${S},stars,body,reply,approved,created_at`, from: 'store_reviews', time: 'created_at' },
  site_visitors: { say: 'visits of myrosebd.com itself, one row a page (count different "visitor" for people)', cols: 'visitor,ev,path,source,ad,device,created_at', from: 'site_visits', time: 'created_at' },
  shop_visits: { say: 'visits in the shops, one row a look (days and hours, which product, from where, city; count different "visitor" for people); last 30 days, or from from_day', cols: 'shop,visitor,ev,product_name,source,ad,device,city,created_at', from: 'rpc:shop_visit_rows', time: 'created_at' },
  shop_visitors: { say: 'visitors of each shop in short: now, today, 7 days, orders', cols: 'name,published,now,today,week,orders', load: async () => ((await supabase.rpc('admin_site_visitors')).data as Row[]) || [] },
  payments: { say: 'money requests for websites', cols: `${U},plan,months,amount,method,status,created_at,reviewed_at`, from: 'store_payment_requests', time: 'created_at' },
  rose_payments: { say: 'money requests for ROSE itself', cols: `${U},plan_name,amount_bdt,method,status,created_at,reviewed_at`, from: 'payment_requests', time: 'created_at' },
  bills: { say: 'bills of MY ROSE BD', cols: 'no,name,items,total,discount,paid,status,method,period_from,period_to,paid_at,sent_at,created_at', from: 'admin_invoices', time: 'created_at' },
  problems: { say: 'problems users reported', cols: `${U},category,message,page,status,admin_reply,created_at`, from: 'user_reports', time: 'created_at' },
  site_reviews: { say: 'what people wrote about ROSE', cols: 'name,stars,body,approved,reply,created_at', from: 'site_reviews', time: 'created_at' },
};
const iso = (t: unknown) => /^\d{4}-\d\d-\d\dT/.test(String(t));
/** 2026-12-31T03:59:00Z → "2026-12-31 09:59" (Dhaka) */
export const dhaka = (t: unknown): string => (iso(t) ? (String(t) > '2099' ? 'lifetime' : new Date(+new Date(String(t)) + 6 * 36e5).toISOString().slice(0, 16).replace('T', ' ')) : String(t ?? ''));

async function people(): Promise<{ byId: Map<string, string>; byMail: Map<string, string> }> {
  const { data } = await supabase.from('profiles').select('id,email,full_name').limit(1000);
  const l = (data || []) as Array<{ id: string; email: string; full_name: string | null }>;
  return { byId: new Map(l.map((p) => [p.id, p.full_name || 'নাম দেয়নি'])), byMail: new Map(l.map((p) => [String(p.email).toLowerCase(), p.id])) };
}
async function base() {
  const [p, s, w] = await Promise.all([people(), supabase.from('stores').select('id,name,owner_id,published,suspended,custom_domain,domain_ready,online_shop,verified,created_at').order('created_at').limit(1000), supabase.from('website_access').select('email,plan,months,amount,starts_at,ends_at,created_at').limit(1000)]);
  if (s.error) throw s.error;
  const plan = ((w.data || []) as Row[]).map((x): Row => ({ ...x, uid: p.byMail.get(String(x.email).toLowerCase()) || '' }));
  return { p, s: (s.data || []) as Row[], plan };
}
const planName = (x?: Row) => (!x ? 'none' : /trial/i.test(String(x.plan)) ? 'free days (trial)' : String(x.ends_at) > '2099' ? `${x.plan} lifetime` : String(x.plan));
async function shops(): Promise<Row[]> {
  const b = await base(), ids = b.s.map((x) => x.id as string);
  const [o, g] = await Promise.all([supabase.from('store_orders').select('store_id,created_at').in('store_id', ids).order('created_at', { ascending: false }).limit(1000), supabase.from('store_products').select('store_id').in('store_id', ids).eq('active', true).limit(1000)]);
  const ord = (o.data || []) as Row[], pro = (g.data || []) as Row[];
  return b.s.map((s) => {
    const w = b.plan.find((x) => x.uid === s.owner_id), mine = ord.filter((x) => x.store_id === s.id);
    return { shop: s.name, owner: b.p.byId.get(String(s.owner_id)) || '', taken_on: s.created_at, open: Boolean(s.published && !s.suspended), domain: s.custom_domain ? `${s.custom_domain}${s.domain_ready ? '' : ' (not live yet)'}` : 'myrosebd.com address', plan: planName(w), plan_start: w?.starts_at || '', plan_end: w?.ends_at || '', days_left: w && String(w.ends_at) < '2099' ? Math.ceil((+new Date(String(w.ends_at)) - Date.now()) / 864e5) : '', products: pro.filter((x) => x.store_id === s.id).length, orders: mine.length, last_order: mine[0]?.created_at || 'none yet', online_shop: s.online_shop, verified: s.verified };
  });
}
async function plans(): Promise<Row[]> {
  const b = await base();
  return b.plan.map((w) => ({ person: b.p.byId.get(String(w.uid)) || 'no account yet', shop: b.s.filter((s) => s.owner_id === w.uid).map((s) => s.name).join(', ') || 'no shop made', plan: planName(w), months: w.months, start: w.starts_at, end: w.ends_at, amount: w.amount, given_on: w.created_at }));
}

export type Ask = { list?: string; where?: Array<{ col?: string; is?: string; value?: unknown }>; from_day?: string; to_day?: string; sort?: string; newest_first?: boolean; group_by?: string; sum?: string; different?: string; limit?: number };
const OPS = ['=', '!=', '>', '<', '>=', '<=', 'has'];
export const ASK_PROPS = {
  list: { type: 'STRING', enum: Object.keys(LISTS), description: Object.entries(LISTS).map(([k, l]) => `${k} = ${l.say} [${l.cols.replace(S, 'shop').replace(U, 'person')}]`).join('; ') },
  where: { type: 'ARRAY', description: 'conditions, all must fit', items: { type: 'OBJECT', properties: { col: { type: 'STRING' }, is: { type: 'STRING', enum: OPS, description: 'has = the text contains it' }, value: { type: 'STRING' } } } },
  from_day: { type: 'STRING', description: 'YYYY-MM-DD, from this day on' }, to_day: { type: 'STRING', description: 'YYYY-MM-DD, up to and with this day' },
  sort: { type: 'STRING', description: 'column' }, newest_first: { type: 'BOOLEAN' },
  group_by: { type: 'STRING', description: 'count per value of a column, or per "day", "weekday", "month", "hour"' }, sum: { type: 'STRING', description: 'with or without group_by: add up this number column' }, different: { type: 'STRING', description: 'count only different values of this column, e.g. visitor' },
  limit: { type: 'NUMBER', description: 'rows to give back, at most 60' },
};
const num = (v: unknown) => (typeof v === 'boolean' ? NaN : Number(v));
/** conditions, counting and sorting, on rows already read (exported for the test) */
export function sift(rows: Row[], a: Ask, time = ''): Row {
  const cols = new Set(rows.flatMap((r) => Object.keys(r)));
  const wrong = [...(a.where || []).map((w) => w.col), a.sort, a.sum, a.different].filter((c) => c && rows.length && !cols.has(c));
  if (wrong.length) return { ok: false, error: `no such column: ${wrong.join(', ')}. Columns: ${[...cols].join(', ')}` };
  const day = (r: Row) => dhaka(r[time]).slice(0, 10);
  let l = rows.filter((r) => (!time || ((!a.from_day || day(r) >= a.from_day) && (!a.to_day || day(r) <= a.to_day))) && (a.where || []).every((w) => {
    const x = r[w.col || ''], v = String(w.value ?? '').trim(), t = dhaka(x), n = v !== '' && !Number.isNaN(num(x)) && !Number.isNaN(Number(v));
    const c = n ? num(x) - Number(v) : t.toLowerCase().localeCompare(v.toLowerCase());
    return w.is === 'has' ? (typeof x === 'object' ? JSON.stringify(x) : t).toLowerCase().includes(v.toLowerCase()) : w.is === '!=' ? c !== 0 : w.is === '>' ? c > 0 : w.is === '<' ? c < 0 : w.is === '>=' ? c >= 0 : w.is === '<=' ? c <= 0 : c === 0;
  }));
  const add = (x: Row[]) => ({ count: a.different ? new Set(x.map((r) => String(r[a.different!]))).size : x.length, ...(a.sum ? { sum: Math.round(x.reduce((s, r) => s + (num(r[a.sum!]) || 0), 0) * 100) / 100 } : {}) });
  if (a.group_by) {
    const by = (r: Row) => { const t = dhaka(r[time]); return a.group_by === 'day' ? t.slice(0, 10) : a.group_by === 'month' ? t.slice(0, 7) : a.group_by === 'hour' ? t.slice(11, 13) : a.group_by === 'weekday' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${t.slice(0, 10)}T00:00Z`).getUTCDay()] : dhaka(r[a.group_by!]); };
    const g = new Map<string, Row[]>(); l.forEach((r) => g.set(by(r), [...(g.get(by(r)) || []), r]));
    const out: Row[] = [...g.entries()].map(([k, x]) => ({ [a.group_by!]: k, ...add(x) }));
    out.sort((x, y) => (/day|month|hour/.test(a.group_by!) ? String(x[a.group_by!]).localeCompare(String(y[a.group_by!])) : Number(y.count) - Number(x.count)));
    return { ok: true, ...add(l), groups: out.slice(-60) };
  }
  const s = a.sort || time;
  if (s) l = [...l].sort((x, y) => { const p = num(x[s]), q = num(y[s]); const c = !Number.isNaN(p) && !Number.isNaN(q) ? p - q : String(x[s] ?? '').localeCompare(String(y[s] ?? '')); return a.newest_first ? -c : c; });
  const n = Math.min(60, Math.max(1, Number(a.limit) || 40));
  return { ok: true, ...add(l), ...(l.length > n ? { shown: n } : {}), rows: l.slice(0, n).map((r) => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== null && v !== '').map(([k, v]) => [k, iso(v) ? dhaka(v) : typeof v === 'object' ? JSON.stringify(v).slice(0, 300) : typeof v === 'string' ? v.slice(0, 260) : v]))) };
}

export async function readSite(a: Ask): Promise<Row> {
  const l = LISTS[String(a.list)];
  if (/^(site_visitors|shop_visits)$/.test(String(a.list)) && !a.different && !a.sum) a = { ...a, different: 'visitor' }; // people, not page views (its first try counted pages, Dec 31 10:10)
  if (!l) return { ok: false, error: `lists: ${Object.keys(LISTS).join(', ')}` };
  try {
    if (l.load) return sift(await l.load(), a, l.time);
    const rows: Row[] = [];
    for (let i = 0; i < 6; i++) { // at most 6000 rows, the newest first
      const rpc = /^rpc:/.test(l.from!), okDay = /^\d{4}-\d\d-\d\d$/.test(a.from_day || '');
      let q = (rpc ? supabase.rpc(l.from!.slice(4), okDay ? { p_from: `${a.from_day}T00:00:00+06:00` } : {}).select(l.cols) : supabase.from(l.from!).select(l.cols)).order('created_at', { ascending: false }).range(i * 1000, i * 1000 + 999);
      if (okDay && l.time) q = q.gte(l.time, `${a.from_day}T00:00:00+06:00`);
      const { data, error } = await q;
      if (error) return { ok: false, error: error.message.slice(0, 120) };
      rows.push(...((data || []) as unknown as Row[]));
      if ((data || []).length < 1000) break;
    }
    const st = rows.some((r) => r[S]) ? new Map(((await supabase.from('stores').select('id,name').limit(1000)).data || []).map((x) => [x.id as string, x.name as string])) : null;
    const pp = rows.some((r) => r[U]) ? (await people()).byId : null;
    return sift(rows.map((r) => { const { [S]: s, [U]: u, ...o } = r; return { ...(s ? { shop: st?.get(String(s)) || 'a shop' } : {}), ...(u ? { person: pp?.get(String(u)) || 'someone' } : {}), ...o }; }), a, l.time);
  } catch (e) { return { ok: false, error: String((e as Error)?.message || e).slice(0, 120) }; }
}
