/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026): ORDER SHIELD › CHECK A CUSTOMER. Own file.
 * One phone number → courier record (shop's Steadfast keys, else ROSE's central keys), all ROSE shops (counts only),
 * and this shop. Edge function shield-lookup + RPC shield_lookup. Same box in every admin (demo, shop, inside ROSE).
 */
import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Part = { orders: number; delivered: number; returned: number; blocked?: boolean; warned?: boolean };
type Res = { ok: boolean; message?: string; phone?: string; shop?: Part; network?: Part; courier?: { source: string; total?: number; delivered?: number; cancelled?: number; failed?: boolean } };

const GOOD = 'bg-emerald-600 text-white';
const WARN = 'bg-amber-500 text-black';
const BAD = 'bg-rose-600 text-white';
const NONE = 'bg-white/10 text-slate-300';

function Row({ text, tag, tone }: { text: string; tag: string; tone: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-white/[0.06] py-2">
      <span className="min-w-0 flex-1 text-[12.5px] text-white">{text}</span>
      <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-extrabold ${tone}`}>{tag}</span>
    </div>
  );
}
const rate = (d: number, n: number) => (n ? Math.round((d * 100) / n) : 0);
const toneOf = (d: number, n: number) => (n < 2 ? NONE : rate(d, n) >= 80 ? GOOD : rate(d, n) >= 60 ? WARN : BAD);

export const ShieldLookup: React.FC<{ storeId: string; onBlock?: (phone: string) => void }> = ({ storeId, onBlock }) => {
  // Dec 7 2026 23:14 (owner OK, shield_mockup): a number sent from ORDERS (🛡 SHIELD ›) is checked by itself
  const [phone, setPhone] = useState(() => { try { const v = sessionStorage.getItem('rose_shield_phone') || ''; sessionStorage.removeItem('rose_shield_phone'); return v; } catch { return ''; } });
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState<Res | null>(null);
  const check = async () => {
    setBusy(true); setR(null);
    const { data, error } = await supabase.functions.invoke('shield-lookup', { body: { store_id: storeId, phone } });
    setBusy(false);
    setR(error ? { ok: false, message: error.message } : (data as Res));
  };
  React.useEffect(() => { if (phone.length >= 11) void check(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ok = /^01[3-9]\d{8}$/.test(phone.replace(/^88/, ''));
  const ph = phone.replace(/^88/, '');
  const c = r?.courier;
  const n = r?.network;
  const s = r?.shop;
  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#11151E] p-3" data-testid="shield-lookup">
      <p className="text-[11px] font-bold tracking-wider text-teal-300">CHECK A CUSTOMER</p>
      <div className="mt-2 flex gap-2">
        <input className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white" placeholder="01XXXXXXXXX" inputMode="numeric"
          value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 13))} onKeyDown={(e) => { if (e.key === 'Enter') void check(); }} />
        <button type="button" disabled={busy || phone.length < 11} onClick={() => void check()}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-teal-600 px-4 text-[11px] font-bold text-white disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} CHECK
        </button>
      </div>
      {r && !r.ok && <p className="mt-2 text-[12px] text-rose-300">{r.message}</p>}
      {r?.ok && (
        <div className="mt-2">
          {c?.source === 'none' && <Row text="Courier: not connected yet" tag="—" tone={NONE} />}
          {c && c.source !== 'none' && (c.failed
            ? <Row text="Courier: no answer now, try again" tag="—" tone={NONE} />
            : <Row text={`Courier: ${c.delivered || 0} delivered · ${c.cancelled || 0} returned`} tag={(c.total || 0) < 1 ? 'NEW' : `${rate(c.delivered || 0, c.total || 0)}% GOOD`} tone={toneOf(c.delivered || 0, c.total || 0)} />)}
          {n && <Row text={n.warned ? 'ROSE shops: blocked by another shop' : `ROSE shops: ${n.delivered} delivered · ${n.returned} returned`} tag={n.warned ? 'WARNING' : n.orders < 1 ? 'NEW' : `${rate(n.delivered, n.orders)}% GOOD`} tone={n.warned ? BAD : toneOf(n.delivered, n.orders)} />}
          {s && <Row text={s.blocked ? 'This shop: blocked' : `This shop: ${s.orders} order${s.orders === 1 ? '' : 's'} before`} tag={s.blocked ? 'BLOCKED' : s.delivered >= 1 && s.returned === 0 ? 'REAL BUYER' : s.orders < 1 ? 'NEW' : `${s.returned} RETURNED`} tone={s.blocked ? BAD : s.delivered >= 1 && s.returned === 0 ? GOOD : s.orders < 1 ? NONE : WARN} />}
        </div>
      )}
      {r?.ok && ok && (
        <div className="mt-2 flex flex-wrap gap-1.5" data-testid="shield-lookup-actions">
          <a href={`https://wa.me/88${ph}`} target="_blank" rel="noreferrer" className="bg-green-600 px-3 py-1.5 text-[11px] font-extrabold text-white">WhatsApp</a>
          <a href={`tel:${ph}`} className="bg-blue-600 px-3 py-1.5 text-[11px] font-extrabold text-white">📞 Call</a>
          {onBlock && !r.shop?.blocked && <button type="button" onClick={() => onBlock(ph)} className="bg-rose-600 px-3 py-1.5 text-[11px] font-extrabold text-white">⛔ BLOCK NUMBER</button>}
          <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('rose-store-tab', { detail: `orders:${ph}` }))} className="border border-white/20 px-3 py-1.5 text-[11px] font-extrabold text-slate-300">🧾 SEE ORDERS ›</button>
        </div>
      )}
    </div>
  );
};
