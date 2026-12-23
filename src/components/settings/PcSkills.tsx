/**
 * Dec 23 2026 (owner MD YOUSUF KHAN OK, rose-pc-5-powers-mockup · power 4): SKILLS — what ROSE can do on this PC,
 * under her MEMORY (home › MEMORY box opens it; no new button). Rows: PC work (open apps, files, print) · See the
 * screen · Hand control (switch) · Two screens (switch, only when 2+ monitors). Only in ROSE for Windows. Own file;
 * ChatsList.tsx shows it in the MEMORY tab with one line.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { handOn, onHand, startHand, stopHand } from '../../lib/pcHand';
import { screenCount, setTwoScreens, twoScreensOn } from '../../lib/pcScreens';

const isPc = () => Boolean((window as unknown as { __TAURI__?: unknown }).__TAURI__);

export const PcSkills: React.FC<{ C: { card: string; line: string; ink: string; mute: string } }> = ({ C }) => {
  const [pc, setPc] = useState<boolean | null>(null);
  const [hand, setHand] = useState(handOn());
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [screens, setScreens] = useState(1);
  const [two, setTwo] = useState(twoScreensOn());

  useEffect(() => {
    if (!isPc()) return;
    void supabase.from('pc_devices').select('last_seen').eq('paired', true).order('last_seen', { ascending: false }).limit(1)
      .then(({ data }) => { const t = (data as Array<{ last_seen: string }> | null)?.[0]?.last_seen; setPc(Boolean(t && Date.now() - new Date(t).getTime() < 5 * 60000)); });
    void screenCount().then(setScreens);
    return onHand(setHand);
  }, []);
  if (!isPc()) return null;

  const sw = (on: boolean, click: () => void, label: string) => (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={click} disabled={busy}
      className="shrink-0 px-2.5 py-1 text-[11px] font-extrabold" style={{ border: `1px solid ${on ? '#16a34a' : C.line}`, color: on ? '#16a34a' : C.mute }}>{on ? 'ON' : 'OFF'}</button>
  );
  const tag = (ok: boolean | null, yes: string, no: string) => (
    <span className="shrink-0 text-[11px] font-extrabold" style={{ color: ok ? '#16a34a' : C.mute }}>{ok === null ? '…' : ok ? yes : no}</span>
  );
  const row = (i: number, name: string, what: string, right: React.ReactNode) => (
    <div className="flex items-center gap-3 px-3.5 py-2.5" style={i ? { borderTop: `1px solid ${C.line}` } : undefined}>
      <div className="min-w-0 flex-1"><p className="text-[13.5px] font-semibold" style={{ color: C.ink }}>{name}</p><p className="text-[11.5px]" style={{ color: C.mute }}>{what}</p></div>
      {right}
    </div>
  );

  const toggleHand = async () => {
    setBusy(true); setNote('');
    if (hand) { stopHand(); setNote('বন্ধ করলাম। ক্যামেরা বন্ধ।'); }
    else { const r = await startHand(); setNote(r.text); }
    setBusy(false);
  };
  const toggleTwo = async () => { const v = !two; setTwo(v); await setTwoScreens(v); };

  return (
    <div data-testid="pc-skills">
      <p className="mb-1 px-0.5 text-[10.5px] tracking-[0.12em]" style={{ color: C.mute }}>SKILLS · WHAT ROSE CAN DO ON THIS PC</p>
      <div className="border" style={{ background: C.card, borderColor: C.line }}>
        {row(0, 'PC work', 'অ্যাপ খোলা · ফাইল খোঁজা · লেখা · প্রিন্ট (মোছা/পাঠানোর আগে আপনার হ্যাঁ)', tag(pc, 'READY', 'PC APP OFF'))}
        {row(1, 'See the screen', '"এটা কী / এই ভুলটা ঠিক করো" বললে স্ক্রিন দেখে বোঝে; পাসওয়ার্ড/ব্যাংকের জানালা দেখে না', tag(pc, 'READY', 'PC APP OFF'))}
        {row(2, 'Hand control', 'ক্যামেরায় আঙুল = মাউস, চিমটি = ক্লিক · চালু থাকলে উপরে সবুজ HAND ON', sw(hand, () => void toggleHand(), 'Hand control'))}
        {screens >= 2 && row(3, 'Two screens', `${screens}টা মনিটর পেয়েছি · রোজ অন্য মনিটরে, কাজ মূল মনিটরে`, sw(two, () => void toggleTwo(), 'Two screens'))}
      </div>
      {note && <p className="mt-1.5 px-0.5 text-[12px]" style={{ color: C.mute }}>{note}</p>}
    </div>
  );
};
