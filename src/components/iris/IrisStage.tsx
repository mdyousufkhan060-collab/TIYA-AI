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
import { RafiBlocks } from './RafiBlocks';
import { RafiHistory } from './RafiHistory'; // 🔒 Dec 22 2026 // 🔒 Dec 22 2026 (owner OK): numbered groups, AGENT UPGRADES inside
import { AgentGlobe } from '../desktop/AgentGlobe'; // 🔒 Dec 22 2026 (owner): RAFI's ball = the agents' ball, in red // 🔒 Dec 18 2026 (owner OK): agent upgrades float in on the right

type Rep = { summary: string; site: Array<{ level: string; text: string; lane: string }>; news: Array<{ title: string; bn: string; lane: string; free: boolean }>; ideas: Array<{ text: string; lane: string }>; users?: Array<{ problem: string; count: number; fix: string; lane: string }> };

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
  const wide = typeof window !== 'undefined' && window.innerWidth >= 1024;
  const [want, setWant] = useState<{ k: string; at: number }>({ k: '', at: 0 });
  return createPortal(
    <div className="fixed inset-0 z-[240] flex flex-col overflow-hidden bg-black text-[#f5f5f5]" data-testid="iris-stage">
      <header className="flex h-[52px] shrink-0 items-center gap-2.5 border-b border-[#222] px-4 pt-[env(safe-area-inset-top)]">
        <span className="text-[18px]">👁</span><b className="tracking-[0.3em]">RAFI</b><span className="text-[11px] text-[#888]">· only you</span>
        <button type="button" onClick={() => setTalkAgent('rose')} className="ml-auto border border-[#333] px-2.5 py-1 text-[11px] font-bold tracking-wider">× ROSE</button>
      </header>
      {/* 🔒 Dec 22 2026 (owner OK, rafi split): PC = the globe stays on the left, RAFI's groups on the right (RafiBlocks);
          phone = the globe on top, the groups below — scroll to see more. The globe never leaves now. */}
      <style>{`@keyframes ir-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`}</style>
      {/* 🔒 Dec 22 2026 14:31 (owner OK on RAFI-stage-demo, "রোজকে যেভাবে দেখা যায়"): ROSE's 3-part look — LEFT what RAFI gave
          before (RafiHistory), MIDDLE his red dotted ball with his 6 works around it (tap = open that group), RIGHT what is new
          today (RafiBlocks). Phone: ball, then new, then before. */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:grid lg:grid-cols-[26%_48%_26%] lg:overflow-hidden">
        <div className="order-3 shrink-0 px-3 pb-4 lg:order-none lg:h-full lg:overflow-y-auto lg:border-r lg:border-[#222] lg:py-4"><RafiHistory /></div>
        <div className="order-1 flex shrink-0 flex-col items-center justify-center pt-4 pb-3 lg:order-none lg:h-full">
          <div className="relative grid place-items-center" style={{ width: wide ? Math.min(600, Math.round(window.innerHeight * 0.68)) : Math.min(340, Math.round(window.innerWidth * 0.92)), aspectRatio: '1' }}>
            <span className="absolute inset-[5%] rounded-full border-2 border-dashed border-[#ef444444]" />
            <AgentGlobe size={wide ? Math.min(400, Math.round(window.innerHeight * 0.46)) : Math.min(210, Math.round(window.innerWidth * 0.55))} color="#ef4444" talking={talking} />
            {([['site', 'Site check', 'সাইটের পাতা দেখে', 50, 4], ['users', "People's problems", 'কে কোথায় আটকাল', 92, 30], ['news', 'New in AI', 'নতুন কী এল', 88, 74], ['did', 'Security', 'রাতের পাহারা', 50, 96], ['ideas', 'Ideas', 'কার জন্য কী', 12, 74], ['ups', 'Upgrades', 'YES / NO', 8, 30]] as Array<[string, string, string, number, number]>).map(([k, t2, s2, x, y]) => (
              <button key={k} type="button" onClick={() => setWant({ k, at: Date.now() })} className="absolute w-[24%] border border-[#ef444466] bg-[#111] px-1.5 py-1 text-center" style={{ left: `${x}%`, top: `${y}%`, transform: 'translate(-50%,-50%)' }}>
                <b className="block text-[11px] text-white lg:text-[12px]">{t2}</b><span className="block text-[9.5px] text-[#aaa] lg:text-[10px]">{s2}</span>
              </button>
            ))}
          </div>
          <p className="mt-1 pl-[0.4em] text-[22px] font-extrabold tracking-[0.45em] text-[#ef4444] lg:text-[28px]">RAFI</p>
          <p className="mt-1 text-[11px] tracking-[0.2em] text-[#F87171]">● {talking ? 'RAFI IS TALKING' : 'LISTENING · ONLY YOU'}</p>
          <div className="mt-2 flex h-6 items-end gap-[3px]">{dots.slice(0, 16).map((h, i) => <span key={i} className="w-[3px] bg-[#DC2626]" style={{ height: Math.min(22, h) }} />)}</div>
        </div>
        <div className="order-2 shrink-0 px-3 pb-4 lg:order-none lg:h-full lg:overflow-y-auto lg:border-l lg:border-[#222] lg:py-4">
          <p className="mb-3 text-[12px] font-bold tracking-[0.25em] text-[#ef4444]">আজ নতুন</p>
          <RafiBlocks rep={rep as any} want={want} />
        </div>
      </div>
      <div className="shrink-0 px-2.5 pb-[calc(10px+env(safe-area-inset-bottom))]">
        <button type="button" onClick={onChat} aria-label="Chat with RAFI" className="flex h-12 w-full items-center border border-[#2a2a2a] pl-3.5 pr-1.5 text-left text-[13px] text-[#888]">
          RAFI-কে লিখুন…<span className="ml-auto bg-[#DC2626] px-3.5 py-2.5 text-[12px] font-bold tracking-wider text-white">CHAT</span>
        </button>
      </div>
    </div>,
    document.body,
  );
};
