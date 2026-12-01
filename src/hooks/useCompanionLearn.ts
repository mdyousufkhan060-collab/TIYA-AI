// LOCKED (owner, Dec 1 2026 10:30 AM): change only when MD YOUSUF KHAN asks.
import { useEffect, useRef } from 'react';
import type { ChatMessage } from '../types/tiya';
import { companionGet, companionLearn } from '../lib/companionMemory';

/**
 * COMPANION LEARN (own file): after every 6 new things he says (chat or voice), and when he leaves the app with at
 * least 2 new ones, the last talk goes to rose-companion, which keeps only what matters long-term.
 */
export function useCompanionLearn(messages: ChatMessage[], signedIn: boolean): void {
  const lastRef = useRef<number>(0);
  const msgsRef = useRef(messages);
  msgsRef.current = messages;

  const newUserCount = () => msgsRef.current.filter((m) => m.role === 'user' && m.timestamp > lastRef.current && !m.pendingAction).length;
  const send = () => {
    const talk = msgsRef.current
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && !m.pendingAction && (m.text || '').trim())
      .slice(-24)
      .map((m) => ({ role: m.role as 'user' | 'assistant', text: m.text }));
    lastRef.current = Date.now();
    try { localStorage.setItem('rose_companion_last', String(lastRef.current)); } catch { /* ignore */ }
    void companionLearn(talk);
  };

  useEffect(() => {
    if (!signedIn) return;
    try { lastRef.current = Number(localStorage.getItem('rose_companion_last') || 0) || Date.now(); } catch { lastRef.current = Date.now(); }
    void companionGet(true);
    const away = () => { if (document.visibilityState === 'hidden' && newUserCount() >= 2) send(); };
    document.addEventListener('visibilitychange', away);
    return () => document.removeEventListener('visibilitychange', away);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn]);

  useEffect(() => {
    if (signedIn && newUserCount() >= 6) send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length, signedIn]);
}
