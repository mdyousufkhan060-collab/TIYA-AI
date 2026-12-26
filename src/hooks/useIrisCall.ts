/**
 * 🔒 Dec 15 2026 (owner's PC test: ROSE said "আইরিসকে ডাকছি" but IRIS did not come): his own words call IRIS
 * directly, voice or chat — "আইরিসকে ডাকো / আনো / খোলো / আইরিস কোথায় / আইরিস এসো". Owner only; new messages only.
 * Own file; App.tsx calls useIrisCall(messages, isOwner, openedAt). IrisButton listens for 'iris-call'.
 */
import { useEffect, useRef } from 'react';
import { setTalkAgent, talkAgent } from '../lib/agentTalk';
import { heardNow, rafiAsked } from '../lib/freshAsk'; // 🔒 Dec 26 2026: a video in the room never calls him

type Msg = { id: string; role: string; text: string; timestamp: number };
const NAME = /(রাফি|রাফী|\brafi\b|আইরিস|আইরিশ|আইরীস|ইরিস|\biris\b)/i; // 🔒 Dec 18 2026: new name RAFI, old name still works
const CALL = /(ডাক|আন|খোল|খুল|কই|কোথায়|এসো|আসো|দেখাও|open|call|come)/i;

export function useIrisCall(messages: Msg[], isOwner: boolean, openedAt: number, openChat?: () => void): void {
  const done = useRef('');
  // 22:50 (owner): his tap on 👁 IRIS → the chat with IRIS opens by itself (phone; on PC the chat is always beside)
  const chatRef = useRef(openChat);
  chatRef.current = openChat;
  useEffect(() => {
    const go = () => { const pc = Boolean((window as unknown as { __TAURI__?: unknown }).__TAURI__) || window.innerWidth >= 1024; if (!pc) chatRef.current?.(); };
    window.addEventListener('iris-open-chat', go);
    return () => window.removeEventListener('iris-open-chat', go);
  }, []);
  const noted = useRef('');
  useEffect(() => { // every voice and the chat: his newest words (freshAsk.ts)
    const m = messages[messages.length - 1];
    if (m?.role === 'user' && noted.current !== m.id && m.timestamp >= openedAt) { noted.current = m.id; heardNow(m.text); }
  }, [messages, openedAt]);
  useEffect(() => {
    if (!isOwner) return;
    const last = [...messages].reverse().find((m) => m.role === 'user');
    if (!last || done.current === last.id || last.timestamp < openedAt) return;
    const t = String(last.text || '').normalize('NFC');
    // Dec 15 2026 22:58 (owner test): while IRIS talks, "চলে যাও / রোজকে ডেকে দাও / রোজ আসো" → ROSE comes back
    if (talkAgent() === 'iris' && (/(চলে যাও|বিদায়|\bbye\b)/i.test(t) || /(রোজ|\brose\b)[^।?!]{0,12}(ডাক|ডেকে|আসো|এসো|ফিরে|পাঠাও|দাও)/i.test(t))) {
      done.current = last.id;
      window.setTimeout(() => setTalkAgent('rose'), 300); // 23:05 (owner: "দেরি করে আসে")
      return;
    }
    if (NAME.test(t) && CALL.test(t) && rafiAsked(t) && !/(রোজ|\brose\b|চলে যাও|বিদায়)/i.test(t)) { // "আইরিস চলে যাও, রোজকে ডাকো" is ROSE's call
      done.current = last.id;
      // 🔒 Dec 18 2026 (owner): the teammate first says her short "be careful" line, then RAFI comes
      window.setTimeout(() => window.dispatchEvent(new Event('iris-call')), 3500);
    }
  }, [messages, isOwner, openedAt]);
}
