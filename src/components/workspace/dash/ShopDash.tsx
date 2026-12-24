/**
 * 🔒 Dec 24 2026 (owner OK 20:13, Shop-dashboard-demo 2): the shop DASHBOARD — one page, seven small dashboards on top tabs
 * (HOME · CALENDAR · ORDERS · MONEY · VISITORS · PRODUCTS · INBOX) and ADD to switch them on / off (kept on this device).
 * The chosen tab is only rose text with a thin line (owner: the big red block hurt the eyes).
 * The SAME file shows in customers' website admin, the demo admin and ROSE › Shop dashboard (AdminDashboard in StorePanel.tsx).
 * Every number is the shop's own (orders, products, coupons, chats, store_visitor_stats, store_report). What the person may not
 * see (staff without orders / money / visitors) is not shown; the database checks it again. Look: shopDash.css. Own file.
 */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, Boxes, CalendarDays, ExternalLink, Globe, Home, MessageSquare, Plus, ShoppingBag, Tag, Truck, Users, Wallet } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { openOutside } from '../../../lib/openOutside';
import { BrandLogo, BRAND_NAME, type BrandKey } from '../../brand/BrandLogo';
import { NairaTips } from '../NairaTips';
import { ShopInsights } from '../ShopInsights';
import { DashCalendar } from './DashCalendar';
import { agoBn, AreaChart, bn, Count, DAY, dayStart, Donut, Mate, num, Pic, Ring, Spark, taka, type Bucket } from './parts';
import './shopDash.css';

export type DItem = { id?: string; name: string; q?: number; price?: number; cost?: number; img?: string; opt?: string };
export type DOrder = { id?: string; order_no: number; customer_name: string; total: number; subtotal?: number; status: string; created_at: string; phone: string; items: DItem[]; payment_method?: string; courier?: string | null; courier_sent_at?: string | null };
export type DCoupon = { id: string; code: string; active: boolean; ends_at: string | null; created_at: string; source?: string | null };
type Prod = { id: string; name: string; price: number; stock: number | null; active: boolean; images?: string[] | null; emoji?: string; description?: string | null; cost_price?: number | null; created_at?: string };
type Visit = { full?: boolean; now?: number; visitors?: number; prev?: { visitors?: number }; funnel?: { visited: number; product: number; cart: number; ordered: number }; daily?: Array<{ day: string; v: number }>; sources?: Array<{ s: string; n: number }> };
type Report = { sales: number; cogs: number; delivery_collected: number; courier_cost: number; expenses_total: number; cod_waiting: number; missing_cost: number; products: number };
type Chat = { visitor: string; sender: string; body: string; created_at: string };
type ShopLite = { id: string; name: string; slug: string; published: boolean; suspended: boolean; custom_domain?: string | null; domain_ready?: boolean; pay_numbers?: Record<string, string> };
type K = 'home' | 'cal' | 'ord' | 'mon' | 'vis' | 'pro' | 'inb' | 'add';

const TABS: Array<[K, string, React.FC<{ size?: number }>, string, string]> = [
  ['home', 'HOME', Home, 'xa', 'আজকের সব এক নজরে'], ['cal', 'CALENDAR', CalendarDays, 'xb', 'অর্ডার, কাজ আর অফার'], ['ord', 'ORDERS', Truck, 'xc', 'অর্ডার আর কুরিয়ার'],
  ['mon', 'MONEY', Wallet, 'xb', 'বিক্রি, খরচ, লাভ'], ['vis', 'VISITORS', Users, 'xd', 'কারা আসছেন'], ['pro', 'PRODUCTS', Boxes, 'xa', 'কী চলছে, কী শেষ'], ['inb', 'INBOX', MessageSquare, 'xd', 'কে উত্তরের অপেক্ষায়'],
];
const RANGES: Array<[string, number]> = [['TODAY', 1], ['7D', 7], ['30D', 30], ['3M', 90], ['1Y', 365]];
const RNAME: Record<number, string> = { 1: 'today', 7: 'last 7 days', 30: 'last 30 days', 90: 'last 3 months', 365: 'last year' };
const STEP: Record<string, [number, string, string]> = { new: [1, '#e0286a', 'New'], confirmed: [2, '#d98200', 'Confirmed'], packed: [2, '#d98200', 'Packed'], shipped: [3, '#3f68e8', 'On the way'], delivered: [4, '#0f9d63', 'Delivered'], returned: [4, '#cc2136', 'Returned'], cancelled: [0, '#8b828e', 'Cancelled'] };
const COUR = ['steadfast', 'pathao', 'redx', 'paperfly', 'sundarban', 'ecourier', 'sa_paribahan'];
const PAY: Record<string, string> = { bkash: '/brand/bkash.png', nagad: '/brand/nagad.png', rocket: '/brand/rocket.png', cod: '/brand/cod.png' };
const SRC_C = ['#1b74f2', '#ffb64d', '#25b87d', '#9c6bff', '#e0286a', '#b9aebf'];
const pct = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : a ? 100 : 0);
const sum = (l: DOrder[]) => l.reduce((a, o) => a + Number(o.total || 0), 0);

export const ShopDash: React.FC<{ store: ShopLite; seeOrders: boolean; canConfirm?: boolean; canPlan?: boolean; onOpen: (t: string) => void; onAdd: () => void; top?: React.ReactNode }> = ({ store, seeOrders, canConfirm = false, canPlan = false, onOpen, onAdd, top }) => {
  const keep = `rose_dash_off_${store.id}`;
  const [off, setOff] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(keep) || '[]') as string[]; } catch { return []; } });
  // coming back from a bar opens the same small dashboard again
  const [tab, setTabRaw] = useState<K>(() => { try { return (sessionStorage.getItem('rose_dash_tab') as K) || 'home'; } catch { return 'home'; } });
  const setTab = (k: K) => { setTabRaw(k); try { sessionStorage.setItem('rose_dash_tab', k); } catch { /* private mode */ } };
  const [range, setRange] = useState(7);
  const [orders, setOrders] = useState<DOrder[] | null>(null);
  const [prods, setProds] = useState<Prod[]>([]);
  const [coupons, setCoupons] = useState<DCoupon[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [drafts, setDrafts] = useState(0);
  const [dbOk, setDbOk] = useState(true);
  const [visit, setVisit] = useState<Visit | null | undefined>(undefined);
  const [today, setToday] = useState<Visit | null>(null);
  const [rep, setRep] = useState<Report | null | undefined>(undefined);
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    const since = new Date(Date.now() - 2 * 365 * DAY).toISOString();
    const none = Promise.resolve({ data: [], error: null });
    const [o, p, c, h, d] = await Promise.all([
      seeOrders ? supabase.from('store_orders').select('id,order_no,customer_name,total,subtotal,status,created_at,phone,items,payment_method,courier,courier_sent_at').eq('store_id', store.id).gte('created_at', since).order('created_at', { ascending: false }).limit(5000) : none,
      supabase.from('store_products').select('id,name,price,stock,active,images,emoji,description,cost_price,created_at').eq('store_id', store.id).limit(5000),
      supabase.from('store_coupons').select('id,code,active,ends_at,created_at,source').eq('store_id', store.id).limit(200),
      supabase.from('rose_chat').select('visitor,sender,body,created_at').eq('store_id', store.id).gte('created_at', new Date(Date.now() - 7 * DAY).toISOString()).order('created_at', { ascending: false }).limit(400),
      seeOrders ? supabase.from('store_checkout_drafts').select('id', { count: 'exact', head: true }).eq('store_id', store.id).gte('updated_at', new Date(Date.now() - 7 * DAY).toISOString()) : Promise.resolve({ count: 0 }),
    ]);
    setDbOk(!o.error && !p.error);
    setOrders((o.data as unknown as DOrder[]) || []);
    setProds((p.data as unknown as Prod[]) || []);
    setCoupons((c.data as unknown as DCoupon[]) || []);
    setChats((h.data as unknown as Chat[]) || []);
    setDrafts(Number((d as { count?: number | null }).count || 0));
  }, [store.id, seeOrders]);
  useEffect(() => { setOrders(null); void load(); }, [load]);
  useEffect(() => {
    let on = true;
    void Promise.resolve(supabase.rpc('store_visitor_stats', { p_store: store.id, p_days: 7 })).then(({ data, error }) => { if (on) setToday(error ? null : (data as Visit)); }, () => undefined);
    return () => { on = false; };
  }, [store.id]);
  useEffect(() => {
    if (tab !== 'vis') return undefined;
    let on = true; setVisit(undefined);
    void Promise.resolve(supabase.rpc('store_visitor_stats', { p_store: store.id, p_days: Math.min(90, range) })).then(({ data, error }) => { if (on) setVisit(error ? null : (data as Visit)); }, () => { if (on) setVisit(null); });
    return () => { on = false; };
  }, [store.id, tab, range]);
  useEffect(() => {
    if (tab !== 'mon') return undefined;
    let on = true; setRep(undefined);
    const day = (t: number) => new Date(t).toLocaleDateString('en-CA');
    void Promise.resolve(supabase.rpc('store_report', { p_store: store.id, p_from: day(Date.now() - (range - 1) * DAY), p_to: day(Date.now()) })).then(({ data, error }) => { if (on) setRep(error ? null : (data as Report)); }, () => { if (on) setRep(null); });
    return () => { on = false; };
  }, [store.id, tab, range]);

  const prodBy = useMemo(() => { const m = new Map<string, Prod>(); prods.forEach((p) => { m.set(p.id, p); m.set(`n:${p.name}`, p); }); return m; }, [prods]);
  const prodOf = (i?: DItem) => (i ? prodBy.get(String(i.id || '')) || prodBy.get(`n:${i.name}`) : undefined);
  const picOf = (o: DOrder) => { const i = o.items?.[0]; const p = prodOf(i); return { src: i?.img || p?.images?.[0], emoji: p?.emoji }; };

  const v = useMemo(() => {
    const all = orders || []; const live = all.filter((o) => o.status !== 'cancelled');
    const now = Date.now(); const t0 = dayStart(now);
    const at = (o: DOrder) => new Date(o.created_at).getTime();
    const from = range === 1 ? t0 : t0 - (range - 1) * DAY;
    const cur = live.filter((o) => at(o) >= from); const prev = live.filter((o) => at(o) >= from - range * DAY && at(o) < from);
    const dayList = (i: number) => live.filter((o) => at(o) >= t0 - i * DAY && at(o) < t0 - (i - 1) * DAY);
    const seven = Array.from({ length: 7 }, (_, i) => dayList(6 - i));
    // chart: days (7D / 30D), weeks (3M), months (1Y); TODAY shows the week so there is a line to read
    const cr = range === 1 ? 7 : range; const nb = cr === 90 ? 13 : cr === 365 ? 12 : cr; const span = (cr * DAY) / nb; const c0 = t0 + DAY - cr * DAY;
    const buckets: Bucket[] = Array.from({ length: nb }, (_, i) => {
      const a = c0 + i * span; const l = live.filter((o) => at(o) >= a && at(o) < a + span);
      return { label: new Date(a + (cr === 365 ? span / 2 : 0)).toLocaleDateString('en-GB', cr === 7 ? { weekday: 'short' } : cr === 365 ? { month: 'short' } : { day: 'numeric', month: 'short' }), v: sum(l), n: l.length };
    });
    const gross = (l: DOrder[]) => l.filter((o) => o.status !== 'returned').reduce((a, o) => a + (o.items || []).reduce((s, i) => { const cost = Number(i.cost || 0) || Number(prodBy.get(String(i.id || ''))?.cost_price || prodBy.get(`n:${i.name}`)?.cost_price || 0); return s + (cost ? (Number(i.price || 0) - cost) * Number(i.q || 1) : 0); }, 0), 0);
    const profit: Bucket[] = buckets.map((b, i) => ({ label: b.label, v: gross(live.filter((o) => at(o) >= c0 + i * span && at(o) < c0 + (i + 1) * span)) }));
    // goal: 20% over the average selling day of the last 30 days, rounded
    const past = live.filter((o) => at(o) >= t0 - 30 * DAY && at(o) < t0); const days = new Set(past.map((o) => dayStart(at(o)))).size;
    const avg = days ? sum(past) / days : 0; const goal = avg ? Math.max(500, Math.ceil((avg * 1.2) / 500) * 500) : 0;
    const hours = Array.from({ length: 24 }, () => 0); const h90 = live.filter((o) => at(o) >= now - 90 * DAY); h90.forEach((o) => { hours[new Date(o.created_at).getHours()] += 1; });
    const peak = hours.reduce((b, _, i) => (hours[i] + hours[(i + 1) % 24] > hours[b] + hours[(b + 1) % 24] ? i : b), 0);
    const sold = new Map<string, { q: number; tk: number }>();
    live.filter((o) => at(o) >= now - 30 * DAY && o.status !== 'returned').forEach((o) => (o.items || []).forEach((i) => { const k = prodBy.get(String(i.id || ''))?.id || prodBy.get(`n:${i.name}`)?.id || i.name; const s = sold.get(k) || { q: 0, tk: 0 }; s.q += Number(i.q || 1); s.tk += Number(i.q || 1) * Number(i.price || 0); sold.set(k, s); }));
    const back = new Map<string, [number, number]>();
    all.filter((o) => at(o) >= now - 60 * DAY && (o.status === 'delivered' || o.status === 'returned')).forEach((o) => new Set((o.items || []).map((i) => i.name)).forEach((nm) => { const b = back.get(nm) || [0, 0]; b[0] += 1; if (o.status === 'returned') b[1] += 1; back.set(nm, b); }));
    const fresh = all.filter((o) => o.status === 'new');
    const stuck = all.filter((o) => o.status === 'shipped' && now - new Date(o.courier_sent_at || o.created_at).getTime() > 5 * DAY);
    return { all, live, cur, prev, seven, buckets, profit, goal, hours, hoursN: h90.length, peak, sold, back, fresh, stuck, tdy: dayList(0), yst: dayList(1) };
  }, [orders, range, prodBy]);

  const waiting = useMemo(() => { const m = new Map<string, Chat>(); chats.forEach((c) => { if (!m.has(c.visitor)) m.set(c.visitor, c); }); return [...m.values()].filter((c) => c.sender === 'customer').sort((a, b) => (a.created_at < b.created_at ? -1 : 1)); }, [chats]);
  const prodOn = prods.filter((p) => p.active);
  const low = prodOn.filter((p) => p.stock !== null && p.stock !== undefined && Number(p.stock) <= 3).sort((a, b) => (v.sold.get(b.id)?.q || 0) - (v.sold.get(a.id)?.q || 0));
  const best = [...prodOn].sort((a, b) => (v.sold.get(b.id)?.q || 0) - (v.sold.get(a.id)?.q || 0))[0];
  const bestSold = best ? v.sold.get(best.id)?.q || 0 : 0;

  const allowed = TABS.filter(([k]) => (k === 'cal' || k === 'ord' || k === 'mon' ? seeOrders : true));
  const shown = allowed.filter(([k]) => k === 'home' || !off.includes(k));
  const cur: K = tab === 'add' || shown.some(([k]) => k === tab) ? tab : 'home';
  const badge: Partial<Record<K, number>> = { ord: v.fresh.length, pro: low.length, inb: waiting.length };

  // the thin line slides to the chosen tab
  const bar = useRef<HTMLDivElement>(null); const line = useRef<HTMLSpanElement>(null); const ready = orders !== null;
  useLayoutEffect(() => {
    const fit = () => { const b = bar.current?.querySelector<HTMLElement>('.on'); if (!b || !line.current || !bar.current) return; line.current.style.width = `${b.offsetWidth}px`; line.current.style.transform = `translateX(${b.offsetLeft}px)`; bar.current.scrollTo?.({ left: b.offsetLeft - bar.current.clientWidth / 2 + b.offsetWidth / 2 }); };
    fit(); const el = bar.current; if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const o = new ResizeObserver(fit); o.observe(el); return () => o.disconnect();
  }, [cur, off, ready, badge.ord, badge.pro, badge.inb]);

  const confirmAll = async () => {
    const ids = v.fresh.map((o) => o.id).filter(Boolean) as string[];
    if (!ids.length) return;
    setBusy(true);
    const { error } = await supabase.from('store_orders').update({ status: 'confirmed', updated_at: new Date().toISOString() }).eq('store_id', store.id).eq('status', 'new').in('id', ids);
    setBusy(false); setAsk(false);
    setNote(error ? 'হলো না, আবার চেষ্টা করুন।' : `${bn(ids.length)}টা অর্ডার কনফার্ম হয়েছে।`);
    void load();
  };
  const flip = (k: string) => { const next = off.includes(k) ? off.filter((x) => x !== k) : [...off, k]; setOff(next); try { localStorage.setItem(keep, JSON.stringify(next)); } catch { /* private mode */ } };

  if (!orders) return <div className="sdx"><p className="sd-e">Loading…</p></div>;

  const seg = (list = RANGES) => <div className="sd-seg r">{list.map(([l, d]) => <button key={l} type="button" className={range === d ? 'on' : ''} onClick={() => setRange(d)}>{l}</button>)}</div>;
  const head = (h: React.ReactNode, s: string, r?: React.ReactNode) => <div className="sd-head"><div><h2>{h}</h2><p>{s}</p></div>{r}</div>;
  const tile = (x: string, Ic: React.FC<{ size?: number }>, l: string, n: number, money: boolean, sub: string, sp: number[] | null, go: () => void) => (
    <button type="button" className={`sd-t ${x}`} onClick={go}><u><Ic size={18} />{l}</u><b className="num"><Count n={n} money={money} /></b><em>{sub}</em>{sp && sp.length > 1 && <Spark v={sp} />}</button>
  );
  const vs = (a: number, b: number) => (a === b ? 'গতকালের সমান' : a > b ? `গতকালের চেয়ে ${bn(num(a - b))}টা বেশি` : `গতকালের চেয়ে ${bn(num(b - a))}টা কম`);
  const h = new Date().getHours();
  const site = `https://${store.custom_domain && store.domain_ready ? store.custom_domain : `${store.slug}.myrosebd.com`}`;
  const oldest = v.fresh[v.fresh.length - 1];

  const home = () => {
    const tSale = sum(v.tdy); const ySale = sum(v.yst); const p = v.goal ? Math.round((tSale / v.goal) * 100) : 0;
    const hero = v.fresh[0] ? picOf(v.fresh[0]) : { src: best?.images?.[0], emoji: best?.emoji };
    const payOn = Object.values(store.pay_numbers || {}).some((x) => String(x || '').trim());
    const tops = Math.max(1, ...v.hours);
    const hr = (x: number) => new Date(2020, 0, 1, x % 24).toLocaleTimeString('en-US', { hour: 'numeric' });
    return (
      <div className="sd-v" data-testid="dash-home">
        {head(h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening', `${store.name} · ${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`)}
        <div className="sd-tl">
          {seeOrders && tile('xa', ShoppingBag, 'Orders today', v.tdy.length, false, vs(v.tdy.length, v.yst.length), v.seven.map((l) => l.length), () => (shown.some(([k]) => k === 'ord') ? setTab('ord') : onOpen('orders')))}
          {seeOrders && tile('xb', Wallet, 'Sales today', tSale, true, ySale ? `গতকাল ছিল ${bn(taka(ySale))}` : 'গতকাল বিক্রি হয়নি', v.seven.map(sum), () => (shown.some(([k]) => k === 'mon') ? setTab('mon') : onOpen('reports')))}
          {today && tile('xd', Users, today.full ? 'Visitors today' : 'Visitors, 7 days', Number((today.full ? today.daily?.[today.daily.length - 1]?.v : today.visitors) || 0), false, today.full ? `এখন ${bn(today.now || 0)} জন দোকানে` : 'এই সপ্তাহে এসেছেন', (today.daily || []).map((d) => d.v), () => (shown.some(([k]) => k === 'vis') ? setTab('vis') : onOpen('visitors')))}
          {tile('xc', Boxes, low.length ? 'Low stock' : 'Products', low.length || prodOn.length, false, low.length ? 'শেষ হয়ে আসছে' : 'স্টক ঠিক আছে', null, () => (shown.some(([k]) => k === 'pro') ? setTab('pro') : onOpen('products')))}
        </div>
        {seeOrders && (
          <div className="sd-g sd-c2">
            <section className="sd-hero">
              {hero.src && <Pic src={hero.src} emoji="" className="" />}
              <div className="in">
                <span className="k">{v.fresh.length ? 'DO THIS FIRST' : 'ALL CLEAR'}</span>
                <h2>{v.fresh.length ? `${bn(v.fresh.length)}টা নতুন অর্ডার অপেক্ষায়` : 'কোনো অর্ডার আটকে নেই'}</h2>
                <p>{note || (oldest ? `সবচেয়ে পুরোনোটা ${agoBn(oldest.created_at)} আগের` : best && bestSold ? `এখন সবচেয়ে বেশি চলছে "${best.name.slice(0, 34)}"` : 'নতুন অর্ডার এলে এখানে দেখাবে।')}</p>
                {v.fresh.length > 0 && <div className="sd-th">{v.fresh.slice(0, 4).map((o) => { const q = picOf(o); return <Pic key={o.order_no} src={q.src} emoji={q.emoji} className="" />; })}</div>}
                <div className="go">
                  {v.fresh.length > 0 && canConfirm && (ask
                    ? <><button type="button" className="big" disabled={busy} onClick={() => void confirmAll()} data-testid="dash-confirm-yes">{busy ? '…' : `YES, CONFIRM ${v.fresh.length}`}</button><button type="button" className="big two" onClick={() => setAsk(false)}>NO</button></>
                    : <button type="button" className="big" onClick={() => setAsk(true)} data-testid="dash-confirm">CONFIRM ALL</button>)}
                  {!ask && <button type="button" className={`big ${v.fresh.length && canConfirm ? 'two' : ''}`} onClick={() => onOpen(v.fresh.length || !best ? 'orders' : 'products')}>{v.fresh.length ? 'SEE ORDERS' : 'OPEN'}</button>}
                </div>
              </div>
            </section>
            <section className="sd-c sd-goalc"><h3>TODAY'S GOAL <small className="num">{v.goal ? taka(v.goal) : ''}</small></h3>
              <div className="sd-goal"><Ring pct={p} r={80} w={16} color="var(--rose)"><text x="96" y="99" textAnchor="middle" fontSize="36" fontWeight="800" fill="var(--ink)">{v.goal ? `${p}%` : '0%'}</text><text x="96" y="120" textAnchor="middle" fontSize="13" fill="var(--mut)">{!v.goal ? 'প্রথম বিক্রির অপেক্ষায়' : tSale >= v.goal ? 'লক্ষ্য পূরণ' : `আর ${bn(taka(v.goal - tSale))}`}</text></Ring>
                {v.goal > 0 && <p>গত ৩০ দিনের গড় বিক্রির চেয়ে একটু বেশি ধরা</p>}</div></section>
          </div>
        )}
        <div className="sd-g sd-c2">
          {seeOrders && <section className="sd-c"><h3>SALES <small className="num">{taka(v.buckets.reduce((a, b) => a + b.v, 0))}</small></h3><div style={{ display: 'flex', padding: '9px 15px 0' }}>{seg(RANGES.slice(1))}</div><AreaChart id="s" data={v.buckets} /></section>}
          <section className="sd-c" style={{ paddingBottom: 5 }}><h3 style={{ paddingBottom: 4 }}>YOUR TEAM</h3>
            <Mate who="mira" title={waiting.length ? `${bn(waiting.length)} জন উত্তরের অপেক্ষায়` : 'কেউ অপেক্ষায় নেই'} sub="ওয়েবসাইটের চ্যাট" btn={waiting.length ? 'REPLY' : undefined} onClick={() => onOpen('chat')} />
            {seeOrders && <Mate who="arin" title={v.stuck.length ? `${bn(v.stuck.length)}টা পার্সেল ৫ দিনের বেশি পথে` : drafts ? `${bn(drafts)} জন অর্ডার শেষ করেননি` : 'অর্ডার ঠিকঠাক চলছে'} sub={v.stuck.length ? 'কুরিয়ারকে জিজ্ঞেস করুন' : drafts ? 'ফোন করলে অনেকে কিনে নেন' : 'আটকে থাকা কিছু নেই'} btn={v.stuck.length ? 'SEE' : drafts ? 'CALL' : undefined} onClick={() => onOpen(v.stuck.length ? 'orders' : 'incomplete')} />}
            <Mate who="zayan" title={best && bestSold ? `"${best.name.slice(0, 30)}" নিয়ে পোস্ট দিন` : 'একটা নতুন ছবি পোস্ট করুন'} sub={bestSold ? `৩০ দিনে ${bn(bestSold)}টা বিক্রি` : 'পোস্ট দিলে মানুষ আসে'} btn={seeOrders && canPlan && !off.includes('cal') ? 'PLAN' : undefined} onClick={() => setTab('cal')} />
            <Mate who="naira" title={low[0] ? `"${low[0].name.slice(0, 26)}" আর ${bn(low[0].stock || 0)}টা আছে` : 'স্টক ঠিক আছে'} sub={low.length > 1 ? `আরও ${bn(low.length - 1)}টা পণ্য শেষের পথে` : low.length ? 'আজই আনুন' : 'সব পণ্যে যথেষ্ট আছে'} btn={low.length ? 'SEE' : undefined} onClick={() => (off.includes('pro') ? onOpen('products') : setTab('pro'))} />
          </section>
        </div>
        {seeOrders && v.hoursN >= 10 && <section className="sd-c"><h3>BEST TIME TO SELL <small>{hr(v.peak)} to {hr(v.peak + 2)}</small></h3><div className="sd-heat" role="img" aria-label="Orders by hour">{v.hours.map((n, i) => <i key={i} title={`${hr(i)} · ${n} orders`} style={{ ['--o' as string]: 0.07 + (n / tops) * 0.93 } as React.CSSProperties} />)}</div><div className="sd-hx"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>11 PM</span></div></section>}
        <section className="sd-c"><h3>QUICK ACTIONS</h3><div className="sd-q">
          <button type="button" className="xd" onClick={onAdd}><Plus size={21} />Add product</button>
          {seeOrders && <button type="button" className="xa" onClick={() => onOpen('orders')}><ShoppingBag size={21} />Orders</button>}
          <button type="button" className="xc" onClick={() => onOpen('offers')}><Tag size={21} />Add offer</button>
          <button type="button" className="xb" onClick={() => onOpen('reports')}><BarChart3 size={21} />Reports</button>
          <button type="button" className="xd" onClick={() => onOpen('pixels')}><Globe size={21} />Ad report</button>
          <button type="button" className="xa" onClick={() => openOutside(site)}><ExternalLink size={21} />Open shop</button>
        </div></section>
        <section className="sd-c sd-ok"><span>Website: <b>{store.suspended ? 'Suspended' : store.published ? 'Running' : 'Draft'}</b></span><span>Database: <b>{dbOk ? 'Connected' : 'Check again'}</b></span><span>Payments: <b>{payOn ? 'Active' : 'Cash on delivery'}</b></span></section>
      </div>
    );
  };

  const ordersV = () => {
    const c = (l: string[]) => v.cur.filter((o) => l.includes(o.status)).length;
    const all = v.all.filter((o) => new Date(o.created_at).getTime() >= Date.now() - range * DAY);
    const cn = (s: string) => all.filter((o) => o.status === s).length;
    const road: Array<[number, string, string]> = [[v.fresh.length, 'New', '#e0286a'], [c(['confirmed', 'packed']), 'Confirmed', '#b86e00'], [c(['shipped']), 'On the way', '#3f68e8'], [c(['delivered']), 'Delivered', '#0c8453'], [cn('returned'), 'Returned', '#cc2136']];
    const co = COUR.concat([...new Set(v.live.map((o) => o.courier || '').filter((x) => x && !COUR.includes(x)))]).map((k) => {
      const l = v.all.filter((o) => o.courier === k); const d = l.filter((o) => o.status === 'delivered').length; const r = l.filter((o) => o.status === 'returned').length;
      return { k, way: l.filter((o) => o.status === 'shipped').length, end: d + r, p: d + r ? Math.round((d / (d + r)) * 100) : 0, n: l.length };
    }).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 4);
    return (
      <div className="sd-v" data-testid="dash-orders">
        {head('Orders', `${bn(v.cur.length)}টা অর্ডার, ${bn(taka(sum(v.cur)))}`, seg())}
        <section className="sd-c"><div className="sd-road">{road.map(([n, l, col]) => <div key={l}><span className="c num" style={{ ['--c' as string]: col } as React.CSSProperties}>{n}</span><span>{l}</span></div>)}</div></section>
        <div className="sd-g sd-c2">
          <section className="sd-c"><h3>LATEST <small><button type="button" onClick={() => onOpen('orders')} style={{ color: 'var(--rose)', fontWeight: 800 }}>SEE ALL</button></small></h3>
            {!v.all.length && <p className="sd-e">এখনও কোনো অর্ডার আসেনি। এলে এখানে দেখাবে।</p>}
            {v.all.slice(0, 7).map((o) => { const [st, col, l] = STEP[o.status] || STEP.new; const q = picOf(o); const i = o.items?.[0]; return (
              <button key={o.order_no} type="button" className="sd-o" style={{ ['--c' as string]: col } as React.CSSProperties} onClick={() => onOpen('orders')}><Pic src={q.src} emoji={q.emoji} className="sd-p" /><span className="t"><b>{o.customer_name || `#${o.order_no}`}</b><span className="s" style={{ display: 'block' }}>{i?.name}{i?.opt ? ` ${i.opt}` : ''}{(o.items?.length || 0) > 1 ? ` +${o.items.length - 1}` : ''}</span><span className="sd-st">{[1, 2, 3, 4].map((x) => <i key={x} className={x <= st ? 'f' : ''} />)}</span></span><span style={{ textAlign: 'right', flex: 'none' }}><b className="num">{taka(Number(o.total))}</b><span className="s">{l}</span></span></button>); })}
          </section>
          <div className="sd-g">
            {co.length > 0 && <section className="sd-c"><h3>COURIER <small>কত ভাগ পৌঁছায়</small></h3><div className="sd-cr">{co.map((x) => <div key={x.k}>{COUR.includes(x.k) ? <img src={`/brand/${x.k}.png`} alt={x.k} /> : <b>{x.k}</b>}<Ring pct={x.p} r={30} w={8} color={x.p >= 85 ? '#0f9d63' : x.p >= 70 ? '#d98200' : '#cc2136'}><text x="38" y="43" textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--ink)">{x.end ? `${x.p}%` : '—'}</text></Ring>{bn(x.way)}টা পথে</div>)}</div></section>}
            <section className="sd-c">
              <Mate who="arin" title={v.stuck.length ? `${bn(v.stuck.length)}টা পার্সেল ৫ দিনের বেশি পথে` : 'কোনো পার্সেল আটকে নেই'} sub={v.stuck.length ? v.stuck.slice(0, 3).map((o) => `#${o.order_no}`).join(', ') : 'সব ঠিক আছে'} btn={v.stuck.length ? 'SEE' : undefined} onClick={() => onOpen('orders')} />
              {drafts > 0 && <Mate who="arin" title={`${bn(drafts)} জন অর্ডার শেষ করেননি`} sub="নাম আর ফোন দিয়ে চলে গেছেন" btn="CALL" onClick={() => onOpen('incomplete')} />}
            </section>
          </div>
        </div>
      </div>
    );
  };

  const money = () => {
    const by = (k: string) => v.cur.filter((o) => String(o.payment_method || 'cod').toLowerCase() === k && o.status !== 'returned');
    const pays = ['bkash', 'nagad', 'rocket', 'cod'].map((k) => [k, by(k)] as [string, DOrder[]]).filter(([, l]) => l.length);
    const net = rep ? rep.sales - rep.cogs + rep.delivery_collected - rep.courier_cost - rep.expenses_total : 0;
    const inn = rep ? rep.sales + rep.delivery_collected : 0; const hasCost = v.profit.some((b) => b.v !== 0);
    const cls = ['xa', 'xc', 'xd', 'xb'];
    if (rep === null) return <div className="sd-v">{head('Money', 'টাকার হিসাব')}<section className="sd-c"><p className="sd-e">এই হিসাব শুধু দোকানের মালিক, বা যাকে মালিক টাকার অনুমতি দিয়েছেন তিনি দেখতে পারেন।</p></section></div>;
    return (
      <div className="sd-v" data-testid="dash-money">
        {head(rep ? <span className="num" style={{ color: net < 0 ? 'var(--red)' : undefined }}>{taka(net)}</span> : '…', net < 0 ? 'সব খরচ বাদে ক্ষতি, পৌঁছানো অর্ডার থেকে' : 'সব খরচ বাদে লাভ, পৌঁছানো অর্ডার থেকে', seg())}
        {rep && rep.missing_cost > 0 && <section className="sd-c"><Mate who="naira" title={`${bn(rep.missing_cost)}টা পণ্যের কেনা দাম দেওয়া নেই`} sub="কেনা দাম দিলে লাভের হিসাব ঠিক হবে" btn="FIX" onClick={() => onOpen('products')} /></section>}
        <div className="sd-g sd-c2">
          <section className="sd-c">{hasCost ? <><h3>PROFIT ON PRODUCTS <small>{RNAME[range === 1 ? 7 : range]}</small></h3><AreaChart id="m" data={v.profit} color="--grn" /></> : <><h3>SALES <small>{RNAME[range === 1 ? 7 : range]}</small></h3><AreaChart id="m" data={v.buckets} color="--grn" /></>}</section>
          <section className="sd-c"><h3>WHERE IT WENT <small className="num">{rep ? taka(inn) : ''}</small></h3>
            {rep && inn > 0 ? <div className="sd-dn"><Donut parts={[[rep.cogs, '#ffb64d'], [rep.courier_cost, '#6d8dff'], [rep.expenses_total, '#e4628d'], [Math.max(0, net), '#25b87d']]} mid={`${Math.round((net / inn) * 100)}%`} sub={net < 0 ? 'ক্ষতি' : 'লাভ'} />
              <div className="sd-lg num">{([['#ffb64d', 'পণ্য কেনা', rep.cogs], ['#6d8dff', 'কুরিয়ার', rep.courier_cost], ['#e4628d', 'অন্য খরচ', rep.expenses_total], ['#25b87d', net < 0 ? 'ক্ষতি' : 'লাভ', net]] as Array<[string, string, number]>).map(([c, l, n]) => <div key={l}><i style={{ background: c }} />{l}<b>{taka(n)}</b></div>)}</div></div>
              : <p className="sd-e">{rep ? 'এই সময়ে কোনো অর্ডার পৌঁছায়নি। পৌঁছালে হিসাব এখানে আসবে।' : 'Loading…'}</p>}
          </section>
        </div>
        {(pays.length > 0 || (rep?.cod_waiting || 0) > 0) && <section className="sd-c"><h3>PAID BY <small>{RNAME[range]}</small></h3><div className="sd-pay">{pays.map(([k, l], i) => <div key={k} className={cls[i]}><img src={PAY[k]} alt={k} /><b className="num">{taka(sum(l))}</b><span>{bn(l.length)}টা অর্ডার{k === 'cod' ? ', ক্যাশ' : ''}</span></div>)}{(rep?.cod_waiting || 0) > 0 && <div className="xb"><div style={{ height: 38, color: 'var(--xc)' }}><Truck size={28} /></div><b className="num">{taka(rep!.cod_waiting)}</b><span>কুরিয়ারের পথে, এখনও পাননি</span></div>}</div></section>}
        <ShopInsights orders={orders as unknown as React.ComponentProps<typeof ShopInsights>['orders']} products={prods} onStock={() => onOpen('products')} card="border border-slate-200 bg-white p-3" />
      </div>
    );
  };

  const visitors = () => {
    const title = visit?.visitors !== undefined ? `${num(visit.visitors)} visitors` : 'Visitors';
    const top = head(title, visit?.prev?.visitors ? `আগের বারের চেয়ে ${bn(Math.abs(pct(visit.visitors || 0, visit.prev.visitors)))}% ${(visit.visitors || 0) >= visit.prev.visitors ? 'বেশি' : 'কম'}` : 'কারা আসছেন, কোথা থেকে', <><span className="r" />{visit?.full && <span className="sd-live"><i />এখন {bn(visit.now || 0)} জন দোকানে</span>}{seg(RANGES.slice(0, 4))}</>);
    if (visit === undefined) return <div className="sd-v">{top}<section className="sd-c"><p className="sd-e">Loading…</p></section></div>;
    if (visit === null) return <div className="sd-v">{top}<section className="sd-c"><p className="sd-e">এই পাতা শুধু মালিক আর ম্যানেজার দেখতে পারেন।</p></section></div>;
    if (!visit.full || !visit.funnel) return <div className="sd-v">{top}<section className="sd-c"><p className="sd-e">আপনার প্ল্যানে শুধু মোট ভিজিটর দেখা যায়।</p><div style={{ padding: '0 15px 15px' }}><button type="button" className="sd-do p" onClick={() => onOpen('visitors')}>SEE PLANS</button></div></section></div>;
    const f = visit.funnel; const st: Array<[string, number, string]> = [['দোকানে এসেছেন', f.visited, '#ff7aa6'], ['পণ্য খুলেছেন', f.product, '#e58cf0'], ['কার্টে নিয়েছেন', f.cart, '#a596ff'], ['অর্ডার করেছেন', f.ordered, '#35c98d']];
    const w = st.map(([, n]) => Math.max(104, Math.min(340, Math.sqrt(n / Math.max(1, f.visited)) * 340)));
    const src = (visit.sources || []).filter((s) => s.n > 0).slice(0, 6); const sn = src.reduce((a, s) => a + s.n, 0) || 1;
    const tip = f.visited < 20 ? 'এখনও ভিজিটর কম। আগে পোস্ট আর অ্যাড দিয়ে মানুষ আনুন।' : f.product * 3 < f.visited ? 'অনেকে এসে পণ্য না খুলেই চলে যাচ্ছেন। প্রথম পাতার ছবি আর অফার দেখুন।' : f.cart * 8 < f.product ? 'পণ্য খুলে বেশির ভাগ চলে যাচ্ছেন। ছবি, দাম আর সাইজ আগে ঠিক করুন।' : f.ordered * 3 < f.cart ? 'কার্টে নিয়েও অনেকে কিনছেন না। ডেলিভারি চার্জ পরিষ্কার লেখা আছে কি না দেখুন।' : 'ভালো চলছে। এখন আরও মানুষ আনুন।';
    return (
      <div className="sd-v" data-testid="dash-visitors">{top}
        <div className="sd-g sd-c1">
          <section className="sd-c"><h3>THEIR JOURNEY</h3><div style={{ padding: '10px 14px 12px' }}><svg viewBox="0 0 360 252" width="100%" style={{ maxHeight: 340 }} role="img" aria-label={st.map(([l, n]) => `${l} ${n}`).join(', ')}>{st.map(([l, n, c], i) => { const a = w[i]; const b = w[i + 1] || a * 0.88; const y = i * 63; return <g key={l}><path d={`M${180 - a / 2} ${y + 2}H${180 + a / 2}L${180 + b / 2} ${y + 60}H${180 - b / 2}Z`} fill={c} /><text x="180" y={y + 28} textAnchor="middle" fontSize="17" fontWeight="800" fill="#17111a">{num(n)}</text><text x="180" y={y + 47} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#17111a">{l}</text></g>; })}</svg></div><div className="sd-say"><img src="/agents/sm/naira.webp" alt="NAIRA" /><span>{tip}</span></div></section>
          <section className="sd-c"><h3>CAME FROM</h3>{src.length ? <div className="sd-dn"><Donut parts={src.map((s, i) => [s.n, SRC_C[i]] as [number, string])} mid={num(sn)} sub="visitors" /><div className="sd-lg num">{src.map((s, i) => <div key={s.s}><i style={{ background: SRC_C[i] }} />{s.s in BRAND_NAME && <BrandLogo k={s.s} size={22} />}{BRAND_NAME[s.s as BrandKey] || (s.s === 'direct' ? 'সরাসরি এসেছেন' : 'অন্য ওয়েবসাইট')}<b>{Math.round((s.n / sn) * 100)}%</b></div>)}</div></div> : <p className="sd-e">এই সময়ে কেউ আসেননি।</p>}
            <div style={{ padding: '0 15px 15px' }}><button type="button" className="sd-do" onClick={() => onOpen('visitors')}>FULL REPORT</button></div></section>
        </div>
        {(visit.daily || []).length > 1 && <section className="sd-c"><h3>VISITORS BY DAY</h3><div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 130, padding: '14px 15px 15px' }}>{(visit.daily || []).map((d) => { const m = Math.max(1, ...(visit.daily || []).map((x) => x.v)); return <span key={d.day} title={`${d.day} · ${d.v}`} style={{ flex: 1, height: `${Math.max(3, (d.v / m) * 100)}%`, background: 'linear-gradient(var(--vio),var(--d2))' }} />; })}</div></section>}
      </div>
    );
  };

  const products = () => {
    const look = (p: Prod): [number, string, string, string] => {
      const b = v.back.get(p.name); const s = p.stock;
      if (s !== null && s !== undefined && Number(s) <= 0) return [0, 'SOLD OUT', '#cc2136', 'স্টক শেষ, নতুন আনুন'];
      if (s !== null && s !== undefined && Number(s) <= 3) return [1, `${s} LEFT`, '#cc2136', 'শেষ হয়ে আসছে, আজই আনুন'];
      if (b && b[1] >= 3 && b[1] / b[0] >= 0.3) return [2, 'CHECK', '#a35a00', `${bn(b[0])}টার ${bn(b[1])}টা ফেরত এসেছে`];
      if ((p.images || []).length < 2) return [3, 'ADD PHOTO', '#a35a00', (p.images || []).length ? 'মাত্র ১টা ছবি আছে' : 'কোনো ছবি নেই'];
      if (String(p.description || '').trim().length < 40) return [4, 'WRITE', '#5b3fd1', 'বিবরণ নেই, MIRA লিখে দেবে'];
      return [9, 'GOOD', '#0c8453', 'সব ঠিক আছে'];
    };
    const list = prodOn.map((p) => ({ p, l: look(p), s: v.sold.get(p.id) || { q: 0, tk: 0 } }));
    const sell = [...list].filter((x) => x.s.q).sort((a, b) => b.s.q - a.s.q).slice(0, 4);
    const fix = [...list].filter((x) => x.l[0] < 9 && !sell.includes(x)).sort((a, b) => a.l[0] - b.l[0] || b.s.q - a.s.q).slice(0, 8);
    const need = list.filter((x) => x.l[0] < 9).length;
    const card = ({ p, l, s }: (typeof list)[number]) => (
      <article key={p.id} className="sd-pc" style={{ ['--c' as string]: l[2] } as React.CSSProperties}><Pic src={p.images?.[0]} emoji={p.emoji} className="im" /><span className="tg">{l[1]}</span><div className="b"><b>{p.name}</b><div className="p num"><span>{taka(p.price)}</span>{seeOrders && <span className="mut">{s.q} sold</span>}</div><div className="s2">{l[3]}</div><button type="button" className="sd-do" onClick={() => onOpen('products')}>{l[0] < 9 ? 'FIX' : 'OPEN'}</button></div></article>
    );
    return (
      <div className="sd-v" data-testid="dash-products">
        {head('Products', need ? `${bn(prodOn.length)}টা পণ্যের ${bn(need)}টায় কিছু ঠিক করার আছে` : `${bn(prodOn.length)}টা পণ্য, সব ঠিক আছে`, <button type="button" className="sd-do p r" style={{ minHeight: 40 }} onClick={onAdd}>＋ ADD PRODUCT</button>)}
        {!prodOn.length && <section className="sd-c"><p className="sd-e">এখনও কোনো পণ্য নেই। প্রথমটা যোগ করুন।</p></section>}
        {sell.length > 0 && <><h3 style={{ fontSize: 14, fontWeight: 800 }}>SELLING BEST · 30 DAYS</h3><div className="sd-pg">{sell.map(card)}</div></>}
        {fix.length > 0 && <><h3 style={{ fontSize: 14, fontWeight: 800 }}>FIX THESE FIRST</h3><div className="sd-pg">{fix.map(card)}</div></>}
        <NairaTips storeId={store.id} onOpen={onOpen} />
      </div>
    );
  };

  const inbox = () => (
    <div className="sd-v" data-testid="dash-inbox">
      {head(waiting.length ? `${waiting.length} waiting` : 'Inbox', waiting.length ? 'যিনি সবচেয়ে বেশি সময় অপেক্ষায়, তিনি আগে' : 'ওয়েবসাইটের চ্যাটে কেউ উত্তরের অপেক্ষায় নেই', <button type="button" className="sd-do p r" style={{ minHeight: 40 }} onClick={() => onOpen('inbox')}>OPEN INBOX</button>)}
      {waiting.length > 0 && <div className="sd-g sd-c1">{[0, 1].map((side) => { const l = waiting.slice(0, 10).filter((_, i) => i % 2 === side); return l.length ? <section key={side} className="sd-c">{l.map((c) => <div key={c.visitor} className="sd-h"><div className="w"><BrandLogo k="website" size={24} />Website chat<span>{agoBn(c.created_at)}</span></div><div className="q">{c.body.slice(0, 220)}</div><button type="button" className="sd-do" onClick={() => onOpen('chat')}>REPLY</button></div>)}</section> : null; })}</div>}
      <section className="sd-c"><Mate who="mira" title="Messenger, WhatsApp আর ইমেইল" sub="সব মেসেজ INBOX পাতায় এক জায়গায়" btn="OPEN" onClick={() => onOpen('inbox')} /></section>
    </div>
  );

  const addV = () => (
    <div className="sd-v" data-testid="dash-add">
      {head('My dashboards', 'চাপ দিলে চালু, আবার চাপ দিলে বন্ধ')}
      <div className="sd-ad">{allowed.map(([k, l, Ic, x, s]) => { const on = k === 'home' || !off.includes(k); return <button key={k} type="button" aria-pressed={on} disabled={k === 'home'} className={`${x} ${on ? 'on' : ''}`} onClick={() => flip(k)}><Ic size={26} /><em>{k === 'home' ? 'ALWAYS' : on ? 'ON' : 'OFF'}</em><b>{l}</b><span>{s}</span></button>; })}</div>
    </div>
  );

  return (
    <div className="sdx" data-testid="shop-dash">
      <div className="sd-tabs" ref={bar} role="tablist" aria-label="Dashboards">
        {shown.map(([k, l, Ic]) => <button key={k} type="button" role="tab" aria-selected={cur === k} className={cur === k ? 'on' : ''} onClick={() => setTab(k)} data-testid={`dash-tab-${k}`}><Ic size={16} />{l}{(badge[k] || 0) > 0 && <i className="num">{badge[k]! > 99 ? '99+' : badge[k]}</i>}</button>)}
        <button type="button" role="tab" aria-selected={cur === 'add'} className={cur === 'add' ? 'on' : ''} onClick={() => setTab('add')} data-testid="dash-tab-add"><Plus size={16} />ADD</button>
        <span className="sd-line" ref={line} />
      </div>
      {top}
      <React.Fragment key={cur}>
        {cur === 'home' && home()}
        {cur === 'cal' && <DashCalendar storeId={store.id} orders={orders} coupons={coupons} canWrite={canPlan} pic={picOf} best={bestSold ? best?.name : undefined} onOpen={onOpen} />}
        {cur === 'ord' && ordersV()}
        {cur === 'mon' && money()}
        {cur === 'vis' && visitors()}
        {cur === 'pro' && products()}
        {cur === 'inb' && inbox()}
        {cur === 'add' && addV()}
      </React.Fragment>
    </div>
  );
};
