/**
 * 🔒 Dec 22 2026 (owner OK): RAFI's information in numbered groups, like ROSE's bars — 01 report · 02 site check ·
 * 03 people's problems · 04 new in AI · 05 ideas · 06 agent upgrades (YES/NO) · 07 what RAFI did today.
 * Tap a bar to open it (one open at a time; the first group with something new opens by itself). Owner only (IrisStage).
 * Own file. Square, one card, thin lines between rows.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { AgentUpgrades } from './AgentUpgrades';

export type RafiRep = { summary: string; site: Array<{ level: string; text: string; lane: string }>; news: Array<{ title: string; bn: string; lane: string; free: boolean }>; ideas: Array<{ text: string; lane: string }>; users: Array<{ problem: string; fix: string; lane: string; count: number }> };
const DOT: Record<string, string> = { ok: '#34d399', warn: '#fbbf24', bad: '#f87171' };
type Note = { title: string; body: string; created_at: string };

export const RafiBlocks: React.FC<{ rep: RafiRep | null; want?: { k: string; at: number } }> = ({ rep, want }) => {
  const [open, setOpen] = useState('');
  useEffect(() => { if (want?.k) setOpen(want.k); }, [want?.at]); // eslint-disable-line react-hooks/exhaustive-deps
  const [did, setDid] = useState<Note[]>([]);
  const [ups, setUps] = useState(0);
  useEffect(() => {
    const since = new Date(Date.now() - 86400000).toISOString();
    void supabase.from('notifications').select('title,body,created_at').gte('created_at', since)
      .or('title.ilike.%RAFI%,title.ilike.%NAIRA%,title.ilike.%ZAYAN%').order('created_at', { ascending: false }).limit(15)
      .then(({ data }) => setDid((data as Note[]) || []));
    void supabase.from('agent_upgrades').select('id', { count: 'exact', head: true }).eq('status', 'new').then(({ count }) => setUps(count || 0));
  }, []);

  const site = (rep?.site || []);
  const bad = site.filter((x) => x.level !== 'ok');
  const groups: Array<[string, string, string, number, React.ReactNode]> = [
    ['rep', 'TODAY\'S REPORT', 'আজকের রিপোর্ট', rep?.summary ? 1 : 0, rep?.summary ? <p>{rep.summary}</p> : <p className="text-[#888]">আজকের রিপোর্ট এখনো তৈরি হয়নি।</p>],
    ['site', 'SITE CHECK', `${site.length - bad.length} ঠিক · ${bad.length} দেখতে হবে`, bad.length,
      site.length ? site.map((x, i) => <p key={i}><span style={{ color: DOT[x.level] || '#aaa' }}>● </span><span className="text-[#888]">{x.lane} · </span>{x.text}</p>) : <p className="text-[#888]">আজ চেক হয়নি।</p>],
    ['users', 'PEOPLE\'S PROBLEMS', 'কে কোথায় আটকেছেন', (rep?.users || []).length,
      (rep?.users || []).length ? rep!.users.map((u, i) => <p key={i}><span className="text-[#888]">{u.lane} ×{u.count} · </span>{u.problem}<br /><span className="text-[#FCA5A5]">→ {u.fix}</span></p>) : <p className="text-[#888]">কোনো সমস্যার খবর নেই।</p>],
    ['news', 'NEW IN AI', 'দুনিয়ায় নতুন কী এল', (rep?.news || []).length,
      (rep?.news || []).map((n, i) => <p key={i}><span className="text-[#888]">{n.lane}{n.free ? ' · FREE' : ''} · </span>{n.bn || n.title}</p>)],
    ['ideas', 'IDEAS', 'কোন এজেন্টের জন্য কী', (rep?.ideas || []).length,
      (rep?.ideas || []).map((d, i) => <p key={i}><span className="text-[#888]">{d.lane} · </span>{d.text}</p>)],
    ['ups', 'AGENT UPGRADES', 'MIRA · ARIN · ZAYAN · NAIRA · ROSE — YES / NO', ups, <AgentUpgrades inline />],
    ['did', 'WHAT RAFI DID TODAY', 'পাহারা · চেক · নোটিফিকেশন', did.length,
      did.length ? did.map((n, i) => <p key={i}><span className="text-[#888]">{new Date(n.created_at).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })} · </span><b className="font-semibold">{n.title}</b><br /><span className="text-[#bbb]">{n.body.slice(0, 220)}</span></p>) : <p className="text-[#888]">গত ২৪ ঘণ্টায় কোনো কাজের খবর নেই।</p>],
  ];
  useEffect(() => { if (!open) { const g = groups.find((x) => x[3] > 0); if (g) setOpen(g[0]); } }, [rep, ups]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div data-testid="rafi-blocks" className="border border-[#2a2a2a] bg-[#0a0a0a]">
      {groups.map(([k, name, tag, n, body], i) => {
        const on = open === k;
        return (
          <div key={k} className="border-b border-[#222] last:border-b-0">
            <button type="button" onClick={() => setOpen(on ? '' : k)} data-testid={`rafi-bar-${k}`} className={`flex w-full items-center gap-3 px-3 py-2.5 text-left ${on ? 'bg-[#140607]' : ''}`}>
              <span className="w-5 text-[11px] text-[#777]">{String(i + 1).padStart(2, '0')}</span>
              <span className="min-w-0 flex-1"><span className="block text-[13px] font-bold tracking-wide">{name}</span><span className="block border-t border-[#2a2a2a] pt-0.5 text-[11.5px] text-[#9a9a9a]">{tag}</span></span>
              {n > 0 && k !== 'rep' && <span className="bg-[#3a1010] px-2 py-0.5 text-[10px] font-bold text-[#FCA5A5]">{n} NEW</span>}
              <span className="text-[15px] text-[#777]">{on ? '⌄' : '›'}</span>
            </button>
            {on && <div className="space-y-2 border-l-2 border-l-[#DC2626] ml-5 mb-2 mr-3 pl-3 text-[13px] leading-relaxed" style={{ animation: 'ir-in .35s ease-out' }}>{body}</div>}
          </div>
        );
      })}
    </div>
  );
};
