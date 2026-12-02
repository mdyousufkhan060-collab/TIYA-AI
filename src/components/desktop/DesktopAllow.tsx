/**
 * LOCKED (owner MD YOUSUF KHAN OK on pc-app-demo, Dec 2 2026 19:22): inside the ROSE Windows app (desktop/ folder,
 * Tauri) the user sees ALLOW PC CONTROL? once after sign-in. Allow → a pair code is made and handed to the built-in
 * helper by the app itself (no zip, no black window, no typing a code). Shows nothing in a normal browser.
 */
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type TauriCore = { invoke: (cmd: string, args?: Record<string, unknown>) => Promise<unknown> };
const tauri = (): TauriCore | null => ((window as unknown as { __TAURI__?: { core?: TauriCore } }).__TAURI__?.core) || null;
export const inRoseDesktop = () => Boolean(tauri());
const SKIP = 'rose_pc_allow_later';

export function DesktopAllow({ signedIn }: { signedIn: boolean }) {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    const t = tauri();
    if (!t || !signedIn) return;
    let later = false;
    try { later = sessionStorage.getItem(SKIP) === '1'; } catch { /* private mode */ }
    if (later) return;
    t.invoke('helper_status').then((r) => setShow(!(r as { paired?: boolean })?.paired)).catch(() => setShow(false));
  }, [signedIn]);

  if (!show) return null;

  const allow = async () => {
    const t = tauri(); if (!t) return;
    setBusy(true); setNote('');
    const { data, error } = await supabase.rpc('rose_pc_new_code', { p_name: 'My PC' });
    const code = (data as { code?: string } | null)?.code;
    if (error || !code) { setBusy(false); setNote('সংযোগ করা যায়নি, আবার চেষ্টা করুন।'); return; }
    try {
      await t.invoke('helper_pair', { code });
      setShow(false);
    } catch {
      setNote('সংযোগ করা যায়নি, আবার চেষ্টা করুন।');
    }
    setBusy(false);
  };
  const later = () => { try { sessionStorage.setItem(SKIP, '1'); } catch { /* ignore */ } setShow(false); };

  return (
    <div className="fixed inset-0 z-[9999] grid place-items-center bg-gradient-to-br from-pink-50 to-indigo-50 p-6" data-testid="desktop-allow">
      <div className="w-full max-w-[520px] rounded-2xl bg-white p-10 text-center shadow-xl">
        <img src="/icons/icon-192.png" alt="" className="mx-auto h-20 w-20 rounded-2xl" />
        <h1 className="mt-4 text-[26px] font-extrabold tracking-wide text-pink-700">ALLOW PC CONTROL?</h1>
        <p className="mt-1 text-[16px] text-slate-600">ROSE আপনার কথামতো এই কম্পিউটারে কাজ করবে।</p>
        <ul className="mt-5 space-y-2 text-left text-[15px] text-slate-700">
          <li>✅ অ্যাপ ও ফোল্ডার খোলা, লিখে দেওয়া, ভলিউম, স্ক্রিনশট</li>
          <li>🔒 শাটডাউন / রিস্টার্টের আগে আপনার “হ্যাঁ” লাগবে</li>
          <li>🚫 ফাইল কখনো মুছবে না · ব্যাংক ও পাসওয়ার্ড অ্যাপ বন্ধ</li>
        </ul>
        {note && <p className="mt-4 text-[14px] text-red-600">{note}</p>}
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={later} className="h-12 flex-1 rounded-full border border-slate-300 font-bold text-slate-700">Not now</button>
          <button type="button" disabled={busy} onClick={() => void allow()} className="h-12 flex-1 rounded-full bg-pink-600 font-bold text-white disabled:opacity-60">{busy ? '...' : 'Allow'}</button>
        </div>
      </div>
    </div>
  );
}
