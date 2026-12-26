/**
 * 🔒 Dec 26 2026 08:27 (owner MD YOUSUF KHAN: "কল দাও তখন বড় রোজ আমার মোবাইলে চলে আসবে একটা লেখা"): the PHONE side of the call (roseCall.ts).
 * The same card as on the PC: RINGING → ON CALL, and what বড় রোজ says stands there in writing. It closes by itself 45 s after her answer,
 * or with the button. Shown on the phone only. Own file.
 */
import React, { useEffect, useRef, useState } from 'react';
import { usePanelLight } from '../hooks/usePanelLight'; // 🔒 Dec 26 2026: follows the app's own ☀/🌙, not the device
import { CALL_EV, endCall, lineOpen, type CallShow } from '../lib/roseCall';

export const RoseCallOut: React.FC = () => {
  const [light] = usePanelLight();
  const [c, setC] = useState<CallShow | null>(null);
  const t = useRef(0);
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<CallShow>).detail;
      window.clearTimeout(t.current);
      setC(d);
      if (d.at === 'said' || d.at === 'off') t.current = window.setTimeout(() => setC(null), d.at === 'said' ? (lineOpen() ? 180000 : 45000) : 9000);
    };
    window.addEventListener(CALL_EV, on);
    return () => { window.removeEventListener(CALL_EV, on); window.clearTimeout(t.current); };
  }, []);
  if (!c) return null;
  const live = c.at === 'ringing' || c.at === 'on' || (c.at === 'said' && lineOpen()); // the line stays open (roseCall.ts)
  const line = c.at === 'ringing' ? 'বড় রোজকে কল দিচ্ছি…' : c.at === 'on' ? 'কল ধরেছে, শুনছে…' : c.text;
  return (
    <div role="status" aria-live="polite" data-testid="rose-call-out" className={`fixed inset-x-3 top-16 z-[90] border border-pink-400 p-3 shadow-2xl ${light ? 'bg-white text-black' : 'bg-black text-white'}`}>
      <div className="flex items-start gap-3">
        <img src="/agents/rose.png?v=4" alt="ROSE" className={`h-12 w-12 shrink-0 border-2 border-pink-500 object-cover ${c.at === 'ringing' ? 'animate-bounce motion-reduce:animate-none' : ''}`} />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold tracking-wider text-pink-600">{c.at === 'ringing' ? 'RINGING · PC ROSE' : c.at === 'off' ? 'CALL ENDED' : 'ON CALL · PC ROSE'}</p>
          <p className="max-h-[40vh] overflow-y-auto whitespace-pre-line break-words text-[15px] font-semibold leading-relaxed">{line}</p>
        </div>
      </div>
      <button type="button" onClick={() => { endCall(); window.clearTimeout(t.current); setC(null); }} className={`mt-3 h-11 w-full text-[13px] font-bold tracking-wider ${live ? 'bg-red-600 text-white' : 'border border-pink-400 text-pink-600'}`}>{live ? 'END CALL' : 'CLOSE'}</button>
    </div>
  );
};
export default RoseCallOut;
