/**
 * 🔒 Dec 29 2026 (owner 22:14): main admin › Team › E · MIRA CHECK, on top. People who gave their phone number in our Messenger, each with a WHATSAPP button:
 * it opens that person's WhatsApp with the words already written, HE presses send. Nothing is ever sent by itself (LOCKED). Own file.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Check, Phone, Undo2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export type Num = { id: string; name: string | null; num: string; at: string; said: string | null; wa_at: string | null; wa_last: string | null; opened: string | null; done: string | null };
const bn = (s: string | number) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const when = (s: string) => { const d = new Date(s); return `${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })} · ${d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true })}`; };
const TEXT = 'আসসালামু আলাইকুম, আমি MY ROSE BD থেকে বলছি। আপনি Messenger-এ আমাদের আপনার নম্বরটা দিয়েছিলেন।\n\nএখানে 🎤 মাইক চেপে ধরে একটা ভয়েস দিয়ে রাখুন: আপনার নাম, কী বিক্রি করেন আর কী সাহায্য দরকার। আমরা শুনে আপনার সাথে যোগাযোগ করব।';
/** he already wrote to us on WhatsApp → only open the chat, else the words are written */
export const waLink = (r: Num) => `https://wa.me/88${r.num}${r.wa_at ? '' : `?text=${encodeURIComponent(TEXT)}`}`;
const line = 'border-[#E3E3E8] dark:border-[#2A2A2F]', sub = 'text-slate-500 dark:text-slate-400', B = "font-['Hind_Siliguri']";
const btn = `flex h-10 items-center justify-center gap-1.5 border px-3 text-[12.5px] font-bold ${line}`;

export const MiraNumbers: React.FC = () => {
  const [list, setList] = useState<Num[] | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('mira_numbers', { p_days: 30 });
    if (error || !Array.isArray(data)) { setErr('Could not load the numbers. Open the page again.'); return; }
    setErr(''); setList(data as Num[]);
  }, []);
  useEffect(() => { void load(); }, [load]);
  const mark = async (id: string, what: 'opened' | 'done' | 'undo') => {
    const now = new Date().toISOString();
    setList((l) => (l || []).map((r) => (r.id !== id ? r : { ...r, opened: what === 'opened' ? now : r.opened, done: what === 'done' ? now : what === 'undo' ? null : r.done })));
    const { data, error } = await supabase.rpc('mira_number_mark', { p_id: id, p_what: what });
    if (error || !data) { setErr('Not saved. Try again.'); void load(); }
  };
  if (err && !list) return <p className="px-3.5 pt-4 text-[12.5px] font-bold text-rose-600 dark:text-rose-400">{err}</p>;
  if (!list) return null;
  const left = list.filter((r) => !r.done).length;
  return (
    <div className="px-3.5 pt-3.5 text-slate-900 dark:text-slate-100" data-testid="mira-numbers">
      <p className={`mb-1.5 text-[12px] font-bold ${sub}`}>GAVE THEIR NUMBER · {bn(left)} LEFT</p>
      {err && <p className="mb-1.5 text-[12.5px] font-bold text-rose-600 dark:text-rose-400">{err}</p>}
      {!list.length && <p className={`${B} text-[14px]`}>গত ৩০ দিনে কেউ নম্বর দেয়নি।</p>}
      <div className="grid gap-2 lg:grid-cols-2">
        {list.map((r) => (
          <div key={r.id} className={`${B} flex flex-col border px-3 py-2.5 ${line} ${r.done ? 'opacity-60' : ''}`}>
            <div className="flex items-baseline gap-2"><b className="truncate text-[15.5px]">{r.name || 'Customer'}</b><span className={`ml-auto shrink-0 text-[12px] ${sub}`}>{bn(when(r.at))}</span></div>
            <p className="text-[15px] font-semibold tracking-wide">{bn(r.num)}</p>
            {r.said && <p className={`break-words text-[13.5px] ${sub}`}>{r.said}</p>}
            {r.wa_at && <p className="mt-1 break-words text-[13.5px] text-emerald-700 dark:text-emerald-400"><b>WROTE ON WHATSAPP</b> {bn(when(r.wa_at))} · {r.wa_last}</p>}
            {r.opened && !r.done && <p className="mt-1 text-[13px] text-amber-700 dark:text-amber-400"><b>OPENED</b> {bn(when(r.opened))}</p>}
            <div className="mt-auto grid grid-cols-[1fr_auto_auto] gap-2 pt-2.5 font-sans">
              <a href={waLink(r)} target="_blank" rel="noopener noreferrer" onClick={() => void mark(r.id, 'opened')} className={`${btn} bg-white dark:bg-[#141416]`}><img src="/brand/social/whatsapp.png" alt="" className="h-5 w-5" />WHATSAPP</a>
              <a href={`tel:+88${r.num}`} aria-label={`Call ${r.name || r.num}`} className={btn}><Phone className="h-4 w-4" />CALL</a>
              <button type="button" onClick={() => void mark(r.id, r.done ? 'undo' : 'done')} className={btn}>{r.done ? <><Undo2 className="h-4 w-4" />UNDO</> : <><Check className="h-4 w-4" />DONE</>}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default MiraNumbers;
