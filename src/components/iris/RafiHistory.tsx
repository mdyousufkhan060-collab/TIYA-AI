/**
 * 🔒 Dec 22 2026 (owner OK on RAFI-stage-demo): the LEFT side of RAFI's page — what RAFI gave before: upgrades he said
 * YES / LATER / NO to, and the earlier days' reports. Faded, so it reads as the past. Owner only (inside IrisStage).
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Up = { id: string; agent: string; title: string; status: string; decided_at: string | null; created_at: string };
type Rep = { created_at: string; summary: string };
const bnDate = (s: string) => new Date(s).toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', timeZone: 'Asia/Dhaka' });

export const RafiHistory: React.FC = () => {
  const [ups, setUps] = useState<Up[]>([]);
  const [reps, setReps] = useState<Rep[]>([]);
  useEffect(() => {
    void supabase.from('agent_upgrades').select('id,agent,title,status,decided_at,created_at').in('status', ['yes', 'later', 'no', 'undone'])
      .order('created_at', { ascending: false }).limit(30).then(({ data }) => setUps((data as Up[]) || []));
    void supabase.from('iris_reports').select('created_at,summary').order('created_at', { ascending: false }).range(1, 8)
      .then(({ data }) => setReps((data as Rep[]) || []));
  }, []);
  const sec = (t: string, list: Up[]) => (
    <div className="mb-3">
      <p className="mb-1.5 text-[10.5px] font-bold tracking-[0.16em] text-[#F87171]">{t} · {list.length}</p>
      {list.length ? list.map((u) => (
        <p key={u.id} className="mb-1 border-l-2 border-[#444] bg-[#111] px-2 py-1.5 text-[12px] text-[#a3a3a3]"><b className="text-[#d4d4d4]">{u.agent.toUpperCase()}</b> · {u.title}</p>
      )) : <p className="text-[11.5px] text-[#666]">— নেই</p>}
    </div>
  );
  return (
    <div data-testid="rafi-history">
      <p className="mb-3 text-[12px] font-bold tracking-[0.25em] text-[#ef4444]">RAFI · আগে যা দিয়েছে</p>
      {sec('✓ YES দেওয়া হয়েছে', ups.filter((u) => u.status === 'yes'))}
      {sec('⏸ পরে দেখবেন', ups.filter((u) => u.status === 'later'))}
      {sec('✗ NO দেওয়া হয়েছে', ups.filter((u) => u.status === 'no' || u.status === 'undone'))}
      <p className="mb-1.5 text-[10.5px] font-bold tracking-[0.16em] text-[#F87171]">আগের রিপোর্ট</p>
      {reps.length ? reps.map((r) => (
        <p key={r.created_at} className="mb-1 border-l-2 border-[#444] bg-[#111] px-2 py-1.5 text-[12px] leading-snug text-[#a3a3a3]"><b className="text-[#d4d4d4]">{bnDate(r.created_at)}</b> · {String(r.summary || '').slice(0, 160)}</p>
      )) : <p className="text-[11.5px] text-[#666]">— নেই</p>}
    </div>
  );
};
