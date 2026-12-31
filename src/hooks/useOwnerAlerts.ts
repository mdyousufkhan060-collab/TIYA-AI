import { toldAloud } from '../lib/businessKnow';
import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { speakText } from '../lib/feedback';
import { getReplyMode } from '../lib/replyMode';
import { reminderSpeech } from '../lib/remindOnce';
import { AGENT_VOICE } from '../lib/agentTalk';

/**
 * LOCKED (owner, Nov 29 2026 11:45 PM): PAGE INBOX — when the app is open (phone or PC), ROSE SAYS the owner's alerts
 * out loud: a customer needs his decision (discount, complaint, refund…) or a new video / post came on his Page.
 * Only the owner's own alerts; only when TELL THE OWNER › VOICE is on; never over ROSE's own talking (it waits until
 * she is quiet). Its own file.
 */
type Opts = { userId?: string | null; voiceName: string; apiKey?: string; busy: () => boolean };

/** ARIN's line for a new order: number, customer, items, total, place (read from the shop's own order, RLS) */
async function orderLine(title: string, body: string): Promise<string> {
  const no = Number((title.match(/#(\d+)/) || [])[1] || 0);
  const [who, , place] = body.split(' · ');
  let items = '';
  let total = (body.match(/৳\s*(\d+)/) || [])[1] || '';
  if (no) {
    try {
      const { data } = await supabase.from('store_orders').select('items,total,payment_method').eq('order_no', no).order('created_at', { ascending: false }).limit(1).maybeSingle();
      const o = data as { items?: Array<{ name?: string; q?: number }>; total?: number } | null;
      if (o?.items?.length) items = o.items.slice(0, 3).map((i) => `${i.name || 'পণ্য'} ${i.q || 1}টা`).join(', ') + (o.items.length > 3 ? ` আরো ${o.items.length - 3}টা` : '');
      if (o?.total) total = String(Math.round(o.total));
    } catch { /* the short line still goes */ }
  }
  return `ARIN বলছি। নতুন অর্ডার এসেছে${no ? ` #${no}` : ''}। ${who ? who + ', ' : ''}${items ? items + ', ' : ''}${total ? `মোট ${total} টাকা` : ''}${place ? `, ${place}` : ''}। ORDERS-এ দেখুন।`;
}

export function useOwnerAlerts({ userId, voiceName, apiKey, busy }: Opts) {
  const optsRef = useRef({ voiceName, apiKey, busy });
  optsRef.current = { voiceName, apiKey, busy };
  const queue = useRef<Array<{ text: string; voice?: string }>>([]);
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
          const { text, voice } = queue.current.shift()!;
          toldAloud(text); // 🔒 Dec 31 2026: she knows it when he asks later
          await new Promise<void>((done) => {
            void speakText(text, voice || optsRef.current.voiceName, done, optsRef.current.apiKey).then((err) => { if (err) done(); });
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
        let voice: string | undefined;
        if (/^Approval needed/i.test(title)) say = `একজন গ্রাহকের জন্য আপনার সিদ্ধান্ত দরকার। ${body.split(' — ').slice(1).join(' — ') || body}। ROSE-এর PAGE INBOX-এ YES বা NO দিন।`;
        // Dec 3 2026 5:08 PM (owner): a new website order is said out loud too (PC and phone, when the app is open)
        // 🔒 Dec 14 2026 (owner OK): ARIN (orders lane) says it in HIS voice with the full picture — order no., name, what, total
        else if (/^🛒 New order/.test(title)) { say = await orderLine(title, body); voice = AGENT_VOICE.arin; }
        else if (/^ROSE · রিমাইন্ডার/.test(title)) say = reminderSpeech(body); // 🔒 Dec 28 2026: his own words, once (remindOnce.ts)
        else if (/^ROSE ·/.test(title)) say = `${title.replace(/^ROSE ·\s*/, '')}। ${body}`;
        // Nov 30 (owner): REPLY STYLE "শুধু লেখা" → the alert stays in the bell, not said aloud
        if (!say || getReplyMode() === 'text' || !(await allowed())) return;
        queue.current.push({ text: say.slice(0, 400), voice });
        void run();
      })
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [userId]);
}
