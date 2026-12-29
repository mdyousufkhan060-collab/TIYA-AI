/**
 * 🔒 Dec 29 2026 21:10 (owner OK 20:53, Mira-Check-Mockup.png): main admin › Team › E · MIRA CHECK. The last 7 days of our own Messenger read by plain rules
 * (database function mira_check, main admins only, no AI, no cost): how many answers, what was wrong and why, who went silent, who waits for a person.
 * Everything stands open, nothing to tap. Customers' words are shown as plain text. Own file.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Row = { tag: 'LOST' | 'WRONG' | 'NO ANSWER' | 'WAITING'; name: string | null; ask: string; reply: string; bad: string | null; understood: string | null; at: string; next: string };
type Data = { answers: number; good: number; wrong: number; lost: number; waiting: number; why: Array<{ k: string; n: number; gone: number }>; list: Row[] };
const bn = (s: string | number) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const when = (s: string) => { const d = new Date(s); return `${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })} · ${d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true })}`; };
const WHY: Record<string, [string, string]> = {
  price: ['মাসের দাম বলেনি', 'দাম জিজ্ঞেস করলে মাসের দাম বাদ পড়ে।'],
  wrongread: ['কথাটা ভুল বুঝেছে', 'অর্ডার না আসার দুঃখকে প্রশ্ন ভেবেছে।'],
  notclear: ['কাস্টমার বোঝেনি', 'উত্তর পড়ে কাস্টমার বলেছে বোঝেনি বা মেলেনি।'],
  video: ['ভিডিও দেয়নি', 'কিভাবে বা দেখিয়ে দিতে বললে ভিডিও যায়নি।'],
  twice: ['একই কথা দুইবার', 'একই উত্তর আবার গেছে।'],
  slow: ['দেরিতে উত্তর', 'উত্তর যেতে দেড় মিনিটের বেশি লেগেছে।'],
  noanswer: ['উত্তরই যায়নি', 'কাস্টমার লিখেছে, কিন্তু কোনো উত্তর যায়নি।'],
};
const NEXT: Record<string, string> = { silent: 'আর লেখেনি', open: 'এখনও কিছু লেখেনি', person: 'আপনার উত্তরের অপেক্ষায়' };
const COLOR: Record<Row['tag'], string> = { LOST: 'text-rose-600 dark:text-rose-400', WRONG: 'text-rose-600 dark:text-rose-400', 'NO ANSWER': 'text-rose-600 dark:text-rose-400', WAITING: 'text-amber-700 dark:text-amber-400' };
const line = 'border-[#E3E3E8] dark:border-[#2A2A2F]', sub = 'text-slate-500 dark:text-slate-400', B = "font-['Hind_Siliguri']";

export const MiraCheck: React.FC = () => {
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('mira_check', { p_days: 7 });
    if (error || !data) { setErr('Could not load. Open the page again.'); return; }
    setErr(''); setD(data as Data);
  }, []);
  useEffect(() => { void load(); }, [load]);
  if (err) return <p className="px-3.5 py-4 text-[12.5px] font-bold text-rose-600 dark:text-rose-400">{err}</p>;
  if (!d) return <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-slate-400" /></div>;
  const tiles: Array<[string, number, string]> = [['ANSWERS', d.answers, 'text-slate-900 dark:text-slate-100'], ['GOOD', d.good, 'text-emerald-700 dark:text-emerald-400'], ['WRONG', d.wrong, 'text-rose-600 dark:text-rose-400'], ['LOST', d.lost, 'text-amber-700 dark:text-amber-400']];
  const max = Math.max(1, ...d.why.map((w) => w.n)), top = d.why[0];
  return (
    <div className="p-3.5 text-slate-900 dark:text-slate-100" data-testid="mira-check">
      <div className={`grid grid-cols-4 border ${line}`}>
        {tiles.map(([l, n, c], i) => <div key={l} className={`px-2.5 py-2 ${i ? `border-l ${line}` : ''}`}><p className={`text-[11px] ${sub}`}>{l}</p><b className={`${B} text-[23px] leading-tight ${c}`}>{bn(n)}</b></div>)}
      </div>
      <div className="mt-4 grid gap-5 lg:grid-cols-[300px_1fr]">
        <div>
          <p className={`mb-1.5 text-[12px] font-bold ${sub}`}>WHY WRONG · 7 DAYS</p>
          {!d.why.length && <p className={`${B} text-[14px]`}>গত ৭ দিনে নিয়মে ধরা পড়ার মতো কোনো ভুল নেই।</p>}
          {d.why.map((w) => (
            <div key={w.k} className={`${B} grid grid-cols-[128px_1fr_28px] items-center gap-2 py-1 text-[14px]`}>
              <span>{WHY[w.k]?.[0] || w.k}</span><span className="h-2 bg-slate-100 dark:bg-[#2A2A2F]"><span className="block h-full bg-rose-600 dark:bg-rose-400" style={{ width: `${Math.max(4, (w.n / max) * 100)}%` }} /></span><b className="text-right">{bn(w.n)}</b>
            </div>
          ))}
          {top && <><p className={`mb-1.5 mt-4 text-[12px] font-bold ${sub}`}>BIGGEST PROBLEM NOW</p>
            <p className={`${B} border-l-[3px] border-rose-600 bg-slate-50 px-3 py-2 text-[14.5px] font-semibold dark:border-rose-400 dark:bg-[#141416]`}>{WHY[top.k]?.[1] || top.k} {bn(top.n)} বার হয়েছে{top.gone ? `, এর পরে ${bn(top.gone)} জায়গায় কাস্টমার আর লেখেনি` : ''}।</p></>}
          <p className={`${B} mt-3 text-[12.5px] ${sub}`}>LOST মানে দাম জেনে ১ দিনের বেশি চুপ, নম্বরও দেয়নি। হিসাবটা নিয়ম দিয়ে করা, AI লাগে না।</p>
        </div>
        <div>
          <p className={`mb-1.5 text-[12px] font-bold ${sub}`}>CHATS TO LOOK AT</p>
          {!d.list.length && <p className={`${B} text-[14px]`}>দেখার মতো কোনো চ্যাট নেই।</p>}
          {d.list.map((r, i) => (
            <div key={`${r.at}-${i}`} className={`${B} border border-b-0 px-3 py-2.5 last:border-b ${line}`}>
              <div className="flex items-baseline gap-2"><b className={`text-[12px] ${COLOR[r.tag]}`}>{r.tag}</b><span className="truncate text-[13px]">{r.name || ''}</span><span className={`ml-auto shrink-0 text-[12px] ${sub}`}>{bn(when(r.at))}</span></div>
              <p className="break-words text-[15.5px] font-bold leading-snug">{r.ask}</p>
              {r.reply && <p className={`break-words text-[13.5px] ${sub}`}><b className="text-slate-900 dark:text-slate-100">MIRA</b> {r.reply}</p>}
              <dl className="mt-1.5 grid grid-cols-[96px_1fr] gap-x-2 text-[13.5px] [&_dt]:pt-0.5 [&_dt]:text-[11px]">
                {r.understood && <><dt className={sub}>UNDERSTOOD</dt><dd>{r.understood}</dd></>}
                {r.bad && <><dt className={sub}>CHECK</dt><dd>{WHY[r.bad]?.[0] || r.bad}</dd></>}
                <dt className={sub}>AFTER THAT</dt><dd className="break-words">{NEXT[r.next] || r.next}</dd>
              </dl>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default MiraCheck;
