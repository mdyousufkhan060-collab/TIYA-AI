/**
 * 🔒 ADMIN › CUSTOMERS — REACH (owner MD YOUSUF KHAN, Dec 17 2026, approved Customers-Message-mockup: "আলাদা বার না,
 * কাস্টমারের সব তথ্য এক জায়গায়"). Own file; AdminCustomers only wires it in.
 *  - stageOf(c): where this Gmail is — ONLY LOGIN · TRIAL (n days) · TRIAL ENDING · LEFT · PAID (tag on the Gmail + filter chips)
 *  - ReachBody: CONTACT (Gmail, WhatsApp/phone from their shop, joined, last seen, products/orders) + MESSAGE (MIRA's
 *    Bangla text for that stage, editable) sent by WhatsApp / Email / App notification. Nothing goes without the admin
 *    pressing SEND; one Gmail at a time (no mass messages). Each send is logged (admin_customer_msgs, admin only).
 *  - The old SEND NOTIFICATION form on the Users page moved here (same server call admin_notify).
 */
import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { askYes } from './AskDialog';

type W = { plan: string; ends_at: string } | null;
export type ReachCust = {
  id: string; email: string; name: string | null; created_at: string; last_seen_at: string | null; paid_until: string | null;
  website: W; stores: { name: string; slug: string; domain: string | null }[]; yearly: { status: string | null; ends_at: string | null } | null;
};
export type StageKey = 'login' | 'trial' | 'ending' | 'left' | 'paid';

const live = (d?: string | null) => Boolean(d && new Date(d).getTime() > Date.now());
const daysLeft = (d?: string | null) => (d ? Math.max(0, Math.ceil((new Date(d).getTime() - Date.now()) / 86400000)) : 0);
const bn = (n: number | string) => String(n).replace(/\d/g, (x) => '০১২৩৪৫৬৭৮৯'[+x]);
const day = (d?: string | null) => (d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
const ago = (d?: string | null) => {
  if (!d) return '—';
  const m = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  return m < 60 ? `${Math.max(1, m)} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`;
};

export function stageOf(c: ReachCust): { key: StageKey; label: string; cls: string; days: number } {
  const w = c.website;
  const trial = Boolean(w && /trial/i.test(String(w.plan)));
  // 🔒 Dec 18 2026 (owner): ROSE Business free month (yearly status 'trial') is a TRIAL, never PAID
  const yTrial = Boolean(c.yearly && c.yearly.status === 'trial' && live(c.yearly.ends_at));
  if ((w && !trial && live(w.ends_at)) || live(c.paid_until) || (c.yearly && c.yearly.status !== 'off' && c.yearly.status !== 'trial' && live(c.yearly.ends_at)))
    return { key: 'paid', label: 'PAID', cls: 'bg-emerald-600 text-white', days: 0 };
  if ((w && trial && live(w.ends_at)) || yTrial) {
    const d = daysLeft(w && trial && live(w.ends_at) ? w.ends_at : c.yearly?.ends_at);
    return d <= 3 ? { key: 'ending', label: `TRIAL ENDING · ${d}D`, cls: 'bg-orange-500 text-white', days: d } : { key: 'trial', label: `TRIAL · ${d}D`, cls: 'bg-amber-200 text-amber-900', days: d };
  }
  if (w && !live(w.ends_at)) return { key: 'left', label: 'LEFT', cls: 'bg-rose-600 text-white', days: 0 };
  return { key: 'login', label: 'ONLY LOGIN', cls: 'bg-slate-600 text-white', days: 0 };
}

export const STAGES: { key: StageKey | 'all'; label: string }[] = [
  { key: 'all', label: 'All' }, { key: 'login', label: 'Only login' }, { key: 'trial', label: 'Trial' },
  { key: 'ending', label: 'Trial ending' }, { key: 'left', label: 'Left' }, { key: 'paid', label: 'Paid' },
];

export const StageFilter: React.FC<{ rows: ReachCust[]; value: string; onChange: (v: StageKey | 'all') => void }> = ({ rows, value, onChange }) => {
  const count = (k: string) => (k === 'all' ? rows.length : rows.filter((r) => stageOf(r).key === k).length);
  return (
    <div className="flex flex-wrap gap-1.5" data-testid="customer-stage-filter">
      {STAGES.map((s) => (
        <button key={s.key} type="button" onClick={() => onChange(s.key)}
          className={`rounded-full border px-3 py-1.5 text-[11.5px] font-extrabold ${value === s.key ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-300 bg-white text-slate-700'}`}>
          {s.label} {count(s.key)}
        </button>
      ))}
    </div>
  );
};

/** MIRA's ready text for each stage (Bangla, Bangla digits). The admin can edit it before sending. */
function miraText(c: ReachCust, st: ReturnType<typeof stageOf>): string {
  const first = String(c.name || '').trim().split(/\s+/)[0];
  const hi = `আসসালামু আলাইকুম${first ? ' ' + first : ''} 🌹 `;
  const shop = c.stores[0]?.name ? `"${c.stores[0].name}"` : 'আপনার';
  if (st.key === 'login') return `${hi}MY ROSE BD-তে লগইন করার জন্য ধন্যবাদ। আপনার ব্যবসা কী নিয়ে, জানালে মিলিয়ে ডিজাইন দেখিয়ে দিই — নিজের অনলাইন দোকান প্রথম ১৫ দিন একদম ফ্রি। ডিজাইন দেখুন: myrosebd.com/demos`;
  if (st.key === 'trial' || st.key === 'ending') return `${hi}${shop} দোকানের ফ্রি সময় আর ${bn(st.days)} দিন আছে। চালু রাখতে চাইলে মাসে ১,৫০০ টাকা থেকে প্ল্যান নিতে পারেন — কোনো সাহায্য লাগলে এখানেই জানান।`;
  if (st.key === 'left') return `${hi}${shop} দোকান এখন সাময়িক বন্ধ আছে, আপনার সব পণ্য আর তথ্য রাখা আছে। প্ল্যান নিলেই আবার চালু হবে। কোনো সমস্যা হয়েছিল কি? জানালে ঠিক করে দেব।`;
  return `${hi}MY ROSE BD-র সাথে থাকার জন্য ধন্যবাদ। দোকানে নতুন কিছু লাগলে বা কোনো সমস্যা হলে এখানেই জানান।`;
}

const waNumber = (p?: string | null) => {
  const d = String(p || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('880')) return d;
  if (d.startsWith('0')) return '88' + d;
  return d.length === 10 ? '880' + d : d;
};

type Contact = { whatsapp: string | null; phone: string | null; products: number; orders: number; sent: { channel: string; stage: string; body: string; created_at: string }[] };
type Ch = 'whatsapp' | 'email' | 'app';

export const ReachBody: React.FC<{ c: ReachCust }> = ({ c }) => {
  const st = stageOf(c);
  const [info, setInfo] = useState<Contact | null>(null);
  const [ch, setCh] = useState<Ch>('whatsapp');
  const [text, setText] = useState(() => miraText(c, st));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const load = () => void supabase.rpc('admin_customer_contact', { p_user: c.id }).then(({ data }) => setInfo((data as Contact) || null));
  useEffect(load, [c.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const num = waNumber(info?.whatsapp || info?.phone);
  useEffect(() => { if (info && !num && ch === 'whatsapp') setCh('email'); }, [info, num, ch]);

  const send = async () => {
    const body = text.trim();
    if (!body) return setMsg('Write the message first.');
    const how = ch === 'whatsapp' ? `WhatsApp (${info?.whatsapp || info?.phone})` : ch === 'email' ? `Email (${c.email})` : 'App notification';
    if (!await askYes(`Send this to ${c.email} by ${how}?`)) return;
    setBusy(true);
    setMsg('');
    if (ch === 'app') {
      const { error } = await supabase.rpc('admin_notify', { target: c.id, t: 'MY ROSE BD', b: body });
      if (error) { setBusy(false); return setMsg(error.message); }
    } else if (ch === 'whatsapp') {
      window.open(`https://wa.me/${num}?text=${encodeURIComponent(body)}`, '_blank', 'noopener');
    } else {
      window.open(`mailto:${encodeURIComponent(c.email)}?subject=${encodeURIComponent('MY ROSE BD')}&body=${encodeURIComponent(body)}`, '_blank', 'noopener');
    }
    await supabase.rpc('admin_customer_msg_log', { p_user: c.id, p_channel: ch, p_stage: st.key, p_body: body });
    setBusy(false);
    setMsg(ch === 'app' ? 'Sent in their app.' : ch === 'whatsapp' ? 'WhatsApp opened with the text — press send there.' : 'Email opened with the text — press send there.');
    load();
  };

  const row = (k: string, v: React.ReactNode) => (
    <div className="flex items-center gap-2 border-b border-slate-200 pb-1.5 last:border-0 last:pb-0">
      <span className="w-28 shrink-0 text-[11px] font-bold tracking-wide text-slate-500">{k}</span>
      <span className="min-w-0 flex-1 truncate font-semibold text-slate-900">{v}</span>
    </div>
  );
  return (
    <div className="space-y-2" data-testid="customer-reach">
      {row('GMAIL', c.email)}
      {row('WHATSAPP', info ? (info.whatsapp || info.phone || 'not given yet') : '…')}
      {row('JOINED', day(c.created_at))}
      {row('LAST SEEN', ago(c.last_seen_at))}
      {c.stores.length > 0 && row('PRODUCTS · ORDERS', info ? `${info.products} · ${info.orders}` : '…')}
      <div className="rounded-xl border-2 border-rose-300 bg-white p-2.5">
        <p className="text-[11px] font-extrabold tracking-wide text-rose-700">MESSAGE · MIRA <span className="ml-1 rounded-full px-2 py-0.5 text-[9.5px] text-white bg-slate-500">{st.label}</span></p>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {(['whatsapp', 'email', 'app'] as Ch[]).map((k) => (
            <button key={k} type="button" disabled={k === 'whatsapp' && !num} onClick={() => setCh(k)} data-testid={`reach-ch-${k}`}
              className={`h-9 rounded-lg text-[11px] font-extrabold disabled:opacity-40 ${ch === k ? 'bg-emerald-600 text-white' : 'border border-slate-300 bg-white text-slate-700'}`}>
              {k === 'whatsapp' ? 'WhatsApp' : k === 'email' ? 'Email' : 'App'}
            </button>
          ))}
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} maxLength={2000} data-testid="reach-text"
          className="mt-2 w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-[13px] leading-relaxed text-slate-900 focus:border-rose-500 focus:outline-none" />
        <div className="mt-1.5 flex gap-2">
          <button type="button" onClick={() => setText(miraText(c, st))} className="h-10 flex-1 rounded-lg border border-slate-300 text-[11.5px] font-extrabold text-slate-700">MIRA TEXT AGAIN</button>
          <button type="button" disabled={busy} onClick={() => void send()} data-testid="reach-send" className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-rose-600 text-[11.5px] font-extrabold text-white disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} SEND
          </button>
        </div>
        {msg && <p className="mt-1.5 text-[11.5px] font-semibold text-teal-700">{msg}</p>}
        {!!info?.sent?.length && (
          <div className="mt-2 space-y-1">
            <p className="text-[10.5px] font-extrabold tracking-wide text-slate-500">SENT BEFORE</p>
            {info.sent.map((s, i) => (
              <p key={i} className="truncate text-[11px] text-slate-600">{day(s.created_at)} · {s.channel.toUpperCase()} · {s.body}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
