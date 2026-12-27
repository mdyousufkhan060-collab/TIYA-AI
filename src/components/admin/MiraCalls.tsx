/**
 * 🔒 Dec 27 2026 14:24 (owner OK, MIRA-call-mockup.png): INBOX › CALLS. Every call from myrosebd.com/call: who, what they sell, what they want, how long,
 * the number with CALL and WhatsApp, and the whole talk in writing. "CALL BACK" = a number was given; tap DONE when he has phoned them.
 * Only admins can read the table (RLS); the words of a stranger are shown as plain text. No voice is kept. Own file; AdminInboxHub shows it.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Phone } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { BrandLogo } from '../brand/BrandLogo';

type Call = { id: string; started_at: string; ended_at: string | null; seconds: number; name: string | null; phone: string | null; sells: string | null; wants: string | null; asked: string | null; talk: Array<{ m: boolean; t: string }>; status: 'new' | 'call' | 'done' };
const bn = (s: string | number) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const at = (s: string) => { const d = new Date(s); const t = d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }); return d.toDateString() === new Date().toDateString() ? t : `${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })} · ${t}`; };
const long = (s: number) => (s < 60 ? `${bn(s)} সেকেন্ড` : `${bn(Math.round(s / 60))} মিনিট`);

export async function newMiraCalls(): Promise<number> {
  const { count } = await supabase.from('mira_calls').select('id', { count: 'exact', head: true }).eq('status', 'call');
  return count || 0;
}

export const MiraCalls: React.FC = () => {
  const [list, setList] = useState<Call[] | null>(null);
  const [open, setOpen] = useState('');
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await supabase.from('mira_calls').select('id,started_at,ended_at,seconds,name,phone,sells,wants,asked,talk,status').order('started_at', { ascending: false }).limit(200);
    setErr(error ? 'Could not load the calls. Try again.' : '');
    setList(((data as Call[]) || []).filter((c) => c.phone || (c.talk || []).length > 0));
  }, []);
  useEffect(() => { void load(); const t = window.setInterval(() => { if (document.visibilityState === 'visible') void load(); }, 30000); return () => window.clearInterval(t); }, [load]);
  const mark = async (c: Call, status: Call['status']) => {
    const { error } = await supabase.from('mira_calls').update({ status }).eq('id', c.id);
    if (error) setErr('Could not save. Try again.'); else setList((l) => (l || []).map((x) => (x.id === c.id ? { ...x, status } : x)));
  };
  const line = 'border-slate-200 dark:border-white/10', sub = 'text-slate-500 dark:text-slate-400';
  const btn = `inline-flex items-center gap-1.5 border px-3 py-1.5 text-[12px] font-extrabold`;
  if (!list) return <div className="grid h-24 place-items-center"><Loader2 className="h-5 w-5 animate-spin text-teal-500" /></div>;
  const today = list.filter((c) => new Date(c.started_at).toDateString() === new Date().toDateString()).length;
  return (
    <div className={`border ${line} bg-white text-slate-900 dark:bg-[#0b0f17] dark:text-slate-100`} data-testid="mira-calls">
      <div className={`flex items-center gap-2 border-b px-3 py-2.5 ${line}`}><b className="text-[13.5px]">CALLS · MIRA</b><span className={`ml-auto font-['Hind_Siliguri'] text-[13px] ${sub}`}>আজ {bn(today)}টা কল</span></div>
      {err && <p className="px-3 py-2 text-[12.5px] font-bold text-red-600 dark:text-red-400">{err}</p>}
      {!list.length && !err && <p className={`p-3 font-['Hind_Siliguri'] text-[13.5px] ${sub}`}>এখনো কোনো কল আসেনি। কল আসে myrosebd.com/call থেকে।</p>}
      {list.map((c) => {
        const first = (c.talk || []).find((x) => !x.m)?.t || '';
        const title = [c.name, c.sells && `${c.sells}`].filter(Boolean).join(', ') || first.slice(0, 80) || 'কথা হয়নি';
        const on = open === c.id;
        return (
          <div key={c.id} className={`border-b last:border-b-0 ${line} ${on ? 'bg-teal-50 dark:bg-teal-500/10' : ''}`}>
            <button type="button" onClick={() => setOpen(on ? '' : c.id)} aria-expanded={on} className="flex w-full items-start gap-3 px-3 py-3 text-left">
              <span className={`w-[74px] shrink-0 pt-0.5 text-[12px] font-bold ${sub}`}>{at(c.started_at)}</span>
              <span className="min-w-0 flex-1 font-['Hind_Siliguri']"><b className="block text-[15px] leading-snug">{title}</b>{c.wants && <span className={`block text-[13.5px] ${sub}`}>{c.wants}</span>}</span>
              <span className={`shrink-0 border px-2 py-0.5 text-[10.5px] font-extrabold ${c.status === 'call' ? 'border-orange-600 text-orange-700 dark:border-orange-400 dark:text-orange-300' : 'border-green-600 text-green-700 dark:border-green-400 dark:text-green-300'}`}>{c.status === 'call' ? 'CALL BACK' : c.status === 'done' ? 'DONE' : 'TALKED'}</span>
            </button>
            {on && (
              <div className="space-y-2.5 px-3 pb-3 font-['Hind_Siliguri'] text-[14px] sm:pl-[98px]">
                <p><span className={sub}>কতক্ষণ:</span> {long(c.seconds)}{c.phone && <> &nbsp; <span className={sub}>নম্বর:</span> <b className="font-sans">{c.phone}</b></>}</p>
                {c.asked && <p><span className={sub}>কী জিজ্ঞেস করেছেন:</span> {c.asked}</p>}
                {c.phone && <div className="flex flex-wrap gap-2 font-sans">
                  <a href={`tel:${c.phone}`} className={`${btn} border-green-600 text-green-700 dark:text-green-400`}><Phone className="h-3.5 w-3.5" />CALL</a>
                  <a href={`https://wa.me/88${c.phone}`} target="_blank" rel="noopener noreferrer" className={`${btn} border-green-600 text-green-700 dark:text-green-400`}><BrandLogo k="whatsapp" size={15} />WhatsApp</a>
                  <button type="button" onClick={() => void mark(c, c.status === 'done' ? 'call' : 'done')} className={`${btn} ${line}`}>{c.status === 'done' ? 'NOT DONE' : 'DONE'}</button>
                </div>}
                <div className={`max-h-[360px] space-y-1.5 overflow-y-auto border-t pt-2.5 ${line}`}>
                  {(c.talk || []).map((x, i) => <p key={i} className="break-words"><b className={x.m ? 'text-teal-700 dark:text-teal-300' : sub}>{x.m ? 'MIRA' : 'কাস্টমার'}:</b> {x.t}</p>)}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
