/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 14:40, approved demo v2): SHOP DASHBOARD — the first bar on top of ROSE's menu
 * (PC and phone). The shop's own website numbers inside ROSE, full width on every screen (laptop to big monitor):
 * shop banner + period, 4 stat cards with sparklines, Sales Overview, Top Products, Quick Actions, and a ROSE strip
 * (new orders → "confirm?" → YES confirms them). Quick actions open the shop's website admin on that bar.
 * ROSE reads and changes the same data by voice / chat through src/lib/shopTool.ts. Own file.
 *
 * 🔒 Dec 4 2026 11:01 (owner OK, shop_dashboard_demo): the page is now the SAME dashboard as the website admin
 * (AdminDashboard in StorePanel.tsx — one file, two places), with only the ROSE strip added under it in ROSE.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ExternalLink, Loader2, Package, Plus, Receipt, ShoppingCart, Users, Code2, Flame } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { AdminDashboard, StorePanel, type Store as FullStore } from './StorePanel';
import { ShopInsights } from './ShopInsights';

type Ord = { order_no: number; total: number; status: string; created_at: string; phone: string; items: Array<{ name: string; q: number }> };
type Shop = { id: string; name: string; slug: string; logo?: string | null; logo_url?: string | null; custom_domain?: string | null; domain_ready?: boolean; published?: boolean };

const PERIODS: Array<[string, number]> = [['TODAY', 1], ['7D', 7], ['30D', 30], ['3M', 90]];
const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

function Spark({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(1, ...data);
  const pts = data.map((v, i) => `${(i / Math.max(1, data.length - 1)) * 100},${22 - (v / max) * 20}`).join(' ');
  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="mt-2 block h-7 w-full">
      <polyline fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" points={pts} />
    </svg>
  );
}

function Area({ data, labels }: { data: number[]; labels: string[] }) {
  const max = Math.max(1, ...data);
  const xs = data.map((_, i) => (i / Math.max(1, data.length - 1)) * 300);
  const ys = data.map((v) => 76 - (v / max) * 68);
  const line = xs.map((x, i) => `${x},${ys[i]}`).join(' ');
  return (
    <div>
      <svg viewBox="0 0 300 80" preserveAspectRatio="none" className="block h-40 w-full lg:h-56">
        <defs>
          <linearGradient id="shopArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#22c55e" stopOpacity=".45" />
            <stop offset="1" stopColor="#22c55e" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`M0,80 L${line.replace(/ /g, ' L')} L300,80 Z`} fill="url(#shopArea)" />
        <polyline fill="none" stroke="#16a34a" strokeWidth="2.2" vectorEffect="non-scaling-stroke" points={line} />
      </svg>
      <div className="mt-1 flex justify-between text-[10px] text-slate-400">{labels.map((l, i) => <span key={i}>{l}</span>)}</div>
    </div>
  );
}

export const ShopDashboard: React.FC<{ userId: string }> = ({ userId }) => {
  const [shop, setShop] = useState<Shop | null | undefined>(undefined);
  const [full, setFull] = useState<FullStore | null>(null);
  const [orders, setOrders] = useState<Ord[]>([]);
  const [prods, setProds] = useState<Array<{ name: string; stock: number | null; active: boolean }>>([]);
  const [days, setDays] = useState(30);
  const [openTab, setOpenTab] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    const { data: s } = await supabase.from('stores').select('*').eq('owner_id', userId).order('created_at').limit(1).maybeSingle();
    setShop((s as Shop) || null);
    setFull((s as FullStore) || null);
    if (!s) return;
    const since = new Date(Date.now() - 2 * 92 * 864e5).toISOString();
    const [{ data: o }, { data: p }] = await Promise.all([
      supabase.from('store_orders').select('order_no,total,status,created_at,phone,items').eq('store_id', (s as Shop).id).gte('created_at', since).order('created_at', { ascending: false }).limit(5000),
      supabase.from('store_products').select('name,stock,active').eq('store_id', (s as Shop).id).limit(5000),
    ]);
    setOrders(((o as Ord[]) || []).filter((x) => x.status !== 'cancelled'));
    setProds((p as Array<{ name: string; stock: number | null; active: boolean }>) || []);
  }, [userId]);
  useEffect(() => { void load(); }, [load]);

  const v = useMemo(() => {
    const now = Date.now();
    const start = days === 1 ? new Date(new Date().setHours(0, 0, 0, 0)).getTime() : now - days * 864e5;
    const prevStart = start - (days === 1 ? 864e5 : days * 864e5);
    const cur = orders.filter((o) => new Date(o.created_at).getTime() >= start);
    const prev = orders.filter((o) => { const t = new Date(o.created_at).getTime(); return t >= prevStart && t < start; });
    const sum = (l: Ord[]) => l.reduce((a, o) => a + Number(o.total || 0), 0);
    const pct = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : a ? 100 : 0);
    const n = Math.max(7, Math.min(days, 90));
    const buckets: string[] = Array.from({ length: n }, (_, i) => dayKey(new Date(now - (n - 1 - i) * 864e5)));
    const per = (f: (l: Ord[]) => number) => buckets.map((k) => f(orders.filter((o) => o.created_at.slice(0, 10) === k)));
    const top = new Map<string, number>();
    cur.forEach((o) => (o.items || []).forEach((i) => top.set(i.name, (top.get(i.name) || 0) + Number(i.q || 0))));
    const tops = [...top.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const lab = (k: string) => new Date(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    return {
      orders: cur.length, ordPct: pct(cur.length, prev.length),
      revenue: sum(cur), revPct: pct(sum(cur), sum(prev)),
      customers: new Set(cur.map((o) => o.phone)).size,
      newCust: [...new Set(cur.map((o) => o.phone))].filter((ph) => !orders.some((o) => o.phone === ph && new Date(o.created_at).getTime() < start)).length,
      products: prods.filter((p) => p.active).length,
      low: prods.filter((p) => p.active && p.stock !== null && Number(p.stock) <= 3).length,
      sOrders: per((l) => l.length), sRev: per(sum), sCust: per((l) => new Set(l.map((o) => o.phone)).size),
      labels: [buckets[0], buckets[Math.floor(n / 3)], buckets[Math.floor((2 * n) / 3)], buckets[n - 1]].map(lab),
      tops, topMax: Math.max(1, ...tops.map((t) => t[1])),
      fresh: orders.filter((o) => o.status === 'new').length,
      today: orders.filter((o) => o.created_at.slice(0, 10) === dayKey(new Date())),
    };
  }, [orders, prods, days]);

  const confirmNew = async () => {
    if (!shop) return;
    setBusy(true);
    const { error } = await supabase.from('store_orders').update({ status: 'confirmed', updated_at: new Date().toISOString() }).eq('store_id', shop.id).eq('status', 'new');
    setBusy(false);
    setNote(error ? error.message : `${v.fresh}টা নতুন অর্ডার কনফার্ম হলো।`);
    void load();
  };

  if (openTab) return <StorePanel userId={userId} startTab={openTab} onExit={() => { setOpenTab(''); void load(); }} />;
  if (shop === undefined) return <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-teal-500" /></div>;
  if (!shop)
    return (
      <div className="border border-slate-200 bg-white p-5 text-center dark:border-white/10 dark:bg-[#11151E]">
        <p className="text-[14px] font-bold text-slate-900 dark:text-white">আপনার এখনও কোনো দোকান (ওয়েবসাইট) নেই।</p>
        <button type="button" onClick={() => setOpenTab('home')} className="mt-3 h-11 bg-emerald-600 px-5 text-[12.5px] font-extrabold tracking-wide text-white">CREATE MY WEBSITE</button>
      </div>
    );

  const todaySales = v.today.reduce((a, o) => a + Number(o.total || 0), 0);

  return (
    <div className="w-full space-y-3 pb-6 lg:space-y-4" data-testid="shop-dashboard">
      {full && <AdminDashboard store={full} seeOrders canConfirm canPlan onOpen={(t) => setOpenTab(t)} onAdd={() => setOpenTab('products')} top={null} />}

      {/* ROSE strip */}
      <div className="flex flex-wrap items-center gap-3 bg-gradient-to-r from-pink-900 to-[#1b3a6b] px-4 py-3 text-white">
        <img src="/icons/shop-admin-192.png?v=1" alt="ROSE" className="h-9 w-9 shrink-0 rounded-lg bg-white object-contain p-0.5 shadow" /* 🔒 Dec 19 2026 (owner): MY ROSE BD logo */ />
        <p className="min-w-0 flex-1 text-[13px] leading-snug">
          ROSE: আজ {v.today.length}টা অর্ডার, {tk(todaySales)} বিক্রি।{v.fresh ? ` ${v.fresh}টা নতুন অর্ডার কনফার্ম করব?` : ' নতুন কোনো অর্ডার বাকি নেই।'}
          {note && <span className="block text-[11.5px] text-emerald-200">{note}</span>}
        </p>
        {v.fresh > 0 && (
          <button type="button" disabled={busy} onClick={() => void confirmNew()} className="bg-white px-4 py-1.5 text-[12.5px] font-extrabold text-slate-900 disabled:opacity-60">
            {busy ? '…' : 'হ্যাঁ'}
          </button>
        )}
      </div>
    </div>
  );
};
