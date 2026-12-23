/**
 * Dec 23 2026 (owner MD YOUSUF KHAN OK, rose-pc-5-powers-mockup · power 3): ROSE · THINKING (LIVE) on the PC home.
 * While ROSE is doing a PC job, a small panel at the top-right of the home shows the job's steps live
 * (✓ done · ⏳ working · ✕ failed, plain Bangla — the same names as LIVE WORK › THIS JOB) with ■ STOP.
 * Nothing shows when no job ran in the last 2 minutes. Reads only the owner's own pc_commands (RLS), every 3 s while
 * the page is visible. Own file; NeonPcHome.tsx places it with one line.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Cmd = { id: string; type: string; status: string; result_text: string | null; created_at: string };

const NAME: Record<string, string> = {
  open_app: 'অ্যাপ খুলছি', focus_app: 'অ্যাপ সামনে আনছি', window: 'উইন্ডো ঠিক করছি', open_url: 'লিংক খুলছি', navigate: 'পাতা খুলছি',
  type_into: 'লিখছি', type_text: 'লিখছি', key: 'কী চাপছি', click: 'ক্লিক', click_xy: 'দেখে চাপছি', scroll: 'স্ক্রল',
  read_screen: 'স্ক্রিন পড়ছি', peek: 'স্ক্রিন দেখছি', screenshot: 'স্ক্রিনশট', set_clipboard: 'কপি', get_clipboard: 'কপি পড়ছি',
  volume: 'আওয়াজ', media: 'গান/ভিডিও', open_folder: 'ফোল্ডার খুলছি', open_path: 'ফাইল খুলছি', find_folder: 'ফোল্ডার খুঁজছি',
  list_folder: 'ফাইল দেখছি', make_folder: 'ফোল্ডার বানাচ্ছি', write_file: 'ফাইল লিখছি', print_file: 'প্রিন্ট', install_app: 'অ্যাপ বসাচ্ছি',
};
const nameOf = (t: string) => NAME[t] || (t.startsWith('py.') ? NAME[t.slice(3)] || 'কাজ করছি' : 'কাজ করছি');

export const PcThinking: React.FC<{ light?: boolean }> = ({ light }) => {
  const [cmds, setCmds] = useState<Cmd[]>([]);
  useEffect(() => {
    let stop = false;
    const load = async () => {
      if (stop || document.hidden) return;
      const { data } = await supabase.from('pc_commands').select('id,type,status,result_text,created_at').order('created_at', { ascending: false }).limit(12);
      if (!stop) setCmds((data as Cmd[]) || []);
    };
    void load();
    const iv = window.setInterval(() => void load(), 3000);
    return () => { stop = true; window.clearInterval(iv); };
  }, []);

  const job: Cmd[] = [];
  for (let i = 0; i < cmds.length; i++) {
    if (i > 0 && new Date(cmds[i - 1].created_at).getTime() - new Date(cmds[i].created_at).getTime() > 120000) break;
    job.push(cmds[i]);
  }
  if (!job.length || Date.now() - new Date(job[0].created_at).getTime() > 120000) return null;
  const steps = job.slice(0, 6).reverse();
  const busy = steps.some((c) => c.status !== 'done' && c.status !== 'failed' && c.status !== 'expired');
  const bg = light ? '#ffffff' : '#05070b', ink = light ? '#111' : '#e6edf3', line = light ? '#e5e7eb' : '#1f2937';
  return (
    <div data-testid="pc-thinking" className="absolute right-3 top-3 z-20 w-[300px] p-3" style={{ background: bg, color: ink, border: `1px solid ${line}`, boxShadow: '0 8px 24px rgba(0,0,0,.25)' }}>
      <p className="mb-2 text-[11px] font-extrabold tracking-[0.18em]" style={{ color: '#38bdf8' }}>ROSE · THINKING (LIVE)</p>
      {steps.map((c) => {
        const ok = c.status === 'done', bad = c.status === 'failed' || c.status === 'expired';
        return (
          <div key={c.id} className="flex items-center gap-2 py-1 text-[13px]" style={{ borderBottom: `1px solid ${line}` }}>
            <span className="w-4 shrink-0 text-center font-bold" style={{ color: ok ? '#22c55e' : bad ? '#ef4444' : '#facc15' }}>{ok ? '✓' : bad ? '✕' : '⏳'}</span>
            <span className="shrink-0">{nameOf(c.type)}</span>
            {c.result_text && <span className="min-w-0 truncate" style={{ color: '#94a3b8' }}>· {c.result_text}</span>}
          </div>
        );
      })}
      {busy && (
        <button type="button" onClick={() => window.dispatchEvent(new Event('rose-pc-stop'))} className="mt-2 w-full py-1.5 text-[12px] font-extrabold" style={{ border: '1px solid #ef4444', color: '#ef4444', background: 'transparent' }}>■ STOP</button>
      )}
    </div>
  );
};
