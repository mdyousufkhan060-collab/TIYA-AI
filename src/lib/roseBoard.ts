/**
 * 🔒 Dec 28 2026 10:46 (owner OK on ROSE-Draws-Design.jpg): ROSE DRAWS ON THE SCREEN WHILE SHE TALKS. No new bar and no new button: he asks in his own
 * words ("এঁকে দেখাও", "চার্টে দেখাও", "তালিকা করে দাও") and her tool draw_board gives one small description; our own drawing (BoardArt.tsx) shows it on
 * the home (RoseBoard.tsx). Four forms: chart · picture (what goes in → the thing → what comes out) · circle (a cycle) · list.
 * Shop numbers are never the AI's: for sales / orders / today's tasks the app reads the real rows itself (his own login and rules), and a chart
 * must say where its numbers come from. Nothing is stored on the server. Works with the free key and Premium alike. Own file.
 */
import { supabase } from './supabase';

export type BoardItem = { name: string; small?: string; icon?: string; value?: number; done?: boolean; right?: string };
export type Board = { id: number; from: number; kind: 'chart' | 'picture' | 'circle' | 'list'; title: string; note?: string; unit?: string; centre?: BoardItem; items: BoardItem[]; outs: BoardItem[] };

let board: Board | null = null;
let n = 0;
let drewAt = 0;
export const boardNow = (): Board | null => board;
export function setBoard(b: Board | null): void {
  board = b; if (b) drewAt = Date.now();
  try { window.dispatchEvent(new Event('rose-board')); } catch { /* no window */ }
}

/** his words ask for a drawing (only to put the tool in front and give the step voice room; the AI itself decides by meaning) */
export const wantsBoard = (t: string): boolean => /আঁক|এঁকে|একে (দেখা|বুঝা|বোঝা|দা)|চার্ট|গ্রাফ|ডায়াগ্রাম|ডায়াগ্রাম|বোর্ড|তালিকা|লিস্ট|ছক|সাজিয়ে (দাও|দেখাও)|সাজিয়ে (দাও|দেখাও)|\b(draw|chart|graph|diagram|board)\b/i.test(t);

const ICON = /\p{Extended_Pictographic}/u;
const clean = (s: unknown, max: number) => String(s ?? '').replace(/[\u0000-\u001f<>*_`#]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
export const toNumber = (s: string): number => {
  const t = s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/,(?=\d)/g, '');
  const m = t.match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : NaN;
};
/** "name | value or a short line | emoji", in any order after the name */
export function readItem(raw: unknown, chart = false): BoardItem | null {
  const parts = clean(raw, 160).split('|').map((x) => x.trim()).filter(Boolean);
  const it: BoardItem = { name: '' };
  for (const p of parts) {
    if (!it.icon && ICON.test(p) && [...p].length <= 5) { it.icon = p; continue; }
    if (!it.name) {
      const e = p.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*(.+)$/u);
      const z = p.match(/^(.+?)\s*(\p{Extended_Pictographic}\uFE0F?)$/u); // "সূর্য ☀️" without the line between
      if (e && !it.icon) { it.icon = e[1]; it.name = e[2].slice(0, 60); } else if (z && !it.icon) { it.icon = z[2]; it.name = z[1].slice(0, 60); } else it.name = p.slice(0, 60);
      continue;
    }
    if (chart && it.value === undefined) { const v = toNumber(p); if (Number.isFinite(v)) { it.value = v; continue; } }
    if (!it.small) it.small = p.slice(0, 70);
  }
  return it.name && (!chart || (it.value !== undefined && it.value >= 0)) ? it : null;
}
const readList = (l: unknown, max: number, chart = false) => (Array.isArray(l) ? l : []).slice(0, max).map((x) => readItem(x, chart)).filter((x): x is BoardItem => !!x);

export function buildBoardTool(): Record<string, unknown> {
  const list = (d: string) => ({ type: 'ARRAY', items: { type: 'STRING' }, description: d });
  return {
    name: 'draw_board',
    description: 'DRAW ON HIS SCREEN while you talk. Use it when he asks to draw, show in a chart / picture / list, or to arrange something ("এঁকে দেখাও", "চার্টে দেখাও", "ছবি এঁকে বোঝাও", "কাজগুলো সাজিয়ে দাও", "তালিকা করো"), and when a study topic is really clearer as a picture. Not for small talk, not for every answer. '
      + 'kind: chart = numbers side by side; picture = one thing in the middle, what goes in and what comes out (photosynthesis, a machine, a business); circle = anything called a cycle (চক্র: water cycle, life cycle), always circle and never picture; list = steps, tasks, things to buy, comparison points. '
      + 'All words on the board in simple Bangla, short (1-4 words). Each item is ONE string: "name | value or short line | emoji", e.g. "পানি | 💧", "ভিডিও আপলোড | সকাল ১০টা | 🎬", for a chart "শুক্র | 6500". '
      + 'His shop\'s sales or orders IN A CHART / DRAWN ("এই সপ্তাহের বিক্রি চার্টে দেখাও") → THIS tool, not shop_control, with source shop_sales_7_days or shop_orders_7_days; the whole account of the shop / our business today ("হিসাবটা এঁকে বুঝাও", "কী অবস্থা এঁকে দেখাও") → source today_business; who took a website from us ("আজকে কে কে ওয়েবসাইট নিছে এঁকে দেখাও") → source new_websites (+ days); his tasks of today → source my_tasks_today: give only source, the app puts the real names and numbers. Speech writes "এঁকে" also as "একে". "সরাও / মুছে দাও" → action clear. One more line on the same list → action add.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: { type: 'STRING', enum: ['draw', 'add', 'clear'], description: 'draw = a new board (default)' },
        kind: { type: 'STRING', enum: ['chart', 'picture', 'circle', 'list'] },
        title: { type: 'STRING', description: 'short Bangla title' },
        items: list('chart: the bars (2-10). list: the lines (1-10). circle: the steps in order (3-6). picture: what goes IN (0-3)'),
        outs: list('picture only: what comes OUT (0-3)'),
        centre: { type: 'STRING', description: 'picture: the thing in the middle, "name | emoji"; circle: the word in the middle (optional)' },
        unit: { type: 'STRING', description: 'chart: ৳, %, kg… (optional)' },
        note: { type: 'STRING', description: 'one short line under the drawing (optional)' },
        numbers_from: { type: 'STRING', enum: ['he_said', 'tool', 'general'], description: 'chart: where the numbers come from: he_said = he told them; tool = another tool gave them now; general = well-known facts you are really sure of; not sure → do not draw, say so. Never made-up numbers.' },
        source: { type: 'STRING', enum: ['shop_sales_7_days', 'shop_orders_7_days', 'today_business', 'new_websites', 'my_tasks_today'], description: 'real data of his own account, read by the app' },
        days: { type: 'NUMBER', description: 'new_websites: how many days back, 1 = today (default), 2 = today and yesterday, 7 = this week' },
        shop: { type: 'STRING', description: 'with a shop source: which shop, only if he named one' },
      },
      required: ['action'],
    },
  };
}

const DAY = 864e5;
const dayStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return +d; };
const bnNo = (x: number | string) => String(x).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);

/** "সকাল ১০:৪৯" */
const clockBn = (d: Date) => { const h = d.getHours(); return `${h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকেল' : h < 20 ? 'সন্ধ্যা' : 'রাত'} ${bnNo(`${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`)}`; };

async function myShop(want: string): Promise<{ id: string; name: string } | null> {
  const { data: u } = await supabase.auth.getUser();
  const uid = u?.user?.id;
  if (!uid) return null;
  const same = (s: { name: string; slug?: string }) => { const w = want.toLowerCase().replace(/[\s-]+/g, ''); return (s.name || '').toLowerCase().replace(/[\s-]+/g, '').includes(w) || (s.slug || '').replace(/-/g, '').includes(w); };
  const { data: own } = await supabase.from('stores').select('id,name,slug').eq('owner_id', uid).order('created_at').limit(20);
  const mine = (own as Array<{ id: string; name: string; slug: string }>) || [];
  if (!want) return mine[0] || null;
  const hit = mine.find(same);
  if (hit) return hit;
  const { data: adm } = await supabase.rpc('is_admin'); // the server answers for the signed-in person; the rows below have their own rules anyway
  if (adm !== true) return null;
  const { data: all } = await supabase.from('stores').select('id,name,slug').eq('published', true).limit(500);
  return ((all as Array<{ id: string; name: string; slug: string }>) || []).find(same) || null;
}

const isAdmin = async () => (await supabase.rpc('is_admin')).data === true; // the server decides; every read below has its own rule too
const PLAN: Record<string, string> = { trial: '১৫ দিন ফ্রি', starter: 'Starter প্ল্যান', business: 'Business প্ল্যান', lifetime: 'Lifetime' };

/** who took a website from us (admin only: admin_store_list refuses everybody else). Names, time, plan and products; never a phone or an e-mail. */
async function newWebsites(days: number): Promise<Partial<Board> | string> {
  if (!(await isAdmin())) return 'Only the ROSE admin can see who took a website. Tell him that kindly.';
  const { data, error } = await supabase.rpc('admin_store_list');
  if (error) return 'The list of websites could not be read just now.';
  const all = (data as Array<{ name: string; created_at: string; plan: string | null; products: number }>) || [];
  const from = dayStart() - (days - 1) * DAY, hit = all.filter((x) => +new Date(x.created_at) >= from), show = hit.length ? hit.slice(0, 10) : all.slice(0, 5);
  if (!show.length) return 'No website has been taken yet.';
  const when = (t: string) => { const d = new Date(t), today = +d >= dayStart(); return today ? `আজ ${clockBn(d)}` : +d >= dayStart() - DAY ? `কাল ${clockBn(d)}` : d.toLocaleDateString('bn-BD', { day: 'numeric', month: 'long' }); };
  return {
    kind: 'list', title: hit.length ? (days === 1 ? 'আজ যারা ওয়েবসাইট নিয়েছে' : days === 2 ? 'আজ আর কাল যারা ওয়েবসাইট নিয়েছে' : `${bnNo(days)} দিনে যারা ওয়েবসাইট নিয়েছে`) : 'শেষ যারা ওয়েবসাইট নিয়েছে',
    items: show.map((x) => ({ name: clean(x.name, 50) || 'নাম নেই', small: `${when(x.created_at)} · ${x.products ? `${bnNo(x.products)}টা পণ্য` : 'এখনো পণ্য দেয়নি'}`, right: PLAN[String(x.plan || '')] || (x.plan ? clean(x.plan, 14) : 'প্ল্যান নেই') })),
    note: hit.length ? `মোট ${bnNo(hit.length)}টা ওয়েবসাইট` : days === 1 ? 'আজ এখনো নতুন কেউ নেয়নি' : `${bnNo(days)} দিনে নতুন কেউ নেয়নি`,
  };
}

/** "হিসাবটা এঁকে বুঝাও": today at a glance. Admin without a shop's name = MY ROSE BD itself; else that shop. Real rows only. */
async function todayBusiness(shopName: string): Promise<Partial<Board> | string> {
  const a = new Date(dayStart()).toISOString(), tk = (x: unknown) => `৳${bnNo(Math.round(Number(x) || 0).toLocaleString('en-IN'))}`, own = shopName ? null : await myShop('');
  if (!shopName && !own) {
    if (!(await isAdmin())) return 'He has no shop yet.';
    const [d, o, l, r, w] = await Promise.all([supabase.rpc('admin_dash', { p_days: 0 }), supabase.rpc('admin_overview'), supabase.rpc('admin_store_list'),
      supabase.from('store_orders').select('total,status').gte('created_at', a).limit(5000), supabase.from('store_orders').select('id', { count: 'exact', head: true }).eq('status', 'new')]);
    const D = d.data as { today?: number; yesterday?: number; now?: number } | null, O = o.data as { new_today?: number } | null, L = l.data as Array<{ created_at: string }> | null, R = ((r.data as Array<{ total: number; status: string }>) || []).filter((x) => x.status !== 'cancelled');
    const items: BoardItem[] = [];
    if (D) items.push({ name: 'ওয়েবসাইটে এসেছে', small: `গতকাল ${bnNo(D.yesterday || 0)} জন · এখন আছে ${bnNo(D.now || 0)} জন`, icon: '👀', right: `${bnNo(D.today || 0)} জন` });
    if (L) items.push({ name: 'নতুন ওয়েবসাইট নিয়েছে', small: `মোট ${bnNo(L.length)}টা দোকান`, icon: '🛍️', right: `${bnNo(L.filter((x) => x.created_at && +new Date(x.created_at) >= dayStart()).length)}টা` });
    if (O) items.push({ name: 'নতুন অ্যাকাউন্ট', icon: '👤', right: `${bnNo(O.new_today || 0)}টা` });
    if (!r.error) { items.push({ name: 'সব দোকানের অর্ডার', small: w.error ? undefined : `এখনো নতুন পড়ে আছে ${bnNo(w.count || 0)}টা`, icon: '📦', right: `${bnNo(R.length)}টা` }); items.push({ name: 'সব দোকানের বিক্রি', icon: '💰', right: tk(R.reduce((q, x) => q + Number(x.total || 0), 0)) }); }
    return items.length ? { kind: 'list', title: 'আজকের হিসাব', items, note: 'MY ROSE BD · বাতিল অর্ডার বাদে' } : 'Today\'s numbers could not be read just now.';
  }
  const s = own || (await myShop(shopName));
  if (!s) return `No shop of his named "${shopName}" was found. Ask which shop.`;
  const [r, w, v] = await Promise.all([supabase.from('store_orders').select('total,status,created_at').eq('store_id', s.id).gte('created_at', new Date(dayStart() - DAY).toISOString()).limit(5000),
    supabase.from('store_orders').select('id', { count: 'exact', head: true }).eq('store_id', s.id).eq('status', 'new'), supabase.rpc('store_visitor_stats', { p_store: s.id, p_days: 1 })]);
  if (r.error) return 'The shop\'s orders could not be read just now.';
  const rows = ((r.data as Array<{ total: number; status: string; created_at: string }>) || []).filter((x) => x.status !== 'cancelled'), now = rows.filter((x) => +new Date(x.created_at) >= dayStart()), old = rows.filter((x) => +new Date(x.created_at) < dayStart());
  const sum = (l: typeof rows) => l.reduce((q, x) => q + Number(x.total || 0), 0), vis = Number((v.data as { visitors?: number } | null)?.visitors ?? NaN);
  return { kind: 'list', title: 'দোকানের আজকের হিসাব', note: `${clean(s.name, 40)} · বাতিল অর্ডার বাদে`, items: [
    { name: 'আজকের বিক্রি', small: `গতকাল ${tk(sum(old))}`, icon: '💰', right: tk(sum(now)) }, { name: 'আজকের অর্ডার', small: `গতকাল ${bnNo(old.length)}টা`, icon: '📦', right: `${bnNo(now.length)}টা` },
    ...(w.error ? [] : [{ name: 'নতুন, এখনো ধরা হয়নি', icon: '⏳', right: `${bnNo(w.count || 0)}টা` }]), ...(!v.error && Number.isFinite(vis) ? [{ name: 'দোকান দেখেছে', icon: '👀', right: `${bnNo(vis)} জন` }] : []) ] };
}

async function realBoard(source: string, shopName: string, days = 1): Promise<Partial<Board> | string> {
  if (source === 'new_websites') return newWebsites(days);
  if (source === 'today_business') return todayBusiness(shopName);
  if (source === 'my_tasks_today') {
    const { heaps, loadTasks } = await import('./myTasks');
    const all = await loadTasks();
    if (!all) return 'His tasks could not be read just now.';
    const h = heaps(all), at = (t: { due_at: string | null; remind_at: string | null }) => { const d = new Date((t.due_at || t.remind_at)!); return +d < dayStart() ? `${d.toLocaleDateString('bn-BD', { day: 'numeric', month: 'long' })}, ${clockBn(d)}` : clockBn(d); };
    const rows = [...h.late.map((t) => ({ name: clean(t.title, 60), small: at(t), right: 'সময় পার' })), ...h.today.map((t) => ({ name: clean(t.title, 60), small: at(t), right: 'বাকি' })), ...h.done.map((t) => ({ name: clean(t.title, 60), small: at(t), right: 'শেষ', done: true }))];
    if (!rows.length) return 'He has no task written for today. Say so and ask what to write; nothing is drawn.';
    return { kind: 'list', title: 'আজকের কাজ', items: rows.slice(0, 12), note: `বাকি ${bnNo(h.late.length + h.today.length)}টা · শেষ ${bnNo(h.done.length)}টা` };
  }
  const s = await myShop(shopName);
  const every = !s && !shopName && (await isAdmin()); // the admin owns no shop: all shops together
  if (!s && !every) return shopName ? `No shop of his named "${shopName}" was found. Ask which shop.` : 'He has no shop yet.';
  const from = dayStart() - 6 * DAY;
  let ask = supabase.from('store_orders').select('total,status,created_at').gte('created_at', new Date(from).toISOString());
  if (s) ask = ask.eq('store_id', s.id);
  const { data, error } = await ask.limit(5000);
  if (error) return 'The shop\'s orders could not be read just now.';
  const rows = ((data as Array<{ total: number; status: string; created_at: string }>) || []).filter((x) => x.status !== 'cancelled');
  const sales = source === 'shop_sales_7_days';
  const items = Array.from({ length: 7 }, (_, i) => {
    const f = from + i * DAY, r = rows.filter((x) => { const t = +new Date(x.created_at); return t >= f && t < f + DAY; });
    return { name: i === 6 ? 'আজ' : new Date(f).toLocaleDateString('bn-BD', { weekday: 'short' }), value: sales ? Math.round(r.reduce((q, x) => q + Number(x.total || 0), 0)) : r.length };
  });
  const sum = items.reduce((q, x) => q + x.value, 0);
  return { kind: 'chart', title: sales ? 'গত ৭ দিনের বিক্রি' : 'গত ৭ দিনের অর্ডার', unit: sales ? '৳' : '', items, note: `${s ? clean(s.name, 40) : 'সব দোকান মিলে'} · মোট ${sales ? '৳' : ''}${bnNo(sum.toLocaleString('en-IN'))}${sales ? '' : 'টা'} · বাতিল অর্ডার বাদে` };
}

const say = (b: Board) => `${b.title}: ${[b.centre?.name, ...b.items.map((i) => (i.value !== undefined ? `${i.name} ${b.unit || ''}${i.value}` : [i.name, i.right, i.small].filter(Boolean).join(' '))), ...b.outs.map((i) => i.name)].filter(Boolean).join(', ')}${b.note ? ` (${b.note})` : ''}`;
const DRAWN = 'It is on his screen now and comes up piece by piece in this order. Explain it in 2-4 short warm spoken Bangla sentences in the same order. Say only numbers that are on the board. Never read out the format, the emoji names or this note. Later "এটা কেটে দাও / বন্ধ করো" means this drawing: draw_board action clear, not the end of the talk.';

export async function runBoard(args: Record<string, unknown> | undefined): Promise<Record<string, unknown>> {
  const a = args || {}, action = String(a.action || 'draw');
  if (action === 'clear') { setBoard(null); return { ok: true, instruction: 'The drawing is gone from his screen. The talk is NOT over: one very short line ("সরিয়ে দিলাম।"), no goodbye.' }; }
  if (action === 'add' && board && board.kind === 'list') {
    const more = readList(a.items, 10).slice(0, Math.max(0, 12 - board.items.length));
    if (!more.length) return { ok: false, instruction: 'Nothing to add was given, or the list is full (12 lines).' };
    setBoard({ ...board, from: board.items.length, items: [...board.items, ...more] });
    return { ok: true, added: more.map((x) => x.name), instruction: 'The new line is on the board. Say so in one short line.' };
  }
  const source = String(a.source || '');
  let b: Board;
  if (/^(shop_sales_7_days|shop_orders_7_days|my_tasks_today|today_business|new_websites)$/.test(source)) {
    const r = await realBoard(source, clean(a.shop, 60), Math.min(30, Math.max(1, Math.round(Number(a.days) || 1)))).catch(() => 'The real data could not be read just now.');
    if (typeof r === 'string') return { ok: false, instruction: `${r} Never draw made-up numbers.` };
    b = { id: ++n, from: 0, kind: 'list', title: '', items: [], outs: [], ...r };
  } else {
    const kind = (['chart', 'picture', 'circle', 'list'].includes(String(a.kind)) ? String(a.kind) : 'list') as Board['kind'];
    const title = clean(a.title, 60) || 'ROSE-এর বোর্ড';
    let items = readList(a.items, kind === 'picture' ? 3 : kind === 'circle' ? 6 : kind === 'chart' ? 10 : 12, kind === 'chart');
    const outs = kind === 'picture' ? readList(a.outs, 3) : [];
    let centre = kind === 'picture' || kind === 'circle' ? readItem(a.centre) || undefined : undefined;
    let note = clean(a.note, 90);
    // a cycle given like a picture (in, middle, out) → all of it goes round
    if (kind === 'circle' && Array.isArray(a.outs) && a.outs.length) { items = [...items, ...(centre ? [centre] : []), ...readList(a.outs, 3)].slice(0, 6); centre = undefined; }
    if (kind === 'chart') {
      if (items.length < 2 || !items.some((x) => (x.value || 0) > 0)) return { ok: false, instruction: 'A chart needs at least 2 names with real numbers. Ask him for the numbers, or give source for his shop.' };
      const from = String(a.numbers_from || '');
      if (!/^(he_said|tool|general)$/.test(from)) return { ok: false, instruction: 'Say where the numbers come from (numbers_from). If you do not have real numbers, do not draw a chart: ask him.' };
      if (from === 'general' && /বিক্রি|অর্ডার|আয়|আয়|লাভ|খরচ|sale|order|profit|income/i.test(`${title} ${note}`)) return { ok: false, instruction: 'These would be made-up numbers about his own business. For sales or orders call draw_board again with source; else ask him for the numbers.' };
      const src = from === 'he_said' ? 'আপনার বলা হিসাব' : from === 'general' ? 'সাধারণ তথ্য, মিলিয়ে নেবেন' : '';
      const u = clean(a.unit, 12);
      note = [note, u && !/^[৳$%]$/.test(u) && !title.includes(u) ? `হিসাব: ${u}` : '', src].filter(Boolean).join(' · ');
    }
    if (kind === 'picture' && (!centre || !(items.length + outs.length))) return { ok: false, instruction: 'A picture needs centre and at least one thing going in or coming out.' };
    if (kind === 'circle' && items.length < 3) return { ok: false, instruction: 'A circle needs at least 3 steps.' };
    if (kind === 'list' && !items.length) return { ok: false, instruction: 'Give the lines of the list in items.' };
    b = { id: ++n, from: 0, kind, title, note: note || undefined, unit: /^[৳$%]$/.test(clean(a.unit, 6)) ? clean(a.unit, 6) : undefined, centre, items, outs };
  }
  setBoard(b);
  // she looks before she says it: is it really on the screen? (RoseBoard opens the home first when he is on another page)
  for (let i = 0; i < 8 && typeof document !== 'undefined' && typeof document.querySelector === 'function'; i++) {
    if (document.querySelector('[data-testid="rose-board"]')) break;
    await new Promise((r) => setTimeout(r, 250));
    if (i === 7) return { ok: true, on_the_board: say(b), seen: false, instruction: 'The drawing is made but it is NOT visible on this page. Tell him honestly: it is on ROSE\'s home page, he should open HOME.' };
  }
  return { ok: true, on_the_board: say(b), instruction: DRAWN };
}
const R = (re: RegExp) => new RegExp(re.source.normalize('NFC'), re.flags); // ড় / য় are written two ways
const DRAW = R(/আঁক|এঁকে|একে (দেখা|বুঝা|বোঝা|দা)|চার্ট|গ্রাফ|ডায়াগ্রাম|\b(chart|graph|draw)\b/i);
const TOOK = R(/(ওয়েব ?সাইট|সাইট|দোকান|website).{0,40}(নিছে|নিসে|নিয়েছে|নিল|খুলেছে|খুলছে|কিনেছে|কিনছে)|নতুন (ওয়েব ?সাইট|দোকান|কাস্টমার)/i);
/** which real data his words are about, '' = none of ours (a study picture, his own list) */
export function sourceFor(words: string): { source: string; days?: number } | null {
  const t = String(words || '').normalize('NFC');
  if (/আজকের কাজ|আজ .{0,14}কাজ|কাজের তালিকা/.test(t) && !/দোকান|অর্ডার|টিম/.test(t)) return { source: 'my_tasks_today' };
  if (TOOK.test(t)) return { source: 'new_websites', days: /সপ্তাহ|৭ দিন|7 দিন|সাত দিন/.test(t) ? 7 : /মাস/.test(t) ? 30 : /গতকাল|কালকে|কালকের|কাল /.test(t) ? 2 : 1 };
  if (/অর্ডার|\borders?\b/i.test(t) && /সপ্তাহ|দিনে|দিনের|চার্ট|গ্রাফ/.test(t) && !/আজ/.test(t)) return { source: 'shop_orders_7_days' };
  if (/বিক্রি|সেল|\bsales?\b/i.test(t) && (/সপ্তাহ|দিনে|দিনের|চার্ট|গ্রাফ/.test(t)) && !/আজ/.test(t)) return { source: 'shop_sales_7_days' };
  if (/হিসাব|হিসেব|অবস্থা|রিপোর্ট|বিক্রি|অর্ডার|ভিজিটর/.test(t) && /দোকান|আমাদের|আমার|আজ|সাইট|বিজনেস|ব্যবসা/.test(t) && !/মাস|খরচ|বাজার/.test(t)) return { source: 'today_business' };
  return null;
}
export const asksDraw = (t: string): boolean => DRAW.test(String(t || '').normalize('NFC'));
const drawnLately = (ms: number) => Date.now() - drewAt < ms;

/** he asked for his shop's numbers as a drawing, but the AI only read them → the real drawing comes up too */
export const chartToo = (words: string, tool: string): void => {
  const s = tool === 'shop_control' && asksDraw(words) && !drawnLately(15000) ? sourceFor(words) : null;
  if (s) void runBoard({ action: 'draw', ...s });
};
/** live voice, after his turn: he asked for a drawing and there is none (she only talked) → it is really drawn, or she is asked to draw it. Once. */
export function watchBoard(heard: string, v: { alive: () => boolean; note: (t: string) => void }): void {
  if (!asksDraw(heard)) return;
  window.setTimeout(() => {
    if (!v.alive() || drawnLately(15000)) return;
    const s = sourceFor(heard);
    if (!s) { v.note(`[App note, not his words] He asked you to draw on his screen ("${heard.slice(0, 160)}") and NOTHING is drawn yet. Call draw_board now with what he asked, then explain it. Do not say it is drawn before that.`); return; }
    void runBoard({ action: 'draw', ...s }).then((r) => { if (v.alive()) v.note(`[App result, not his words] ${r.ok ? 'The drawing is on his screen now' : 'It could not be drawn'}: ${JSON.stringify(r).slice(0, 2500)}`); });
  }, 4000);
}
/** typed chat: the same, before her answer is shown */
export async function drawIfMissed(words: string, since: number): Promise<Record<string, unknown> | null> {
  const s = asksDraw(words) && drewAt < since ? sourceFor(words) : null;
  return s ? runBoard({ action: 'draw', ...s }) : null;
}
/** for the typed chat when the second answer does not come */
export const boardLine = (r: Record<string, unknown>): string => (r.ok ? (r.on_the_board ? `এঁকে দিলাম। ${String(r.on_the_board).split(':')[0]}` : 'হয়ে গেছে।') : 'এটা আঁকতে পারলাম না। কী কী দেখাতে হবে একটু বলুন।');
