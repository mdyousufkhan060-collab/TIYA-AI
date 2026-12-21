import React, { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, Minus, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { AddOrderPicker, type PickP } from './AddOrderPicker';

/**
 * ADD ORDER (store admin › Orders): the owner or staff types an order that came by phone, Messenger or in the shop.
 * Own file, so the rest of the admin never breaks. The server (admin_add_store_order) takes the prices from the
 * products and the delivery charge from the shop's settings, exactly like website orders; the order starts as NEW.
 * Dec 2 2026 13:54 (owner OK, demo): NEW ORDER like the checkout — phone first (courier check shows at once), then name,
 * address, district / area; PRODUCTS only through ＋ ADD PRODUCT (AddOrderPicker.tsx: every product, how many, size/colour).
 */
type P = PickP;
type Line = { p: P; q: number; opt: string };
type StoreLite = { id: string; delivery_inside: number; delivery_outside: number; pay_numbers?: Record<string, string> };

const box = 'rounded-xl border border-white/[0.08] bg-[#11151E] p-3';
const input = 'w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white';
const cap = 'text-[11px] font-bold tracking-wider text-teal-300';
const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;
const chip = (on: boolean) => `rounded-full border px-3 py-1.5 text-[11.5px] font-bold ${on ? 'border-teal-400 bg-teal-500/15 text-teal-200' : 'border-white/10 text-slate-300'}`;

// Dec 21 2026 (owner): CREATE ORDER from 3.2 INCOMPLETE ORDERS opens this form already filled in (IncompleteOrders.tsx)
export type OrderPrefill = { name?: string; phone?: string; district?: string; address?: string; items?: Array<{ name: string; q: number; opt?: string }> };
export const AddOrderForm: React.FC<{ store: StoreLite; onClose: () => void; onSaved: (no: number) => void; prefill?: OrderPrefill }> = ({ store, onClose, onSaved, prefill }) => {
  const [prods, setProds] = useState<P[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [where, setWhere] = useState<'inside' | 'outside' | 'pickup'>('inside');
  const [pay, setPay] = useState('cod');
  const [trx, setTrx] = useState('');
  const [paid, setPaid] = useState(false);
  const [discount, setDiscount] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [picking, setPicking] = useState(false);
  const [check, setCheck] = useState<{ text: string; tone: string } | null>(null);

  useEffect(() => {
    void supabase.from('store_products').select('id,name,price,stock,emoji,images,options,options_label,active,category_id').eq('store_id', store.id).order('sort').then(({ data }) => setProds((data as P[]) || []));
  }, [store.id]);
  // filled in once from an incomplete order: customer details, and the products found by name (out of stock ones stay out)
  const filled = React.useRef(false);
  useEffect(() => {
    if (!prefill || filled.current || !prods.length) return;
    filled.current = true;
    if (prefill.name) setName(prefill.name);
    if (prefill.phone) setPhone(prefill.phone);
    if (prefill.district) { setDistrict(prefill.district); setWhere(/dhaka|ঢাকা/i.test(prefill.district) ? 'inside' : 'outside'); }
    if (prefill.address) setAddress(prefill.address);
    const ls: Line[] = [];
    (prefill.items || []).forEach((i) => {
      const p = prods.find((x) => x.name.trim().toLowerCase() === String(i.name || '').trim().toLowerCase());
      if (p && Number(p.stock ?? 1) > 0) ls.push({ p, q: Math.max(1, Number(i.q) || 1), opt: i.opt || '' });
    });
    if (ls.length) setLines(ls);
  }, [prefill, prods]);

  // the same courier / ROSE-shops check as ORDER SHIELD › CHECK A CUSTOMER, as soon as the phone is complete
  useEffect(() => {
    if (!/^01[3-9]\d{8}$/.test(phone)) { setCheck(null); return; }
    let live = true;
    setCheck({ text: 'Checking this number…', tone: 'text-slate-400' });
    void supabase.functions.invoke('shield-lookup', { body: { store_id: store.id, phone } }).then(({ data }) => {
      if (!live) return;
      const r = (data || {}) as { ok?: boolean; courier?: { source: string; total?: number; delivered?: number; cancelled?: number; failed?: boolean }; network?: { orders: number; delivered: number; returned: number; warned?: boolean }; shop?: { orders: number; blocked?: boolean } };
      if (!r.ok) { setCheck(null); return; }
      const c = r.courier;
      const parts: string[] = [];
      let bad = false;
      if (c && c.source !== 'none' && !c.failed && (c.total || 0) > 0) { parts.push(`Courier ${c.delivered || 0} delivered · ${c.cancelled || 0} returned`); bad = bad || (c.delivered || 0) * 100 < 60 * (c.total || 1); }
      if (r.network?.warned) { parts.push('blocked by another ROSE shop'); bad = true; }
      else if (r.network && r.network.orders > 0) parts.push(`ROSE shops ${r.network.delivered} delivered · ${r.network.returned} returned`);
      if (r.shop?.blocked) { parts.push('blocked in this shop'); bad = true; }
      else if (r.shop && r.shop.orders > 0) parts.push(`${r.shop.orders} order${r.shop.orders > 1 ? 's' : ''} here before`);
      setCheck({ text: parts.length ? parts.join(' · ') : 'New customer — no history yet', tone: bad ? 'text-rose-300' : parts.length ? 'text-emerald-300' : 'text-slate-400' });
    });
    return () => { live = false; };
  }, [phone, store.id]);

  const sub = lines.reduce((a, l) => a + Number(l.p.price) * l.q, 0);
  // shown here as a guide; the server works out the exact charge (weight based) when it saves
  const del = where === 'pickup' ? 0 : where === 'outside' ? Number(store.delivery_outside || 0) : Number(store.delivery_inside || 0);
  const disc = Math.max(0, Number(discount) || 0);
  const total = Math.max(0, sub + del - disc);

  const save = async () => {
    setMsg('');
    if (name.trim().length < 2) return setMsg('Write the customer name.');
    if (!/^01[3-9]\d{8}$/.test(phone)) return setMsg('Write a correct 11-digit phone (01XXXXXXXXX).');
    if (address.trim().length < 3) return setMsg('Write the address.');
    if (!lines.length) return setMsg('Add at least one product.');
    setBusy(true);
    const { data, error } = await supabase.rpc('admin_add_store_order', {
      p_store: store.id, p_name: name, p_phone: phone, p_district: district, p_upazila: area, p_address: address, p_area: where,
      p_items: lines.map((l) => ({ id: l.p.id, q: l.q, opt: l.opt })), p_payment: pay, p_trx: trx, p_discount: disc, p_note: note, p_paid: paid || pay === 'shop',
    });
    setBusy(false);
    if (error) return setMsg(error.message);
    onSaved(Number((data as { order_no?: number } | null)?.order_no || 0));
  };

  if (picking)
    return (
      <AddOrderPicker
        storeId={store.id}
        prods={prods}
        onBack={() => setPicking(false)}
        onAdd={(more) => {
          setLines((l) => {
            const n = [...l];
            more.forEach((m) => {
              const i = n.findIndex((x) => x.p.id === m.p.id && x.opt === m.opt);
              if (i >= 0) n[i] = { ...n[i], q: n[i].q + m.q };
              else n.push(m);
            });
            return n;
          });
          setPicking(false);
        }}
      />
    );

  return (
    <div className="space-y-2">
      <button type="button" onClick={onClose} className="flex items-center gap-1 px-1 text-[11px] font-bold tracking-wider text-teal-400">
        <ArrowLeft className="h-3.5 w-3.5" /> ORDERS
      </button>
      <p className="px-1 text-[15px] font-extrabold text-white">NEW ORDER</p>

      <div className={box + ' space-y-2'}>
        <p className={cap}>CUSTOMER</p>
        <input className={input} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))} inputMode="numeric" placeholder="Phone 01XXXXXXXXX" />
        {check && <p className={`px-1 text-[11.5px] font-bold ${check.tone}`} data-testid="add-order-check">{check.text}</p>}
        <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
        <div className="grid grid-cols-2 gap-2">
          <input className={input} value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District" />
          <input className={input} value={area} onChange={(e) => setArea(e.target.value)} placeholder="Area / upazila" />
        </div>
        <textarea className={input} rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full address (house, road, area)" />
      </div>

      <div className={box + ' space-y-2'}>
        <p className={cap}>PRODUCTS</p>
        {!lines.length && <p className="text-[11.5px] text-slate-500">No product yet — an order needs at least one.</p>}
        {lines.map((l, i) => (
          <div key={l.p.id + l.opt + i} className="space-y-1.5 rounded-lg border border-teal-400/30 bg-teal-500/5 p-2">
            <div className="flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate text-[12.5px] font-bold text-white">{l.p.name}</span>
              <button type="button" aria-label="Less" onClick={() => setLines((x) => x.map((y, j) => (j === i ? { ...y, q: Math.max(1, y.q - 1) } : y)))} className="grid h-7 w-7 place-items-center rounded-md border border-white/15 text-white"><Minus className="h-3.5 w-3.5" /></button>
              <span className="w-6 text-center text-[13px] font-bold text-white">{l.q}</span>
              <button type="button" aria-label="More" onClick={() => setLines((x) => x.map((y, j) => (j === i ? { ...y, q: y.q + 1 } : y)))} className="grid h-7 w-7 place-items-center rounded-md border border-white/15 text-white"><Plus className="h-3.5 w-3.5" /></button>
              <button type="button" aria-label="Remove" onClick={() => setLines((x) => x.filter((_, j) => j !== i))} className="text-rose-300"><Trash2 className="h-4 w-4" /></button>
            </div>
            {l.p.options?.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {l.p.options.map((o) => (
                  <button key={o} type="button" onClick={() => setLines((x) => x.map((y, j) => (j === i ? { ...y, opt: o } : y)))} className={chip(l.opt === o)}>{o}</button>
                ))}
              </div>
            )}
            <p className="text-right text-[11.5px] text-slate-300">{tk(l.p.price)} × {l.q} = <b className="text-white">{tk(Number(l.p.price) * l.q)}</b></p>
          </div>
        ))}
        <button type="button" onClick={() => setPicking(true)} data-testid="add-order-product" className="h-10 w-full border border-dashed border-emerald-500 text-[12px] font-extrabold tracking-wide text-emerald-400">＋ ADD PRODUCT</button>
      </div>

      <div className={box + ' space-y-2'}>
        <p className={cap}>DELIVERY · PAYMENT</p>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setWhere('inside')} className={chip(where === 'inside')}>Inside Dhaka {tk(store.delivery_inside || 0)}</button>
          <button type="button" onClick={() => setWhere('outside')} className={chip(where === 'outside')}>Outside Dhaka {tk(store.delivery_outside || 0)}</button>
          <button type="button" onClick={() => setWhere('pickup')} className={chip(where === 'pickup')}>Pickup from shop</button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[['cod', 'COD'], ['bkash', 'bKash'], ['nagad', 'Nagad'], ['rocket', 'Rocket'], ['shop', 'Paid in shop']].map(([k, l]) => (
            <button key={k} type="button" onClick={() => setPay(k)} className={chip(pay === k)}>{l}</button>
          ))}
        </div>
        {['bkash', 'nagad', 'rocket'].includes(pay) && (
          <>
            <input className={input} value={trx} onChange={(e) => setTrx(e.target.value.trim().toUpperCase())} placeholder="TrxID (optional)" />
            <label className="flex items-center gap-2 text-[12px] text-slate-200"><input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} /> Money already received</label>
          </>
        )}
        <div className="grid grid-cols-2 gap-2">
          <input className={input} value={discount} onChange={(e) => setDiscount(e.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" placeholder="Discount (Tk)" />
          <input className={input} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" />
        </div>
        <div className="space-y-0.5 border-t border-white/10 pt-2 text-[12.5px] text-slate-300">
          <p className="flex justify-between"><span>Products</span><span>{tk(sub)}</span></p>
          <p className="flex justify-between"><span>Delivery</span><span>{tk(del)}</span></p>
          {disc > 0 && <p className="flex justify-between"><span>Discount</span><span>− {tk(disc)}</span></p>}
          <p className="flex justify-between text-[15px] font-extrabold text-white"><span>Total</span><span>{tk(total)}</span></p>
          <p className="text-[10.5px] text-slate-500">Prices and delivery are checked again when saving (extra weight is added like on the website).</p>
        </div>
      </div>

      {msg && <p className="px-1 text-[12px] text-rose-300">{msg}</p>}
      <button type="button" onClick={() => void save()} disabled={busy} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-600 text-[13px] font-bold text-white disabled:opacity-60">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} CREATE ORDER
      </button>
    </div>
  );
};
