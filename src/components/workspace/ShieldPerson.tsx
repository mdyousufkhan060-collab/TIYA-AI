/**
 * 🔒 Dec 19 2026 (owner OK, order_shield_mockup_2 + "FRAUD CHECK-এও যেন দেখায়"): SAME PHONE box. Own file.
 * Shown under CHECK A CUSTOMER (ShieldLookup.tsx), so it appears in ORDER SHIELD › CHECK A CUSTOMER and in
 * Orders › EDIT › FRAUD CHECK alike, in every admin. RPC shield_person (shop team only) lists the other numbers,
 * Gmails and data clears seen on the same phone; BLOCK ALL FOREVER = RPC shield_block_person.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type P = { phones: string[]; emails: number; resets: number; orders: number; reasons: string[]; blocked: boolean };
const bn = (n: number) => String(n).replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[Number(x)]);
const SAY: Array<[RegExp, string]> = [
  [/rival/i, 'সম্ভবত প্রতিযোগীর ভুয়া অর্ডার'], [/bad words/i, 'অর্ডারে গালি'], [/vpn|proxy/i, 'VPN দিয়ে অর্ডার'],
  [/same phone as a blocked/i, 'ব্লক হওয়া মানুষের ফোন'], [/one ip|from one ip/i, 'এক নেট থেকে অনেক নাম্বার'], [/robot|too fast/i, 'রোবটের মতো'],
];

export const ShieldPerson: React.FC<{ storeId: string; phone: string }> = ({ storeId, phone }) => {
  const [p, setP] = useState<P | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const load = async () => {
    const { data, error } = await supabase.rpc('shield_person', { p_store: storeId, p_phone: phone });
    if (!error) setP(data as P);
  };
  useEffect(() => { void load(); }, [storeId, phone]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!p || (p.phones.length === 0 && p.resets === 0 && p.emails < 2)) return null;
  const why = Array.from(new Set((p.reasons || []).map((r) => SAY.find(([re]) => re.test(r))?.[1]).filter(Boolean))) as string[];
  const blockAll = async () => {
    setBusy(true);
    const { data, error } = await supabase.rpc('shield_block_person', { p_store: storeId, p_phone: phone, p_reason: 'one person, many numbers', p_shared: true, p_days: null });
    setBusy(false);
    setMsg(error ? error.message : `চিরদিনের জন্য ব্লক হয়েছে: ${bn((data as { blocked?: number })?.blocked ?? 0)}টা নাম্বার / জিমেইল / ফোন`);
    if (!error) void load();
  };
  return (
    <div className="mt-2 rounded-lg border border-dashed border-violet-400 bg-violet-500/[0.07] px-3 py-2" data-testid="shield-person">
      <p className="text-[12.5px] font-extrabold text-violet-500">📱 Same phone</p>
      <p className="mt-0.5 text-[12px] font-bold text-slate-300">
        এই ফোন থেকে আরও {bn(p.phones.length)}টা নাম্বার{p.emails ? ` · ${bn(p.emails)}টা জিমেইল` : ''}{p.resets ? ` · ডাটা মুছে ${bn(p.resets)} বার আবার এসেছে` : ''}
      </p>
      {p.phones.length > 0 && <p className="mt-1 flex flex-wrap gap-1">{p.phones.slice(0, 8).map((x) => <span key={x} className="rounded border border-rose-400/40 bg-rose-500/10 px-1.5 py-0.5 text-[11px] font-bold text-rose-400">{x}</span>)}</p>}
      {why.length > 0 && <p className="mt-1 text-[11.5px] font-bold text-amber-500">⚠ {why.join(' · ')}</p>}
      {p.blocked
        ? <p className="mt-1.5 text-[11px] font-extrabold text-rose-400">BLOCKED IN THIS SHOP</p>
        : <button type="button" disabled={busy} onClick={() => void blockAll()} className="mt-1.5 rounded-md bg-rose-600 px-3 py-1.5 text-[11px] font-extrabold text-[#fff] disabled:opacity-60">⛔ BLOCK ALL FOREVER ({p.phones.length + 1})</button>}
      {msg && <p className="mt-1 text-[11px] text-teal-300">{msg}</p>}
    </div>
  );
};
