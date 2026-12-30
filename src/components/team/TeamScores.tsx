/**
 * 🔒 Dec 30 2026 (owner OK 21:20 on the mockup): Team › SCORES. The last 7 days, only from what was really checked (database team_scores): MIRA = NAIRA's check of
 * her answers (our own Page: her test questions), the others = jobs that ended well or failed. Fewer than 5 = no number is shown. Own file.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { AGENTS } from '../../lib/agents';
import { look } from './NeedsYou';
import '../../styles/needs-you.css';

type Row = { agent: string; good: number; total: number; src: 'test' | 'answers' | 'jobs'; bad: string | null };
const bn = (s: string | number) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const WHAT = { test: 'পরীক্ষার প্রশ্ন', answers: 'উত্তর', jobs: 'কাজ' };

export const TeamScores: React.FC = () => {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => { void supabase.rpc('team_scores').then(({ data, error }) => { if (error || !Array.isArray(data)) setErr(true); else setRows(data as Row[]); }); }, []);
  if (err) return <div className="ny"><div className="ny-note" role="alert">Could not load. Open the page again.</div></div>;
  if (!rows) return <div className="ny"><p className="ny-w">Loading…</p></div>;
  return (
    <div className="ny" data-testid="team-scores">
      <p className="ny-w" style={{ marginBottom: 10 }}>গত ৭ দিন</p>
      <div className="ny-list">
        {rows.map((r) => {
          const a = AGENTS.find((x) => x.id === r.agent), ready = r.total >= 5, v = ready ? Math.floor((r.good / r.total) * 100) : 0;
          return (
            <div key={r.agent} className="ny-s" style={look(r.agent, a?.color || '#999')}>
              <img src={`/agents/sm/${r.agent}.webp`} alt="" />
              <div>
                <div className="ny-r"><span>{r.agent.toUpperCase()}</span>{ready && <em>{bn(v)}<small>/১০০</small></em>}</div>
                {ready && <div className="ny-bar"><i style={{ width: `${v}%` }} /></div>}
                <p>{ready ? `${bn(r.total)}টা ${WHAT[r.src]}, ${bn(r.good)}টা ঠিক` : r.total ? `এখন পর্যন্ত ${bn(r.total)}টা কাজ, নম্বর দিতে অন্তত ৫টা লাগবে` : 'এই ৭ দিনে মাপার মতো কাজ হয়নি'}</p>
                {r.bad && r.good < r.total && <p className="w">শেষ ভুল: {r.bad}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default TeamScores;
