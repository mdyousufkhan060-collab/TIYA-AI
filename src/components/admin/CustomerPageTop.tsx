/**
 * 🔒 Dec 18 2026 (owner OK, Customers-page-mockup-v2) — own file.
 * Admin › Customers › one Gmail opens its OWN PAGE. This file is only the top of that page:
 *  - ← CUSTOMERS back (the phone's back does the same, see AdminCustomers.tsx)
 *  - big Gmail photo (letter when no photo), Gmail, name · place · last seen, shop link or NO SHOP
 *  - quick buttons WHATSAPP · EMAIL · CALL · OPEN ROSE (WhatsApp / call only when their number is known)
 *  - MODE · PERSONAL / STUDENT / BUSINESS (the change itself is done by AdminCustomers.tsx → admin_set_account_mode)
 * Phone comes from admin_customer_contact (admin-only RPC, same as CONTACT · MESSAGE).
 */
import { photoUrl } from '../../lib/photoUrl'; // 🔒 Dec 18 2026: Google photos always load
import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { shopSite } from '../../lib/shopSite'; // Jan 1 2027: the address that really opens

type Shop = { id: string; name: string; slug: string; domain: string | null; suspended: boolean; published: boolean };
export type PageCust = {
  id: string; email: string; name: string | null; avatar: string | null; mode: string | null; last_seen_at: string | null; stores: Shop[];
};

const wa = (p?: string | null) => {
  const d = String(p || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('880')) return d;
  if (d.startsWith('0')) return '88' + d;
  return d.length === 10 ? '880' + d : d;
};
const bnDigits = (s: string) => s.replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[Number(x)]);
const seen = (d: string | null) => {
  if (!d) return '—';
  const days = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
  if (days <= 0) return 'আজ';
  if (days === 1) return 'গতকাল';
  return `${bnDigits(String(days))} দিন আগে`;
};
export const shopUrl = (s: Shop) => (s.domain ? `https://${s.domain}` : `https://${shopSite(s)}`);
export const shopHost = (s: Shop) => s.domain || `${shopSite(s)}`;

/** Gmail photo, or the first letter when there is none (or it fails to load) */
export const GmailPic: React.FC<{ src?: string | null; letter: string; size: number }> = ({ src, letter, size }) => {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  if (src && !bad)
    return <img src={photoUrl(src)} alt="" referrerPolicy="no-referrer" onError={() => setBad(true)} style={{ width: size, height: size }} className="shrink-0 rounded-full bg-white object-cover ring-2 ring-pink-200" />;
  return <span style={{ width: size, height: size, fontSize: size * 0.42 }} className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-pink-500 to-rose-700 font-extrabold text-white ring-2 ring-pink-200">{letter}</span>;
};

export const CustomerPageTop: React.FC<{
  c: PageCust; place: string; onBack: () => void; onOpenRose: () => void; menu?: React.ReactNode;
  mode: string | null; modeBusy: boolean; onMode: (m: string) => void; showModes: boolean;
  /** PC (wide admin): one row — photo + Gmail left, quick buttons right (Dec 18 2026, PC-admin-customer-mockup) */
  wide?: boolean; summary?: React.ReactNode;
}> = ({ c, place, onBack, onOpenRose, menu, mode, modeBusy, onMode, showModes, wide, summary }) => {
  const [phone, setPhone] = useState('');
  const [nums, setNums] = useState<{ wa: string; call: string }>({ wa: '', call: '' }); // Dec 19 2026: shown as text too
  useEffect(() => {
    let on = true;
    void supabase.rpc('admin_customer_contact', { p_user: c.id }).then(({ data }) => {
      const d = data as { whatsapp?: string | null; phone?: string | null } | null;
      if (on) { setPhone(d?.whatsapp || d?.phone || ''); setNums({ wa: d?.whatsapp || '', call: d?.phone || d?.whatsapp || '' }); }
    });
    return () => { on = false; };
  }, [c.id]);
  const num = wa(phone);
  const q = 'h-10 flex-1 rounded-xl text-[11px] font-extrabold text-white disabled:opacity-35';
  // 🔒 Dec 19 2026 (owner: "কলের বাটনটা দেখতাছি না"): the shop owner's numbers in plain sight, each with its own big button
  const callNum = wa(nums.call);
  const contact = (
    <div className="mt-2 flex flex-wrap items-center gap-2" data-testid="customer-numbers">
      {nums.call || nums.wa ? (
        <>
          {nums.call && <a href={`tel:+${callNum}`} className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-[14px] font-extrabold text-white shadow">📞 {nums.call} <span className="text-[11px] opacity-90">CALL</span></a>}
          {nums.wa && <a href={`https://wa.me/${wa(nums.wa)}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl bg-green-600 px-4 text-[14px] font-extrabold text-white shadow">💬 {nums.wa} <span className="text-[11px] opacity-90">WHATSAPP</span></a>}
        </>
      ) : <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-[12px] font-bold text-slate-500">No phone number yet — it shows here once they add it in their shop or business</span>}
    </div>
  );
  return (
    <div className="space-y-2.5" data-testid="customer-page">
      {!wide && (
        <button type="button" onClick={onBack} data-testid="customer-back" className="flex items-center gap-1.5 text-[13px] font-extrabold text-pink-700">
          <ArrowLeft className="h-4 w-4" /> CUSTOMERS
        </button>
      )}
      {wide ? (
        <div className="flex items-center gap-4 rounded-3xl border border-pink-200 bg-gradient-to-br from-pink-50 to-indigo-50 p-4">
          <GmailPic src={c.avatar} letter={(c.email[0] || '?').toUpperCase()} size={70} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] font-extrabold text-slate-900">{c.email}</p>
            <p className="text-[12.5px] text-slate-600">{[c.name, place, `last seen ${seen(c.last_seen_at)}`].filter(Boolean).join(' · ')}</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {c.stores.length ? c.stores.map((s) => (
                <a key={s.id} href={shopUrl(s)} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-blue-50 px-2 py-0.5 text-[12px] font-bold text-blue-700">🛍 {s.name} · {shopHost(s)} ↗</a>
              )) : <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11.5px] font-extrabold text-slate-400">🛍 NO SHOP{mode === 'business' ? ' YET' : ''}</span>}
            </div>
            {contact}
          </div>
          <div className="grid w-[260px] shrink-0 grid-cols-2 gap-1.5">
            <button type="button" disabled={!num} onClick={() => window.open(`https://wa.me/${num}`, '_blank', 'noopener')} className={q + ' bg-green-600'}>WHATSAPP</button>
            <button type="button" onClick={() => { window.location.href = `mailto:${c.email}`; }} className={q + ' bg-amber-600'}>EMAIL</button>
            <button type="button" disabled={!num} onClick={() => { window.location.href = `tel:+${num}`; }} className={q + ' bg-blue-600'}>CALL</button>
            <button type="button" onClick={onOpenRose} className={q + ' bg-pink-700'}>OPEN ROSE</button>
          </div>
          {menu}
        </div>
      ) : (
      <div className="relative rounded-3xl border border-pink-200 bg-gradient-to-br from-pink-50 to-indigo-50 p-4 text-center">
        {menu && <div className="absolute top-2 right-2">{menu}</div>}
        <div className="flex justify-center"><GmailPic src={c.avatar} letter={(c.email[0] || '?').toUpperCase()} size={78} /></div>
        <p className="mt-2 text-[15px] font-extrabold break-all text-slate-900">{c.email}</p>
        <p className="text-[12px] text-slate-600">{[c.name, place, `last seen ${seen(c.last_seen_at)}`].filter(Boolean).join(' · ')}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-1.5">
          {c.stores.length ? c.stores.map((s) => (
            <a key={s.id} href={shopUrl(s)} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-blue-50 px-2 py-0.5 text-[12px] font-bold text-blue-700">
              🛍 {s.name} · {shopHost(s)} ↗
            </a>
          )) : <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11.5px] font-extrabold text-slate-400">🛍 NO SHOP{mode === 'business' ? ' YET' : ''}</span>}
        </div>
        <div className="flex justify-center">{contact}</div>
        <div className="mt-3 flex gap-1.5">
          <button type="button" disabled={!num} onClick={() => window.open(`https://wa.me/${num}`, '_blank', 'noopener')} className={q + ' bg-green-600'}>WHATSAPP</button>
          <button type="button" onClick={() => { window.location.href = `mailto:${c.email}`; }} className={q + ' bg-amber-600'}>EMAIL</button>
          <button type="button" disabled={!num} onClick={() => { window.location.href = `tel:+${num}`; }} className={q + ' bg-blue-600'}>CALL</button>
          <button type="button" onClick={onOpenRose} className={q + ' bg-pink-700'}>OPEN ROSE</button>
        </div>
      </div>
      )}
      {summary}
      {showModes && (
        <div>
          <p className="mb-1 px-1 text-[10.5px] font-extrabold tracking-wide text-slate-400">MODE · tap to change</p>
          <div className="grid grid-cols-3 gap-1.5">
            {(['personal', 'student', 'business'] as const).map((m) => (
              <button key={m} type="button" disabled={modeBusy} data-testid={`cust-mode-${m}`} onClick={() => onMode(m)}
                className={`h-10 rounded-xl text-[11.5px] font-extrabold ${mode === m ? 'bg-pink-600 text-white' : 'border-[1.5px] border-slate-300 bg-white text-slate-600'}`}>{m.toUpperCase()}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
