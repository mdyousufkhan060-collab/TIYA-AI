/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 14:57, approved final demo): the shop admin ORDERS list.
 * Top: Orders + ＋ (new order) · date filter ALL / TODAY / YESTERDAY / 7 DAYS / 30 DAYS / 📅 a day · status filter · search.
 * SELECT ALL + a tick on every order. Each order: no, 🌐 Online / ✍ Admin, payment, total; small product picture on the
 * left with the address beside it (⚠ when the address is too short); status + 📅 date · 🕑 time + ✏ EDIT.
 * Bottom: 🚚 SEND SELECTED / 🚚 SEND ALL READY → choose one of the shop's couriers (courier_status). Steadfast books by
 * itself (store-courier); other couriers are marked SHIPPED and booked in their own panel. Same in every shop admin.
 * Own file; OrdersTab (StorePanel.tsx) passes the data and the edit / status / print actions.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export type BoardOrder = {
  id: string; order_no: number; customer_name: string; phone: string; address: string; area: string; district: string; upazila: string; division: string;
  items: Array<{ id?: string; name: string; q: number; img?: string; opt?: string; price?: number }>; total: number; payment_method: string; payment_status?: string; status: string;
  created_at: string; courier: string; tracking: string; note: string;
};

const STATUSES = ['new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'];
const ST_COLOR: Record<string, string> = { new: '#2563eb', confirmed: '#d97706', packed: '#0891b2', shipped: '#7c3aed', delivered: '#059669', returned: '#be123c', cancelled: '#64748b' };
const COURIERS: Record<string, [string, string, string]> = {
  steadfast: ['Steadfast', 'SF', '#059669'], pathao: ['Pathao', 'P', '#dc2626'], redx: ['RedX', 'RX', '#e11d48'], paperfly: ['Paperfly', 'PF', '#2563eb'], ecourier: ['eCourier', 'eC', '#0891b2'],
};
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
  storeId: string; orders: BoardOrder[]; readOnly: boolean; msg: string;
  onAdd: () => void; onEdit: (o: BoardOrder) => void; onStatus: (o: BoardOrder, s: string) => void;
  onPrint: (kind: 'sticker' | 'invoice', list: BoardOrder[]) => void; onReload: () => void;
}> = ({ storeId, orders, readOnly, msg, onAdd, onEdit, onStatus, onPrint, onReload }) => {
  const [when, setWhen] = useState('all');
  const [day, setDay] = useState('');
  const [status, setStatus] = useState('all');
  const [find, setFind] = useState('');
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState('');
  const [send, setSend] = useState<BoardOrder[] | null>(null);
  const [couriers, setCouriers] = useState<string[] | null>(null);
  const [pick, setPick] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const picOf = useProductPics(storeId);

  useEffect(() => {
    void supabase.rpc('courier_status', { p_store: storeId }).then(({ data }) => {
      const list = ((data as Array<{ courier: string }>) || []).map((x) => x.courier);
      setCouriers(list);
      setPick(list.includes('steadfast') ? 'steadfast' : list[0] || '');
    });
  }, [storeId]);

  const inWhen = (o: BoardOrder) => {
    const t = new Date(o.created_at).getTime();
    if (when === 'today') return t >= dayStart(0);
    if (when === 'yesterday') return t >= dayStart(1) && t < dayStart(0);
    if (when === '7') return t >= dayStart(6);
    if (when === '30') return t >= dayStart(29);
    if (when === 'day' && day) return o.created_at.slice(0, 10) === day || new Date(o.created_at).toLocaleDateString('en-CA') === day;
    return true;
  };
  const byWhen = useMemo(() => orders.filter(inWhen), [orders, when, day]); // eslint-disable-line react-hooks/exhaustive-deps
  const ft = find.trim().toLowerCase();
  const list = byWhen.filter((o) => (status === 'all' || o.status === status) && (!ft || `${o.order_no} ${o.customer_name} ${o.phone}`.toLowerCase().includes(ft)));
  const count = (w: string) => orders.filter((o) => { const t = new Date(o.created_at).getTime(); return w === 'today' ? t >= dayStart(0) : w === 'yesterday' ? t >= dayStart(1) && t < dayStart(0) : true; }).length;
  const chosen = list.filter((o) => sel.has(o.id));
  const allOn = list.length > 0 && list.every((o) => sel.has(o.id));
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const doSend = async () => {
    if (!send || !pick) return;
    setBusy(true); setNote('');
    let ok = 0; const bad: string[] = [];
    for (const o of send) {
      if (pick === 'steadfast') {
        const { data, error } = await supabase.functions.invoke('store-courier', { body: { order_id: o.id, courier: 'steadfast' } });
        if (error || !(data as { ok?: boolean })?.ok) bad.push(`#${o.order_no}`); else ok++;
      } else {
        const { error } = await supabase.from('store_orders').update({ courier: pick, status: 'shipped', updated_at: new Date().toISOString() }).eq('id', o.id);
        if (error) bad.push(`#${o.order_no}`); else ok++;
      }
    }
    setBusy(false); setSend(null); setSel(new Set());
    const name = COURIERS[pick]?.[0] || pick;
    setNote(`${ok} order${ok === 1 ? '' : 's'} sent to ${name}${pick === 'steadfast' ? ' (tracking added)' : ' — book them in the ' + name + ' panel'}.${bad.length ? ` Not sent: ${bad.join(', ')}` : ''}`);
    onReload();
  };

  const chip = (on: boolean) => `shrink-0 border px-2.5 py-1 text-[11px] font-bold ${on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-white/15 text-slate-300'}`;
  const dateText = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const timeText = (s: string) => new Date(s).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="space-y-2 pb-20" data-testid="orders-board">
      <div className="flex items-center gap-2">
        <p className="flex-1 px-1 text-[17px] font-extrabold text-white">Orders</p>
        {!readOnly && (
          <button type="button" aria-label="New order" onClick={onAdd} data-testid="store-add-order" className="grid h-10 w-10 place-items-center bg-indigo-600 text-white"><Plus className="h-5 w-5" /></button>
        )}
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
        {([['all', 'ALL'], ['today', `TODAY ${count('today')}`], ['yesterday', `YESTERDAY ${count('yesterday')}`], ['7', '7 DAYS'], ['30', '30 DAYS']] as Array<[string, string]>).map(([k, l]) => (
          <button key={k} type="button" className={chip(when === k)} onClick={() => setWhen(k)}>{l}</button>
        ))}
        <label className={chip(when === 'day') + ' relative cursor-pointer'}>
          📅 {when === 'day' && day ? new Date(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'DATE'}
          <input type="date" className="absolute inset-0 cursor-pointer opacity-0" value={day} onChange={(e) => { setDay(e.target.value); setWhen('day'); }} />
        </label>
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
        {['all', ...STATUSES].map((s) => (
          <button key={s} type="button" className={chip(status === s)} onClick={() => setStatus(s)}>{s.toUpperCase()} {byWhen.filter((o) => s === 'all' || o.status === s).length}</button>
        ))}
      </div>
      <input className="w-full border border-white/10 bg-black/30 px-3 py-2 text-sm text-white" value={find} onChange={(e) => setFind(e.target.value)} placeholder="🔍 Search phone, name, order no" data-testid="orders-search" />

      {list.length > 0 && (
        <div className="flex items-center gap-2 border border-indigo-400/30 bg-indigo-500/10 px-3 py-2">
          <button type="button" onClick={() => setSel(allOn ? new Set() : new Set(list.map((o) => o.id)))} className="flex items-center gap-2 text-[12px] font-extrabold text-indigo-200" data-testid="orders-select-all">
            <span className={`grid h-4 w-4 place-items-center border-2 border-indigo-600 text-[10px] text-white ${allOn ? 'bg-indigo-600' : ''}`}>{allOn ? '✓' : ''}</span> SELECT ALL
          </button>
          <span className="ml-auto text-[11px] text-slate-400">{chosen.length} selected</span>
          {chosen.length > 0 && <button type="button" onClick={() => onPrint('sticker', chosen)} className="text-[11px] font-bold text-indigo-200 underline">🏷️ STICKER</button>}
          {chosen.length > 0 && <button type="button" onClick={() => onPrint('invoice', chosen)} className="text-[11px] font-bold text-indigo-200 underline">🧾 INVOICE</button>}
        </div>
      )}
      {(note || msg) && <p className="px-1 text-[12px] font-bold text-emerald-300">{note || msg}</p>}
      {list.length === 0 && <p className="border border-white/[0.08] bg-[#11151E] p-4 text-[12.5px] text-slate-400">No orders here{readOnly ? '' : ' — tap ＋ to add one'}.</p>}

      {list.map((o) => {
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
                  <span className={`px-1.5 py-px text-[9.5px] font-bold ${admin ? 'bg-amber-100 text-amber-800' : 'bg-indigo-50 text-indigo-600'}`}>{admin ? '✍ Admin' : '🌐 Online'}</span>
                  <span className={`px-1.5 py-px text-[9.5px] font-bold ${paid[1]}`}>{paid[0]}</span>
                  <span className="ml-auto text-[14px] font-extrabold text-white">{tk(Number(o.total))}</span>
                </div>
                <button type="button" onClick={() => setOpen(open === o.id ? '' : o.id)} className="mt-1 block w-full text-left text-[12px] leading-snug text-slate-300">
                  <b className="text-white">{o.customer_name}</b> · <a href={`tel:${o.phone}`} onClick={(e) => e.stopPropagation()} className="text-teal-300">{o.phone}</a>
                  <span className={`block ${short ? 'font-bold text-amber-600' : ''}`}>{short ? '⚠ Address short — EDIT first' : [o.address, o.upazila, o.district].filter(Boolean).join(', ')}</span>
                  <span className="block truncate text-[11px] text-slate-400">{(o.items || []).map((i) => i.name).join(', ')} · {o.area === 'outside' ? 'Outside Dhaka' : 'Inside Dhaka'}{o.tracking ? ` · 🚚 ${COURIERS[o.courier]?.[0] || o.courier} ${o.tracking}` : o.courier ? ` · 🚚 ${COURIERS[o.courier]?.[0] || o.courier}` : ''}</span>
                </button>
                <div className="mt-2 flex flex-wrap items-center justify-end gap-x-2 gap-y-1 border-t border-dashed border-white/10 pt-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold text-white" style={{ background: ST_COLOR[o.status] || '#475569' }}>{o.status.toUpperCase()}</span>
                  <span className="text-[11px] text-slate-300">📅 <b className="text-white">{dateText(o.created_at)}</b> · 🕑 {timeText(o.created_at)}</span>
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

      {!readOnly && list.length > 0 && (
        <div className="fixed inset-x-0 bottom-[52px] z-10 flex gap-2 border-t border-white/10 bg-[#0B0E14] p-2 lg:static lg:border">
          <button type="button" disabled={!chosen.some(ready)} onClick={() => setSend(chosen.filter(ready))} className="h-10 flex-1 bg-emerald-600 text-[12px] font-extrabold text-white disabled:opacity-40" data-testid="send-selected">🚚 SEND {chosen.filter(ready).length} SELECTED</button>
          <button type="button" disabled={!list.some(ready)} onClick={() => setSend(list.filter(ready))} className="h-10 flex-1 bg-white text-[12px] font-extrabold text-slate-900 disabled:opacity-40" data-testid="send-all">🚚 SEND ALL READY ({list.filter(ready).length})</button>
        </div>
      )}

      {send && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 lg:items-center" onClick={() => !busy && setSend(null)}>
          <div className="w-full max-w-[420px] bg-white text-slate-900" onClick={(e) => e.stopPropagation()} data-testid="courier-sheet">
            <p className="bg-slate-900 px-4 py-3 text-[14px] font-extrabold text-white">🚚 Send {send.length} order{send.length === 1 ? '' : 's'} · {tk(send.reduce((a, o) => a + Number(o.total || 0), 0))}</p>
            <p className="px-4 pt-2 text-[11.5px] text-slate-400">Choose a courier (your shop's couriers)</p>
            {couriers === null && <p className="px-4 py-3"><Loader2 className="h-5 w-5 animate-spin text-teal-600" /></p>}
            {couriers?.map((c) => {
              const [name, short, color] = COURIERS[c] || [c, c.slice(0, 2).toUpperCase(), '#475569'];
              return (
                <button key={c} type="button" onClick={() => setPick(c)} className="flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3 text-left">
                  <span className="grid h-9 w-9 place-items-center text-[13px] font-extrabold text-white" style={{ background: color }}>{short}</span>
                  <span className="flex-1"><b className="block text-[13.5px]">{name}</b><span className="text-[11px] text-slate-400">{c === 'steadfast' ? 'Books by itself · tracking at once' : 'Marked SHIPPED · book it in the ' + name + ' panel'}</span></span>
                  <span className={`h-4 w-4 rounded-full border-2 ${pick === c ? 'border-[5px] border-emerald-600' : 'border-slate-400'}`} />
                </button>
              );
            })}
            {couriers && couriers.length === 0 && <p className="px-4 py-3 text-[12.5px] text-amber-700">No courier added yet. Add one in DELIVERY & COURIER.</p>}
            <div className="p-3">
              <button type="button" disabled={busy || !pick} onClick={() => void doSend()} className="flex h-11 w-full items-center justify-center gap-2 bg-emerald-600 text-[13px] font-extrabold text-white disabled:opacity-50" data-testid="courier-send">
                {busy && <Loader2 className="h-4 w-4 animate-spin" />} SEND TO {(COURIERS[pick]?.[0] || pick || 'COURIER').toUpperCase()}
              </button>
              <button type="button" disabled={busy} onClick={() => setSend(null)} className="mt-1 h-9 w-full text-[12px] font-bold text-slate-400">CANCEL</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
