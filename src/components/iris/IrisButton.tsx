/**
 * 🔒 Dec 15 2026 (owner MD YOUSUF KHAN): the 👁 IRIS button beside 👑 ADMIN (phone home + PC top bar). ONLY the owner's
 * Gmail (isTiyaOwnerEmail); the data behind it is owner-only on the server too (RLS).
 * 22:50 (owner: "চ্যাট বক্সে রোজ সরে যাবে ওর লোগো চলে আসবে… রোজকে ডেকে দাও বললে রোজ চলে আসবে"):
 *  tap (or "আইরিসকে ডাকো") → scary entrance → the laugh, then IRIS takes the chat (his logo, his voice) and greets the boss
 *  with today's report in his own voice. Tap again while IRIS is talking → the full report page.
 *  "চলে যাও / রোজকে ডাকো" → ROSE comes back (agentTalk switch_speaker / agentCall).
 * Own file; HomeScreen and DesktopHub only place <IrisButton />.
 */
import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { isTiyaOwnerEmail } from '../../utils/prompts';
import { setTalkAgent, talkAgent } from '../../lib/agentTalk';
import { setIrisAllowed, setIrisLanes, setIrisReport } from '../../lib/agentBrains/iris';
import { IrisEntrance } from './IrisEntrance';
import { EntryScene } from '../look/EntryScene'; // 🔒 Dec 25 2026 (owner OK): new look = his own storm entry, no laugh
import { lookNow } from '../../lib/roseLook';
import { IrisScreen } from './IrisScreen';
import { IrisStage } from './IrisStage';
import { irisAudio, preloadLaugh, stopIris } from './irisVoice';
import { floatUpgradesIfNew } from './upgradeFloat'; // 🔒 Dec 18 2026: new agent upgrades → IRIS comes by himself

/** phone home + PC bar can both be on screen: only one of them runs the entrance */
let holder: symbol | null = null;

type Rep = { id: string; summary: string; users?: Array<{ problem: string; fix: string; lane: string }>; videos?: Array<{ title: string; points: string[]; for_us: string; lane?: string }>; site: Array<{ text: string }>; news: Array<{ title: string; bn: string }>; ideas: Array<{ text: string; lane: string }> };

let lastCall = 0;
export const IrisButton: React.FC<{ pc?: boolean; icon?: boolean }> = ({ pc, icon }) => {
  const [owner, setOwner] = useState(false);
  const [step, setStep] = useState<'' | 'enter' | 'open' | 'stage'>('');
  // 22:50 (owner): called by voice / ROSE → big screen (stage); his tap on the button → the chat
  const mode = useRef<'chat' | 'stage'>('chat');
  const repId = useRef('');
  const me = useRef(Symbol('iris'));
  const take = () => { if (holder && holder !== me.current) return false; holder = me.current; return true; };
  useEffect(() => {
    const set = (email?: string | null) => { const o = isTiyaOwnerEmail(email); setOwner(o); setIrisAllowed(o); };
    void supabase.auth.getSession().then(({ data }) => set(data.session?.user?.email));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => set(s?.user?.email));
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!owner) return;
    preloadLaugh();
    // the latest report, so IRIS can greet with it and talk about it in the chat
    void supabase.from('iris_reports').select('id,summary,site,news,ideas,videos,users').order('created_at', { ascending: false }).limit(1).maybeSingle().then(({ data }) => {
      const r = data as Rep | null;
      if (!r) return;
      repId.current = r.id;
      const L: Record<string, string[]> = {};
      const add = (lane: string | undefined, t: string) => { const k = String(lane || 'ROSE').toUpperCase(); (L[k] = L[k] || []).push(t); };
      r.news.forEach((x: { title: string; bn: string; lane?: string }) => add(x.lane, `NEWS: ${x.title} — ${x.bn}`));
      r.ideas.forEach((x) => add(x.lane, `IDEA: ${x.text}`));
      (r.users || []).forEach((x) => add(x.lane, `PEOPLE'S PROBLEM: ${x.problem} → ${x.fix}`));
      (r.videos || []).forEach((x) => add(x.lane, `VIDEO: ${x.title} → ${x.for_us}`));
      setIrisLanes(L);
      setIrisReport([r.summary, 'SITE: ' + r.site.map((x) => x.text).join('; '), 'NEWS: ' + r.news.map((x) => `${x.title} — ${x.bn}`).join('; '), 'IDEAS: ' + r.ideas.map((x) => `(${x.lane}) ${x.text}`).join('; '), 'VIDEOS WATCHED: ' + (r.videos || []).map((v) => `${v.title}: ${v.points.join('; ')} → ${v.for_us}`).join(' || ')].join('\n'));
    });
    const call = () => { if (Date.now() - lastCall < 8000) return; lastCall = Date.now(); /* 🔒 Dec 18 2026: one entrance even if two calls come */ if (!take()) return; irisAudio(); mode.current = 'stage'; setStep((s) => (s === '' ? 'enter' : s)); };
    const swap = (e: Event) => { if (((e as CustomEvent).detail?.id || null) !== 'iris') { stopIris(); // 23:05 (owner): IRIS never keeps talking behind ROSE
      setStep((s) => (s === 'stage' ? '' : s)); if (holder === me.current) holder = null; } };
    window.addEventListener('rose-agent-stage', swap);
    window.addEventListener('iris-call', call);
    const stopFloat = pc || window.innerWidth < 1024 ? floatUpgradesIfNew() : () => undefined; // one IrisButton runs it (PC bar on PC, home on phone)
    return () => { stopFloat(); window.removeEventListener('iris-call', call); window.removeEventListener('rose-agent-stage', swap); };
  }, [owner]);
  if (!owner) return null;
  const toChat = () => { setStep(''); holder = null; window.dispatchEvent(new Event('iris-open-chat')); };
  const arrived = () => {
    // 🔒 Dec 25 2026 (owner OK): in the coloured look he stands on the home itself, in his colour (tap his button = his big stage)
    if (lookNow() === 'new' && mode.current === 'stage') {
      setStep(''); holder = null;
      setTalkAgent('iris');
      window.dispatchEvent(new Event('iris-arrived'));
      window.dispatchEvent(new Event('rose-go-home'));
      return;
    }
    // 🔒 Dec 17 2026 23:20 (owner PC test: "রোজ ডেকে দিলে ভাসমান থেকেই কথা বলবে, চ্যাট বক্সে আসবে না"): on the PC, IRIS
    // called by ROSE / by voice always stays on his own big floating stage and talks from there — never the chat box.
    // His stage comes up FIRST, then the talk switches to him (so ROSE's stage never leaves an empty gap).
    const onPc = Boolean(pc) || Boolean((window as unknown as { __TAURI__?: unknown }).__TAURI__) || window.innerWidth >= 1024;
    if (onPc && mode.current === 'stage') {
      setStep('stage');
      window.setTimeout(() => { setTalkAgent('iris'); window.dispatchEvent(new Event('iris-arrived')); }, 60);
      return;
    }
    setTalkAgent('iris'); // the chat (and a live talk) now belongs to IRIS
    // 23:05 (owner: "কোন রেকর্ড না, ওর নিজের কন্ঠ"): IRIS greets with the LIVE voice only (useIrisArrive in App.tsx)
    window.dispatchEvent(new Event('iris-arrived'));
    if (mode.current === 'stage') setStep('stage'); else toChat();
  };
  return (
    <>
      <button type="button" data-testid={pc ? 'pc-iris-btn' : 'home-iris-bar'} title="RAFI (only you)"
        onClick={() => { if (!take()) return; /* 🔒 Dec 19 2026 (owner): his tap = RAFI floats on his own stage and TALKS with the live voice (like when ROSE calls him), not the text chat; tap again on the stage = his report page */ mode.current = 'stage'; if (step === 'stage') { setStep('open'); return; } if (talkAgent() === 'iris') { setStep('stage'); if (!(window as unknown as { __roseVoiceOn?: boolean }).__roseVoiceOn) window.dispatchEvent(new Event('iris-arrived')); return; } irisAudio(); setStep('enter'); }}
        className={icon
          ? 'flex h-9 w-9 shrink-0 items-center justify-center border border-[#DC2626] text-[15px]' /* 🔒 Dec 20 2026 10:56 (owner OK, home_tidy_demo): small square icon in the phone home header */
          : pc
          ? 'flex h-9 shrink-0 items-center gap-1.5 border border-[#DC2626] bg-[var(--tb-card)] px-3 text-[12px] font-bold tracking-wide text-[#DC2626]' /* 🔒 Dec 19 2026 (owner OK, admin_frame_mockup): thin square tag */
          : 'ml-1.5 flex h-7 items-center gap-1 rounded-full border border-red-300/50 bg-[#1a0606]/80 px-2.5 text-[10px] font-bold tracking-wider text-red-200 backdrop-blur-sm active:scale-95'}>
        {icon ? '👁' : <>👁 <span className="flex flex-col items-start leading-none">RAFI{!pc && <span className="mt-px text-[7.5px] font-semibold tracking-normal">রাফি</span>}</span></>}
      </button>
      {step === 'enter' && (lookNow() === 'new' ? <EntryScene id="iris" light={false} onDone={arrived} /> : <IrisEntrance onDone={arrived} />)}
      {step === 'stage' && <IrisStage onChat={toChat} />}
      {step === 'open' && <IrisScreen onClose={() => { setStep(''); holder = null; }} />}
    </>
  );
};
