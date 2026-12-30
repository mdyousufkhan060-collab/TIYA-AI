/**
 * 🔒 INBOX · MIRA LEARNED (owner MD YOUSUF KHAN OK, Dec 30 2026 16:02, mockup MIRA-Learned-Design.png). What MIRA keeps from the shop owner's own answers in the website chat
 * (supabase/functions/_shared/ownerTaught.ts); wrong → DELETE, she forgets it at once. Own file; AdminInboxHub (the one INBOX of every shop) only places it.
 * Only the shop's owner and people with the chat right get anything (shop_taught_list / shop_taught_drop check it).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export type Taught = { id: string; product: string | null; question: string | null; line: string; at: string };

export function useTaught(storeIds: string[]) {
  const [rows, setRows] = useState<Taught[]>([]);
  const key = storeIds.join(',');
  const load = useCallback(async () => {
    if (!key) { setRows([]); return; }
    const all = await Promise.all(key.split(',').map((s) => supabase.rpc('shop_taught_list', { p_store: s }).then(({ data }) => (Array.isArray(data) ? (data as Taught[]) : []))));
    setRows(all.flat());
  }, [key]);
  useEffect(() => { void load(); }, [load]);
  return { rows, load };
}

export const MiraLearned: React.FC<{ rows: Taught[]; onDone: () => void }> = ({ rows, onDone }) => {
  const [busy, setBusy] = useState('');
  const [bad, setBad] = useState(false);
  const line = 'border-slate-200 dark:border-white/10', sub = 'text-slate-500 dark:text-slate-400';
  const drop = async (id: string) => {
    if (!window.confirm('MIRA এটা আর বলবে না। মুছে দেব?')) return;
    setBusy(id); setBad(false);
    const { data, error } = await supabase.rpc('shop_taught_drop', { p_id: id });
    setBusy('');
    if (error || data !== true) setBad(true); else onDone();
  };
  return (
    <div className={`border ${line} bg-white text-slate-900 dark:bg-[#0b0f17] dark:text-slate-100`} data-testid="mira-learned">
      <p className={`px-3 py-3 font-['Hind_Siliguri'] text-[13px] leading-relaxed ${sub}`}>আপনি চ্যাটে যে উত্তর দিয়েছেন, MIRA এখান থেকে পরের কাস্টমারকে বলে। ভুল হলে DELETE চাপুন।</p>
      {bad && <p className="px-3 pb-2 text-[12px] font-bold text-red-600 dark:text-red-400">Could not delete. Try again.</p>}
      {!rows.length && <p className={`border-t px-3 py-4 font-['Hind_Siliguri'] text-[13px] ${line} ${sub}`}>এখনো কিছু শেখেনি। MIRA না জানলে আপনাকে জিজ্ঞেস করবে, আপনি উত্তর দিলে এখানে দেখাবে।</p>}
      {rows.map((r) => (
        <div key={r.id} className={`flex items-start gap-3 border-t px-3 py-3 ${line}`}>
          <span className="min-w-0 flex-1 font-['Hind_Siliguri']">
            <span className={`block text-[12px] ${sub}`}>{r.product || 'পুরো দোকান'}</span>
            <span className="block break-words text-[14.5px] leading-relaxed">{r.line}</span>
          </span>
          <button type="button" disabled={busy === r.id} onClick={() => void drop(r.id)} data-testid="mira-learned-delete" className="shrink-0 border border-rose-600 px-3 py-2 text-[12px] font-extrabold text-rose-600 disabled:opacity-50 dark:border-rose-400 dark:text-rose-400">DELETE</button>
        </div>
      ))}
    </div>
  );
};

/** the same list for a shop that has no Business Profile yet (its chats are in LIVE CHAT) */
export const ShopLearned: React.FC<{ ownerId?: string }> = ({ ownerId }) => {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => { if (ownerId) void supabase.from('stores').select('id').eq('owner_id', ownerId).limit(5).then(({ data }) => setIds(((data as Array<{ id: string }>) || []).map((x) => x.id))); }, [ownerId]);
  const { rows, load } = useTaught(ids);
  if (!ids.length) return null;
  return <section><h3 className="mb-1.5 text-[13.5px] font-extrabold text-slate-900 dark:text-slate-100">MIRA LEARNED · {rows.length}</h3><MiraLearned rows={rows} onDone={() => void load()} /></section>;
};
