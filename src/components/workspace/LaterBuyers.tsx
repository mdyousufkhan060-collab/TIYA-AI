/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN, Dec 9 2026 11:52 — mockup later_buyers_list_mockup OK): ORDERS › LATER.
 * Customers who said "পরে নেব" in the website chat or on Messenger (ROSE notes them: supabase/functions/_shared/laterBuyer.ts).
 * Each card: name · mobile · where (Website chat / Messenger) · when; product + size + price; reason chip; their words;
 * REMIND date; the message ROSE wrote (the shop can change it). SEND sends ONLY after the shop presses it and says YES
 * (later-send: into the website chat, or Messenger inside 24 h); WhatsApp opens their WhatsApp with the text; DONE hides it.
 * An order from the same mobile takes the card away by itself. Same in every shop admin. Own file.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export type LaterRow = {
  id: string; source: 'web' | 'messenger'; customer_name: string | null; phone: string | null; product_name: string | null; opt: string | null;
  price: number | null; reason: string; quote: string | null; remind_at: string | null; draft: string | null; status: string; last_customer_at: string; sent_at: string | null;
};

const REASON: Record<string, [string, string]> = {
  size: ['SIZE', 'bg-cyan-950 text-cyan-300'], price: ['PRICE', 'bg-rose-950 text-rose-300'], colour: ['COLOUR', 'bg-fuchsia-950 text-fuchsia-300'],
  budget: ['BUDGET', 'bg-amber-950 text-amber-300'], delivery: ['DELIVERY', 'bg-sky-950 text-sky-300'], trust: ['TRUST', 'bg-emerald-950 text-emerald-300'], other: ['OTHER', 'bg-slate-800 text-slate-300'],
};
const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${Math.max(1, m)} মিনিট আগে`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ঘণ্টা আগে`;
  return `${Math.round(h / 24)} দিন আগে`;
};
const mask = (p: string) => (p.length >= 11 ? `${p.slice(0, 3)}•••••${p.slice(-2)}` : p);
const FAIL: Record<string, string> = {
  window_closed: 'Messenger-এ ২৪ ঘণ্টা পার হয়ে গেছে, এখন পাঠানো যায় না। WhatsApp বা কল করুন।',
  no_chat: 'এই চ্যাটটা আর পাওয়া যাচ্ছে না।', no_page: 'Facebook Page সংযোগ নেই।', not_allowed: 'আপনার এই কাজের অনুমতি নেই।',
};

export function useLaterCount(storeId: string) {
  const [n, setN] = useState(0);
  const load = useCallback(() => {
    void supabase.from('store_later_buyers').select('id', { count: 'exact', head: true }).eq('store_id', storeId).in('status', ['open', 'sent'])
      .then(({ count }) => setN(count || 0));
  }, [storeId]);
  useEffect(() => { load(); }, [load]);
  return [n, load] as const;
}

export function LaterBuyers({ storeId, readOnly, onChange }: { storeId: string; readOnly?: boolean; onChange?: () => void }) {
  const [rows, setRows] = useState<LaterRow[]>([]);
  const [edit, setEdit] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState<Record<string, string>>({});
  const load = useCallback(() => {
    void supabase.from('store_later_buyers').select('id,source,customer_name,phone,product_name,opt,price,reason,quote,remind_at,draft,status,last_customer_at,sent_at')
      .eq('store_id', storeId).in('status', ['open', 'sent']).order('last_customer_at', { ascending: false }).limit(200)
      .then(({ data }) => setRows((data as LaterRow[]) || []));
  }, [storeId]);
  useEffect(() => { load(); }, [load]);

  const done = async (r: LaterRow) => {
    await supabase.from('store_later_buyers').update({ status: 'done', updated_at: new Date().toISOString() }).eq('id', r.id);
    load(); onChange?.();
  };
  const send = async (r: LaterRow) => {
    const text = (edit[r.id] ?? r.draft ?? '').trim();
    if (!text) return;
    if (!window.confirm(`এই মেসেজটা পাঠাবো?\n\n${text}`)) return;
    setBusy(r.id);
    const { data } = await supabase.functions.invoke('later-send', { body: { id: r.id, text } });
    setBusy('');
    const d = (data || {}) as { ok?: boolean; message?: string };
    setNote((n) => ({ ...n, [r.id]: d.ok ? '✓ পাঠানো হয়েছে' : FAIL[d.message || ''] || 'পাঠানো যায়নি, একটু পরে আবার চেষ্টা করুন।' }));
    if (d.ok) { load(); onChange?.(); }
  };

  return (
    <div className="space-y-2" data-testid="later-list">
      <p className="border border-violet-500/40 bg-violet-500/10 p-2.5 text-[12px] text-violet-200">যারা চ্যাটে "পরে নেব" বলেছে, ROSE এখানে রেখে দেয়: কী পছন্দ করেছিল, কেন থেমেছে। ROSE মেসেজ লিখে রাখে, আপনি SEND চাপলে তবেই যায়। সেই নম্বর থেকে অর্ডার এলে নিজেই সরে যায়।</p>
      {rows.length === 0 && <p className="border border-white/[0.08] bg-[#11151E] p-4 text-[12.5px] text-slate-400">No one here yet.</p>}
      {rows.map((r) => {
        const [rl, rc] = REASON[r.reason] || REASON.other;
        const text = edit[r.id] ?? r.draft ?? '';
        const who = r.customer_name || (r.source === 'web' ? 'Website visitor' : 'Messenger customer');
        const canSend = !readOnly && (r.source === 'web' || Date.now() - new Date(r.last_customer_at).getTime() < 24 * 3600000);
        return (
          <div key={r.id} className="border border-white/[0.08] bg-[#11151E] p-3" style={{ borderLeft: `3px solid ${r.status === 'sent' ? '#64748b' : '#8b5cf6'}` }}>
            <div className="flex items-center gap-2">
              <b className="min-w-0 flex-1 truncate text-[13.5px] text-white">{who}{r.phone ? ` · ${mask(r.phone)}` : ''}</b>
              <span className="shrink-0 text-[11px] text-slate-400">{r.source === 'web' ? 'Website chat' : 'Messenger'} · {ago(r.last_customer_at)}</span>
            </div>
            {r.product_name && <p className="text-[12px] text-slate-300">{r.product_name}{r.opt ? ` · ${r.opt}` : ''}{r.price ? ` · ${r.price} Tk` : ''}</p>}
            <div className="my-1 flex flex-wrap gap-1.5">
              <span className={`px-1.5 text-[10.5px] font-bold ${rc}`}>{rl}</span>
              {r.remind_at && <span className="bg-indigo-950 px-1.5 text-[10.5px] font-bold text-indigo-300">REMIND · {new Date(r.remind_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase()}</span>}
              {r.status === 'sent' && <span className="bg-slate-800 px-1.5 text-[10.5px] font-bold text-slate-300">SENT</span>}
            </div>
            {r.quote && <p className="text-[11.5px] text-slate-400">বলেছে: "{r.quote}"</p>}
            {!readOnly && r.status === 'open' && (
              <textarea value={text} onChange={(e) => setEdit((x) => ({ ...x, [r.id]: e.target.value }))} rows={3}
                className="mt-1.5 w-full resize-none border border-dashed border-white/15 bg-[#0B0E14] p-2 text-[12px] text-slate-200" aria-label="Message" />
            )}
            {!r.phone && r.source === 'web' && <p className="text-[11px] text-slate-500">নম্বর দেয়নি · আবার চ্যাটে এলে ROSE মনে করিয়ে দেবে</p>}
            {note[r.id] && <p className="text-[11.5px] font-bold text-amber-300">{note[r.id]}</p>}
            {!readOnly && (
              <div className="mt-2 flex gap-1.5">
                {r.status === 'open' && canSend && (
                  <button type="button" disabled={busy === r.id} onClick={() => void send(r)} className="flex-1 bg-indigo-600 py-1.5 text-[11.5px] font-extrabold text-white">{busy === r.id ? '…' : 'SEND'}</button>
                )}
                {r.phone && (
                  <a href={`https://wa.me/88${r.phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="flex-1 bg-[#25d366] py-1.5 text-center text-[11.5px] font-extrabold text-white">WhatsApp</a>
                )}
                <button type="button" onClick={() => void done(r)} className="border border-white/15 px-3 text-[11px] font-bold text-slate-300">DONE</button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
