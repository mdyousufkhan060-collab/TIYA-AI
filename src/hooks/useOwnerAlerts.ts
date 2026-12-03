import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { speakText } from '../lib/feedback';
import { getReplyMode } from '../lib/replyMode';

/**
 * LOCKED (owner, Nov 29 2026 11:45 PM): PAGE INBOX — when the app is open (phone or PC), ROSE SAYS the owner's alerts
 * out loud: a customer needs his decision (discount, complaint, refund…) or a new video / post came on his Page.
 * Only the owner's own alerts; only when TELL THE OWNER › VOICE is on; never over ROSE's own talking (it waits until
 * she is quiet). Its own file.
 */
type Opts = { userId?: string | null; voiceName: string; apiKey?: string; busy: () => boolean };

export function useOwnerAlerts({ userId, voiceName, apiKey, busy }: Opts) {
  const optsRef = useRef({ voiceName, apiKey, busy });
  optsRef.current = { voiceName, apiKey, busy };
  const queue = useRef<string[]>([]);
  const running = useRef(false);
  const voiceOn = useRef<{ at: number; on: boolean }>({ at: 0, on: true });

  useEffect(() => {
    if (!userId) return;
    const allowed = async () => {
      if (Date.now() - voiceOn.current.at < 60000) return voiceOn.current.on;
      const { data: bid } = await supabase.rpc('my_business_id');
      let on = true;
      if (bid) {
        const { data } = await supabase.from('business_ai_settings').select('alert_voice').eq('business_id', bid as string).maybeSingle();
        on = (data as { alert_voice?: boolean } | null)?.alert_voice !== false;
      }
      voiceOn.current = { at: Date.now(), on };
      return on;
    };
    const run = async () => {
      if (running.current) return;
      running.current = true;
      try {
        while (queue.current.length) {
          // wait (up to 3 minutes) until ROSE is not talking or listening
          for (let i = 0; i < 60 && optsRef.current.busy(); i++) await new Promise((r) => setTimeout(r, 3000));
          const text = queue.current.shift()!;
          await new Promise<void>((done) => {
            void speakText(text, optsRef.current.voiceName, done, optsRef.current.apiKey).then((err) => { if (err) done(); });
            window.setTimeout(done, 45000);
          });
        }
      } finally {
        running.current = false;
      }
    };
    const ch = supabase
      .channel(`owner-alerts-${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, async (p) => {
        const n = p.new as { title?: string; body?: string };
        const title = String(n.title || '');
        const body = String(n.body || '').replace(/https?:\/\/\S+/g, '').trim();
        let say = '';
        if (/^Approval needed/i.test(title)) say = `একজন গ্রাহকের জন্য আপনার সিদ্ধান্ত দরকার। ${body.split(' — ').slice(1).join(' — ') || body}। ROSE-এর PAGE INBOX-এ YES বা NO দিন।`;
        // Dec 3 2026 5:08 PM (owner): a new website order is said out loud too (PC and phone, when the app is open)
        else if (/^🛒 New order/.test(title)) say = `নতুন অর্ডার এসেছে, ${title.replace(/^🛒 New order\s*/, '')}। ${body}`;
        else if (/^ROSE ·/.test(title)) say = `${title.replace(/^ROSE ·\s*/, '')}। ${body}`;
        // Nov 30 (owner): REPLY STYLE "শুধু লেখা" → the alert stays in the bell, not said aloud
        if (!say || getReplyMode() === 'text' || !(await allowed())) return;
        queue.current.push(say.slice(0, 400));
        void run();
      })
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [userId]);
}
