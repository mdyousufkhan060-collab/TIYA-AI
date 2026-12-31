import { toldAloud } from '../lib/businessKnow';
import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { speakText } from '../lib/feedback';
import { getReplyMode } from '../lib/replyMode';

/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 7 2026 22:24 — approved orders_mockup_v2): ORDER SHIELD › 08 ONE IP, MANY NUMBERS.
 * When the app is open (phone or PC), ROSE says out loud when many different numbers ordered from one IP in his shop:
 * auto block on → "…ROSE ৭ দিনের জন্য ব্লক করেছে"; auto block off → "…ব্লক করব?" (he says yes → shop_control block_ip,
 * which asks YES itself). Each alert once (RPC shield_alerts_take), checked every minute, only shops he owns, never
 * over ROSE's own talk, never in REPLY STYLE "শুধু লেখা". Own file.
 */
type Opts = { userId?: string | null; voiceName: string; apiKey?: string; busy: () => boolean };

export function useShieldVoice({ userId, voiceName, apiKey, busy }: Opts) {
  const optsRef = useRef({ voiceName, apiKey, busy });
  optsRef.current = { voiceName, apiKey, busy };

  useEffect(() => {
    if (!userId) return;
    let gone = false;
    let speaking = false;
    const check = async () => {
      if (gone || speaking || document.visibilityState === 'hidden') return;
      const { data, error } = await supabase.rpc('shield_alerts_take');
      const list = (error ? [] : (data as Array<{ ip: string; n: number; auto: boolean; shop: string }>) || []);
      if (!list.length || getReplyMode() === 'text') return;
      speaking = true;
      try {
        for (let i = 0; i < 40 && optsRef.current.busy(); i++) await new Promise((r) => setTimeout(r, 3000));
        const a = list[0];
        const more = list.length > 1 ? ` আরও ${list.length - 1}টা IP-ও এমন করেছে।` : '';
        const text = a.auto
          ? `সাবধান, একটা IP থেকে ${a.n}টা আলাদা নম্বরে অর্ডার এসেছে। ROSE সেটা কয়েক দিনের জন্য ব্লক করেছে।${more} খুলতে চাইলে ORDER SHIELD-এর BLOCK LIST দেখুন।`
          : `সাবধান, একটা IP থেকে ${a.n}টা আলাদা নম্বরে অর্ডার এসেছে।${more} ব্লক করতে চাইলে বলুন, "IP ব্লক করো"।`;
        toldAloud(text); // 🔒 Dec 31 2026: she knows it when he asks later
        await new Promise<void>((done) => {
          void speakText(text, optsRef.current.voiceName, done, optsRef.current.apiKey).then((err) => { if (err) done(); });
          window.setTimeout(done, 30000);
        });
      } finally { speaking = false; }
    };
    const t0 = window.setTimeout(() => void check(), 20000);
    const iv = window.setInterval(() => void check(), 60000);
    return () => { gone = true; window.clearTimeout(t0); window.clearInterval(iv); };
  }, [userId]);
}
