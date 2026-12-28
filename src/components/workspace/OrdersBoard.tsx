/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 14:57, approved final demo): the shop admin ORDERS list.
 * Dec 4 2026 16:01 (owner OK, order_delete_demo): 🗑 DELETE beside ✎ EDIT on every order — owner only, asks YES first.
 * Top: Orders + ＋ (new order) · date filter ALL / TODAY / YESTERDAY / 7 DAYS / 30 DAYS / 📅 a day · status filter · search.
 * SELECT ALL + a tick on every order. Each order: no, 🌐 Online / ✍ Admin, payment, total; small product picture on the
 * left with the address beside it (⚠ when the address is too short); status + 📅 date · 🕑 time + ✏ EDIT.
 * (Dec 7: moved to the top as 🚚 COURIER ▾) SEND SELECTED → choose one of the shop's couriers (courier_status). Steadfast books by
 * itself (store-courier); other couriers are marked SHIPPED and booked in their own panel. Same in every shop admin.
 * Own file; OrdersTab (StorePanel.tsx) passes the data and the edit / status / print actions.
 * Dec 3 2026 5:08 PM (owner: ad orders from the website must be handled fast, PC first): the list updates by itself
 * (realtime), a new order rings a chime + a computer notification + a NEW ORDER line; selected orders get CONFIRM /
 * PACKED / CANCEL at once; ⬇ CSV downloads the list (Excel). Stock goes down per order and back on cancel (database).
 * Dec 7 2026 22:24 (owner OK, orders_mockup_v2): date CARDS in one row (TODAY · YESTERDAY · 2 DAYS · 7 DAYS · 30 DAYS ·
 * ALL · FROM–TO, each with its count); SELECT ALL <day>; 🖨 PRINT ▾ (INVOICE / STICKER / both — each order's invoice then
 * its sticker) and 🚚 COURIER ▾ (the courier list opens right under it, one courier, SEND ALL) at the top — the old
 * bottom SEND bar moved here, nothing else removed. Each order shows its courier record (OrderRiskLine.tsx) and IP.
 * Everything inside an order (status buttons, INVOICE, STICKER, EDIT, DELETE) is unchanged. LOCKED.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { INVOICE_SIZES, STICKER_SIZES } from '../../utils/storePrint';
import { OrderRiskLine, useOrderRisk } from './OrderRiskLine';
import { LaterBuyers, useLaterCount } from './LaterBuyers'; // 🔒 Dec 9 2026 (owner OK): ORDERS › LATER

const WA_BADGE: Record<string, [string, string]> = {
  queued: ['💬 WA waiting', 'bg-slate-200 text-slate-700'], sending: ['💬 WA sending', 'bg-slate-200 text-slate-700'],
  sent: ['💬 WA sent', 'bg-emerald-50 text-emerald-700'], yes: ['✅ WA "হ্যাঁ"', 'bg-emerald-100 text-emerald-800'],
  replied: ['💬 WA replied', 'bg-amber-100 text-amber-800'], failed: ['⚠ WA failed', 'bg-rose-100 text-rose-700'], skipped: ['WA skipped', 'bg-slate-100 text-slate-500'],
};
export type BoardOrder = {
  id: string; order_no: number; customer_name: string; phone: string; address: string; area: string; district: string; upazila: string; division: string;
  items: Array<{ id?: string; name: string; q: number; img?: string; opt?: string; price?: number }>; total: number; payment_method: string; payment_status?: string; status: string;
  created_at: string; courier: string; tracking: string; note: string;
  wa_status?: string | null; wa_reply?: string | null;
};

const STATUSES = ['new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'];
const ST_COLOR: Record<string, string> = { new: '#2563eb', confirmed: '#d97706', packed: '#0891b2', shipped: '#7c3aed', delivered: '#059669', returned: '#be123c', cancelled: '#64748b' };
const COURIERS: Record<string, [string, string, string]> = {
  steadfast: ['Steadfast', 'SF', '#059669'], pathao: ['Pathao', 'P', '#dc2626'], redx: ['RedX', 'RX', '#e11d48'], paperfly: ['Paperfly', 'PF', '#2563eb'], ecourier: ['eCourier', 'eC', '#0891b2'],
};
/** two soft beeps for a new order (no sound file needed) */
function chime() {
  try {
    const C = (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext });
    const A = C.AudioContext || C.webkitAudioContext;
    if (!A) return;
    const ctx = new A();
    [0, 0.22].forEach((t, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = i ? 1175 : 880; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.2);
      o.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.22);
    });
    setTimeout(() => void ctx.close(), 800);
  } catch { /* ignore */ }
}
const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} ৳`;
export const imgUrl = (u?: string, w = 240) => (!u ? '' : u.startsWith('http') ? u : `https://images.unsplash.com/${u}?w=${w}&q=65&auto=format&fit=crop`);
/** Dec 2 2026 15:04 (owner): the shop's real product pictures (by product id, else by name) for orders whose items have none */
export function useProductPics(storeId: string): (item: { id?: string; name: string; img?: string }) => string {
  const [pics, setPics] = useState<{ byId: Record<string, string>; byName: Record<string, string> }>({ byId: {}, byName: {} });
  useEffect(() => {
    void supabase.from('store_products').select('id,name,images').eq('store_id', storeId).limit(5000).then(({ data }) => {
      const byId: Record<string, string> = {};
      const byName: Record<string, string> = {};
      ((data as Array<{ id: string; name: string; images: string[] | null }>) || []).forEach((p) => {
        const u = (p.images || []).find(Boolean);
        if (u) { byId[p.id] = u; byName[p.name.trim().toLowerCase()] = u; }
      });
      setPics({ byId, byName });
    });
  }, [storeId]);
  return (it) => imgUrl(it.img || (it.id ? pics.byId[it.id] : '') || pics.byName[String(it.name || '').trim().toLowerCase()] || '');
}

const dayStart = (offset = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - offset); return d.getTime(); };
const ready = (o: BoardOrder) => /^01[3-9]\d{8}$/.test(o.phone) && String(o.address || '').trim().length >= 10 && !o.tracking && ['new', 'confirmed', 'packed'].includes(o.status);

export const OrdersBoard: React.FC<{
  storeId: string; orders: BoardOrder[]; readOnly: boolean; msg: string; canDelete?: boolean;
  onAdd: () => void; onEdit: (o: BoardOrder) => void; onStatus: (o: BoardOrder, s: string) => void | Promise<void>;
  onPrint: (kind: 'sticker' | 'invoice' | 'both', list: BoardOrder[], size?: { inv?: string; stk?: string }) => void; printSizes?: { inv?: string; stk?: string }; onReload: () => void;
}> = ({ storeId, orders, readOnly, msg, canDelete = false, onAdd, onEdit, onStatus, onPrint, onReload, printSizes }) => {
  // Dec 4 2026 16:01 (owner OK, order_delete_demo): 🗑 DELETE beside ✎ EDIT — owner only, asks first, cannot be undone
  const [askDel, setAskDel] = useState<BoardOrder | null>(null);
  const [delMsg, setDelMsg] = useState('');
  const [delBusy, setDelBusy] = useState(false);
  const doDelete = async () => {
    if (!askDel) return;
    setDelBusy(true);
    const { data, error } = await supabase.from('store_orders').delete().eq('id', askDel.id).select('id');
    setDelBusy(false);
    if (error || !data || (Array.isArray(data) && data.length === 0)) setDelMsg('Could not delete — only the shop owner can delete orders.');
    else setDelMsg(`Order #${askDel.order_no} deleted.`);
    setAskDel(null);
    onReload();
  };
  const [when, setWhen] = useState('all');
  const [day, setDay] = useState('');
  const [dayTo, setDayTo] = useState('');
  const [drop, setDrop] = useState<'' | 'print'>('');
  const [pInv, setPInv] = useState(true);
  const [pStk, setPStk] = useState(true);
  const [pinvSize, setPinvSize] = useState(printSizes?.inv || 'a4');
  const [pstkSize, setPstkSize] = useState(printSizes?.stk || '100x70');
  const barRef = React.useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState('all');
  const [find, setFind] = useState(() => { try { const v = sessionStorage.getItem('rose_orders_find') || ''; sessionStorage.removeItem('rose_orders_find'); return v; } catch { return ''; } });
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState('');
  const [send, setSend] = useState<BoardOrder[] | null>(null);
  const [couriers, setCouriers] = useState<string[] | null>(null);
  const [pick, setPick] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const picOf = useProductPics(storeId);
  // the courier list closes when tapping outside the bar
  useEffect(() => {
    if (!send && !drop) return;
    const off = (e: MouseEvent | TouchEvent) => { if (!busy && barRef.current && !barRef.current.contains(e.target as Node)) { setSend(null); setDrop(''); } };
    document.addEventListener('mousedown', off); document.addEventListener('touchstart', off);
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('touchstart', off); };
  }, [send, drop, busy]);

  useEffect(() => {
    void supabase.rpc('courier_status', { p_store: storeId }).then(({ data }) => {
      const list = ((data as Array<{ courier: string }>) || []).map((x) => x.courier);
      setCouriers(list);
      setPick(list.includes('steadfast') ? 'steadfast' : list[0] || '');
    });
  }, [storeId]);

  // new orders arrive by themselves (no refresh), with a chime and a computer notification
  const [fresh, setFresh] = useState('');
  const reloadRef = React.useRef(onReload);
  reloadRef.current = onReload;
  useEffect(() => {
    let t = 0;
    const later = () => { window.clearTimeout(t); t = window.setTimeout(() => reloadRef.current(), 400); };
    const ch = supabase
      .channel(`orders-${storeId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'store_orders', filter: `store_id=eq.${storeId}` }, (p) => {
        const o = p.new as BoardOrder;
        later();
        if (/^Added by admin/i.test(o.note || '')) return;
        const line = `🛒 New order #${o.order_no} · ${o.customer_name} · ${tk(Number(o.total || 0))}`;
        setFresh(line);
        chime();
        try {
          if ('Notification' in window && Notification.permission === 'granted') new Notification('New order #' + o.order_no, { body: `${o.customer_name} · ${tk(Number(o.total || 0))}`, icon: '/icons/shop-admin-192.png?v=1' });
        } catch { /* ignore */ }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'store_orders', filter: `store_id=eq.${storeId}` }, later)
      .subscribe();
    return () => { window.clearTimeout(t); void supabase.removeChannel(ch); };
  }, [storeId]);
  const [notifOk, setNotifOk] = useState(() => typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'denied');
  const exportCsv = (rows: BoardOrder[]) => {
    const q = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const head = ['Order', 'Date', 'Time', 'Status', 'Name', 'Phone', 'Address', 'Upazila', 'District', 'Products', 'Qty', 'Total', 'Payment', 'Courier', 'Tracking', 'Note'];
    const body = rows.map((o) => [o.order_no, dateText(o.created_at), timeText(o.created_at), o.status, o.customer_name, o.phone, o.address, o.upazila, o.district,
      (o.items || []).map((i) => `${i.name}${i.opt ? ` (${i.opt})` : ''} x${i.q}`).join('; '), (o.items || []).reduce((a, i) => a + Number(i.q || 0), 0), Math.round(Number(o.total || 0)),
      o.payment_method, o.courier, o.tracking, o.note].map(q).join(','));
    const blob = new Blob(['\ufeff' + [head.map(q).join(','), ...body].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const [bulkBusy, setBulkBusy] = useState(false);
  const bulk = async (st: string) => {
    if (st === 'cancelled' && !window.confirm(`Cancel ${chosen.length} orders?`)) return;
    setBulkBusy(true);
    for (const o of chosen) if (o.status !== st) await Promise.resolve(onStatus(o, st));
    setBulkBusy(false); setSel(new Set()); setNote(`${chosen.length} orders → ${st.toUpperCase()}`);
  };

  // INCOMPLETE: mobile typed at checkout, no Confirm (store_checkout_drafts) — call them
  type Draft = { id: string; phone: string; name: string; district: string; address: string; items: Array<{ name: string; q: number; opt?: string; price?: number }>; total: number; updated_at: string };
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const loadDrafts = React.useCallback(() => {
    void supabase.from('store_checkout_drafts').select('id,phone,name,district,address,items,total,updated_at').eq('store_id', storeId).order('updated_at', { ascending: false }).limit(300)
      .then(({ data }) => setDrafts((data as Draft[]) || []));
  }, [storeId]);
  useEffect(() => { loadDrafts(); }, [loadDrafts, orders.length]);
  const [laterN, loadLater] = useLaterCount(storeId); // "পরে নেব" customers (LaterBuyers.tsx)
  useEffect(() => { loadLater(); }, [loadLater, orders.length]);
  const dropDraft = async (d: Draft) => {
    await supabase.from('store_checkout_drafts').delete().eq('id', d.id);
    loadDrafts();
  };

  const inWhen = (o: BoardOrder) => {
    const t = new Date(o.created_at).getTime();
    if (when === 'today') return t >= dayStart(0);
    if (when === 'yesterday') return t >= dayStart(1) && t < dayStart(0);
    if (when === '2') return t >= dayStart(1);
    if (when === '7') return t >= dayStart(6);
    if (when === '30') return t >= dayStart(29);
    if (when === 'day' && day) return o.created_at.slice(0, 10) === day || new Date(o.created_at).toLocaleDateString('en-CA') === day;
    if (when === 'range' && day) { const d = new Date(o.created_at).toLocaleDateString('en-CA'); return d >= day && d <= (dayTo || day); }
    return true;
  };
  const byWhen = useMemo(() => orders.filter(inWhen), [orders, when, day, dayTo]); // eslint-disable-line react-hooks/exhaustive-deps
  const ft = find.trim().toLowerCase();
  const list = byWhen.filter((o) => (status === 'all' || o.status === status) && (!ft || `${o.order_no} ${o.customer_name} ${o.phone}`.toLowerCase().includes(ft)));
  const count = (w: string) => orders.filter((o) => { const t = new Date(o.created_at).getTime(); return w === 'today' ? t >= dayStart(0) : w === 'yesterday' ? t >= dayStart(1) && t < dayStart(0) : w === '2' ? t >= dayStart(1) : w === '7' ? t >= dayStart(6) : w === '30' ? t >= dayStart(29) : true; }).length;
  const WHEN_NAME: Record<string, string> = { today: 'TODAY', yesterday: 'YESTERDAY', '2': '2 DAYS', '7': '7 DAYS', '30': '30 DAYS', all: '', day: 'THIS DAY', range: 'THESE DAYS' };
  const risk = useOrderRisk(storeId, orders);
  const chosen = list.filter((o) => sel.has(o.id));
  const allOn = list.length > 0 && list.every((o) => sel.has(o.id));
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const doSend = async () => {
    if (!send || !pick) return;
    setBusy(true); setNote('');
    let ok = 0; const bad: string[] = [];
    for (const o of send) {
      if (pick === 'steadfast' || pick === 'pathao' || pick === 'redx') { // 🔒 Dec 13 2026: Pathao, RedX book for real too
        const { data, error } = await supabase.functions.invoke('store-courier', { body: { order_id: o.id, courier: pick } });
        if (error || !(data as { ok?: boolean })?.ok) bad.push(`#${o.order_no}`); else ok++;
      } else {
        const { error } = await supabase.from('store_orders').update({ courier: pick, status: 'shipped', updated_at: new Date().toISOString() }).eq('id', o.id);
        if (error) bad.push(`#${o.order_no}`); else ok++;
      }
    }
    setBusy(false); setSend(null); setSel(new Set());
    const name = COURIERS[pick]?.[0] || pick;
    setNote(`${ok} order${ok === 1 ? '' : 's'} sent to ${name}${['steadfast', 'pathao', 'redx'].includes(pick) ? ' (tracking added)' : ' — book them in the ' + name + ' panel'}.${bad.length ? ` Not sent: ${bad.join(', ')}` : ''}`);
    onReload();
  };

  const chip = (on: boolean) => `shrink-0 border px-2.5 py-1 text-[11px] font-bold ${on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-white/15 text-slate-300'}`;
  const dateText = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const timeText = (s: string) => new Date(s).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="space-y-2 pb-6" data-testid="orders-board">
      {askDel && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/60 p-4" onClick={() => !delBusy && setAskDel(null)}>
          <div className="w-full max-w-[340px] border border-rose-500/60 bg-[#11151E] p-4" onClick={(e) => e.stopPropagation()} data-testid="order-delete-ask">
            <p className="text-[15px] font-extrabold text-white">Delete order #{askDel.order_no}?</p>
            <p className="mt-1 text-[12px] text-slate-300">{askDel.customer_name} · {askDel.phone}</p>
            <p className="mt-2 text-[12px] font-bold text-rose-300">This cannot be undone.</p>
            <div className="mt-3 flex gap-2">
              <button type="button" disabled={delBusy} onClick={() => setAskDel(null)} className="flex-1 border border-white/20 py-2.5 text-[12px] font-bold text-white">CANCEL</button>
              <button type="button" disabled={delBusy} onClick={() => void doDelete()} className="flex-1 py-2.5 text-[12px] font-extrabold text-white" style={{ background: '#e11d48' }} data-testid="order-delete-yes">{delBusy ? '…' : 'YES, DELETE'}</button>
            </div>
          </div>
        </div>
      )}
      {delMsg && <p className="px-1 text-[12px] font-bold text-rose-200">{delMsg}</p>}
      <div className="flex items-center gap-2">
        <p className="flex-1 px-1 text-[17px] font-extrabold text-white">Orders</p>
        {!readOnly && (
          <button type="button" aria-label="New order" onClick={onAdd} data-testid="store-add-order" className="grid h-10 w-10 place-items-center bg-indigo-600 text-white"><Plus className="h-5 w-5" /></button>
        )}
      </div>
      {/* Dec 7 2026 (owner OK): date cards in one row, each with its count.
          22:38 (owner photo): smaller, own soft colour each, light inside white (index.css .odc) */}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] lg:grid lg:grid-cols-7 lg:overflow-visible" data-testid="orders-date-cards">
        {([['today', 'TODAY', 'আজ', '#2563eb'], ['yesterday', 'YESTERDAY', 'গতকাল', '#7c3aed'], ['2', '2 DAYS', 'আজ + গতকাল', '#0d9488'], ['7', '7 DAYS', 'এই সপ্তাহ', '#d97706'], ['30', '30 DAYS', 'এই মাস', '#db2777'], ['all', 'ALL', 'সব', '#475569']] as Array<[string, string, string, string]>).map(([k, l, bn, c]) => (
          <button key={k} type="button" onClick={() => { setWhen(k); setSel(new Set()); }} className={`odc ${when === k ? 'on' : ''} min-w-[78px] shrink-0 px-2 py-1 text-left`} style={{ ['--c' as string]: c } as React.CSSProperties}>
            <span className="odl block text-[9.5px] font-extrabold tracking-wider">{l}</span>
            <span className="block text-[16px] font-extrabold leading-tight">{count(k).toLocaleString('en-IN')}</span>
            <span className="ods block text-[9.5px] leading-tight">{bn}</span>
          </button>
        ))}
        <div className={`odc ${when === 'range' || when === 'day' ? 'on' : ''} min-w-[128px] shrink-0 px-2 py-1`} style={{ ['--c' as string]: '#059669' } as React.CSSProperties}>
          <span className="odl block text-[9.5px] font-extrabold tracking-wider">📅 FROM – TO</span>
          <input type="date" aria-label="From" className="block w-full min-w-0 text-[10.5px]" value={day} onChange={(e) => { setDay(e.target.value); if (!dayTo || dayTo < e.target.value) setDayTo(e.target.value); setWhen('range'); setSel(new Set()); }} />
          <input type="date" aria-label="To" className="block w-full min-w-0 text-[10.5px]" value={dayTo} onChange={(e) => { setDayTo(e.target.value); if (!day) setDay(e.target.value); setWhen('range'); setSel(new Set()); }} />
        </div>
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
        {['all', ...STATUSES].map((s) => (
          <button key={s} type="button" className={chip(status === s)} onClick={() => setStatus(s)}>{s.toUpperCase()} {byWhen.filter((o) => s === 'all' || o.status === s).length}</button>
        ))}
        {/* Dec 21 2026 (owner): INCOMPLETE moved to its own bar 3.2 INCOMPLETE ORDERS (IncompleteOrders.tsx) — no second button here */}
        <button type="button" className={chip(status === 'later') + ' !border-violet-500'} onClick={() => setStatus('later')} data-testid="orders-later">🕓 LATER {laterN}</button>
      </div>
      {fresh && (
        <button type="button" onClick={() => { setFresh(''); setWhen('all'); setStatus('new'); }} className="flex w-full items-center gap-2 border border-emerald-400 bg-emerald-500/15 px-3 py-2 text-left text-[13px] font-extrabold text-emerald-300" data-testid="orders-fresh">
          <span className="min-w-0 flex-1 truncate">{fresh}</span><span className="text-[11px]">SEE ›</span>
        </button>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        {notifOk === 'default' && (
          <button type="button" onClick={() => { try { void Notification.requestPermission().then((r) => setNotifOk(r)); } catch { /* ignore */ } }} className={chip(false)} data-testid="orders-notif">🔔 TURN ON NEW-ORDER ALERT</button>
        )}
        {notifOk === 'granted' && <span className="px-1 text-[11px] font-bold text-emerald-400">🔔 New-order alert on</span>}
        {!readOnly && couriers?.some((c) => ['steadfast', 'pathao', 'redx'].includes(c)) && ( /* 🔒 Dec 18 2026: Pathao and RedX too */
          <button type="button" disabled={busy} onClick={async () => {
            setBusy(true); setNote('');
            const { data } = await supabase.functions.invoke('store-courier', { body: { action: 'sync', store_id: storeId } });
            setBusy(false);
            const d = (data || {}) as { checked?: number; changed?: number; error?: string };
            setNote(d.error ? d.error : `Courier: ${d.checked || 0} parcels checked · ${d.changed || 0} updated`);
            onReload();
          }} className={chip(false)} data-testid="orders-courier-sync">🔄 COURIER STATUS</button>
        )}
        <button type="button" onClick={() => exportCsv(list)} className={chip(false) + ' ml-auto'} data-testid="orders-csv">⬇ CSV ({list.length})</button>
      </div>
      <input className="w-full border border-white/10 bg-black/30 px-3 py-2 text-sm text-white" value={find} onChange={(e) => setFind(e.target.value)} placeholder="🔍 Search phone, name, order no" data-testid="orders-search" />

      {list.length > 0 && (
        <div ref={barRef} className="relative flex flex-wrap items-center gap-2 border border-indigo-400/30 bg-indigo-500/10 px-3 py-2">
          <button type="button" onClick={() => setSel(allOn ? new Set() : new Set(list.map((o) => o.id)))} className="flex items-center gap-2 text-[12px] font-extrabold text-indigo-200" data-testid="orders-select-all">
            <span className={`grid h-4 w-4 place-items-center border-2 border-indigo-600 text-[10px] text-white ${allOn ? 'bg-indigo-600' : ''}`}>{allOn ? '✓' : ''}</span> SELECT ALL{WHEN_NAME[when] ? ` ${WHEN_NAME[when]}` : ''} ({list.length})
          </button>
          <span className="text-[11px] text-slate-400">{chosen.length} selected</span>
          <span className="ml-auto" />
          <button type="button" disabled={!chosen.length} onClick={() => { setSend(null); setDrop(drop === 'print' ? '' : 'print'); }} className="bg-rose-600 px-2.5 py-1.5 text-[11.5px] font-extrabold text-white disabled:opacity-40" data-testid="orders-print-drop">🖨 PRINT ▾</button>
          {!readOnly && <button type="button" disabled={!chosen.some(ready)} onClick={() => { setDrop(''); setSend(send ? null : chosen.filter(ready)); }} className="bg-emerald-600 px-2.5 py-1.5 text-[11.5px] font-extrabold text-white disabled:opacity-40" data-testid="send-selected">🚚 COURIER ▾</button>}
          {/* Dec 7 2026 22:46 (owner): PRINT works like COURIER — a small box right under it: INVOICE and/or STICKER, each with
              its sizes (the shop's saved size is chosen first); both = each order's invoice then its sticker. */}
          {drop === 'print' && chosen.length > 0 && (
            <div className="basis-full lg:absolute lg:right-[108px] lg:top-full lg:z-30 lg:mt-1 lg:w-[250px]" data-testid="orders-print-panel">
              <div className="border border-rose-600 bg-white text-slate-900 shadow-xl">
                <p className="bg-rose-600 px-3 py-1.5 text-[12px] font-extrabold text-white">🖨 {chosen.length} order{chosen.length === 1 ? '' : 's'}</p>
                {([['inv', pInv, setPInv, '🧾 INVOICE', INVOICE_SIZES.map(([k, l]) => [k, l.split(' · ')[0].replace('POS roll ', 'POS ')] as [string, string]), pinvSize, setPinvSize],
                   ['stk', pStk, setPStk, '🏷️ STICKER', STICKER_SIZES.filter(([k]) => k !== 'custom' || pstkSize === 'custom').map(([k, l]) => [k, k === 'custom' ? 'Custom' : l.split(' mm')[0].replace(/ /g, '')] as [string, string]), pstkSize, setPstkSize]] as Array<[string, boolean, (v: boolean) => void, string, Array<[string, string]>, string, (v: string) => void]>).map(([id, on, setOn, l, sizes, size, setSize]) => (
                  <div key={id} className="border-b border-slate-100 px-3 py-1.5">
                    <button type="button" onClick={() => setOn(!on)} className="flex w-full items-center gap-2 text-left text-[12.5px] font-bold" data-testid={`print-pick-${id}`}>
                      <span className={`grid h-4 w-4 place-items-center border-2 border-rose-500 text-[10px] ${on ? 'bg-rose-600 text-white' : ''}`}>{on ? '✓' : ''}</span>{l}
                    </button>
                    {on && (
                      <div className="mt-1 flex flex-wrap gap-1 pl-6">
                        {sizes.map(([k, t]) => (
                          <button key={k} type="button" onClick={() => setSize(k)} className={`border px-1.5 py-0.5 text-[10px] font-bold ${size === k ? 'border-rose-600 bg-rose-600 text-white' : 'border-slate-300 text-slate-600'}`}>{t}</button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {pInv && pStk && <p className="px-3 pt-1 text-[10px] text-slate-500">Each order: invoice, then its sticker</p>}
                <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('rose-store-tab', { detail: 'print' }))} className="px-3 pt-1 text-[10.5px] font-bold text-teal-700 underline">⚙ Settings: logo, name, note…</button>
                <div className="p-2">
                  <button type="button" disabled={!pInv && !pStk} onClick={() => { onPrint(pInv && pStk ? 'both' : pInv ? 'invoice' : 'sticker', chosen, { inv: pinvSize, stk: pstkSize }); setDrop(''); }} className="h-9 w-full bg-rose-600 text-[12px] font-extrabold text-white disabled:opacity-40" data-testid="orders-print-now">🖨 PRINT {chosen.length}</button>
                </div>
              </div>
            </div>
          )}
          {/* Dec 7 2026 22:44 (owner): the courier list opens right under COURIER (PC: small box on the right; phone: full width
              under the bar) — only each courier's logo + name; tap one = chosen; SEND below. Couriers not added are faded with ADD. */}
          {send && (
            <div className="basis-full lg:absolute lg:right-2 lg:top-full lg:z-30 lg:mt-1 lg:w-[230px]" data-testid="courier-drop">
              <div className="border border-emerald-600 bg-white text-slate-900 shadow-xl" data-testid="courier-sheet">
                <p className="bg-emerald-600 px-3 py-1.5 text-[12px] font-extrabold text-white">🚚 {send.length} order{send.length === 1 ? '' : 's'}</p>
                {couriers === null && <p className="px-3 py-2"><Loader2 className="h-4 w-4 animate-spin text-teal-600" /></p>}
                {couriers !== null && Object.keys(COURIERS).map((c) => {
                  const [name, short, color] = COURIERS[c];
                  const has = couriers.includes(c);
                  return (
                    <button key={c} type="button" onClick={() => { if (has) setPick(c); else window.dispatchEvent(new CustomEvent('rose-store-tab', { detail: 'delivery' })); }}
                      className={`flex w-full items-center gap-2 border-b border-slate-100 px-3 py-1.5 text-left ${has ? (pick === c ? 'bg-emerald-50' : '') : 'opacity-50'}`} data-testid={`courier-pick-${c}`}>
                      <span className="grid h-6 w-6 shrink-0 place-items-center text-[10px] font-extrabold text-[#fff]" style={{ background: color }}>{short}</span>
                      <b className="flex-1 text-[12.5px]">{name}</b>
                      {has ? <span className={`h-3.5 w-3.5 rounded-full border-2 ${pick === c ? 'border-[4px] border-emerald-600' : 'border-slate-300'}`} /> : <span className="text-[9.5px] font-extrabold text-teal-700">ADD ›</span>}
                    </button>
                  );
                })}
                {chosen.length > send.length && <p className="px-3 pt-1 text-[10px] font-bold text-amber-700">{chosen.length - send.length} not ready — left out</p>}
                <div className="p-2">
                  <button type="button" disabled={busy || !pick || !send.length} onClick={() => void doSend()} className="flex h-9 w-full items-center justify-center gap-1.5 bg-emerald-600 text-[12px] font-extrabold text-white disabled:opacity-40" data-testid="courier-send">
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />} SEND {send.length} → {(COURIERS[pick]?.[0] || 'COURIER').toUpperCase()}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {!readOnly && chosen.length > 0 && (
        <div className="flex flex-wrap gap-1.5" data-testid="orders-bulk">
          {(['confirmed', 'packed', 'delivered', 'cancelled'] as const).map((st) => (
            <button key={st} type="button" disabled={bulkBusy} onClick={() => void bulk(st)} className="px-2.5 py-1.5 text-[11px] font-extrabold text-white disabled:opacity-50" style={{ background: ST_COLOR[st] }}>
              {bulkBusy ? '…' : '✓'} {st.toUpperCase()} {chosen.length}
            </button>
          ))}
        </div>
      )}
      {(note || msg) && <p className="px-1 text-[12px] font-bold text-emerald-300">{note || msg}</p>}
      {status === 'later' && <LaterBuyers storeId={storeId} readOnly={readOnly} onChange={loadLater} />}
      {status === 'incomplete' && (
        <div className="space-y-2" data-testid="incomplete-list">
          <p className="border border-amber-500/40 bg-amber-500/10 p-2.5 text-[12px] text-amber-200">These customers typed their mobile at checkout but did not press Confirm. Call or WhatsApp them — many still want to order. A row goes away by itself when that number orders.</p>
          {drafts.length === 0 && <p className="border border-white/[0.08] bg-[#11151E] p-4 text-[12.5px] text-slate-400">No incomplete orders.</p>}
          {drafts.map((d) => (
            <div key={d.id} className="border border-white/[0.08] bg-[#11151E] p-3" style={{ borderLeft: '3px solid #f59e0b' }}>
              <div className="flex items-center gap-2">
                <b className="min-w-0 flex-1 truncate text-[13.5px] text-white">{d.name || 'No name yet'}</b>
                <span className="text-[13px] font-extrabold text-white">{tk(Number(d.total || 0))}</span>
              </div>
              <p className="text-[12px] text-slate-300">{d.phone}{d.district ? ` · ${d.district}` : ''}{d.address ? ` · ${d.address}` : ''}</p>
              <p className="truncate text-[11px] text-slate-400">{(d.items || []).map((i) => `${i.name}${i.opt ? ` (${i.opt})` : ''} ×${i.q}`).join(', ')} · {dateText(d.updated_at)} {timeText(d.updated_at)}</p>
              <div className="mt-2 flex gap-1.5">
                <a href={`tel:${d.phone}`} className="flex-1 bg-emerald-600 py-1.5 text-center text-[11.5px] font-extrabold text-white">📞 CALL</a>
                <a href={`https://wa.me/88${d.phone}`} target="_blank" rel="noreferrer" className="flex-1 bg-[#25d366] py-1.5 text-center text-[11.5px] font-extrabold text-white">WhatsApp</a>
                <button type="button" onClick={() => void dropDraft(d)} className="border border-white/15 px-3 text-[11px] font-bold text-slate-300">REMOVE</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {status !== 'incomplete' && status !== 'later' && list.length === 0 && <p className="border border-white/[0.08] bg-[#11151E] p-4 text-[12.5px] text-slate-400">No orders here{readOnly ? '' : ' — tap ＋ to add one'}.</p>}

      {status !== 'incomplete' && status !== 'later' && list.map((o) => {
        const qty = (o.items || []).reduce((a, i) => a + Number(i.q || 0), 0);
        const pic = (o.items || []).map((i) => picOf(i)).find(Boolean) || '';
        const admin = /^Added by admin/i.test(o.note || '');
        const paid = o.payment_status === 'paid' ? ['● Paid', 'bg-green-100 text-green-700'] : o.payment_status === 'partial' ? ['● Partial', 'bg-amber-100 text-amber-700'] : /cod/i.test(o.payment_method) ? ['● COD', 'bg-rose-100 text-rose-700'] : ['● ' + o.payment_method.toUpperCase(), 'bg-rose-100 text-rose-700'];
        const short = String(o.address || '').trim().length < 10;
        return (
          <div key={o.id} className="border border-white/[0.08] bg-[#11151E] p-3" style={{ borderLeft: `3px solid ${ST_COLOR[o.status] || '#475569'}` }}>
            {/* Dec 2 2026 15:04 (owner): a big product picture down the whole left side; everything else beside it;
                status + date and EDIT pushed to the right inside the card */}
            <div className="flex gap-3">
              <div className="flex flex-col items-center gap-2">
                <button type="button" aria-label="Select" onClick={() => toggle(o.id)} className={`grid h-4 w-4 shrink-0 place-items-center border-2 border-indigo-600 text-[10px] text-white ${sel.has(o.id) ? 'bg-indigo-600' : ''}`}>{sel.has(o.id) ? '✓' : ''}</button>
                <button type="button" onClick={() => setOpen(open === o.id ? '' : o.id)} className="relative block h-[104px] w-[92px] shrink-0 overflow-hidden bg-white/10 sm:h-[116px] sm:w-[104px]">
                  {pic ? <img src={pic} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="grid h-full w-full place-items-center text-3xl">📦</span>}
                  <span className="absolute bottom-0 right-0 px-1.5 text-[10px] font-bold" style={{ background: '#0f172a', color: '#fff' }}>×{qty}</span>
                </button>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => setOpen(open === o.id ? '' : o.id)} className="text-[14px] font-extrabold text-indigo-300">#{o.order_no}</button>
                  <span className={`px-1.5 py-px text-[9.5px] font-bold ${admin ? 'bg-amber-100 text-amber-800' : 'bg-indigo-50 text-indigo-600'}`}>{/FASHION NETWORK · (.+?) #\d+/.exec(o.note || '')?.[1] ? '🏬 ' + /FASHION NETWORK · (.+?) #\d+/.exec(o.note || '')![1] : admin ? '✍ Admin' : '🌐 Online'}</span>
                  <span className={`px-1.5 py-px text-[9.5px] font-bold ${paid[1]}`}>{paid[0]}</span>
                  {/* Dec 4 2026 (owner OK): WHATSAPP AUTO CONFIRM state (waConfirm.ts) */}
                  {o.wa_status && WA_BADGE[o.wa_status] && <span title={o.wa_reply || ''} className={`px-1.5 py-px text-[9.5px] font-bold ${WA_BADGE[o.wa_status][1]}`}>{WA_BADGE[o.wa_status][0]}</span>}
                  <span className="ml-auto text-[14px] font-extrabold text-white">{tk(Number(o.total))}</span>
                </div>
                <button type="button" onClick={() => setOpen(open === o.id ? '' : o.id)} className="mt-1 block w-full text-left text-[12px] leading-snug text-slate-300">
                  <b className="text-white">{o.customer_name}</b> · <a href={`tel:${o.phone}`} onClick={(e) => e.stopPropagation()} className="text-teal-300">{o.phone}</a>
                  {o.wa_status === 'replied' && o.wa_reply && <span className="block font-bold text-amber-500">💬 "{o.wa_reply}"</span>}
                  <span className={`block ${short ? 'font-bold text-amber-600' : ''}`}>{short ? '⚠ Address short — EDIT first' : [o.address, o.upazila, o.district].filter(Boolean).join(', ')}</span>
                  <span className="block truncate text-[11px] text-slate-400">{(o.items || []).map((i) => i.name).join(', ')} · {o.area === 'outside' ? 'Outside Dhaka' : 'Inside Dhaka'}{o.tracking ? ` · 🚚 ${COURIERS[o.courier]?.[0] || o.courier} ${o.tracking}` : o.courier ? ` · 🚚 ${COURIERS[o.courier]?.[0] || o.courier}` : ''}</span>
                </button>
                {!readOnly && <OrderRiskLine storeId={storeId} order={o} info={risk} />}
                <div className="mt-2 flex flex-wrap items-center justify-end gap-x-2 gap-y-1 border-t border-dashed border-white/10 pt-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold text-white" style={{ background: ST_COLOR[o.status] || '#475569' }}>{o.status.toUpperCase()}</span>
                  <span className="text-[11px] text-slate-300">📅 <b className="text-white">{dateText(o.created_at)}</b> · 🕑 {timeText(o.created_at)}</span>
                  {canDelete && <button type="button" onClick={() => { setDelMsg(''); setAskDel(o); }} className="px-3 py-1.5 text-[11px] font-bold" style={{ background: '#3b0d14', color: '#fecdd3', border: '1px solid #e11d48' }} data-testid="order-delete">🗑 DELETE</button>}
                  {!readOnly && <button type="button" onClick={() => onEdit(o)} className="px-3 py-1.5 text-[11px] font-bold" style={{ background: '#0f172a', color: '#fff', border: '1px solid #334155' }} data-testid="order-edit">✎ EDIT</button>}
                </div>
              </div>
            </div>
            {open === o.id && (
              <div className="mt-2 space-y-2 border-t border-white/10 pt-2">
                {!readOnly && (
                  <div className="flex flex-wrap gap-1">
                    {STATUSES.map((s) => (
                      <button key={s} type="button" onClick={() => onStatus(o, s)} className="px-2 py-1 text-[10px] font-bold text-white" style={{ background: ST_COLOR[s], opacity: o.status === s ? 1 : 0.55 }}>{s.toUpperCase()}</button>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <button type="button" onClick={() => onPrint('invoice', [o])} className="flex-1 border border-white/15 py-1.5 text-[11px] font-bold text-slate-200">🧾 INVOICE</button>
                  <button type="button" onClick={() => onPrint('sticker', [o])} className="flex-1 border border-white/15 py-1.5 text-[11px] font-bold text-slate-200">🏷️ STICKER</button>
                </div>
              </div>
            )}
          </div>
        );
      })}



    </div>
  );
};
