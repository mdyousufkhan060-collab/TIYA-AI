/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 23:24, mockup OK): EDIT ORDER extras. Own file.
 *  - EditQty: − / + under each product card (− at 1 removes the line while more than one product is left).
 *  - useShopProducts + toLine: ＋ ADD PRODUCT uses the same picker as NEW ORDER (AddOrderPicker.tsx).
 *  - recalcPromo: a promo code on the order is worked out again on the new products (same rule as _coupon_discount_items).
 *  - EditPricing: PRICING — each product × how many (regular price), Offer discount −, Promo code −, Delivery, Total.
 *    No offer and no promo → only products, delivery and total.
 *  - CustomerContact: WhatsApp (opens the chat), Call (number in the phone dial), FRAUD CHECK (same check as
 *    ORDER SHIELD › CHECK A CUSTOMER, edge function shield-lookup). Same in every admin (demo, shop, inside ROSE).
 *  - Dec 4 2026 23:35 (owner OK): DeliveryZone — Inside Dhaka / Outside Dhaka side by side (shop Settings charges); the
 *    weight extra already on the order stays. CourierNote — thin one-line box that grows by itself as the text gets long.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Loader2, Minus, Phone, Plus, ShieldCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { PickP, PickLine } from './AddOrderPicker';

export type EItem = { id?: string; name: string; q: number; price: number; old?: number; opt?: string; img?: string; kg?: number; cost?: number };
type ShopP = PickP & { old_price?: number | null; option_prices?: Record<string, number> | null; cost_price?: number | null; weight_kg?: number | null };

const tk = (n: number) => `${Math.round(n).toLocaleString('en-IN')} Tk`;
const oldOf = (i: EItem) => Math.max(Number(i.old) || 0, Number(i.price) || 0);

export const EditQty: React.FC<{ q: number; canRemove: boolean; onChange: (q: number) => void }> = ({ q, canRemove, onChange }) => (
  <div className="mx-2 mb-2 flex items-center justify-between rounded-md bg-white/[0.06]">
    <button type="button" aria-label="Less" disabled={q <= 1 && !canRemove} onClick={() => onChange(q - 1)} className="grid h-8 w-9 place-items-center text-white disabled:opacity-30"><Minus className="h-4 w-4" /></button>
    <span className="text-[14px] font-bold text-white">{q}</span>
    <button type="button" aria-label="More" onClick={() => onChange(q + 1)} className="grid h-8 w-9 place-items-center text-teal-300"><Plus className="h-4 w-4" /></button>
  </div>
);

export function useShopProducts(storeId: string): ShopP[] {
  const [prods, setProds] = useState<ShopP[]>([]);
  useEffect(() => {
    void supabase.from('store_products').select('id,name,price,old_price,option_prices,cost_price,weight_kg,stock,emoji,images,options,options_label,active,category_id').eq('store_id', storeId).order('sort')
      .then(({ data }) => setProds((data as ShopP[]) || []));
  }, [storeId]);
  return prods;
}

export function toLine(l: PickLine, prods: ShopP[]): EItem {
  const p = (prods.find((x) => x.id === l.p.id) || l.p) as ShopP;
  const extra = l.opt ? Number((p.option_prices || {})[l.opt]) || 0 : 0;
  const price = Number(p.price) + extra;
  return { id: p.id, name: p.name, q: l.q, price, old: Math.max(Number(p.old_price) || 0, Number(p.price)) + extra, opt: l.opt || '', img: (p.images || [])[0] || '', kg: Number(p.weight_kg) || undefined, cost: Number(p.cost_price) || undefined };
}

/** Promo code again on the edited products; null = keep the amount already on the order. */
export async function recalcPromo(storeId: string, code: string | undefined, items: EItem[]): Promise<number | null> {
  if (!code || /^ROSE-/i.test(code)) return null;
  const { data } = await supabase.from('store_coupons').select('kind,value,product_ids').eq('store_id', storeId).ilike('code', code.trim()).maybeSingle();
  if (!data) return null;
  const c = data as { kind: string; value: number; product_ids: string[] | null };
  const sub = items.reduce((a, i) => a + Number(i.price) * Number(i.q), 0);
  const ids = c.product_ids || [];
  const esub = ids.length ? items.filter((i) => i.id && ids.includes(i.id)).reduce((a, i) => a + Number(i.price) * Number(i.q), 0) : sub;
  if (esub <= 0) return 0;
  return Math.min(esub, Math.round(c.kind === 'pct' ? (esub * Math.min(Number(c.value), 90)) / 100 : Number(c.value)));
}

export const EditPricing: React.FC<{ items: EItem[]; delivery: number; discount: number; coupon?: string }> = ({ items, delivery, discount, coupon }) => {
  const offer = items.reduce((a, i) => a + (oldOf(i) - Number(i.price)) * Number(i.q), 0);
  const sub = items.reduce((a, i) => a + Number(i.price) * Number(i.q), 0);
  const total = Math.max(0, sub + delivery - discount);
  const row = 'flex justify-between gap-2 py-0.5 text-[12.5px]';
  return (
    <div className="border-t border-white/10 pt-2" data-testid="edit-order-pricing">
      <p className="mb-1 text-[11px] font-bold tracking-wider text-slate-400">PRICING</p>
      {items.map((i, k) => (
        <div key={k} className={row + ' text-slate-200'}><span className="min-w-0 truncate">{i.name}{i.opt ? ` · ${i.opt}` : ''} × {i.q}</span><span className="shrink-0">{tk(oldOf(i) * i.q)}</span></div>
      ))}
      {offer > 0 && <div className={row + ' text-rose-300'}><span>Offer discount</span><span>− {tk(offer)}</span></div>}
      {discount > 0 && <div className={row + ' text-rose-300'}><span>{coupon && !/^ROSE-/i.test(coupon) ? `Promo code ${coupon}` : coupon ? `Discount (${coupon})` : 'Discount'}</span><span>− {tk(discount)}</span></div>}
      <div className={row + ' text-slate-200'}><span>Delivery</span><span>{tk(delivery)}</span></div>
      <div className="mt-1 flex justify-between border-t border-white/10 pt-1.5 text-[14px] font-bold text-white"><span>Total</span><span>{tk(total)}</span></div>
    </div>
  );
};

type Shield = { ok?: boolean; message?: string; courier?: { source: string; total?: number; delivered?: number; cancelled?: number; failed?: boolean }; network?: { orders: number; delivered: number; returned: number; warned?: boolean }; shop?: { orders: number; blocked?: boolean } };

export const CustomerContact: React.FC<{ storeId: string; phone: string }> = ({ storeId, phone }) => {
  const ph = String(phone || '').replace(/\D/g, '');
  const ok = /^01[3-9]\d{8}$/.test(ph);
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState<Shield | null>(null);
  useEffect(() => setR(null), [ph]);
  const check = async () => {
    setBusy(true); setR(null);
    const { data, error } = await supabase.functions.invoke('shield-lookup', { body: { store_id: storeId, phone: ph } });
    setBusy(false);
    setR(error ? { ok: false, message: error.message } : ((data || {}) as Shield));
  };
  const c = r?.courier;
  const pct = c && c.total ? Math.round(((c.delivered || 0) * 100) / c.total) : 0;
  const tone = (p: number) => (p >= 80 ? 'bg-emerald-600 text-white' : p >= 60 ? 'bg-amber-500 text-black' : 'bg-rose-600 text-white');
  const btn = 'flex h-10 items-center justify-center gap-1.5 rounded-lg text-[12px] font-bold';
  return (
    <div className="border-t border-white/10 pt-2" data-testid="edit-order-contact">
      <p className="mb-1.5 text-[11px] font-bold tracking-wider text-slate-400">CUSTOMER CONTACT</p>
      <div className="grid grid-cols-2 gap-2">
        <a href={ok ? `https://wa.me/88${ph}` : undefined} target="_blank" rel="noreferrer" aria-disabled={!ok} className={`${btn} bg-green-600 text-white ${ok ? '' : 'pointer-events-none opacity-40'}`}>
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8 0-1.3.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3Z" /></svg>
          WhatsApp
        </a>
        <a href={ok ? `tel:${ph}` : undefined} aria-disabled={!ok} className={`${btn} bg-blue-600 text-white ${ok ? '' : 'pointer-events-none opacity-40'}`}><Phone className="h-4 w-4" /> Call</a>
      </div>
      <button type="button" disabled={!ok || busy} onClick={() => void check()} className={`${btn} mt-2 w-full bg-amber-500 text-black disabled:opacity-50`}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />} FRAUD CHECK
      </button>
      {r && (
        <div className="mt-2 rounded-lg bg-white/[0.04] p-2 text-[12px] text-slate-200">
          {r.ok === false ? <p className="text-rose-300">{r.message || 'Could not check now. Try again.'}</p> : (
            <>
              {c && c.source !== 'none' && !c.failed && (c.total || 0) > 0
                ? <div className="flex justify-between py-0.5"><span>Courier: {c.total} orders, {c.delivered || 0} delivered, {c.cancelled || 0} returned</span><span className={`rounded px-1.5 text-[10.5px] font-extrabold ${tone(pct)}`}>{pct}%</span></div>
                : <p className="py-0.5 text-slate-400">Courier: no record for this number</p>}
              {r.network?.warned ? <p className="py-0.5 text-rose-300">Blocked by another ROSE shop</p>
                : r.network && r.network.orders > 0 ? <p className="py-0.5">All ROSE shops: {r.network.orders} orders, {r.network.delivered} delivered, {r.network.returned} returned</p> : null}
              {r.shop?.blocked ? <p className="py-0.5 text-rose-300">Blocked in this shop</p> : r.shop && r.shop.orders > 0 ? <p className="py-0.5">This shop: {r.shop.orders} orders before</p> : null}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export const DeliveryZone: React.FC<{ area?: string; delivery: number; inside: number; outside: number; onPick: (area: 'inside' | 'outside', delivery: number) => void }> = ({ area, delivery, inside, outside, onPick }) => {
  const cur: 'inside' | 'outside' = area === 'outside' ? 'outside' : 'inside';
  const base = (a: 'inside' | 'outside') => (a === 'outside' ? Number(outside) || 0 : Number(inside) || 0);
  const pick = (a: 'inside' | 'outside') => { if (a !== cur) onPick(a, Math.max(0, Number(delivery) - base(cur) + base(a))); };
  const one = (a: 'inside' | 'outside', label: string) => (
    <button type="button" onClick={() => pick(a)} className={`rounded-lg border px-2 py-2 text-center ${cur === a ? 'border-2 border-teal-500 bg-teal-500/10 text-teal-600 dark:text-teal-300' : 'border-white/15 text-slate-400'}`}>
      <span className="block text-[12.5px] font-bold">{cur === a ? '✓ ' : ''}{label}</span>
      <span className="block text-[11px]">{tk(cur === a ? Number(delivery) || 0 : base(a))}</span>
    </button>
  );
  return (
    <div data-testid="edit-order-zone">
      <p className="mb-1 text-[11px] font-bold tracking-wider text-slate-400">DELIVERY</p>
      <div className="grid grid-cols-2 gap-2">{one('inside', 'Inside Dhaka')}{one('outside', 'Outside Dhaka')}</div>
    </div>
  );
};

export const CourierNote: React.FC<{ value: string; onChange: (v: string) => void; className: string }> = ({ value, onChange, className }) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => { const t = ref.current; if (t) { t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 2}px`; } }, [value]);
  return <textarea ref={ref} rows={1} className={className + ' resize-none overflow-hidden'} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Note for courier" data-testid="edit-order-note" />;
};
