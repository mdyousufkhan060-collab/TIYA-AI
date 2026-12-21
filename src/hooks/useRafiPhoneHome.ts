/**
 * 🔒 Dec 21 2026 (owner MD YOUSUF KHAN: "ইয়ারে ডাকি, আসে ঠিকই কিন্তু … ওরে দেখা যায় না মোবাইলে"):
 * on the phone RAFI's entrance and stage live in the 👁 button of the HOME page. Called by voice while the CHATS (or
 * another) page was open, nobody heard the call and only RAFI's words came as text. Now: a RAFI call on the phone
 * away from HOME goes to HOME first, then the call is given again so his entrance and globe come on screen.
 * PC is untouched (its RAFI button is always in the top bar). Owner only (the call itself is owner only).
 * Own file; App.tsx calls useRafiPhoneHome(activeTab, goHome).
 */
import { useEffect, useRef } from 'react';

let again = false; // the call we give again ourselves (never loops)

export function useRafiPhoneHome(activeTab: string, goHome: () => void): void {
  const tabRef = useRef(activeTab);
  tabRef.current = activeTab;
  const homeRef = useRef(goHome);
  homeRef.current = goHome;
  useEffect(() => {
    const on = () => {
      if (again) { again = false; return; }
      const pc = Boolean((window as unknown as { __TAURI__?: unknown }).__TAURI__) || window.innerWidth >= 1024;
      if (pc || tabRef.current === 'home') return; // the home's 👁 button hears it already
      homeRef.current();
      window.setTimeout(() => { again = true; window.dispatchEvent(new Event('iris-call')); }, 450);
    };
    window.addEventListener('iris-call', on);
    return () => window.removeEventListener('iris-call', on);
  }, []);
}
