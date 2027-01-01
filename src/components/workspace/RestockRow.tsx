/**
 * 🔒 Dec 14 2026 (owner OK, mockup restock_notify_mockup — ARIN's lane): under a product in the shop admin Products list,
 * when the product is back in stock and customers pressed "Notify me" (public/demos/restock.js), one line shows
 * "N WAITING · SEND SMS". Tap → ARIN's message is shown; YES sends it through the shop's own SMS account
 * (store-customer-sms), NO closes. Without an SMS account the numbers are shown with WhatsApp links instead.
 * Nothing shows when nobody is waiting. Same in demo, customers' admin and ROSE (one StorePanel). Own file.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { shopSite } from '../../lib/shopSite'; // Jan 1 2027: the address that really opens

type Wait = { product_id: string; n: number };
const cache: Record<string, Promise<Record<string, number>> | undefined> = {};
function waitingOf(store: string): Promise<Record<string, number>> {
  return (cache[store] ||= (async () => {
    const { data } = await supabase.rpc('restock_waiting', { p_store: store });
    const m: Record<string, number> = {};
    for (const w of ((data as Wait[]) || [])) m[w.product_id] = Number(w.n) || 0;
    setTimeout(() => { delete cache[store]; }, 60000);
    return m;
  })().catch(() => ({})));
}

export const RestockRow: React.FC<{ store: { id: string; name?: string; slug?: string; custom_domain?: string | null }; product: { id: string; name: string; stock?: number | null; seo?: { slug?: string } | null } }> = ({ store, product }) => {
  const [n, setN] = useState(0);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [phones, setPhones] = useState<string[] | null>(null);
  useEffect(() => { if (Number(product.stock) > 0) void waitingOf(store.id).then((m) => setN(m[product.id] || 0)); }, [store.id, product.id, product.stock]);
  if (!n || !(Number(product.stock) > 0)) return null;
  const base = store.custom_domain ? `${store.custom_domain}` : `${shopSite(store)}`;
  const text = `${product.name.slice(0, 60)} আবার স্টকে এসেছে। অর্ডার করুন: ${base}/?p=${product.seo?.slug || product.id} — ${store.name || ''}`.slice(0, 300);
  const finish = async () => { await supabase.rpc('restock_done', { p_store: store.id, p_product: product.id }); delete cache[store.id]; setN(0); };
  const send = async () => {
    setBusy(true); setMsg('');
    try {
      const { data: ph } = await supabase.rpc('restock_phones', { p_store: store.id, p_product: product.id });
      const list = ((ph as string[]) || []).slice(0, 40);
      const { data: r } = await supabase.functions.invoke('store-customer-sms', { body: { store_id: store.id, phones: list, text } });
      const res = (r || {}) as { ok?: boolean; sent?: number; error?: string };
      if (res.ok && Number(res.sent) > 0) { setMsg(`✓ ${res.sent} জনকে SMS গেছে`); await finish(); }
      else if (/SMS account/i.test(String(res.error || ''))) { setPhones(list); setMsg('SMS অ্যাকাউন্ট নেই — নিচের নম্বরে WhatsApp-এ পাঠান'); }
      else setMsg(res.error || 'পাঠানো গেল না');
    } finally { setBusy(false); }
  };
  return (
    <div className="border-b border-white/[0.06] px-3 py-2 text-[12px]">
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="rounded-full border border-teal-400/70 px-3 py-1 text-[11px] font-extrabold text-teal-300">🔔 {n} WAITING · SEND SMS</button>
      ) : (
        <div className="space-y-2">
          <p className="text-[11px] text-slate-400">ARIN এই লেখাটা পাঠাবে ({n} জনকে):</p>
          <p className="rounded-lg bg-white/[0.04] p-2 text-slate-100">{text}</p>
          {!phones ? (
            <div className="flex gap-2">
              <button type="button" disabled={busy} onClick={() => void send()} className="flex-1 rounded-full bg-pink-600 py-2 font-extrabold text-white disabled:opacity-60">{busy ? '…' : 'YES, SEND'}</button>
              <button type="button" onClick={() => { setOpen(false); setMsg(''); }} className="flex-1 rounded-full border border-white/20 py-2 font-bold text-slate-200">NO</button>
            </div>
          ) : (
            <div className="space-y-1">
              {phones.map((p) => <a key={p} href={`https://wa.me/88${p}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="block text-teal-300">WhatsApp · {p}</a>)}
              <button type="button" onClick={() => void finish()} className="mt-1 rounded-full border border-white/20 px-3 py-1 text-[11px] font-bold text-slate-200">DONE</button>
            </div>
          )}
          {msg && <p className="text-[11px] text-slate-300">{msg}</p>}
        </div>
      )}
    </div>
  );
};
