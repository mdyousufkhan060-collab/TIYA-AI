/**
 * 🔒 Dec 28 2026 10:46 (owner OK on ROSE-Draws-Design.jpg): ROSE DRAWS ON THE SCREEN WHILE SHE TALKS. No new bar and no new button: he asks in his own
 * words ("এঁকে দেখাও", "চার্টে দেখাও", "তালিকা করে দাও") and her tool draw_board gives one small description; our own drawing (BoardArt.tsx) shows it on
 * the home (RoseBoard.tsx). Four forms: chart · picture (what goes in → the thing → what comes out) · circle (a cycle) · list.
 * Shop numbers are never the AI's: for sales / orders / today's tasks the app reads the real rows itself (his own login and rules), and a chart
 * must say where its numbers come from. Nothing is stored on the server. Works with the free key and Premium alike. Own file.
 */
import { supabase } from './supabase';

export type BoardItem = { name: string; small?: string; icon?: string; value?: number; done?: boolean };
export type Board = { id: number; from: number; kind: 'chart' | 'picture' | 'circle' | 'list'; title: string; note?: string; unit?: string; centre?: BoardItem; items: BoardItem[]; outs: BoardItem[] };

let board: Board | null = null;
let n = 0;
export const boardNow = (): Board | null => board;
export function setBoard(b: Board | null): void {
  board = b;
  try { window.dispatchEvent(new Event('rose-board')); } catch { /* no window */ }
}

/** his words ask for a drawing (only to put the tool in front and give the step voice room; the AI itself decides by meaning) */
export const wantsBoard = (t: string): boolean => /আঁক|এঁকে|একে দেখা|চার্ট|গ্রাফ|ডায়াগ্রাম|ডায়াগ্রাম|বোর্ড|তালিকা|লিস্ট|ছক|সাজিয়ে (দাও|দেখাও)|সাজিয়ে (দাও|দেখাও)|\b(draw|chart|graph|diagram|board)\b/i.test(t);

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
      + 'His shop\'s sales or orders IN A CHART / DRAWN ("এই সপ্তাহের বিক্রি চার্টে দেখাও") → THIS tool, not shop_control, with source shop_sales_7_days or shop_orders_7_days; his tasks of today → source my_tasks_today: give only source, the app puts the real numbers. "সরাও / মুছে দাও" → action clear. One more line on the same list → action add.',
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
        source: { type: 'STRING', enum: ['shop_sales_7_days', 'shop_orders_7_days', 'my_tasks_today'], description: 'real data of his own account, read by the app' },
        shop: { type: 'STRING', description: 'with a shop source: which shop, only if he named one' },
      },
      required: ['action'],
    },
  };
}

const DAY = 864e5;
const dayStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return +d; };
const bnNo = (x: number | string) => String(x).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);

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

async function realBoard(source: string, shopName: string): Promise<Partial<Board> | string> {
  if (source === 'my_tasks_today') {
    const { data: u } = await supabase.auth.getUser();
    if (!u?.user?.id) return 'He is not signed in.';
    const a = dayStart();
    const { data, error } = await supabase.from('user_tasks').select('title,done,due_at').eq('user_id', u.user.id).gte('due_at', new Date(a).toISOString()).lt('due_at', new Date(a + DAY).toISOString()).order('due_at').limit(10);
    if (error) return 'His tasks could not be read just now.';
    const rows = (data as Array<{ title: string; done: boolean; due_at: string }>) || [];
    if (!rows.length) return 'He has no task written for today. Say so and ask what to write; nothing is drawn.';
    return { kind: 'list', title: 'আজকের কাজ', items: rows.map((r) => ({ name: clean(r.title, 60), small: new Date(r.due_at).toLocaleTimeString('bn-BD', { hour: 'numeric', minute: '2-digit' }), done: r.done })) };
  }
  const s = await myShop(shopName);
  if (!s) return shopName ? `No shop of his named "${shopName}" was found. Ask which shop.` : 'He has no shop of his own here. As the admin he can name one: ask which shop.';
  const from = dayStart() - 6 * DAY;
  const { data, error } = await supabase.from('store_orders').select('total,status,created_at').eq('store_id', s.id).gte('created_at', new Date(from).toISOString()).limit(5000);
  if (error) return 'The shop\'s orders could not be read just now.';
  const rows = ((data as Array<{ total: number; status: string; created_at: string }>) || []).filter((x) => x.status !== 'cancelled');
  const sales = source === 'shop_sales_7_days';
  const items = Array.from({ length: 7 }, (_, i) => {
    const f = from + i * DAY, r = rows.filter((x) => { const t = +new Date(x.created_at); return t >= f && t < f + DAY; });
    return { name: i === 6 ? 'আজ' : new Date(f).toLocaleDateString('bn-BD', { weekday: 'short' }), value: sales ? Math.round(r.reduce((q, x) => q + Number(x.total || 0), 0)) : r.length };
  });
  const sum = items.reduce((q, x) => q + x.value, 0);
  return { kind: 'chart', title: sales ? 'গত ৭ দিনের বিক্রি' : 'গত ৭ দিনের অর্ডার', unit: sales ? '৳' : '', items, note: `${clean(s.name, 40)} · মোট ${sales ? '৳' : ''}${bnNo(sum.toLocaleString('en-IN'))}${sales ? '' : 'টা'} · বাতিল অর্ডার বাদে` };
}

const say = (b: Board) => `${b.title}: ${[b.centre?.name, ...b.items.map((i) => (i.value !== undefined ? `${i.name} ${b.unit || ''}${i.value}` : i.name)), ...b.outs.map((i) => i.name)].filter(Boolean).join(', ')}${b.note ? ` (${b.note})` : ''}`;
const DRAWN = 'It is on his screen now and comes up piece by piece in this order. Explain it in 2-4 short warm spoken Bangla sentences in the same order. Say only numbers that are on the board. Never read out the format, the emoji names or this note.';

export async function runBoard(args: Record<string, unknown> | undefined): Promise<Record<string, unknown>> {
  const a = args || {}, action = String(a.action || 'draw');
  if (action === 'clear') { const had = !!board; setBoard(null); return { ok: true, instruction: had ? 'The board is gone from his screen. One very short line.' : 'There was no board on his screen.' }; }
  if (action === 'add' && board && board.kind === 'list') {
    const more = readList(a.items, 10).slice(0, Math.max(0, 12 - board.items.length));
    if (!more.length) return { ok: false, instruction: 'Nothing to add was given, or the list is full (12 lines).' };
    setBoard({ ...board, from: board.items.length, items: [...board.items, ...more] });
    return { ok: true, added: more.map((x) => x.name), instruction: 'The new line is on the board. Say so in one short line.' };
  }
  const source = String(a.source || '');
  let b: Board;
  if (/^(shop_sales_7_days|shop_orders_7_days|my_tasks_today)$/.test(source)) {
    const r = await realBoard(source, clean(a.shop, 60)).catch(() => 'The real data could not be read just now.');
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
  return { ok: true, on_the_board: say(b), instruction: DRAWN };
}
/** he asked for his sales / orders in a chart, but the AI only read the numbers → the real chart comes up too */
export const chartToo = (words: string, tool: string): void => {
  if (tool === 'shop_control' && /চার্ট|গ্রাফ|আঁক|এঁকে|\b(chart|graph|draw)\b/i.test(words) && /বিক্রি|সেল|অর্ডার|\b(sales?|orders?)\b/i.test(words)) void runBoard({ action: 'draw', source: /অর্ডার|order/i.test(words) && !/বিক্রি|সেল|sale/i.test(words) ? 'shop_orders_7_days' : 'shop_sales_7_days' });
};
/** for the typed chat when the second answer does not come */
export const boardLine = (r: Record<string, unknown>): string => (r.ok ? (r.on_the_board ? `এঁকে দিলাম। ${String(r.on_the_board).split(':')[0]}` : 'হয়ে গেছে।') : 'এটা আঁকতে পারলাম না। কী কী দেখাতে হবে একটু বলুন।');
