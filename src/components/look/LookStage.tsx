/**
 * 🔒 Dec 25 2026 (owner OK 23:25): who comes on screen, new look and old look. App.tsx places this instead of <AgentStage>.
 * - old look → AgentStage exactly as before (LOCKED part, not changed).
 * - new look → the called one's own entry scene (EntryScene), then the coloured home. RAFI's entry is run by his own button.
 *   While he talks by voice and is on another page, the home opens so he sees who came (never while he is typing somewhere).
 * - a colour change → a light ring runs out from the ball over the screen.
 */
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AgentStage } from '../desktop/AgentStage';
import { usePanelLight } from '../../hooks/usePanelLight';
import { AGENTS } from '../../lib/agents';
import { applyLook, lookFromSaid, lookFromWords, useRoseLook } from '../../lib/roseLook';
import { EntryScene } from './EntryScene';

type Msg = { id: string; role: string; text: string; timestamp: number; agent?: string };
type P = React.ComponentProps<typeof AgentStage> & { still?: boolean; messages: Msg[] };

export const LookStage: React.FC<P> = ({ still, messages, ...p }) => {
  // his own words change the look at once, also with a voice that has no tools (the AI's change_look does the same: twice is harmless)
  const born = useRef(Date.now());
  const done = useRef('');
  useEffect(() => {
    let m: Msg | undefined;
    for (let i = messages.length - 1; i >= 0 && !m; i--) if (messages[i].role === 'user') m = messages[i];
    if (!m || done.current === m.id || m.timestamp < born.current) return;
    const ask = lookFromWords(m.text); // 🔒 Dec 31 2026 12:02: his words come in pieces ("ঠিক" … "পুরানো রূপে যাও"): looked at again until the order is whole
    if (ask) { done.current = m.id; applyLook(ask); }
  }, [messages]);
  // 23:42: she said "নীল রঙে আসলাম" without doing it → her words are made true (once per reply)
  const saidDone = useRef('');
  useEffect(() => {
    const m = messages[messages.length - 1];
    if (!m || m.role !== 'assistant' || saidDone.current === m.id || m.timestamp < born.current) return;
    const ask = lookFromSaid(m.text, m.agent || undefined);
    if (ask && applyLook(ask)) saidDone.current = m.id;
  }, [messages]);
  return useRoseLook() === 'old' ? <AgentStage {...p} /> : <NewStage still={still} />;
};

const typing = () => { const e = document.activeElement as HTMLElement | null; return !!e && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) || e.isContentEditable); };

const NewStage: React.FC<{ still?: boolean }> = ({ still }) => {
  const [light] = usePanelLight();
  const [who, setWho] = useState<{ id: string; n: number } | null>(null);
  const [wave, setWave] = useState<{ c: string; x: number; y: number; n: number } | null>(null);
  const n = useRef(0);
  const stillRef = useRef(still); stillRef.current = still;
  useEffect(() => {
    const calm = () => Boolean(stillRef.current) || Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const come = (id: string | null | undefined, go: boolean) => {
      if (!id || !AGENTS.some((a) => a.id === id)) return;
      if (go && (window as unknown as { __roseVoiceOn?: boolean }).__roseVoiceOn && !typing()) window.dispatchEvent(new Event('rose-go-home'));
      if (!calm()) setWho({ id, n: ++n.current });
    };
    const on = (e: Event) => come((e as CustomEvent).detail?.id, true);
    const show = (e: Event) => come((e as CustomEvent).detail?.id, false);
    const hide = () => setWho(null);
    const look = (e: Event) => {
      const c = (e as CustomEvent).detail?.color as string | undefined;
      if (!c || calm()) return;
      const b = Array.from(document.querySelectorAll('[data-look-ball]')).map((q) => q.getBoundingClientRect()).find((q) => q.width > 60);
      setWave({ c, x: b ? b.left + b.width / 2 : window.innerWidth / 2, y: b ? b.top + b.height / 2 : window.innerHeight / 2, n: ++n.current });
    };
    window.addEventListener('rose-agent-stage', on);
    window.addEventListener('rose-stage-show', show);
    window.addEventListener('rose-stage-hide', hide);
    window.addEventListener('rose-look', look);
    return () => { window.removeEventListener('rose-agent-stage', on); window.removeEventListener('rose-stage-show', show); window.removeEventListener('rose-stage-hide', hide); window.removeEventListener('rose-look', look); };
  }, []);
  return (
    <>
      {who && <EntryScene key={who.n} id={who.id} light={light} onDone={() => setWho((w) => (w && w.n === who.n ? null : w))} />}
      {wave && createPortal(
        <div key={wave.n} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[289] overflow-hidden" onAnimationEnd={() => setWave(null)}>
          <style>{'@keyframes lk-wave{0%{transform:translate(-50%,-50%) scale(.05);opacity:1}75%{opacity:.9}100%{transform:translate(-50%,-50%) scale(1);opacity:0}}'}</style>
          <i style={{ position: 'absolute', left: wave.x, top: wave.y, width: '240vmax', height: '240vmax', borderRadius: '50%', border: `22px solid ${wave.c}`, background: `radial-gradient(circle, transparent 40%, ${wave.c}55 70%)`, boxShadow: `0 0 60px ${wave.c}, inset 0 0 60px ${wave.c}`, animation: 'lk-wave 1.05s cubic-bezier(.3,.1,.3,1) forwards' }} />
        </div>, document.body)}
    </>
  );
};
export default LookStage;
