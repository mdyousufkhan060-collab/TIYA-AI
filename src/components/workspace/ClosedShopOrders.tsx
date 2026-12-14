/**
 * 🔒 CLOSED SHOP ORDERS (owner MD YOUSUF KHAN OK, Dec 14 2026 14:08 · mockup shop_plan_expiry_mockup). Own file.
 * When a shop's plan ended and the 3 extra days are over, the shop is paused, but its OWNER still sees the orders that
 * are not finished yet and can mark them DELIVERED / RETURNED (so parcels on the road are not lost). Nothing else opens
 * until RENEW. Reads and updates go through the owner's own login (store_orders RLS: owner only); nothing is deleted.
 * Contact MY ROSE BD: phone / WhatsApp / e-mail under it.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { BIZ_CONTACT } from '../../lib/businessLock';

type O = { id: string; order_no: number; customer_name: string; phone: string; district: string; total: number; status: string; created_at: string; items: Array<{ name: string; q: number }> };
const OPEN = ['new', 'confirmed', 'packed', 'shipped'];

export const ClosedShopOrders: React.FC<{ storeId: string }> = ({ storeId }) => {
  const [rows, setRows] = useState<O[]>([]);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    const { data } = await supabase.from('store_orders').select('id,order_no,customer_name,phone,district,total,status,created_at,items')
      .eq('store_id', storeId).in('status', OPEN).order('created_at', { ascending: false }).limit(200);
    setRows((data as O[]) || []);
  }, [storeId]);
  useEffect(() => { void load(); }, [load]);
  const set = async (o: O, status: 'delivered' | 'returned') => {
    const { error } = await supabase.from('store_orders').update({ status, updated_at: new Date().toISOString() }).eq('id', o.id);
    setMsg(error ? error.message : `#${o.order_no} → ${status.toUpperCase()}`);
    void load();
  };
  return (
    <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-white" data-testid="closed-shop-orders">
      <p className="text-[12px] font-extrabold tracking-[0.14em] text-slate-300">🧾 ORDERS ON THE WAY ({rows.length})</p>
      <p className="text-[12px] text-slate-400">দোকান বন্ধ থাকলেও আগের অর্ডারগুলো শেষ করতে পারবেন। RENEW করলে সব আবার খুলবে।</p>
      {rows.map((o) => (
        <div key={o.id} className="rounded-lg border border-white/10 p-2 text-[12.5px]">
          <div className="flex justify-between gap-2"><b>#{o.order_no} · {o.customer_name}</b><span className="text-slate-300">{Math.round(Number(o.total || 0)).toLocaleString('en-US')} Tk</span></div>
          <p className="text-slate-400">{o.phone} · {o.district} · {o.status.toUpperCase()} · {(o.items || []).map((i) => `${i.name} x${i.q}`).join(', ').slice(0, 120)}</p>
          <div className="mt-1.5 flex gap-2">
            <button type="button" onClick={() => void set(o, 'delivered')} className="h-8 flex-1 bg-emerald-700 text-[11px] font-extrabold tracking-[0.1em]">DELIVERED</button>
            <button type="button" onClick={() => void set(o, 'returned')} className="h-8 flex-1 border border-white/20 text-[11px] font-bold">RETURNED</button>
          </div>
        </div>
      ))}
      {msg && <p className="text-[12px] text-teal-200">{msg}</p>}
      <p className="pt-1 text-[12px] text-slate-400">MY ROSE BD: 📞 {BIZ_CONTACT.phone} (ফোন / WhatsApp) · ✉️ {BIZ_CONTACT.email}</p>
    </div>
  );
};
