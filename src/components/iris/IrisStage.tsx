/**
 * 🔒 Dec 15 2026 22:50 (owner MD YOUSUF KHAN: "রোজকে বলি আইরিসকে ডেকে দিতে, তাহলে বড় পর্দায় আসবে, চ্যাটবক্সে না"):
 * IRIS's own full-screen stage, like the team's stage (AgentStage) but dark red-violet: his glowing eyes in the middle,
 * today's SITE CHECK and PEOPLE'S PROBLEMS on the left, NEW IN AI and IDEAS on the right.
 * CHAT orb (bottom right) → the chat with IRIS · × ROSE (top right) → ROSE comes back. Owner only (IrisButton).
 */
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../../lib/supabase';
import { setTalkAgent } from '../../lib/agentTalk';
import { AgentUpgrades } from './AgentUpgrades';
import { RafiGlobe } from './RafiGlobe'; // 🔒 Dec 18 2026 (owner OK): agent upgrades float in on the right

type Rep = { summary: string; site: Array<{ level: string; text: string; lane: string }>; news: Array<{ title: string; bn: string; lane: string; free: boolean }>; ideas: Array<{ text: string; lane: string }>; users?: Array<{ problem: string; count: number; fix: string; lane: string }> };
const DOT: Record<string, string> = { ok: '#34d399', warn: '#fbbf24', bad: '#f87171' };

export const IrisStage: React.FC<{ onChat: () => void }> = ({ onChat }) => {
  const [rep, setRep] = useState<Rep | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    void supabase.from('iris_reports').select('summary,site,news,ideas,users').order('created_at', { ascending: false }).limit(1).maybeSingle().then(({ data }) => setRep(data as Rep | null));
    const t = window.setInterval(() => setTick((x) => x + 1), 90);
    return () => window.clearInterval(t);
  }, []);
  const talking = Date.now() < ((window as unknown as { __roseSpeakUntil?: number }).__roseSpeakUntil || 0); // live voice speaking
  const dots = Array.from({ length: 25 }, (_, i) => 4 + Math.abs(Math.sin(tick / 2.2 + i * 0.7)) * (talking ? 26 : 4));

  // 🔒 Dec 20 2026 11:05 (owner OK, rafi_demo): RAFI is a round turning globe in the middle; once he talks the globe moves up
  // small and what he is telling comes below as cards (report, site check, people's problems, new in the world, ideas).
  const [spoke, setSpoke] = useState(false);
  useEffect(() => { if (talking && !spoke) setSpoke(true); }, [talking, spoke]);
  const card = 'border border-[#2a2a2a] border-l-[3px] border-l-[#DC2626] bg-[#0a0a0a] px-3 py-2.5 text-[13px] leading-relaxed';
  const lab = 'mb-1 block text-[10.5px] font-bold tracking-[0.16em] text-[#F87171]';
  return createPortal(
    <div className="fixed inset-0 z-[240] flex flex-col overflow-hidden bg-black text-[#f5f5f5]" data-testid="iris-stage">
      <header className="flex h-[52px] shrink-0 items-center gap-2.5 border-b border-[#222] px-4 pt-[env(safe-area-inset-top)]">
        <span className="text-[18px]">👁</span><b className="tracking-[0.3em]">RAFI</b><span className="text-[11px] text-[#888]">· only you</span>
        <button type="button" onClick={() => setTalkAgent('rose')} className="ml-auto border border-[#333] px-2.5 py-1 text-[11px] font-bold tracking-wider">× ROSE</button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className={`flex flex-col items-center ${spoke ? 'pt-4' : 'pt-[12vh]'}`} style={{ transition: 'padding .6s ease' }}>
          {/* 🔒 Dec 21 2026 (owner: "ব্লক হবে তখন ওই গোল আর থাকবে না"): once the info cards come, the globe leaves */}
          {!spoke && <RafiGlobe size={Math.min(300, Math.round(window.innerWidth * 0.78))} talking={talking} />}
          {!spoke && <p className="mt-7 pl-[0.4em] text-[22px] font-bold tracking-[0.4em] text-[#FCA5A5]">RAFI</p>}
          <p className="mt-3 text-[11px] tracking-[0.2em] text-[#F87171]">● {talking ? 'RAFI IS TALKING' : 'LISTENING · ASK ME ANYTHING'}</p>
          {talking && <div className="mt-2 flex h-6 items-end gap-[3px]">{dots.slice(0, 16).map((h, i) => <span key={i} className="w-[3px] bg-[#DC2626]" style={{ height: Math.min(22, h) }} />)}</div>}
        </div>
        {spoke && (
          <div className="mx-auto mt-4 w-full max-w-[640px] space-y-2.5 px-3.5 pb-28" style={{ animation: 'ir-in .5s ease-out' }}>
            <style>{`@keyframes ir-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`}</style>
            {rep?.summary && <div className={card}><span className={lab}>আজকের রিপোর্ট</span>{rep.summary}</div>}
            {(rep?.site || []).filter((x) => x.level !== 'ok').map((x, i) => <div key={'s' + i} className={card}><span className={lab}>{x.lane} · SITE CHECK</span><span style={{ color: DOT[x.level] || '#aaa' }}>● </span>{x.text}</div>)}
            {(rep?.users || []).map((u, i) => <div key={'u' + i} className={card}><span className={lab}>{u.lane} · PEOPLE'S PROBLEM ×{u.count}</span>{u.problem}<br /><span className="text-[#FCA5A5]">→ {u.fix}</span></div>)}
            {(rep?.news || []).map((n, i) => <div key={'n' + i} className={card}><span className={lab}>{n.lane} · NEW {n.free ? '· FREE' : ''}</span>{n.bn || n.title}</div>)}
            {(rep?.ideas || []).map((d, i) => <div key={'d' + i} className={card}><span className={lab}>{d.lane} · IDEA</span>{d.text}</div>)}
          </div>
        )}
      </div>
      <div className="shrink-0 px-2.5 pb-[calc(10px+env(safe-area-inset-bottom))]">
        <button type="button" onClick={onChat} aria-label="Chat with RAFI" className="flex h-12 w-full items-center border border-[#2a2a2a] pl-3.5 pr-1.5 text-left text-[13px] text-[#888]">
          RAFI-কে লিখুন…<span className="ml-auto bg-[#DC2626] px-3.5 py-2.5 text-[12px] font-bold tracking-wider text-white">CHAT</span>
        </button>
      </div>
      {/* agent upgrades come in only after RAFI has spoken (they covered the globe) */}
      {spoke && <AgentUpgrades />}
    </div>,
    document.body,
  );
};
