/** 🔒 Dec 12 2026 (owner OK, mockup ④): MY EXPENSES — say or type it, saved; today and month totals by kind. Own file. Logic: lib/expenseTalk.ts */
import React, { useEffect, useState } from 'react';
import { SettingsShell } from '../settings/SettingsShell';
import { supabase } from '../../lib/supabase';
import { expenseAnswer, expenseTotals } from '../../lib/expenseTalk';
import { btn, card, dayName, input, Label, Note, tk } from './ui';

type E = { id: string; amount: number; note: string; category: string; spent_at: string };

export const ExpensesPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [list, setList] = useState<E[]>([]);
  const [tot, setTot] = useState<{ today: number; month: number; byCat: Record<string, number> } | null>(null);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const load = async () => {
    const { data } = await supabase.from('user_expenses').select('id,amount,note,category,spent_at').order('spent_at', { ascending: false }).limit(40);
    setList((data as E[]) || []); setTot(await expenseTotals());
  };
  useEffect(() => { void load(); }, []);
  const add = async () => {
    const t = text.trim(); if (!t) return;
    const said = await expenseAnswer(/খরচ|দিলাম|কিনলাম/.test(t) ? t : `${t} খরচ`);
    setMsg(said || 'টাকার অঙ্কটা লিখুন, যেমন: বাজার ২০০'); if (said) { setText(''); void load(); }
  };
  const del = async (id: string) => { await supabase.from('user_expenses').delete().eq('id', id); void load(); };
  const max = tot ? Math.max(1, ...Object.values(tot.byCat)) : 1;
  return (
    <SettingsShell title="MY EXPENSES" onBack={onBack}>
      <div className="space-y-2 pb-6">
        <Note>মুখে বললেই হবে: “রোজ, আজ বাজারে ২০০ টাকা খরচ হলো”, “এই মাসে কত খরচ হলো?” — শুধু আপনি দেখতে পান।</Note>
        <div className="grid grid-cols-2 gap-2">
          <div className={card}><Label>TODAY</Label><p className="text-[20px] font-black text-slate-900">{tk(tot?.today || 0)}</p></div>
          <div className={card}><Label>THIS MONTH</Label><p className="text-[20px] font-black text-slate-900">{tk(tot?.month || 0)}</p></div>
        </div>
        <div className={card}>
          <div className="flex gap-2">
            <input className={input} placeholder="যেমন: বাজার ২০০ / রিকশা ৫০" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void add(); }} />
            <button type="button" onClick={() => void add()} className={`${btn} shrink-0 bg-violet-600 text-white`}>ADD</button>
          </div>
          {msg && <p className="mt-2 text-[12.5px] text-violet-700">{msg}</p>}
        </div>
        {tot && Object.keys(tot.byCat).length > 0 && (
          <div className={card}>
            <Label>BY KIND · THIS MONTH</Label>
            {Object.entries(tot.byCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
              <div key={k} className="mt-1.5"><div className="flex justify-between text-[12.5px] text-slate-700"><span>{k}</span><b>{tk(v)}</b></div>
                <div className="mt-0.5 h-1.5 rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-violet-500" style={{ width: `${(v / max) * 100}%` }} /></div></div>
            ))}
          </div>
        )}
        <div className={card}>
          <Label>LATEST</Label>
          {!list.length ? <p className="mt-2 text-[12.5px] text-slate-500">এখনো কিছু লেখা হয়নি।</p> : list.map((e) => (
            <div key={e.id} className="flex items-center gap-2 border-b border-slate-100 py-2 last:border-0">
              <span className="min-w-0 flex-1"><b className="block truncate text-[13px] text-slate-900">{e.note || e.category}</b><span className="text-[11.5px] text-slate-500">{e.category} · {dayName(e.spent_at)}</span></span>
              <b className="text-[13.5px] text-slate-900">{tk(Number(e.amount))}</b>
              <button type="button" aria-label="Delete" onClick={() => void del(e.id)} className="rounded-lg px-2 py-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600">✕</button>
            </div>
          ))}
        </div>
      </div>
    </SettingsShell>
  );
};
export default ExpensesPage;
