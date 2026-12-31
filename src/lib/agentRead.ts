/**
 * 🔒 ASK THE WHOLE SITE ANYTHING (owner MD YOUSUF KHAN, Dec 31 2026 09:59: "পুরোটা সাইট ওদের কাছে … কবে আসতেছে, কয় তারিখে আসতেছে, কখন বন্ধ হচ্ছে … কোনো কিছুই বলতে পারে না").
 * 09:58 he asked "কে কবে দোকান নিয়েছে": no tool held those dates, so she could not know. Now the thinking mind (agentMind.ts) reads the site's own lists itself:
 * it chooses the list, the conditions, the order and how to count. Read only, with HIS OWN login: the database rules decide what he may see (the ROSE
 * admin all shops, a shop owner only his own). Never in here: emails, phone numbers, addresses, birth dates, order buyers' names, passwords, keys, tokens, other
 * people's talks. Two lists of 11:34 are held tighter in the code: "messages" = only the inbox of HIS OWN business (the admin too), numbers and mail addresses in the
 * words hidden (hidePrivate); "mails" = person and shop, the mail address itself is taken out. Own file.
 */
import { supabase } from './supabase';

type Row = Record<string, unknown>;
/** me = everybody's own things · business = his own shops (the admin: every shop) · admin = the whole site */
export type Role = 'me' | 'business' | 'admin';
type List = { who: Role; say: string; cols: string; from?: string; time?: string; load?: (ids: string[] | null) => Promise<Row[]>; shape?: (r: Row) => Row[] };
const S = 'store_id', U = 'user_id';
export const LISTS: Record<string, List> = {
  shops: { who: 'business', say: 'every shop: when it was taken / opened, owner, whether the owner signed in with Gmail, open or closed, domain, plan, plan start and end, products, orders; own_products = put in by the owner himself, sample_products = the ready-made ones every new shop is born with (NOT his work); own_banner, own_logo, payment_number = has he set his own yet', cols: 'shop,owner,owner_gmail,taken_on,open,domain,plan,plan_start,plan_end,days_left,products,own_products,sample_products,own_banner,own_logo,payment_number,orders,last_order,sells_online,verified', time: 'taken_on', load: shops },
  plans: { who: 'admin', say: 'website plans and free days, also of people who have not made a shop', cols: 'person,shop,plan,months,start,end,amount,given_on', time: 'start', load: plans },
  accounts: { who: 'admin', say: 'people with a ROSE account; days_not_seen = whole days since they last used ROSE or signed in on the website; mail_kind = Gmail or another mail; everybody here has signed in at least once', cols: 'id,full_name,account_mode,plan,paid_until,business_access,is_blocked,created_at,last_seen_at,tokens_used_voice,tokens_used_text', from: 'profiles', time: 'created_at' },
  orders: { who: 'business', say: 'orders of the shops', cols: `${S},order_no,district,items,total,delivery,discount,status,payment_method,payment_status,paid_amount,courier,created_at,updated_at,courier_sent_at`, from: 'store_orders', time: 'created_at' },
  products: { who: 'business', say: 'products of the shops; made_by = "the owner" or "sample" (ready-made, came with the shop, not his work). "What did he upload" = only made_by the owner', cols: `${S},images,name,short_description,price,old_price,cost_price,stock,active,on_offer,created_at,updated_at`, from: 'store_products', time: 'created_at' },
  left_orders: { who: 'business', say: 'people who began an order and did not finish', cols: `${S},district,items,total,created_at,updated_at`, from: 'store_checkout_drafts', time: 'updated_at' },
  reviews: { who: 'business', say: 'product reviews', cols: `${S},stars,body,reply,approved,created_at`, from: 'store_reviews', time: 'created_at' },
  site_visitors: { who: 'admin', say: 'visits of myrosebd.com itself, one row a page (count different "visitor" for people)', cols: 'visitor,ev,path,source,ad,device,created_at', from: 'site_visits', time: 'created_at' },
  shop_visits: { who: 'business', say: 'visits in the shops, one row a look (days and hours, which product, from where, city; count different "visitor" for people); last 30 days, or from from_day', cols: 'shop,visitor,ev,product_name,source,ad,device,city,created_at', from: 'rpc:shop_visit_rows', time: 'created_at' },
  shop_visitors: { who: 'admin', say: 'visitors of each shop in short: now, today, 7 days, orders', cols: 'name,published,now,today,week,orders', load: async () => ((await supabase.rpc('admin_site_visitors')).data as Row[]) || [] },
  payments: { who: 'admin', say: 'money requests for websites', cols: `${U},plan,months,amount,method,status,created_at,reviewed_at`, from: 'store_payment_requests', time: 'created_at' },
  rose_payments: { who: 'admin', say: 'money requests for ROSE itself', cols: `${U},plan_name,amount_bdt,method,status,created_at,reviewed_at`, from: 'payment_requests', time: 'created_at' },
  bills: { who: 'admin', say: 'bills of MY ROSE BD', cols: 'no,name,items,total,discount,paid,status,method,period_from,period_to,paid_at,sent_at,created_at', from: 'admin_invoices', time: 'created_at' },
  problems: { who: 'admin', say: 'problems users reported', cols: `${U},category,message,page,status,admin_reply,created_at`, from: 'user_reports', time: 'created_at' },
  mails: { who: 'admin', say: 'every mail the site sent by itself: to whom (person, shop), which mail, sent or failed, when. welcome = after making an account; shop_welcome = the first mail after taking a shop, WITH the guide video; shop_step_* = the daily help mails (product, logo, courier, pay, share …); bill_auto = bill; staff_invite', cols: `${U},email,kind,status,error,created_at`, from: 'email_logs', time: 'created_at' },
  logins: { who: 'admin', say: 'who came into ROSE / the site when, on phone or computer (one row a visit); a shop can only be taken by signing in, mostly with Google', cols: `${U},event,platform,created_at`, from: 'login_events', time: 'created_at' },
  money_sms: { who: 'admin', say: 'bKash / Nagad payment messages that came in', cols: 'method,amount,received_at,used_for', from: 'payment_sms', time: 'received_at' },
  messages: { who: 'business', say: 'the messages of HIS OWN Page, Messenger, WhatsApp and comments, one row each: who wrote, in = from the customer, out = our answer, at what time, answered by AI or waiting (needs_human). Give from_day (and to_day) WITHOUT conditions and you get who wrote, how many people, how many are new, first and last time, one line each', cols: 'sender_id,customer_name,channel,direction,body,ai_generated,needs_human,status,created_at', from: 'business_messages', time: 'created_at' },
  app_errors: { who: 'admin', say: 'errors the site or app wrote down by itself', cols: 'app,page,msg,count,first_at,last_at', from: 'app_errors', time: 'last_at' },
  expenses: { who: 'business', say: 'costs written down for the shop', cols: `${S},kind,amount,spent_on,supplier,created_at`, from: 'store_expenses', time: 'created_at' },
  team_jobs: { who: 'business', say: 'jobs given to the team (MIRA, ARIN, ZAYAN, NAIRA) and what became of them', cols: 'agent,title,status,result,check_note,created_at,updated_at', from: 'agent_tasks', time: 'created_at' },
  page_posts: { who: 'business', say: 'posts of his Facebook Pages made with ROSE and their numbers', cols: 'page_name,kind,message,stats,created_at', from: 'fb_page_posts', time: 'created_at' },
  my_account: { who: 'me', say: 'his own ROSE account: since when, kind, plan, until when, what is left', cols: 'full_name,account_mode,plan,paid_until,business_access,premium_voice_left,premium_text_left,created_at', from: 'profiles' },
  my_tasks: { who: 'me', say: 'his own tasks and reminders', cols: 'title,notes,due_at,remind_at,done,created_at', from: 'user_tasks', time: 'due_at' },
  my_money: { who: 'me', say: 'what he spent himself, written down with ROSE', cols: 'amount,note,category,spent_at', from: 'user_expenses', time: 'spent_at' },
  my_routine: { who: 'me', say: 'his weekly routine and his exams with dates', cols: 'items,exams,updated_at', from: 'user_routine' },
  my_classes: { who: 'me', say: 'his class times (day_of_week 0 = Sunday)', cols: 'day_of_week,start_time,end_time,subject,note', from: 'study_routines' },
  my_study_notes: { who: 'me', say: 'study notes he kept', cols: 'subject,chapter,title,content,created_at', from: 'study_notes', time: 'created_at' },
  my_tests: { who: 'me', say: 'practice tests he took, with marks', cols: 'subject,title,score,total,created_at', from: 'practice_tests', time: 'created_at' },
  my_notes: { who: 'me', say: 'what ROSE was asked to remember about him', cols: 'category,content,importance,created_at', from: 'rose_memories', time: 'created_at' },
  my_notifications: { who: 'me', say: 'notifications he got', cols: 'title,body,read_at,created_at', from: 'notifications', time: 'created_at' },
  site_reviews: { who: 'admin', say: 'what people wrote about ROSE', cols: 'name,stars,body,approved,reply,created_at', from: 'site_reviews', time: 'created_at' },
};
const iso = (t: unknown) => /^\d{4}-\d\d-\d\dT/.test(String(t));
/** 2026-12-31T03:59:00Z → "2026-12-31 09:59" (Dhaka) */
export const dhaka = (t: unknown): string => (iso(t) ? (String(t) > '2099' ? 'lifetime' : new Date(+new Date(String(t)) + 6 * 36e5).toISOString().slice(0, 16).replace('T', ' ')) : String(t ?? ''));

/** phone numbers and mail addresses inside a text are not shown to the mind (it answers aloud) */
export const hidePrivate = (t: string): string => t.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[mail]').replace(/(?:\+|00)?[0-9০-৯](?:[\s-]?[0-9০-৯]){9,14}/g, '[number]');
/** his own business inbox only, also for the admin: other shops' talks are nobody's here */
async function myBusiness(uid: string): Promise<{ id: string; name: string }> { const { data } = await supabase.from('businesses').select('id,name').eq('owner_id', uid).order('created_at').limit(1).maybeSingle(); const d = data as { id?: string; name?: string } | null; return { id: String(d?.id || ''), name: String(d?.name || '').trim().toLowerCase() }; }
/** one person: the name, or the Messenger number when there is no name */
const who = (r: Row) => String(r.customer_name || r.sender_id || 'no name').trim().toLowerCase();
/** the inbox keeps many Messenger messages twice (once from Facebook at once, once from the later copy, without sender): the same words of the same person within a minute = one */
export function once(rows: Row[], pageName = ''): Row[] {
  const at = new Map<string, number>();
  return [...rows].sort((x, y) => String(x.created_at).localeCompare(String(y.created_at)) || String(y.sender_id || '').localeCompare(String(x.sender_id || ''))).filter((r) => {
    if (r.direction === 'in' && pageName && who(r) === pageName) return false; // our own Page's words, filed as if a customer wrote them
    const k = `${who(r)}|${r.direction}|${String(r.body || '').replace(/\s+/g, ' ').trim()}`, t = +new Date(String(r.created_at)), p = at.get(k);
    at.set(k, t); return p === undefined || t - p > 60000;
  });
}
/** who wrote, one line a person (rows alone were counted by eye and our own answers taken for theirs, exam Dec 31 11:43). before = who had written earlier */
export function writers(rows: Row[], before: Set<string>, known: boolean): Row {
  const g = new Map<string, Row[]>();
  rows.filter((r) => r.direction === 'in').forEach((r) => g.set(who(r), [...(g.get(who(r)) || []), r]));
  const each = [...g.entries()].map(([k, x]) => { const t = x.map((r) => String(r.created_at)).sort(); return { name: hidePrivate(String(x[0].customer_name || 'no name')), by: x[0].channel, messages: x.length, first: dhaka(t[0]), last: dhaka(t[t.length - 1]), ...(known ? { new_person: !before.has(k) } : {}) }; }).sort((a, b) => a.first.localeCompare(b.first));
  // 🔒 Dec 31 2026 13:20 (exam 13): whose words are the last ones? "what is urgent" named a payment number and forgot the customer who had been waiting since morning
  const wait = [...g.entries()].flatMap(([k, x]) => { const t = String([...x].sort((a, b) => String(a.created_at).localeCompare(String(b.created_at))).pop()!.created_at), l = x.filter((r) => String(r.created_at) === t); return rows.some((r) => r.direction !== 'in' && who(r) === k && String(r.created_at) > t) ? [] : [{ name: hidePrivate(String(x[0].customer_name || 'no name')), by: x[0].channel, since: dhaka(t), last_words: hidePrivate(String(l[0].body || '')).slice(0, 160) }]; });
  return { nobody_answered_after_their_last_words: wait, customers_who_wrote: each.length, ...(known ? { new_people: each.filter((x) => x.new_person).length } : {}), messages_from_customers: each.reduce((n, x) => n + x.messages, 0), first_message: each[0]?.first || '', last_message: each.map((x) => x.last).sort().pop() || '', each: each.slice(-60), ...(new Set(rows.map((r) => dhaka(r.created_at).slice(0, 10))).size > 1 ? { per_day: peoplePer(rows, 'day').groups } : {}), note: 'these numbers are counted: say them as they are (one day against another: per_day). "[number]" = a WhatsApp customer without a name' };
}
/** messages per day / hour / channel: PEOPLE and their own messages, never rows with our answers in them (exam 13, Dec 31 2026: 106 rows were told as "106 জন", it was 20 people) */
export function peoplePer(kept: Row[], by: string, to = ''): Row {
  const l = kept.filter((r) => r.direction === 'in' && (!to || dhaka(r.created_at).slice(0, 10) <= to));
  const at = (r: Row) => { const t = dhaka(r.created_at); return by === 'day' || by === 'created_at' ? t.slice(0, 10) : by === 'month' ? t.slice(0, 7) : by === 'hour' ? t.slice(11, 13) : by === 'weekday' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${t.slice(0, 10)}T00:00Z`).getUTCDay()] : String(r[by] ?? ''); };
  const g = new Map<string, Row[]>(); l.forEach((r) => g.set(at(r), [...(g.get(at(r)) || []), r]));
  return { ok: true, people_in_all: new Set(l.map(who)).size, messages_from_customers_in_all: l.length, groups: [...g.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-60).map(([k, x]) => ({ [by === 'created_at' ? 'day' : by]: k, people: new Set(x.map(who)).size, messages_from_customers: x.length })), note: 'people = different persons, messages_from_customers = what they wrote; our own answers are not in it' };
}
async function people(): Promise<{ byId: Map<string, string>; byMail: Map<string, string> }> {
  const { data } = await supabase.from('profiles').select('id,email,full_name').limit(1000);
  const l = (data || []) as Array<{ id: string; email: string; full_name: string | null }>;
  return { byId: new Map(l.map((p) => [p.id, p.full_name || 'নাম দেয়নি'])), byMail: new Map(l.map((p) => [String(p.email).toLowerCase(), p.id])) };
}
/** "since midnight" given as a condition instead of from_day → the counted list of people all the same (10 were counted by eye, it was 8; exam Dec 31 12:18) */
export function plainMessages(a: Ask): Ask {
  const o: Ask = { ...a, where: [] };
  for (const w of a.where || []) {
    const d = /^\d{4}-\d\d-\d\d/.exec(String(w.value ?? ''))?.[0];
    if (w.col === 'created_at' && d && /^>=?$/.test(String(w.is))) o.from_day = o.from_day || d;
    else if (w.col === 'created_at' && d && /^<=?$/.test(String(w.is))) o.to_day = o.to_day || d;
    else if (w.col === 'created_at' && d) { o.from_day = d; o.to_day = d; }
    else if (!(w.col === 'direction' && /^in/i.test(String(w.value)))) o.where!.push(w);
  }
  return o;
}
const okFrom = (a: Ask) => /^\d{4}-\d\d-\d\d$/.test(a.from_day || '');
const RANK: Role[] = ['me', 'business', 'admin'];
export const mayRead = (role: Role, list: string): boolean => Boolean(LISTS[list]) && RANK.indexOf(LISTS[list].who) <= RANK.indexOf(role);
/** the shops that are really his. Other shops' open pages are public in the database, so a shop owner's answer must be held to these */
async function myShops(uid: string, mail: string): Promise<string[]> {
  const [a, b] = await Promise.all([supabase.from('stores').select('id').eq('owner_id', uid), supabase.from('store_staff').select('store_id').eq('email', mail).eq('role', 'owner').eq('suspended', false)]);
  return [...new Set([...((a.data || []) as Row[]).map((x) => String(x.id)), ...((b.data || []) as Row[]).map((x) => String(x.store_id))])];
}
async function base(only: string[] | null) {
  const [p, s, w] = await Promise.all([people(), (only ? supabase.from('stores').select(SHOP_COLS).in('id', only) : supabase.from('stores').select(SHOP_COLS)).order('created_at').limit(1000), supabase.from('website_access').select('email,plan,months,amount,starts_at,ends_at,created_at').limit(1000)]);
  if (s.error) throw s.error;
  const plan = ((w.data || []) as Row[]).map((x): Row => ({ ...x, uid: p.byMail.get(String(x.email).toLowerCase()) || '' }));
  return { p, s: (s.data || []) as Row[], plan };
}
/** every new shop is born with sample products and banners: their pictures are ours ("photo-…", also with its full web address). His own picture is one he uploaded (Dec 31 2026 11:59: 23 products were called his own, 4 were) */
export const ownPicture = (u: unknown): boolean => { const t = String(u || ''); return Boolean(t) && !/(^|unsplash\.com\/)photo-/.test(t); };
const SHOP_COLS = 'logo_url,banners,pay_numbers,id,name,owner_id,published,suspended,custom_domain,domain_ready,online_shop,verified,created_at';
const planName = (x?: Row) => (!x ? 'none' : /trial/i.test(String(x.plan)) ? 'free days (trial)' : String(x.ends_at) > '2099' ? `${x.plan} lifetime` : String(x.plan));
async function shops(only: string[] | null): Promise<Row[]> {
  const b = await base(only), ids = b.s.map((x) => x.id as string);
  const [o, g] = await Promise.all([supabase.from('store_orders').select('store_id,created_at').in('store_id', ids).order('created_at', { ascending: false }).limit(1000), supabase.from('store_products').select('store_id,images').in('store_id', ids).eq('active', true).limit(1000)]);
  const ord = (o.data || []) as Row[], pro = (g.data || []) as Row[];
  return b.s.map((s) => {
    const w = b.plan.find((x) => x.uid === s.owner_id), mine = ord.filter((x) => x.store_id === s.id), his = pro.filter((x) => x.store_id === s.id), own = (x: Row) => ownPicture((x.images as string[] | null)?.[0]);
    return { shop: s.name, owner: b.p.byId.get(String(s.owner_id)) || '', owner_gmail: [...b.p.byMail].some(([m, id]) => id === s.owner_id && /@gmail\.com$/.test(m)) ? 'yes' : 'no', taken_on: s.created_at, open: Boolean(s.published && !s.suspended), domain: s.custom_domain ? `${s.custom_domain}${s.domain_ready ? '' : ' (not live yet)'}` : 'myrosebd.com address', plan: planName(w), plan_start: w?.starts_at || '', plan_end: w?.ends_at || '', days_left: w && String(w.ends_at) < '2099' ? Math.ceil((+new Date(String(w.ends_at)) - Date.now()) / 864e5) : '', products: his.length, own_products: his.filter(own).length, sample_products: his.filter((x) => !own(x)).length, own_banner: ((Array.isArray(s.banners) ? s.banners : []) as Row[]).some((b) => ownPicture(b?.img)) ? 'yes' : 'no', own_logo: s.logo_url ? 'yes' : 'no', payment_number: Object.values((s.pay_numbers || {}) as Row).some((v) => /\d{5}/.test(JSON.stringify(v ?? ''))) ? 'yes' : 'no', orders: mine.length, last_order: mine[0]?.created_at || 'none yet', sells_online: s.online_shop === false ? 'the owner switched it off; the website itself is open' : 'yes', verified: s.verified };
  });
}
async function plans(): Promise<Row[]> {
  const b = await base(null);
  return b.plan.map((w) => ({ person: b.p.byId.get(String(w.uid)) || 'no account yet', shop: b.s.filter((s) => s.owner_id === w.uid).map((s) => s.name).join(', ') || 'no shop made', plan: planName(w), months: w.months, start: w.starts_at, end: w.ends_at, amount: w.amount, given_on: w.created_at }));
}

export type Ask = { list?: string; where?: Array<{ col?: string; is?: string; value?: unknown }>; from_day?: string; from_time?: string; to_day?: string; sort?: string; newest_first?: boolean; group_by?: string; sum?: string; different?: string; limit?: number };
const OPS = ['=', '!=', '>', '<', '>=', '<=', 'has'];
export const askProps = (role: Role) => ({
  list: { type: 'STRING', enum: Object.keys(LISTS).filter((k) => mayRead(role, k)), description: Object.entries(LISTS).filter(([k]) => mayRead(role, k)).map(([k, l]) => `${k} = ${l.say} [${l.cols.replace(S, 'shop').replace(U, 'person')}]`).join('; ') },
  where: { type: 'ARRAY', description: 'conditions, all must fit', items: { type: 'OBJECT', properties: { col: { type: 'STRING' }, is: { type: 'STRING', enum: OPS, description: 'has = the text contains it' }, value: { type: 'STRING' } } } },
  from_day: { type: 'STRING', description: 'YYYY-MM-DD, from this day on' }, from_time: { type: 'STRING', description: 'HH:MM (24 hours, Dhaka) on from_day, when he names a clock time' }, to_day: { type: 'STRING', description: 'YYYY-MM-DD, up to and with this day' },
  sort: { type: 'STRING', description: 'column' }, newest_first: { type: 'BOOLEAN' },
  group_by: { type: 'STRING', description: 'count per value of a column, or per "day", "weekday", "month", "hour"' }, sum: { type: 'STRING', description: 'with or without group_by: add up this number column' }, different: { type: 'STRING', description: 'count only different values of this column, e.g. visitor' },
  limit: { type: 'NUMBER', description: 'rows to give back, at most 60' },
});
const ORDER: Record<string, string> = { money_sms: 'received_at', my_money: 'spent_at', my_routine: 'updated_at', app_errors: 'last_at', my_classes: 'day_of_week' };
const num = (v: unknown) => (typeof v === 'boolean' ? NaN : Number(v));
/** conditions, counting and sorting, on rows already read (exported for the test) */
export function sift(rows: Row[], a: Ask, time = '', now = Date.now()): Row {
  const cols = new Set(rows.flatMap((r) => Object.keys(r)));
  const wrong = [...(a.where || []).map((w) => w.col), a.sort, a.sum, a.different].filter((c) => c && rows.length && !cols.has(c));
  if (wrong.length) return { ok: false, error: `no such column: ${wrong.join(', ')}. Columns: ${[...cols].join(', ')}` };
  const day = (r: Row) => dhaka(r[time]).slice(0, 10);
  let l = rows.filter((r) => (!time || ((!a.from_day || day(r) >= a.from_day) && (!a.to_day || day(r) <= a.to_day))) && (a.where || []).every((w) => {
    const x = r[w.col || ''], v0 = String(w.value ?? '').trim(), v = typeof x === 'boolean' ? (/^(0|false|no|না)$/i.test(v0) ? 'false' : 'true') : v0, t = dhaka(x), n = v !== '' && !Number.isNaN(num(x)) && !Number.isNaN(Number(v));
    const c = n ? num(x) - Number(v) : t.toLowerCase().localeCompare(v.toLowerCase());
    return w.is === 'has' ? (typeof x === 'object' ? JSON.stringify(x) : t).toLowerCase().includes(v.toLowerCase()) : w.is === '!=' ? c !== 0 : w.is === '>' ? c > 0 : w.is === '<' ? c < 0 : w.is === '>=' ? c >= 0 : w.is === '<=' ? c <= 0 : c === 0;
  }));
  const add = (x: Row[]) => ({ count: a.different ? new Set(x.map((r) => String(r[a.different!]))).size : x.length, ...(a.sum ? { sum: Math.round(x.reduce((s, r) => s + (num(r[a.sum!]) || 0), 0) * 100) / 100 } : {}) });
  if (a.group_by && a.group_by === time) a = { ...a, group_by: 'day' }; // "per created_at" means per day (tried Dec 31 10:21)
  if (a.group_by) {
    const by = (r: Row) => { const t = dhaka(r[time]); return a.group_by === 'day' ? t.slice(0, 10) : a.group_by === 'month' ? t.slice(0, 7) : a.group_by === 'hour' ? t.slice(11, 13) : a.group_by === 'weekday' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${t.slice(0, 10)}T00:00Z`).getUTCDay()] : dhaka(r[a.group_by!]); };
    const g = new Map<string, Row[]>(); l.forEach((r) => g.set(by(r), [...(g.get(by(r)) || []), r]));
    const out: Row[] = [...g.entries()].map(([k, x]) => ({ [a.group_by!]: k, ...add(x) }));
    out.sort((x, y) => (/day|month|hour/.test(a.group_by!) ? String(x[a.group_by!]).localeCompare(String(y[a.group_by!])) : Number(y.count) - Number(x.count)));
    const back = (n: number) => dhaka(new Date(now - n * 864e5).toISOString()).slice(0, 10), part = (f: number, t: number) => ({ from: back(f), to: back(t), ...add(l.filter((r) => day(r) >= back(f) && day(r) <= back(t))) });
    return { ok: true, ...add(l), ...(a.group_by === 'day' ? { today_and_6_days_before: part(6, 0), the_7_days_before_that: part(13, 7) } : {}), groups: out.slice(-60) };
  }
  const s = a.sort || time;
  if (s) l = [...l].sort((x, y) => { const p = num(x[s]), q = num(y[s]); const c = !Number.isNaN(p) && !Number.isNaN(q) ? p - q : String(x[s] ?? '').localeCompare(String(y[s] ?? '')); return a.newest_first ? -c : c; });
  const n = Math.min(60, Math.max(1, Number(a.limit) || 60));
  if (!l.length && rows.length && (a.where || []).length) return { ok: true, count: 0, rows: [], note: `nothing fits the condition, but the list has ${rows.length} rows without it. Names can be written in the other script (হুডি / hoodie), so ask again without the condition or with the other word.` };
  return { ok: true, ...add(l), ...(l.length > n ? { shown: n } : {}), ...(l.length > 12 ? { note: 'count is the number of ALL rows here. To know how many of them fit something, ask this list again with where / group_by; do not count rows by eye.' } : {}), rows: l.slice(0, n).map((r) => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== null && v !== '').map(([k, v]) => [k, iso(v) ? dhaka(v) : typeof v === 'object' ? JSON.stringify(v).slice(0, 300) : typeof v === 'string' ? v.slice(0, 260) : v]))) };
}

/** who of these had written before? A question a person made 26 questions to the database and 4 seconds of silence on his phone (Dec 31 2026 13:39) */
async function oldNames(biz: string, names: string[], before: string): Promise<string[] | null> {
  const got = new Set<string>(); let rest = names;
  for (let i = 0; i < 4 && rest.length; i++) {
    const { data, error } = await supabase.from('business_messages').select('customer_name').eq('business_id', biz).eq('direction', 'in').in('customer_name', rest).lt('created_at', before).order('created_at', { ascending: false }).limit(1000);
    if (error) return null;
    ((data || []) as Row[]).forEach((r) => got.add(String(r.customer_name)));
    rest = rest.filter((n) => !got.has(n)); if ((data || []).length < 1000) break;
  }
  return [...got].map((n) => n.trim().toLowerCase());
}
export async function readSite(a: Ask, role: Role): Promise<Row> {
  const l = LISTS[String(a.list)];
  if (/^(site_visitors|shop_visits)$/.test(String(a.list)) && !a.different && !a.sum) a = { ...a, different: 'visitor' }; // people, not page views (its first try counted pages, Dec 31 10:10)
  if (a.list === 'messages') a = plainMessages(a);
  if (!l || !mayRead(role, String(a.list))) return { ok: false, error: `lists: ${Object.keys(LISTS).filter((k) => mayRead(role, k)).join(', ')}` };
  try {
    const { data: ses } = await supabase.auth.getSession(), me = ses.session?.user;
    if (!me) return { ok: false, error: 'not signed in' };
    const own = l.who === 'me' || /^(team_jobs|page_posts)$/.test(String(a.list)); // his own rows only, also for the admin
    const inbox = a.list === 'messages' ? await myBusiness(me.id) : null, biz = inbox?.id || '';
    if (a.list === 'messages' && !biz) return { ok: true, count: 0, note: 'he has no business inbox' };
    const only = l.who === 'business' && role !== 'admin' && !own && !biz ? await myShops(me.id, String(me.email || '').toLowerCase()) : null;
    if (only && !only.length) return { ok: true, count: 0, note: 'he has no shop of his own' };
    if (l.load) return sift(await l.load(only), a, l.time);
    const rows: Row[] = [], from = /^([01]\d|2[0-3]):[0-5]\d$/.test(a.from_time || '') ? a.from_time : '00:00';
    for (let i = 0; i < 6; i++) { // at most 6000 rows, the newest first
      const rpc = /^rpc:/.test(l.from!), okDay = /^\d{4}-\d\d-\d\d$/.test(a.from_day || '');
      let q = (rpc ? supabase.rpc(l.from!.slice(4), okDay ? { p_from: `${a.from_day}T${from}:00+06:00` } : {}).select(l.cols) : supabase.from(l.from!).select(l.cols)).order(ORDER[String(a.list)] || 'created_at', { ascending: false }).range(i * 1000, i * 1000 + 999);
      if (own) q = q.eq(a.list === 'my_account' ? 'id' : 'user_id', me.id);
      if (biz) q = q.eq('business_id', biz);
      if (only && !rpc) q = q.in('store_id', only); // shop_visit_rows holds itself to his own shops
      if (okDay && l.time) q = q.gte(l.time, `${a.from_day}T${from}:00+06:00`);
      const { data, error } = await q;
      if (error) return { ok: false, error: error.message.slice(0, 120) };
      rows.push(...((data || []) as unknown as Row[]));
      if ((data || []).length < 1000) break;
    }
    const st = rows.some((r) => r[S]) ? new Map(((await supabase.from('stores').select('id,name').limit(1000)).data || []).map((x) => [x.id as string, x.name as string])) : null;
    const pp = rows.some((r) => r[U]) ? (await people()).byId : null;
    if (a.list === 'products') rows.forEach((r) => { r.made_by = ownPicture((r.images as string[] | null)?.[0]) ? 'the owner' : 'sample'; delete r.images; });
    if (a.list === 'mails') { // a mail of the timer has only the address: whose it is, is looked up here and the address itself stays out
      const [p, s] = await Promise.all([people(), supabase.from('stores').select('name,owner_id').limit(1000)]);
      rows.forEach((r) => { const id = String(r[U] || p.byMail.get(String(r.email || '').toLowerCase()) || ''); r[U] = id || null; r.shop = ((s.data || []) as Row[]).filter((x) => x.owner_id === id).map((x) => x.name).join(', '); delete r.email; if (r.error) r.error = hidePrivate(String(r.error)); });
    }
    if (biz) {
      const kept = once(rows, inbox?.name), clean = (l: Row[]) => l.map(({ sender_id: _i, ...r }): Row => ({ ...r, customer_name: hidePrivate(String(r.customer_name || 'no name')), body: hidePrivate(String(r.body || '')) }));
      if (!a.group_by && !(a.where || []).length) {
        const l = kept.filter((r) => !a.to_day || dhaka(r.created_at).slice(0, 10) <= a.to_day), names = [...new Set(l.filter((r) => r.direction === 'in' && r.customer_name).map((r) => String(r.customer_name)))].slice(0, 100);
        const old = okFrom(a) && names.length ? await oldNames(biz, names, `${a.from_day}T${from}:00+06:00`) : null;
        return { ok: true, counted_from: okFrom(a) ? `${a.from_day} ${from}` : 'the beginning', ...writers(l, new Set(old || []), Boolean(old)), last_words: (sift(clean(l), { newest_first: true, limit: 25 }, 'created_at') as Row).rows };
      }
      if (a.group_by && !(a.where || []).length && !a.sum && /^(day|created_at|month|hour|weekday|channel)$/.test(a.group_by)) return peoplePer(kept, a.group_by, a.to_day);
      rows.splice(0, rows.length, ...clean(kept));
    }
    // 🔒 Dec 31 2026 14:40 (exam 21): two who had signed in on the website two days ago were called "not here for weeks": the later of "used ROSE" and "signed in" counts
    if (a.list === 'accounts') { const { data } = await supabase.rpc('admin_customers', { p_q: '' }), inAt = new Map(((data || []) as Row[]).map((x) => [String(x.id), String(x.last_sign_in_at || '')])); rows.forEach((r) => { const t = inAt.get(String(r.id)); if (t && (!r.last_seen_at || +new Date(t) > +new Date(String(r.last_seen_at)))) r.last_seen_at = t; }); }
    if (a.list === 'accounts') { const g = new Set([...(await people()).byMail].filter(([m]) => /@gmail\.com$/.test(m)).map(([, id]) => id)); rows.forEach((r) => { r.mail_kind = g.has(String(r.id)) ? 'Gmail' : 'another mail'; delete r.id; }); }
    if (a.list === 'accounts') rows.forEach((r) => { r.days_not_seen = Math.floor((Date.now() - +new Date(String(r.last_seen_at || r.created_at))) / 864e5); r.last_seen_at = r.last_seen_at || 'never came back'; }); // an empty date was counted wrong (exam Dec 31 11:17)
    const full = rows.map((r) => { const { [S]: s, [U]: u, ...o } = r; return { ...(s ? { shop: st?.get(String(s)) || 'a shop' } : {}), ...(u ? { person: pp?.get(String(u)) || 'someone' } : {}), ...o }; });
    if (a.different === 'visitor' && !a.group_by) { // single looks say nothing: per day, and what / where from
      const per = (g: string) => (sift(full, { ...a, group_by: g }, l.time).groups as Row[] | undefined)?.slice(g === 'day' ? -31 : 0, g === 'day' ? undefined : 15);
      return { ...sift(full, { ...a, group_by: 'day' }, l.time), per_source: per('source'), ...(a.list === 'shop_visits' ? { per_shop: per('shop'), per_product: per('product_name') } : { per_page: per('path') }) };
    }
    if (a.list === 'accounts') { // 🔒 Dec 31 2026 14:55 (exam 22: "27, and 7 more", there were 21): who stays away is counted here, with the names, never by the mind
      const gone = (n: number) => { const x = (full as Row[]).filter((r) => Number(r.days_not_seen) >= n).sort((x1, x2) => Number(x2.days_not_seen) - Number(x1.days_not_seen)); return { people: x.length, names: x.slice(0, 60).map((r) => `${r.full_name || 'no name'} (${r.days_not_seen})`).join(', ') }; };
      return { ...sift(full, a, l.time), stayed_away_counted: { all_accounts: full.length, days_7_or_more: gone(7), days_14_or_more: { people: gone(14).people }, days_30_or_more: { people: gone(30).people }, note: 'counted over ALL accounts, take this number and these names as they stand; (n) = days' } };
    }
    return sift(full, a, l.time);
  } catch (e) { return { ok: false, error: String((e as Error)?.message || e).slice(0, 120) }; }
}
