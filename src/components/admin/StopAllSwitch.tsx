import React, { useEffect, useState } from 'react';
import { setStopAll, stopAllStatus } from '../../lib/stopAll';

/**
 * 🔒 Dec 22 2026 09:21 (owner MD YOUSUF KHAN OK, mockup stop_all_mockup: "ঠিক আছে তাইলে ওইটা বানাও একদম উপরে দিবে"):
 * EMERGENCY › STOP ALL AUTO MESSAGES — the very top of the main admin (phone menu and PC menu).
 * ON = every automatic customer reply stops at once: Facebook comments, Messenger, follow-ups, WhatsApp (Instagram too
 * when it is added) — supabase/functions/_shared/emergencyStop.ts. Messages still land in the INBOX.
 * Both stopping (since Dec 30 2026) and starting again ask first. RAFI / ROSE flip the same switch by voice (lib/stopAll.ts).
 * Only admins can change it (site_settings RLS). Own file; AdminScreen shows it.
 */
export const StopAllSwitch: React.FC<{ light?: boolean }> = ({ light = false }) => {
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { void stopAllStatus().then(setOn).catch(() => setOn(false)); }, []);

  const flip = async () => {
    if (on === null || busy) return;
    const next = !on;
    // 🔒 Dec 30 2026 (owner OK 16:02): stopping asks too, a slip of the finger must not silence every page and shop
    if (!window.confirm(next ? 'সব অটো-মেসেজ বন্ধ করব? Facebook, Messenger আর WhatsApp-এ কোনো উত্তর যাবে না।' : 'সব অটো-মেসেজ আবার চালু করব?')) return;
    setBusy(true);
    setErr('');
    const r = await setStopAll(next).catch(() => ({ ok: false }));
    setBusy(false);
    if (r.ok) setOn(next); else setErr('বদলানো গেল না — শুধু মেইন অ্যাডমিন পারেন।');
  };

  const bg = light ? '#ffffff' : '#000000';
  const text = light ? '#111111' : '#f2f2f2';
  const sub = light ? '#666666' : '#9a9a9a';
  const line = light ? '#e5e5e5' : '#262626';
  const red = '#DC2626';

  return (
    <div data-testid="admin-stop-all">
      <p className="mb-1.5 text-[11.5px] font-bold tracking-[2px]" style={{ color: sub }}>EMERGENCY</p>
      <div style={{ background: bg, border: `2px solid ${red}`, color: text }}>
        <button type="button" onClick={() => void flip()} disabled={on === null || busy} className="flex w-full items-center gap-3 p-3 text-left disabled:opacity-60" aria-pressed={!!on}>
          <span className="grid h-9 w-9 shrink-0 place-items-center text-[16px] font-bold text-white" style={{ background: red }}>■</span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13.5px] font-bold">STOP ALL AUTO MESSAGES</span>
            <span className="block text-[11.5px]" style={{ color: sub }}>Facebook · Messenger · WhatsApp · follow-ups</span>
          </span>
          <span className="relative h-7 w-[50px] shrink-0" style={{ background: on ? red : light ? '#d4d4d4' : '#333333' }}>
            <span className="absolute top-[3px] h-[22px] w-[22px] bg-white transition-all" style={{ left: on ? 25 : 3 }} />
          </span>
        </button>
        <p className="px-3 py-2 text-[12px]" style={{ borderTop: `1px solid ${line}`, color: on ? red : sub }}>
          {on === null ? '…' : on ? '⛔ সব অটো-মেসেজ বন্ধ — চালু করতে আবার চাপুন' : 'এখন চালু — সব অটো-উত্তর স্বাভাবিকভাবে যাচ্ছে'}
          {err && <span className="block" style={{ color: red }}>{err}</span>}
        </p>
      </div>
    </div>
  );
};
