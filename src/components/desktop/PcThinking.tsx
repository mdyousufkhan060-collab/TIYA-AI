/**
 * Dec 23 2026 (owner MD YOUSUF KHAN OK, rose-pc-5-powers-mockup · power 3): ROSE · THINKING (LIVE) on the PC home.
 * While ROSE is doing a PC job, a small panel at the top-right of the home shows the job's steps live
 * (✓ done · ● working · ✕ failed, plain Bangla). 🔒 Dec 27 2026: drawn as the WORKING NOW card (components/WorkNowCard.tsx).
 * Nothing shows when no job ran in the last 2 minutes. Reads only the owner's own pc_commands (RLS), every 3 s while
 * the page is visible. Own file; NeonPcHome.tsx places it with one line.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { WorkNowView } from '../WorkNowCard';
import { useWorkNow, workFromRows } from '../../lib/workNow';

type Cmd = { id: string; type: string; status: string; result_text: string | null; created_at: string };

export const PcThinking: React.FC<{ light?: boolean }> = ({ light }) => {
  const mine = useWorkNow();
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
  // 🔒 Dec 27 2026 (owner OK, ROSE-working-now-mockup): the same WORKING NOW card everywhere. A job given on this PC is shown in ROSE's chat on
  // the right, so here only the jobs ordered from the phone (no STOP: that job runs on the phone and is stopped there).
  const w = mine ? null : workFromRows(job);
  return w ? <div data-testid="pc-thinking" className="absolute right-3 top-3 z-20 w-[300px]" style={{ boxShadow: '0 8px 24px rgba(0,0,0,.25)' }}><WorkNowView work={w} light={Boolean(light)} noStop /></div> : null;
};
