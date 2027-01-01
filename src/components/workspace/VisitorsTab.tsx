import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Lock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { shopSite } from '../../lib/shopSite'; // Jan 1 2027: the address that really opens

/**
 * LOCKED (owner, Nov 30 — approved mockup "Visitors-pc"): VISITORS for one shop.
 * Same page in the shop's WEBSITE ADMIN (demo admin, customer's admin, ROSE's 03 WEBSITE ADMIN), in WORKSPACE → VISITORS
 * and in Admin → SITE VISITORS · ALL. Full view = PREMIUM BUSINESS (and admins); other plans see total visitors only.
 * Data: store.html logs visits (log_store_visit), this page reads store_visitor_stats.
 */
type Stats = {
  full: boolean; days: number; now?: number;
  visitors: number; views?: number; carts?: number; orders?: number; signups?: number; logins?: number;
  prev: { visitors: number; views?: number; carts?: number; orders?: number; sl?: number };
  funnel?: { visited: number; product: number; cart: number; ordered: number };
  daily?: Array<{ day: string; v: number; ad: number }>;
  sources?: Array<{ s: string; n: number; ad: boolean }>;
  top?: Array<{ name: string; n: number }>;
  live?: Array<{ ev: string; name: string | null; amount: number | null; city: string | null; device: string | null; source: string | null; ad: boolean; at: string }>;
  devices?: Array<{ d: string; n: number }>;
  cities?: Array<{ c: string; n: number }>;
};
const box = 'rounded-xl border border-white/[0.08] bg-[#11151E] p-3';
const input = 'w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white';
const btn = 'flex h-10 items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3 text-[11px] font-bold text-white disabled:opacity-60';
const head = 'text-[11px] font-bold tracking-[0.14em] text-slate-400';
const n = (x?: number | null) => Number(x || 0).toLocaleString('en-IN');
const SRC: Record<string, [string, string, string]> = {
  facebook: ['f', 'Facebook · Ads & Page', '#1877f2'],
  google: ['G', 'Google search', '#ea4335'],
  whatsapp: ['W', 'WhatsApp links', '#22c55e'],
  instagram: ['I', 'Instagram', '#d946ef'],
  tiktok: ['T', 'TikTok', '#0f172a'],
  youtube: ['Y', 'YouTube', '#dc2626'],
  direct: ['↗', 'Typed the address', '#64748b'],
  other: ['•', 'Other websites', '#94a3b8'],
};
const ago = (t: string) => {
  const m = Math.round((Date.now() - new Date(t).getTime()) / 60000);
  return m < 1 ? 'now' : m < 60 ? `${m} min` : `${Math.round(m / 60)} h`;
};
const DAY = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

const Change: React.FC<{ now?: number; before?: number }> = ({ now = 0, before = 0 }) => {
  if (!before) return <p className="mt-1 text-[11px] font-bold text-slate-500">{now ? 'NEW' : '—'}</p>;
  const p = Math.round(((now - before) / before) * 100);
  return <p className={`mt-1 text-[12px] font-bold ${p >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{p >= 0 ? '▲' : '▼'} {Math.abs(p)}%</p>;
};

export const VisitorsTab: React.FC<{
  storeId: string;
  pixels?: Record<string, string> | null;
  onPixelsSaved?: () => void;
  onUpgrade?: () => void;
}> = ({ storeId, pixels, onPixelsSaved, onUpgrade }) => {
  const [days, setDays] = useState(7);
  const [s, setS] = useState<Stats | null>(null);
  const [err, setErr] = useState('');
  const [fb, setFb] = useState((pixels && pixels.fb) || '');
  const [pmsg, setPmsg] = useState('');
  const load = useCallback(async () => {
    // Dec 7 2026: never spin forever — a failed call shows a message
    const { data, error } = await Promise.resolve(supabase.rpc('store_visitor_stats', { p_store: storeId, p_days: days })).catch((e) => ({ data: null, error: { message: String((e as Error)?.message || e) } }));
    if (error) return setErr(error.message.includes('not allowed') ? 'Only the shop owner, a Manager or ROSE admin can see VISITORS.' : error.message);
    setErr('');
    if (!data) return setErr('VISITORS এখন আনা গেল না, একটু পরে আবার দেখুন।');
    setS(data as Stats);
  }, [storeId, days]);
  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), 30000);
    return () => window.clearInterval(t);
  }, [load]);
  useEffect(() => setFb((pixels && pixels.fb) || ''), [pixels]);

  const savePixel = async () => {
    const x = fb.replace(/\s/g, '');
    if (x && !/^\d{10,20}$/.test(x)) return setPmsg('A Pixel ID is 15–16 numbers only.');
    const { data } = await supabase.from('stores').select('pixels').eq('id', storeId).maybeSingle();
    const next = { ...(((data as { pixels?: Record<string, string> } | null)?.pixels) || {}) };
    if (x) next.fb = x; else delete next.fb;
    const { error } = await supabase.from('stores').update({ pixels: next, updated_at: new Date().toISOString() }).eq('id', storeId);
    setPmsg(error ? error.message : x ? 'Saved. Open your shop once, then check Test Events in Facebook Events Manager.' : 'Pixel removed.');
    if (!error) onPixelsSaved?.();
  };

  const range = (
    <div className="flex rounded-xl border border-white/10 bg-black/30 p-1">
      {[[1, 'TODAY'], [7, '7 DAYS'], [30, '30 DAYS']].map(([d, l]) => (
        <button key={d} type="button" onClick={() => setDays(d as number)} className={`h-8 rounded-lg px-3 text-[11px] font-bold ${days === d ? 'bg-blue-600 text-white' : 'text-slate-300'}`}>
          {l}
        </button>
      ))}
    </div>
  );
  const top = (
    <div className="flex flex-wrap items-center gap-2">
      <p className="bg-gradient-to-r from-sky-400 to-pink-400 bg-clip-text text-[22px] font-black tracking-[0.2em] text-transparent">VISITORS</p>
      {s?.full && (
        <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> {n(s.now)} ON SITE NOW
        </span>
      )}
      <span className="flex-1" />
      {range}
    </div>
  );
  if (err) return <div className="space-y-3">{top}<p className={box + ' text-[12px] text-rose-300'}>{err}</p></div>;
  if (!s) return <div className="flex justify-center p-6"><Loader2 className="h-5 w-5 animate-spin text-teal-400" /></div>;

  const lockBar = (
    <div className="flex items-center gap-3 rounded-xl border border-dashed border-amber-500/50 bg-amber-500/5 p-3">
      <Lock className="h-5 w-5 shrink-0 text-amber-400" />
      <p className="min-w-0 flex-1 text-[12px] text-slate-200">
        <b className="text-amber-300">YOUR PLAN</b> sees only total visitors. Full VISITORS + FACEBOOK PIXEL board → <b className="text-white">PREMIUM BUSINESS</b>.
      </p>
      {onUpgrade && <button type="button" onClick={onUpgrade} className="h-9 rounded-lg bg-amber-500 px-3 text-[11px] font-bold text-black">UPGRADE</button>}
    </div>
  );
  if (!s.full) {
    return (
      <div className="space-y-3">
        {top}
        <div className={box}>
          <p className={head}>VISITORS</p>
          <p className="mt-1 text-[28px] font-black text-white">{n(s.visitors)}</p>
          <Change now={s.visitors} before={s.prev?.visitors} />
        </div>
        {lockBar}
      </div>
    );
  }

  const cards: Array<[string, React.ReactNode, number | undefined, number | undefined, string]> = [
    ['VISITORS', n(s.visitors), s.visitors, s.prev.visitors, 'text-white'],
    ['PRODUCT VIEWS', n(s.views), s.views, s.prev.views, 'text-white'],
    ['ADD TO CART', n(s.carts), s.carts, s.prev.carts, 'text-white'],
    ['ORDERS', n(s.orders), s.orders, s.prev.orders, 'text-emerald-400'],
    ['SIGN UPS · LOGINS', `${n(s.signups)} · ${n(s.logins)}`, (s.signups || 0) + (s.logins || 0), s.prev.sl, 'text-white'],
  ];
  const daily = s.daily || [];
  const maxV = Math.max(1, ...daily.map((d) => d.v));
  const anyAd = daily.some((d) => d.ad > 0);
  const srcTotal = Math.max(1, (s.sources || []).reduce((a, x) => a + x.n, 0));
  const f = s.funnel || { visited: 0, product: 0, cart: 0, ordered: 0 };
  const devTotal = Math.max(1, (s.devices || []).reduce((a, x) => a + x.n, 0));
  const fbOn = /^\d{10,20}$/.test((pixels && pixels.fb) || '');
  const liveText = (x: NonNullable<Stats['live']>[number]) => {
    const where = x.city || (x.source === 'facebook' ? 'Facebook visitor' : 'A visitor');
    if (x.ev === 'product') return `${where} · looking at ${x.name || 'a product'}`;
    if (x.ev === 'cart') return `${where} · added ${x.name || 'a product'} to cart`;
    if (x.ev === 'checkout') return `${where} · at checkout${x.amount ? ` ৳${n(x.amount)}` : ''}`;
    if (x.ev === 'order') return `${where} · ordered${x.amount ? ` ৳${n(x.amount)}` : ''} 🎉`;
    if (x.ev === 'signup') return `${where} · made an account`;
    if (x.ev === 'login') return `${where} · customer logged in`;
    return `${where} · came from ${x.ad ? 'an ad' : SRC[x.source || 'other']?.[1] || 'the web'}`;
  };

  return (
    <div className="space-y-3">
      {top}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
        {cards.map(([l, v, now, before, c]) => (
          <div key={l} className={box}>
            <p className={head}>{l}</p>
            <p className={`mt-1 text-[26px] font-black leading-tight ${c}`}>{v}</p>
            <Change now={now} before={before} />
          </div>
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3">
        {/* chart + from where */}
        <div className={box + ' space-y-3'}>
          <div className="flex items-center gap-2">
            <p className={head + ' flex-1'}>VISITORS · {days === 1 ? 'TODAY' : `LAST ${daily.length} DAYS`}</p>
            {anyAd && <p className="text-[10.5px] font-bold tracking-wider text-pink-400">● FROM ADS</p>}
          </div>
          <div className="flex h-40 items-end gap-1.5 border-b border-white/10 pb-1">
            {daily.map((d) => (
              <div key={d.day} className="flex h-full flex-1 flex-col justify-end" title={`${d.day}: ${d.v} visitors, ${d.ad} from ads`}>
                <div className="w-full rounded-t-md bg-gradient-to-b from-sky-400 to-blue-600" style={{ height: `${((d.v - d.ad) / maxV) * 100}%` }} />
                {d.ad > 0 && <div className="w-full bg-gradient-to-b from-pink-400 to-pink-600" style={{ height: `${(d.ad / maxV) * 100}%` }} />}
              </div>
            ))}
          </div>
          {daily.length <= 10 && (
            <div className="flex gap-1.5">
              {daily.map((d) => <p key={d.day} className="flex-1 text-center text-[10px] text-slate-500">{days === 1 ? 'TODAY' : DAY[new Date(d.day + 'T00:00:00').getDay()]}</p>)}
            </div>
          )}
          <p className={head}>FROM WHERE</p>
          {(s.sources || []).length === 0 && <p className="text-[12px] text-slate-400">No visitors yet in this time.</p>}
          {(s.sources || []).map((x) => {
            const [ic, label, col] = SRC[x.s] || SRC.other;
            const p = Math.round((x.n / srcTotal) * 100);
            return (
              <div key={x.s} className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[13px] font-black text-white" style={{ background: col }}>{ic}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] text-slate-100">{label}{x.ad ? ' · ads too' : ''}</p>
                  <div className="mt-1 h-1.5 rounded-full bg-white/10"><div className="h-1.5 rounded-full" style={{ width: `${p}%`, background: col }} /></div>
                </div>
                <p className="w-10 text-right text-[12px] font-bold text-slate-200">{p}%</p>
              </div>
            );
          })}
        </div>
        {/* funnel + most viewed */}
        <div className="space-y-3">
          <div className={box + ' space-y-2'}>
            <p className={head}>FROM VISIT TO ORDER</p>
            {([['VISITED', f.visited, 'bg-blue-700', 0], ['SAW A PRODUCT', f.product, 'bg-indigo-700', 6], ['ADDED TO CART', f.cart, 'bg-fuchsia-800', 12], ['ORDERED', f.ordered, 'bg-emerald-700', 18]] as Array<[string, number, string, number]>).map(([l, v, c, m]) => (
              <div key={l} className={`flex h-10 items-center rounded-lg px-3 text-[12px] font-bold text-white ${c}`} style={{ marginLeft: `${m}%`, marginRight: `${m}%` }}>
                <span className="flex-1 truncate">{l}</span>
                <span>{n(v)}</span>
              </div>
            ))}
          </div>
          <div className={box}>
            <p className={head}>MOST VIEWED</p>
            {(s.top || []).length === 0 && <p className="mt-2 text-[12px] text-slate-400">No product views yet.</p>}
            {(s.top || []).map((x, i) => (
              <div key={x.name + i} className="flex items-center gap-2 border-b border-white/10 py-2 last:border-0">
                <p className="min-w-0 flex-1 truncate text-[12.5px] text-slate-100">{i + 1}. {x.name}</p>
                <p className="text-[12.5px] font-bold text-white">{n(x.n)}</p>
              </div>
            ))}
          </div>
        </div>
        {/* pixel + right now + devices */}
        <div className="space-y-3 lg:col-span-2 2xl:col-span-1">
          <div className={box + ' space-y-2'}>
            <div className="flex items-center gap-2">
              <p className={head + ' flex-1'}>FACEBOOK PIXEL</p>
              <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${fbOn ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-300' : 'bg-white/10 text-slate-300'}`}>{fbOn ? '● CONNECTED' : 'NOT SET'}</span>
            </div>
            <p className="text-[11.5px] text-slate-400">Your own Pixel ID · Facebook learns who visits and buys → better, cheaper ads.</p>
            <div className="flex gap-2">
              <input className={input} value={fb} onChange={(e) => setFb(e.target.value)} placeholder="123456789012345" inputMode="numeric" />
              <button type="button" onClick={() => void savePixel()} className={btn + ' bg-blue-600'}>SAVE</button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout', 'Purchase'].map((e) => (
                <span key={e} className="rounded-md border border-white/10 px-2 py-0.5 text-[10.5px] font-bold text-slate-200">{e} {fbOn ? '✓' : ''}</span>
              ))}
            </div>
            {pmsg && <p className="text-[11.5px] text-teal-200">{pmsg}</p>}
          </div>
          <div className={box}>
            <p className={head}>RIGHT NOW</p>
            {(s.live || []).length === 0 && <p className="mt-2 text-[12px] text-slate-400">Nobody in the last 30 minutes.</p>}
            {(s.live || []).map((x, i) => (
              <div key={x.at + i} className="flex items-center gap-2 border-b border-white/10 py-2 last:border-0">
                <span className="text-[13px]">{x.device === 'computer' ? '💻' : '📱'}</span>
                <p className="min-w-0 flex-1 truncate text-[12.5px] text-slate-100">{liveText(x)}</p>
                <p className="text-[10.5px] text-slate-500">{ago(x.at)}</p>
              </div>
            ))}
          </div>
          <div className={box}>
            <p className={head}>DEVICES</p>
            {(s.devices || []).map((x) => (
              <div key={x.d} className="flex items-center gap-2 border-b border-white/10 py-2 last:border-0">
                <p className="flex-1 text-[12.5px] text-slate-100">{x.d === 'computer' ? '💻 Computer' : '📱 Phone'}</p>
                <p className="text-[12.5px] font-bold text-white">{Math.round((x.n / devTotal) * 100)}%</p>
              </div>
            ))}
            {(s.cities || []).length > 0 && (
              <>
                <p className={head + ' mt-3'}>CITIES</p>
                {(s.cities || []).map((x) => (
                  <div key={x.c} className="flex items-center gap-2 border-b border-white/10 py-1.5 last:border-0">
                    <p className="flex-1 truncate text-[12.5px] text-slate-100">📍 {x.c}</p>
                    <p className="text-[12.5px] font-bold text-white">{n(x.n)}</p>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
      <p className="px-1 text-[10.5px] text-slate-500">Counts come from your shop's own visit log (kept 120 days). The city comes from the visitor's internet network, so it can be the nearest big city.</p>
    </div>
  );
};

/** Admin → SITE VISITORS · ALL: every shop in one list; tap one to open its full VISITORS board. */
export const AllSiteVisitors: React.FC = () => {
  const [rows, setRows] = useState<Array<{ id: string; name: string; slug: string; published: boolean; now: number; today: number; week: number; orders: number; business: boolean }> | null>(null);
  const [sel, setSel] = useState<{ id: string; name: string } | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('admin_site_visitors');
    if (error) return setErr(error.message);
    setRows((data as typeof rows) || []);
  }, []);
  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), 30000);
    return () => window.clearInterval(t);
  }, [load]);
  if (sel) {
    return (
      <div className="space-y-3">
        <button type="button" onClick={() => setSel(null)} className="px-1 text-[11px] font-bold tracking-wider text-teal-400">‹ ALL SITES · {sel.name.toUpperCase()}</button>
        <VisitorsTab storeId={sel.id} />
      </div>
    );
  }
  if (err) return <p className={box + ' text-[12px] text-rose-300'}>{err}</p>;
  if (!rows) return <div className="flex justify-center p-6"><Loader2 className="h-5 w-5 animate-spin text-teal-400" /></div>;
  const sum = (k: 'now' | 'today' | 'week' | 'orders') => rows.reduce((a, r) => a + (r[k] || 0), 0);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {([['ON SITE NOW', sum('now')], ['TODAY', sum('today')], ['7 DAYS', sum('week')], ['ORDERS · 7 DAYS', sum('orders')]] as Array<[string, number]>).map(([l, v]) => (
          <div key={l} className={box}>
            <p className={head}>{l}</p>
            <p className="mt-1 text-[24px] font-black text-white">{n(v)}</p>
          </div>
        ))}
      </div>
      <div className={box + ' p-0'}>
        <div className="grid grid-cols-[1fr_54px_54px_60px_54px] gap-1 border-b border-white/10 px-3 py-2 text-[10px] font-bold tracking-wider text-slate-400">
          <span>SITE</span><span className="text-right">NOW</span><span className="text-right">TODAY</span><span className="text-right">7 DAYS</span><span className="text-right">ORDERS</span>
        </div>
        {rows.length === 0 && <p className="p-3 text-[12px] text-slate-400">No shops yet.</p>}
        {rows.map((r) => (
          <button key={r.id} type="button" onClick={() => setSel({ id: r.id, name: r.name })} className="grid w-full grid-cols-[1fr_54px_54px_60px_54px] items-center gap-1 border-b border-white/10 px-3 py-2.5 text-left last:border-0 hover:bg-white/5">
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-bold text-slate-100">{r.name}</span>
              <span className="block truncate text-[10.5px] text-slate-500">
                {shopSite(r)}{!r.published ? ' · DRAFT' : ''}{r.business ? ' · BUSINESS' : ''}
              </span>
            </span>
            <span className={`text-right text-[12.5px] font-bold ${r.now ? 'text-emerald-400' : 'text-slate-500'}`}>{n(r.now)}</span>
            <span className="text-right text-[12.5px] text-slate-100">{n(r.today)}</span>
            <span className="text-right text-[12.5px] text-slate-100">{n(r.week)}</span>
            <span className="text-right text-[12.5px] text-slate-100">{n(r.orders)}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
