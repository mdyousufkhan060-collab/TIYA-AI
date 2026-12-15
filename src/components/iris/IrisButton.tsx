/**
 * 🔒 Dec 15 2026 (owner MD YOUSUF KHAN: "এডমিনের বারটার পাশে একটা বার… শুধু আমার জিমেইল দিয়ে লগইন করলে"):
 * the 👁 IRIS button beside 👑 ADMIN (phone home + PC top bar). Shows ONLY for the owner's Gmail
 * (isTiyaOwnerEmail); the data behind it is owner-only on the server too (RLS). Tap → scary entrance → IRIS page.
 * Own file; HomeScreen and DesktopHub only place <IrisButton />.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { isTiyaOwnerEmail } from '../../utils/prompts';
import { IrisEntrance } from './IrisEntrance';
import { IrisScreen } from './IrisScreen';
import { irisAudio, preloadLaugh } from './irisVoice';

export const IrisButton: React.FC<{ pc?: boolean }> = ({ pc }) => {
  const [owner, setOwner] = useState(false);
  const [step, setStep] = useState<'' | 'enter' | 'open'>('');
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setOwner(isTiyaOwnerEmail(data.session?.user?.email)));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setOwner(isTiyaOwnerEmail(s?.user?.email)));
    const call = () => setStep('enter'); // ROSE: "আইরিসকে ডাকো"
    window.addEventListener('iris-call', call);
    return () => { sub.subscription.unsubscribe(); window.removeEventListener('iris-call', call); };
  }, []);
  useEffect(() => { if (owner) preloadLaugh(); }, [owner]);
  if (!owner) return null;
  return (
    <>
      <button type="button" onClick={() => { irisAudio(); setStep('enter'); }} data-testid={pc ? 'pc-iris-btn' : 'home-iris-bar'} title="IRIS (only you)"
        className={pc
          ? 'flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-700 px-4 text-[12.5px] font-extrabold tracking-wide text-white shadow-[0_4px_16px_-6px_#8b5cf6]'
          : 'ml-1.5 flex h-7 items-center gap-1 rounded-full border border-violet-300/50 bg-[#140a28]/80 px-2.5 text-[10px] font-bold tracking-wider text-violet-200 backdrop-blur-sm active:scale-95'}>
        👁 <span className="flex flex-col items-start leading-none">IRIS<span className={pc ? 'mt-0.5 text-[9px] font-semibold tracking-normal' : 'mt-px text-[7.5px] font-semibold tracking-normal'}>আইরিস</span></span>
      </button>
      {step === 'enter' && <IrisEntrance onDone={() => setStep('open')} />}
      {step === 'open' && <IrisScreen onClose={() => setStep('')} />}
    </>
  );
};
