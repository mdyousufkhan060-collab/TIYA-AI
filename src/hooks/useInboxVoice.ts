import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { speakText } from '../lib/feedback';
import { getReplyMode } from '../lib/replyMode';
import { startBizInboxSync } from '../lib/bizInboxSync';

/**
 * INBOX (Dec 7 2026, owner OK rose_business_inbox_mockup): Business users only. Starts the phone queue sync
 * (bizInboxSync.ts) and, when the app is open on phone or PC, ROSE says a new WhatsApp / Page / e-mail message out loud
 * ("WhatsApp-এ রহিমের নতুন মেসেজ") — never over her own talk, never in REPLY STYLE "শুধু লেখা", and only when
 * TELL THE OWNER › VOICE is on. Several at once become one line. Its own file (useOwnerAlerts stays as it is).
 */
type Opts = { userId?: string | null; voiceName: string; apiKey?: string; busy: () => boolean };
const NAME: Record<string, string> = { whatsapp: 'WhatsApp', messenger: 'Facebook Page', email: 'ই-মেইল' };

export function useInboxVoice({ userId, voiceName, apiKey, busy }: Opts) {
  const optsRef = useRef({ voiceName, apiKey, busy });
  optsRef.current = { voiceName, apiKey, busy };

  useEffect(() => {
    if (!userId) return;
    let gone = false;
    let stopSync: () => void = () => undefined;
    let ch: ReturnType<typeof supabase.channel> | null = null;
    const pending: Array<{ c: string; who: string }> = [];
    let timer = 0;
    const say = async () => {
      timer = 0;
      const list = pending.splice(0);
      if (!list.length || getReplyMode() === 'text') return;
      for (let i = 0; i < 40 && optsRef.current.busy(); i++) await new Promise((r) => setTimeout(r, 3000));
      const text = list.length === 1
        ? `${NAME[list[0].c] || 'INBOX'}-এ ${list[0].who}-এর নতুন মেসেজ এসেছে।`
        : `INBOX-এ ${list.length}টা নতুন মেসেজ এসেছে।`;
      await new Promise<void>((done) => {
        void speakText(text, optsRef.current.voiceName, done, optsRef.current.apiKey).then((err) => { if (err) done(); });
        window.setTimeout(done, 30000);
      });
    };
    void (async () => {
      const { data: bid } = await supabase.rpc('my_business_id');
      if (gone || !bid) return; // not a Business user → nothing here
      stopSync = startBizInboxSync();
      const { data: rule } = await supabase.from('business_ai_settings').select('alert_voice').eq('business_id', bid as string).maybeSingle();
      if ((rule as { alert_voice?: boolean } | null)?.alert_voice === false) return;
      ch = supabase
        .channel(`inbox-voice-${userId}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'business_messages', filter: `business_id=eq.${bid}` }, (p) => {
          const m = p.new as { channel?: string; direction?: string; customer_name?: string };
          if (m.direction !== 'in' || !m.channel || !NAME[m.channel]) return;
          pending.push({ c: m.channel, who: String(m.customer_name || 'একজন গ্রাহক').split(' · ')[0].slice(0, 40) });
          if (!timer) timer = window.setTimeout(() => void say(), 8000);
        })
        .subscribe();
    })();
    return () => {
      gone = true;
      stopSync();
      if (timer) window.clearTimeout(timer);
      if (ch) void supabase.removeChannel(ch);
    };
  }, [userId]);
}
